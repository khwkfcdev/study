# 13강. inline과 위임

> 람다 비용을 없애는 inline과, 반복되는 프로퍼티 로직을 다른 객체에 맡기는 by를 이해합니다.

[목차](../CURRICULUM.md) · [학습실 안내](../README.md)

## 1. inline, noinline, crossinline (심화)

**한 줄 요약:** 람다를 받는 함수에 inline을 붙이면 호출 지점에 본문이 복사되어 람다 객체가 생기지 않는다. 표준 라이브러리의 forEach, let, filter가 inline이다.

~~~text
inline fun · noinline · crossinline · non-local return
~~~

### Java

~~~java
// Java에는 inline이 없다. 람다는 항상 값으로 전달된다.
static void logged(String label, Runnable block) {
    System.out.println(label + " 시작");
    block.run();
    System.out.println(label + " 끝");
}
// 람다 안의 return은 람다만 끝내므로 바깥 메서드를 끝낼 수 없다.
~~~

### Kotlin

~~~kotlin
inline fun logged(label: String, block: () -> Unit) {
    println("$label 시작")
    block()                         // 호출 지점에 그대로 펼쳐짐
    println("$label 끝")
}

inline fun later(crossinline task: () -> Unit): Runnable =
    Runnable { task() }             // 다른 람다 안에서 호출 → crossinline

inline fun keep(noinline callback: () -> Unit): () -> Unit =
    callback                        // 값으로 돌려줌 → noinline

fun find(items: List<Int>): String {
    logged("검색") {
        for (n in items) if (n > 2) return "찾음: $n"   // find 자체를 종료
    }
    return "없음"
}

fun main() {
    println(find(listOf(1, 2, 3)))  // "검색 끝"은 출력되지 않음
    logged("작업") { println("실행") }
    later { println("나중에 실행") }.run()
    val saved = keep { println("보관된 람다") }
    saved()
}
~~~

<details><summary>실행 결과</summary>

~~~text
검색 시작
찾음: 3
작업 시작
실행
작업 끝
나중에 실행
보관된 람다
~~~

</details>

### 코드 따라가기

1. logged는 inline이라 호출 지점에 println과 람다 본문이 복사됨
2. find 안의 return은 펼쳐진 코드에서 find 자체를 종료
3. 그래서 "검색 끝"은 출력되지 않음
4. crossinline task는 Runnable 안에서 호출되므로 non-local return이 금지됨
5. noinline callback은 펼쳐지지 않고 함수 값으로 전달됨

### 개념 정리

고차 함수를 호출하면 보통 람다가 객체로 만들어진다. inline 함수는 컴파일러가 호출 지점에 함수 본문과 람다 본문을 그대로 펼쳐 넣어 이 할당과 호출 비용을 없앤다. 람다가 펼쳐지므로 그 안의 return이 바깥 함수를 끝낼 수 있다(non-local return). noinline은 특정 람다 매개변수만 펼치지 않게 해서 변수에 저장하거나 다른 함수에 넘길 수 있게 한다. crossinline은 람다를 다른 람다나 객체 안에서 호출해야 할 때 붙이며, 그 람다에서는 non-local return이 금지된다.

#### 수식어 정리

| 수식어 | 붙는 곳 | 효과 |
| --- | --- | --- |
| `inline` | 함수 | 함수 본문과 람다 본문을 호출하는 곳에 복사한다 |
| `noinline` | 람다 매개변수 | 이 람다는 복사하지 않는다. 변수에 담거나 넘길 수 있다 |
| `crossinline` | 람다 매개변수 | 복사하되 그 안에서 바깥 함수를 끝내는 return을 금지한다 |
| `reified` | 타입 매개변수 | 호출하는 곳의 실제 타입을 본문에 써 넣는다 |

#### 얻는 것과 치르는 것

| 얻는 것 | 치르는 것 |
| --- | --- |
| 람다 객체가 만들어지지 않는다 | 호출하는 곳마다 코드가 복사되어 바이트코드가 커진다 |
| 람다 안에서 바깥 함수를 return으로 끝낼 수 있다 | public inline 함수는 private 멤버를 쓸 수 없다 |
| reified 타입 매개변수를 쓸 수 있다 | 라이브러리의 inline 함수를 고치면 쓰는 쪽도 다시 컴파일해야 한다 |
| 기본 타입 인자가 박싱되지 않는다 | 스택 트레이스의 줄 번호가 덜 직관적이다 |

#### 써야 할 때와 쓰지 말아야 할 때

- 쓴다: 람다를 받는 작고 자주 불리는 함수, reified가 필요한 함수.
- 쓰지 않는다: 람다를 받지 않는 일반 함수(컴파일러가 경고한다), 본문이 긴 함수.
- 표준 라이브러리의 `forEach`, `map`, `filter`, `let`, `apply`, `use`, `repeat`, `measureTimeMillis`가 모두 inline이다. 그래서 이 함수들 안에서 suspend 함수를 부르거나 바깥 함수를 return으로 끝낼 수 있다. `synchronized`도 inline이지만 그 안에서 suspend 함수를 부르면 컴파일 오류다.

#### 왜 forEach 안에서는 suspend 호출이 되나

~~~kotlin
suspend fun loadAll(ids: List<Int>) {
    ids.forEach { load(it) }     // forEach가 inline이라 for 문과 같은 코드가 된다
}
~~~

- inline이 아닌 함수에 넘긴 람다는 별도 객체라서 suspend 함수를 부를 수 없다.

### 주의할 점

inline은 람다를 받는 작은 함수에만 의미가 있다. 큰 함수를 inline하면 호출 지점마다 복사되어 바이트코드가 커진다. non-local return으로 빠져나가면 람다 호출 뒤의 정리 코드가 실행되지 않으므로, 반드시 실행돼야 하는 코드는 try-finally에 둔다.

### Android 실무에서는

직접 inline을 쓸 일은 측정, 로깅, 트랜잭션 래퍼나 reified 헬퍼 정도다. 표준 컬렉션 함수가 inline이라 for 문과 비용이 비슷하다는 점을 아는 것이 더 중요하다.

### 직접 써 보기

~~~kotlin
____ fun logged(label: String, block: () -> Unit) {
    println("$label 시작")
    block()
    println("$label 끝")
}

inline fun later(____ task: () -> Unit): Runnable =
    Runnable { task() }

inline fun keep(____ callback: () -> Unit): () -> Unit =
    callback

fun find(items: List<Int>): String {
    logged("검색") {
        for (n in items) if (n > 2) ____ "찾음: $n"
    }
    return "없음"
}

fun main() {
    println(find(listOf(1, 2, 3)))
    logged("작업") { println("실행") }
    later { println("나중에 실행") }.run()
    val saved = keep { println("보관된 람다") }
    saved()
}
~~~

<details><summary>빈칸 정답</summary>

1. `inline`
2. `crossinline`
3. `noinline`
4. `return`

</details>

### 확인 문제

**문제 1.** inline 함수에 넘긴 람다 안에서 라벨 없는 return을 쓰면?

- 바깥 함수가 종료된다
- 람다만 종료된다
- 항상 컴파일 오류가 난다

<details><summary>정답과 해설</summary>

**바깥 함수가 종료된다**

람다 본문이 바깥 함수 안에 펼쳐지므로 return이 바깥 함수를 끝낸다.

</details>

**문제 2.** inline 함수에서 람다 매개변수를 변수에 저장하거나 다른 함수로 넘기려면 무엇을 붙이나?

- noinline
- crossinline
- reified

<details><summary>정답과 해설</summary>

**noinline**

펼쳐진 람다는 값으로 존재하지 않는다. noinline을 붙인 매개변수만 함수 객체로 남는다.

</details>

**문제 3.** inline을 붙여도 이득이 거의 없는 함수는?

- 람다를 받지 않는 일반 함수
- 람다를 받는 작은 유틸 함수
- reified 타입 매개변수가 필요한 함수

<details><summary>정답과 해설</summary>

**람다를 받지 않는 일반 함수**

inline의 이득은 람다 객체를 없애는 데서 나온다. 일반 함수 호출은 JVM이 알아서 최적화한다.

</details>

## 2. by: 클래스 위임과 lazy, observable

**한 줄 요약:** by는 이 일을 저 객체가 대신한다는 뜻이다. 프로퍼티의 읽기와 쓰기를 맡기면 by lazy, 인터페이스 구현을 통째로 맡기면 클래스 위임이다.

~~~text
val value by lazy { ... } · Delegates.observable · class Impl(delegate: I) : I by delegate
~~~

### Java

~~~java
class Service implements Logger {
    private final Logger logger;
    Service(Logger logger) { this.logger = logger; }
    public void log(String s) { logger.log(s); }
}
~~~

### Kotlin

~~~kotlin
import kotlin.properties.Delegates

interface Logger { fun log(s: String) }
class ConsoleLogger : Logger {
    override fun log(s: String) = println("LOG: $s")
}
// Logger의 모든 메서드를 logger에게 넘기는 코드를 컴파일러가 생성
class Service(logger: Logger) : Logger by logger {
    fun work() = log("작업 완료")
}

class Profile {
    val config: String by lazy {
        println("config 계산")
        "설정값"
    }
    var name: String by Delegates.observable("없음") { _, old, new ->
        println("$old -> $new")
    }
}

fun main() {
    Service(ConsoleLogger()).work()
    val profile = Profile()
    println(profile.config)
    println(profile.config)
    profile.name = "Kim"
    profile.name = "Lee"
}
~~~

<details><summary>실행 결과</summary>

~~~text
LOG: 작업 완료
config 계산
설정값
설정값
없음 -> Kim
Kim -> Lee
~~~

</details>

### 코드 따라가기

1. Service는 log를 직접 구현하지 않고 logger에 위임
2. config에 처음 접근하면 lazy 블록이 실행되고 결과가 저장됨
3. 두 번째 접근은 저장된 값을 반환
4. name에 대입할 때마다 observable 콜백이 이전 값과 새 값을 받음

### 개념 정리

by는 구현이나 프로퍼티 접근을 다른 객체에 위임한다. lazy는 최초 접근 시 값을 계산한다. observable은 프로퍼티 변경 뒤 콜백을 호출한다. 클래스 위임은 인터페이스 메서드 구현을 지정한 객체로 전달하도록 컴파일러가 코드를 생성한다.

#### by의 두 가지 쓰임

| 종류 | 문법 | 컴파일러가 하는 일 |
| --- | --- | --- |
| 클래스 위임 | `class A(b: B) : I by b` | I의 모든 메서드를 b로 넘기는 코드를 만든다 |
| 프로퍼티 위임 | `val x by delegate` | x의 읽기와 쓰기를 delegate의 getValue, setValue 호출로 바꾼다 |

#### 표준 라이브러리의 프로퍼티 위임

| 위임 | 동작 |
| --- | --- |
| `lazy { }` | 처음 읽을 때 계산하고 이후에는 저장된 값. val에만 |
| `Delegates.observable(초기값) { prop, old, new -> }` | 값이 바뀐 뒤 콜백 |
| `Delegates.vetoable(초기값) { prop, old, new -> 허용여부 }` | false를 돌려주면 변경을 거부 |
| `Delegates.notNull<Int>()` | 기본 타입에 쓰는 lateinit 대용 |
| `by map` | 프로퍼티 이름을 키로 Map에서 읽기 |
| `by this::other` | 다른 프로퍼티에 그대로 넘기기(이름을 바꿀 때 호환용) |

#### Android에서 보는 위임

`by viewModels()`, `by activityViewModels()`, `by navArgs()`, `by remember { mutableStateOf(0) }`, `by preferencesDataStore("settings")`, `by lazy { }`.

#### 클래스 위임

~~~kotlin
class CountingSet<T>(
    private val inner: MutableSet<T> = mutableSetOf()
) : MutableSet<T> by inner {
    var addCount = 0
    override fun add(element: T): Boolean {     // 필요한 것만 재정의
        addCount++
        return inner.add(element)
    }
}
~~~

- 상속 없이 기존 구현을 재사용하는 방법이다. final 클래스에도 쓸 수 있다.
- 인터페이스에만 쓸 수 있다. 클래스에는 `by`를 쓸 수 없다.
- 상속과 다른 점: 위임받은 객체가 내부에서 자기 메서드를 부를 때는 재정의한 메서드가 불리지 않는다. 위 예에서 `addAll`은 `inner.addAll`로 넘어가므로 addCount가 늘지 않는다.

### 주의할 점

lazy 기본 모드는 JVM에서 동기화되지만 내부 값의 스레드 안전까지 보장하지 않는다. observable은 상태 스트림과 다르다.

### Android 실무에서는

ViewModel의 지연 생성과 간단한 인터페이스 구현 위임에 활용한다.

### 직접 써 보기

~~~kotlin
import kotlin.properties.Delegates

interface Logger { fun log(s: String) }
class ConsoleLogger : Logger {
    override fun log(s: String) = println("LOG: $s")
}

class Service(logger: Logger) : ____ {
    fun work() = log("작업 완료")
}

class Profile {
    val config: String by ____ {
        println("config 계산")
        "설정값"
    }
    var name: String by Delegates.____("없음") { _, old, new ->
        println("$old -> $new")
    }
}

fun main() {
    Service(ConsoleLogger()).work()
    val profile = Profile()
    println(profile.config)
    println(profile.config)
    profile.name = "Kim"
    profile.name = "Lee"
}
~~~

<details><summary>빈칸 정답</summary>

1. `Logger by logger`
2. `lazy`
3. `observable`

</details>

### 확인 문제

**문제 1.** by lazy는 매 접근마다 값을 다시 계산하는가?

- 예
- 아니오
- val이면 한 번, var이면 매번 계산한다

<details><summary>정답과 해설</summary>

**아니오**

성공적으로 초기화된 결과를 저장하고 이후 재사용한다.

</details>

**문제 2.** class Service(logger: Logger) : Logger by logger 는 Java의 무엇을 대체하는가?

- 메서드를 필드에 전달하는 래퍼
- 구현체를 그대로 상속하는 클래스
- 리플렉션으로 만든 프록시 객체

<details><summary>정답과 해설</summary>

**메서드를 필드에 전달하는 래퍼**

컴파일러가 인터페이스의 각 메서드를 logger에 전달하는 코드를 만들어 준다. 필요한 메서드만 override하면 데코레이터가 된다.

</details>

**문제 3.** 출력은?

~~~kotlin
val x by lazy {
    print("계산 ")
    1
}
print("시작 ")
println(x + x)
~~~

- 시작 계산 2
- 계산 시작 2
- 시작 계산 계산 2

<details><summary>정답과 해설</summary>

**시작 계산 2**

처음 읽을 때 한 번만 계산하고 두 번째부터는 저장된 값을 쓴다.

</details>

## 3. 위임 프로퍼티 직접 만들기 (심화)

**한 줄 요약:** by 오른쪽 객체는 getValue(필요하면 setValue) 함수만 있으면 된다. by viewModels(), by remember, by preferencesDataStore가 전부 이 규약이다.

~~~text
operator fun getValue(thisRef: Any?, property: KProperty<*>): T · operator fun setValue(...) · val x by map
~~~

### Java

~~~java
// 대응 문법이 없어 getter/setter마다 같은 코드를 반복한다.
class Form {
    private String email = "";
    public String getEmail() { return email; }
    public void setEmail(String v) {
        System.out.println("email 변경");
        this.email = v.trim();
    }
    // nickname에도 같은 코드를 다시 작성
}
~~~

### Kotlin

~~~kotlin
import kotlin.reflect.KProperty

class Trimmed(private var value: String = "") {
    operator fun getValue(thisRef: Any?, property: KProperty<*>): String = value
    operator fun setValue(thisRef: Any?, property: KProperty<*>, newValue: String) {
        println("${property.name} 변경")
        value = newValue.trim()
    }
}

class Form {
    var email: String by Trimmed()
    var nickname: String by Trimmed("guest")
}

class Config(map: Map<String, Any?>) {
    val host: String by map       // 키 "host"의 값을 읽음
    val port: Int by map
}

fun main() {
    val form = Form()
    form.email = "  a@b.c  "
    println("[${form.email}] ${form.nickname}")
    val config = Config(mapOf("host" to "localhost", "port" to 8080))
    println("${config.host}:${config.port}")
}
~~~

<details><summary>실행 결과</summary>

~~~text
email 변경
[a@b.c] guest
localhost:8080
~~~

</details>

### 코드 따라가기

1. form.email = "..." 대입이 Trimmed.setValue 호출로 바뀜
2. property.name으로 프로퍼티 이름 "email"이 전달됨
3. form.email 읽기는 getValue 호출
4. by map은 프로퍼티 이름을 키로 Map에서 값을 꺼냄

### 개념 정리

val x by d 라고 쓰면 컴파일러는 x를 읽을 때 d.getValue(this, ::x)를, 쓸 때 d.setValue(this, ::x, 값)을 호출하도록 바꾼다. thisRef는 프로퍼티를 가진 객체, property는 프로퍼티의 이름 같은 메타데이터다. 따라서 이 두 연산자 함수를 가진 객체는 무엇이든 위임 대상이 될 수 있다. 표준 라이브러리가 Map에 대한 getValue를 제공하므로 by map으로 프로퍼티 이름을 키로 삼아 값을 읽을 수 있다.

#### 규약

~~~kotlin
operator fun getValue(thisRef: Owner?, property: KProperty<*>): T
operator fun setValue(thisRef: Owner?, property: KProperty<*>, value: T)
~~~

| 매개변수 | 내용 |
| --- | --- |
| `thisRef` | 프로퍼티를 가진 객체. 타입을 좁혀 쓸 수 있는 곳을 제한할 수 있다(`thisRef: Fragment`) |
| `property` | 프로퍼티의 메타데이터. `property.name`으로 이름을 얻는다 |
| `value` | 대입하려는 값 |

- 인터페이스로 구현해도 된다: `ReadOnlyProperty<Owner, T>`, `ReadWriteProperty<Owner, T>`
- 함수 안의 지역 변수에도 쓸 수 있다: `val config by lazy { load() }`

#### 컴파일 결과로 이해하기

~~~kotlin
class Form {
    var email: String by Trimmed()
}
// 위 코드는 대략 아래처럼 바뀐다
class Form {
    private val email$delegate = Trimmed()
    var email: String
        get() = email$delegate.getValue(this, ::email)
        set(value) = email$delegate.setValue(this, ::email, value)
}
~~~

#### 직접 만들 만한 것

| 위임 | 사용 모습 |
| --- | --- |
| SharedPreferences 값 | `var token: String by prefs.string("token")` |
| Fragment 인자 | `val photoId: Long by argument("photoId")` |
| 값 검증·정리 | `var email: String by Trimmed()` |
| 변경 기록 | `var state by logged(initial)` |

- 같은 getter/setter 코드가 여러 프로퍼티에 반복될 때 위임으로 뽑는다. 한두 군데면 커스텀 접근자로 충분하다.

### 주의할 점

by map은 키가 없으면 NoSuchElementException, 타입이 다르면 ClassCastException이 접근하는 순간에 난다. 위임 객체는 프로퍼티마다 하나씩 만들어지므로 프로퍼티가 아주 많은 클래스에서는 메모리 비용을 따져 본다.

### Android 실무에서는

private val viewModel: MainViewModel by viewModels(), private val args: DetailFragmentArgs by navArgs(), var count by remember { mutableStateOf(0) } 를 읽을 때 오른쪽 객체의 getValue와 setValue가 호출된다고 이해하면 된다.

### 직접 써 보기

~~~kotlin
import kotlin.reflect.KProperty

class Trimmed(private var value: String = "") {
    ____(thisRef: Any?, property: KProperty<*>): String = value
    ____(thisRef: Any?, property: KProperty<*>, newValue: String) {
        println("${property.name} 변경")
        value = newValue.trim()
    }
}

class Form {
    var email: String ____ Trimmed()
    var nickname: String by Trimmed("guest")
}

class Config(map: Map<String, Any?>) {
    val host: String ____
    val port: Int by map
}

fun main() {
    val form = Form()
    form.email = "  a@b.c  "
    println("[${form.email}] ${form.nickname}")
    val config = Config(mapOf("host" to "localhost", "port" to 8080))
    println("${config.host}:${config.port}")
}
~~~

<details><summary>빈칸 정답</summary>

1. `operator fun getValue`
2. `operator fun setValue`
3. `by`
4. `by map`

</details>

### 확인 문제

**문제 1.** val x by d 에서 x를 읽을 때 실제로 호출되는 것은?

- d.getValue(...)
- d.get()
- d.invoke()

<details><summary>정답과 해설</summary>

**d.getValue(...)**

컴파일러가 프로퍼티 접근을 위임 객체의 getValue 호출로 바꾼다.

</details>

**문제 2.** var 프로퍼티를 위임하려면 위임 객체에 무엇이 있어야 하나?

- getValue와 setValue
- getValue만
- equals와 hashCode

<details><summary>정답과 해설</summary>

**getValue와 setValue**

val은 읽기만 하므로 getValue만, var는 쓰기도 하므로 setValue까지 필요하다.

</details>

## 종합 실습

Logger 구현을 다른 Logger에 위임하는 클래스를 만들고 lazy 초기화 시점을 확인하세요.

<details><summary>예시 답안</summary>

~~~kotlin
interface Logger { fun log(s: String) }
class RealLogger : Logger {
    override fun log(s: String) = println(s)
}
class Service(logger: Logger) : Logger by logger
val config by lazy { println("init"); "value" }
~~~

</details>

## 면접에서 설명해 보기

inline의 장점과 코드 크기 증가 가능성, reified의 제약을 설명하세요.

---

> fun main이 있는 예제는 Kotlin Playground에서 그대로 실행할 수 있습니다. Android 예제는 발췌 코드이며 Gradle 의존성과 import가 필요합니다.
