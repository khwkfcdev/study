# 05강. 클래스, 생성자, 프로퍼티

> Java POJO와 비교하며 생성자, 프로퍼티, 초기화, 중첩 클래스를 이해합니다.

[목차](../CURRICULUM.md) · [학습실 안내](../README.md)

## 1. 클래스와 주 생성자

**한 줄 요약:** 필드 선언, 생성자 대입, getter를 class User(val name: String) 한 줄로 쓴다. new 키워드는 없다.

~~~text
class User(val name: String, var age: Int) · init · constructor
~~~

### Java

~~~java
class User {
    private final String name;
    private int age;
    User(String name, int age) {
        if (age < 0) throw new IllegalArgumentException();
        this.name = name;
        this.age = age;
    }
    User(String name) { this(name, 0); }
    String getName() { return name; }
}
~~~

### Kotlin

~~~kotlin
class User(val name: String, var age: Int) {
    init {
        require(age >= 0) { "age는 0 이상" }
    }
    constructor(name: String) : this(name, 0)   // 부 생성자
}

fun main() {
    val user = User("Kim", 40)   // new 없음
    user.age += 1                // setter 호출
    println("${user.name} ${user.age}")
    println(User("Lee").age)
}
~~~

<details><summary>실행 결과</summary>

~~~text
Kim 41
0
~~~

</details>

### 코드 따라가기

1. User(...) 호출 시 생성자 실행
2. val name은 읽기 전용 프로퍼티
3. var age는 읽고 쓸 수 있는 프로퍼티
4. init의 require는 조건 실패 시 예외
5. 부 생성자는 주 생성자를 호출

### 개념 정리

class는 타입 선언이다. 클래스 이름 뒤 괄호는 주 생성자의 매개변수 목록이다. 매개변수에 val/var를 붙이면 인스턴스 프로퍼티가 된다. init 블록은 객체 생성 과정에서 실행되며 프로퍼티 초기화와 소스 순서대로 진행된다. 부 생성자는 constructor로 선언하고 주 생성자가 있으면 this(...)로 연결해야 한다.

#### 생성자와 초기화를 이루는 요소

| 요소 | 문법 | 설명 |
| --- | --- | --- |
| 주 생성자 | `class A(val x: Int, y: Int)` | 클래스 이름 옆에 쓴다. val이나 var를 붙인 매개변수는 프로퍼티가 된다 |
| init 블록 | `init { }` | 주 생성자의 본문 역할. 여러 개 둘 수 있다 |
| 프로퍼티 초기화식 | `val z = y * 2` | 생성자 매개변수를 쓸 수 있다 |
| 부 생성자 | `constructor(x: Int) : this(x, 0)` | 반드시 주 생성자로 이어져야 한다 |
| 기본값 | `class A(val x: Int = 0)` | 부 생성자가 필요한 경우 대부분을 대신한다 |
| 생성자 가시성 | `class A private constructor(val x: Int)` | 수식어를 붙일 때는 constructor 키워드를 쓴다 |

#### 초기화 순서

- 상위 클래스의 생성자 → 이 클래스의 프로퍼티 초기화식과 init 블록(소스에 적힌 순서대로) → 부 생성자의 본문.
- 선언 순서가 실행 순서다. init 블록에서 자기보다 아래에 선언된 프로퍼티를 직접 읽으면 컴파일 오류다. 함수를 거쳐 간접으로 읽으면 컴파일은 되지만 초기화 전 값(0이나 null)이 나온다.

#### Java와 다른 점

- `new`가 없다. `User("Kim")`이 생성자 호출이다.
- 클래스는 기본이 public이고 final이다.
- 한 파일에 클래스와 함수를 여러 개 둘 수 있고 파일 이름과 클래스 이름이 같을 필요가 없다.
- 본문이 없으면 중괄호를 생략한다: `class Empty`
- 생성자 호출에도 이름 붙인 인자와 기본값을 쓴다: `User(name = "Kim", age = 30)`

#### 클래스 종류 한눈에 보기

| 선언 | 용도 |
| --- | --- |
| `class` | 일반 클래스 |
| `data class` | 값을 담는 객체. equals, toString, copy 자동 생성 |
| `enum class` | 정해진 상수 집합 |
| `sealed class` / `sealed interface` | 하위 타입이 정해진 계층 |
| `object` | 싱글턴 |
| `abstract class` / `interface` | 추상 타입 |
| `value class` | 값 하나를 감싸는 타입 |
| `annotation class` | 어노테이션 |

### 주의할 점

Kotlin에서는 new 키워드를 사용하지 않는다. 생성자에 val/var가 없으면 자동으로 프로퍼티가 생성되지 않는다.

### Android 실무에서는

사용자 설정과 DTO 클래스를 간결하게 선언한다.

### 직접 써 보기

~~~kotlin
class User(____ name: String, ____ age: Int) {
    ____ {
        require(age >= 0) { "age는 0 이상" }
    }
    ____(name: String) : ____(name, 0)
}

fun main() {
    val user = User("Kim", 40)
    user.age += 1
    println("${user.name} ${user.age}")
    println(User("Lee").age)
}
~~~

<details><summary>빈칸 정답</summary>

1. `val`
2. `var`
3. `init`
4. `constructor`
5. `this`

</details>

### 확인 문제

**문제 1.** class User(name: String)에서 name은 자동 프로퍼티인가?

- 예
- 아니오
- private 프로퍼티가 된다

<details><summary>정답과 해설</summary>

**아니오**

val 또는 var를 생성자 매개변수에 붙여야 프로퍼티가 된다.

</details>

**문제 2.** class Point(val x: Int, y: Int) 에서 Point(1, 2).y 는?

- 컴파일 오류
- 2
- 0

<details><summary>정답과 해설</summary>

**컴파일 오류**

val이나 var가 없는 생성자 매개변수는 초기화에만 쓰이고 프로퍼티가 되지 않는다.

</details>

## 2. getter / setter와 field

**한 줄 요약:** Kotlin 클래스에는 필드가 아니라 프로퍼티가 있다. user.name은 필드 접근처럼 보여도 getter/setter 호출이다.

~~~text
var age = 0
    private set · get() · set(value) · field
~~~

### Java

~~~java
class Counter {
    private int count = 0;
    public int getCount() { return count; }
    public int getDoubled() { return count * 2; }
    public void increment() { count++; }
}
~~~

### Kotlin

~~~kotlin
class Counter {
    var count: Int = 0
        private set                // 밖에서는 읽기만 가능
    val doubled: Int
        get() = count * 2          // 저장 없이 매번 계산
    fun increment() { count++ }
}

class User {
    var name = ""
        set(value) {
            field = value.trim()   // field = 실제 저장소
        }
}

fun main() {
    val counter = Counter()
    counter.increment()
    counter.increment()
    println("${counter.count} ${counter.doubled}")
    // counter.count = 10          // 컴파일 오류: setter가 private
    val user = User()
    user.name = "  Kim  "
    println("[${user.name}]")
}
~~~

<details><summary>실행 결과</summary>

~~~text
2 4
[Kim]
~~~

</details>

### 코드 따라가기

1. count에 기본 getter와 제한된 setter 생성
2. doubled는 읽을 때마다 계산
3. set(value)는 대입된 값 전달
4. field에 저장하면 setter 재호출을 피함

### 개념 정리

프로퍼티 접근은 개념적으로 접근자 호출이다. field는 커스텀 접근자 내부에서 backing field(실제 저장소)에 접근할 때 쓴다. val에는 setter가 없다. private set으로 외부 변경을 제한할 수 있다. 계산 프로퍼티는 getter가 값을 계산하므로 저장 공간이 필요 없을 수 있다.

#### 선언별로 만들어지는 것

| 선언 | JVM에 만들어지는 것 |
| --- | --- |
| `val x = 1` | private 필드 + getter |
| `var x = 1` | private 필드 + getter + setter |
| `val x get() = 계산식` | getter만. 필드 없음 |
| `private val x = 1` | 필드만. 접근자 없이 직접 접근 |
| `const val X = 1` | static final 상수 |
| `@JvmField val x = 1` | public 필드. 접근자 없음 |

#### 커스텀 접근자

~~~kotlin
var name: String = ""
    get() = field.uppercase()
    set(value) { field = value.trim() }
~~~

- `field`는 실제 값을 담는 저장소(backing field)다. 접근자 안에서만 쓸 수 있다.
- 접근자에서 `field`를 한 번도 쓰지 않으면 저장소 자체가 만들어지지 않는다.
- setter의 가시성만 따로 줄일 수 있다: `private set`, `protected set`. getter의 가시성은 프로퍼티와 같아야 한다.

#### 프로퍼티로 할지 함수로 할지

| 프로퍼티(`val isEmpty`) | 함수(`fun load()`) |
| --- | --- |
| 상태처럼 읽힌다 | 동작처럼 읽힌다 |
| 계산이 가볍다 | 비용이 크거나 I/O가 있다 |
| 객체 상태가 같으면 결과도 같다 | 부작용이 있거나 매번 결과가 다르다 |
| 예외를 던지지 않는다 | 실패할 수 있다 |

#### 자주 쓰는 패턴

- 읽기는 공개, 변경은 내부에서만: `var count = 0` 아래 줄에 `private set`
- 내부는 가변, 밖으로는 읽기 전용: `private val _items = mutableListOf<Item>()` 와 `val items: List<Item> get() = _items`
- 위 패턴을 프로퍼티 하나로 쓰는 문법(명시적 backing field)이 Kotlin 2.4에서 정식이 됐다. 클래스 안에서는 MutableList로, 밖에서는 List로 보인다.

~~~kotlin
val items: List<Item>
    field = mutableListOf()
~~~

- 인터페이스에 프로퍼티 선언: `interface Named { val name: String }` 을 `class User(override val name: String) : Named`로 구현

#### Java에서 보이는 이름

| Kotlin | Java |
| --- | --- |
| `val name` | `getName()` |
| `var age` | `getAge()`, `setAge(int)` |
| `var isActive: Boolean` | `isActive()`, `setActive(boolean)` |

### 주의할 점

setter 내부에서 name = value를 쓰면 setter가 다시 호출되어 재귀 문제가 생길 수 있다. field를 사용한다.

### Android 실무에서는

ViewModel 내부의 상태를 외부에서 직접 수정하지 못하도록 캡슐화한다.

### 직접 써 보기

~~~kotlin
class Counter {
    var count: Int = 0
        ____
    val doubled: Int
        ____ = count * 2
    fun increment() { count++ }
}

class User {
    var name = ""
        set(value) {
            ____ = value.trim()
        }
}

fun main() {
    val counter = Counter()
    counter.increment()
    counter.increment()
    println("${counter.count} ${counter.doubled}")

    val user = User()
    user.name = "  Kim  "
    println("[${user.name}]")
}
~~~

<details><summary>빈칸 정답</summary>

1. `private set`
2. `get()`
3. `field`

</details>

### 확인 문제

**문제 1.** set(value) 안에서 field를 사용하는 이유는?

- 실제 저장값에 접근
- 클래스 생성
- null 검사

<details><summary>정답과 해설</summary>

**실제 저장값에 접근**

field는 backing field에 접근하며 접근자 재귀를 방지한다.

</details>

**문제 2.** val doubled: Int get() = count * 2 는 읽을 때마다 어떻게 되나?

- 매번 다시 계산한다
- 처음 한 번만 계산해 저장한다
- 컴파일할 때 계산한다

<details><summary>정답과 해설</summary>

**매번 다시 계산한다**

커스텀 getter만 있는 프로퍼티는 저장 공간이 없고 접근할 때마다 getter가 실행된다.

</details>

## 3. 가시성, lateinit, lazy

**한 줄 요약:** 기본 가시성은 public이고 package-private은 없다(대신 모듈 단위 internal). 늦은 초기화는 lateinit(직접 대입)과 by lazy(첫 접근 때 계산) 중에서 고른다.

~~~text
public / private / protected / internal · lateinit var · by lazy
~~~

### Java

~~~java
class Screen {
    private String title;
    private String label;
    void setup() {
        title = "Hello";
        if (label == null) label = "화면 제목";
        System.out.println(label);
    }
}
~~~

### Kotlin

~~~kotlin
class Screen {
    lateinit var title: String              // 나중에 대입, 타입은 non-null
    val label: String by lazy {             // 첫 접근 때 한 번만 계산
        println("label 계산")
        "화면: $title"
    }
    internal var debug = false              // 같은 모듈에서만 보임
    fun isReady() = ::title.isInitialized
}

fun main() {
    val screen = Screen()
    println(screen.isReady())
    screen.title = "Home"
    println(screen.label)     // 이때 lazy 블록 실행
    println(screen.label)     // 저장된 값 재사용
}
~~~

<details><summary>실행 결과</summary>

~~~text
false
label 계산
화면: Home
화면: Home
~~~

</details>

### 코드 따라가기

1. title은 선언만 된 상태라 isInitialized가 false
2. title에 값을 대입
3. label에 처음 접근하면 lazy 블록이 실행되고 결과가 저장됨
4. 두 번째 접근은 저장된 값을 그대로 반환

### 개념 정리

기본 가시성은 public이다. private은 선언 위치에 따른 제한, protected는 클래스와 하위 클래스, internal은 같은 모듈 범위다. lateinit은 non-null var의 초기화를 뒤로 미루며 초기화 전에 읽으면 예외가 발생한다. by lazy는 첫 접근 때 계산하고 결과를 캐시하는 프로퍼티 위임이다.

#### 가시성 수식어

| 수식어 | 클래스 멤버에 붙였을 때 | 최상위 선언에 붙였을 때 |
| --- | --- | --- |
| `public`(기본) | 어디서나 | 어디서나 |
| `internal` | 같은 모듈 | 같은 모듈 |
| `protected` | 그 클래스와 하위 클래스 | 쓸 수 없다 |
| `private` | 그 클래스 안 | 그 파일 안 |

- 모듈은 함께 컴파일되는 단위다(Gradle 모듈). Java의 package-private에 해당하는 것은 없다.
- `protected`는 Java와 달리 같은 패키지라고 해서 접근할 수 없다.
- 바깥 클래스는 중첩 클래스의 private 멤버를 볼 수 없다(Java와 반대).
- `internal`은 Java 코드에서는 public으로 보인다.

#### 늦은 초기화 방법 비교

| 항목 | `lateinit var` | `by lazy { }` | nullable `var x: T? = null` |
| --- | --- | --- | --- |
| val / var | var만 | val만 | var |
| 초기화 방식 | 코드에서 직접 대입 | 처음 읽을 때 람다 실행 | 직접 대입 |
| 타입 제한 | non-null 참조 타입만. Int, Boolean 등은 안 된다 | 없음 | 없음 |
| 초기화 전에 읽으면 | UninitializedPropertyAccessException | 해당 없음(읽는 순간 초기화) | null |
| 스레드 안전 | 없음 | 기본으로 동기화 | 없음 |
| 초기화 여부 확인 | `::x.isInitialized` | – | `x != null` |
| 전형적인 용도 | 주입받는 필드, onCreate에서 초기화하는 값 | 만드는 비용이 큰 객체 | 정말로 없을 수 있는 값 |

#### lazy 세부

- 모드: `lazy(LazyThreadSafetyMode.SYNCHRONIZED)`가 기본이다. 한 스레드에서만 쓰면 `NONE`으로 동기화 비용을 없앨 수 있다.
- 초기화 람다가 예외를 던지면 값이 저장되지 않고 다음에 읽을 때 다시 실행된다.
- 람다가 잡고 있는 객체(Context 등)는 lazy 객체가 살아 있는 동안 해제되지 않는다.

### 주의할 점

lateinit은 nullable 타입과 기본형에 사용할 수 없고 접근 전 초기화를 보장해야 한다. lazy는 Activity보다 View 수명이 짧은 Fragment 바인딩에는 수명을 고려해야 한다.

### Android 실무에서는

Activity에서 onCreate 이후 초기화되는 필드는 lateinit을 고려하되 Fragment View 참조는 onDestroyView에서 해제한다.

### 직접 써 보기

~~~kotlin
class Screen {
    ____ title: String
    val label: String ____ {
        println("label 계산")
        "화면: $title"
    }
    internal var debug = false
    fun isReady() = ::title.____
}

fun main() {
    val screen = Screen()
    println(screen.isReady())
    screen.title = "Home"
    println(screen.label)
    println(screen.label)
}
~~~

<details><summary>빈칸 정답</summary>

1. `lateinit var`
2. `by lazy`
3. `isInitialized`

</details>

### 확인 문제

**문제 1.** by lazy의 계산 시점은?

- 클래스 선언 시
- 첫 접근 시
- 매 접근 시

<details><summary>정답과 해설</summary>

**첫 접근 시**

기본 lazy는 첫 접근 시 계산하고 값을 보관한다.

</details>

**문제 2.** lateinit var를 초기화하기 전에 읽으면?

- 실행 중 예외가 발생한다
- 타입의 기본값이 반환된다
- 컴파일 오류가 난다

<details><summary>정답과 해설</summary>

**실행 중 예외가 발생한다**

lateinit은 컴파일러의 초기화 검사를 끄는 것이다. 초기화 전 접근은 실행 중 예외가 된다.

</details>

## 4. 중첩 클래스, inner, 객체 식

**한 줄 요약:** Java와 기본값이 반대다. Kotlin의 중첩 클래스는 기본이 static(바깥 참조 없음)이고, 바깥 인스턴스가 필요할 때만 inner를 붙인다.

~~~text
class Outer { class Nested · inner class Inner · this@Outer } · object : Type { ... }
~~~

### Java

~~~java
class Outer {
    private final String name;
    Outer(String name) { this.name = name; }
    static class Nested {            // static을 붙여야 바깥 참조가 없음
        String hello() { return "Nested"; }
    }
    class Inner {                    // 바깥 인스턴스를 암묵적으로 참조
        String hello() { return "Inner of " + Outer.this.name; }
    }
}
// 익명 클래스에서는 effectively final 지역 변수만 읽을 수 있다.
~~~

### Kotlin

~~~kotlin
class Outer(private val name: String) {
    class Nested {                         // Java의 static class
        fun hello() = "Nested"             // name에 접근할 수 없음
    }
    inner class Inner {                    // Java의 (non-static) 내부 클래스
        fun hello() = "Inner of ${this@Outer.name}"
    }
}

interface ClickListener { fun onClick(id: Int) }

fun main() {
    println(Outer.Nested().hello())
    println(Outer("A").Inner().hello())

    var clicks = 0
    val listener = object : ClickListener {   // 익명 클래스
        override fun onClick(id: Int) {
            clicks++                          // 바깥 var 수정 가능
        }
    }
    listener.onClick(1)
    listener.onClick(2)
    println(clicks)
}
~~~

<details><summary>실행 결과</summary>

~~~text
Nested
Inner of A
2
~~~

</details>

### 코드 따라가기

1. Nested는 Outer 인스턴스 없이 생성
2. Inner는 Outer("A") 인스턴스를 통해 생성하고 this@Outer로 바깥에 접근
3. object : ClickListener가 인터페이스를 구현한 일회용 객체를 생성
4. 객체 식이 바깥 지역 변수 clicks를 캡처해 수정

### 개념 정리

Java에서 static을 빼먹은 내부 클래스는 바깥 인스턴스를 붙잡아 Activity 누수의 단골 원인이었다. Kotlin의 중첩 클래스는 기본적으로 바깥 인스턴스를 참조하지 않는다. 바깥 멤버에 접근해야 하면 inner를 명시하고, 바깥 this는 this@Outer로 가리킨다. 익명 클래스는 object : 타입 { } 형태의 객체 식으로 쓰며, Java와 달리 바깥의 var 지역 변수도 수정할 수 있다.

#### 클래스 안에 선언할 수 있는 것

| 선언 | 바깥 인스턴스 참조 | Java 대응 |
| --- | --- | --- |
| `class Nested` | 없음 | static 중첩 클래스 |
| `inner class Inner` | 있음. `this@Outer`로 접근 | 내부 클래스 |
| `object`, `companion object` | 없음 | static 싱글턴 |
| `interface`, `enum class`, `data class` | 없음 | static 중첩 타입 |
| 함수 안의 지역 클래스 | 바깥 변수 캡처 | 지역 클래스 |
| 객체 식 `object : T { }` | 바깥 변수와 this 캡처 | 익명 클래스 |

#### 객체 식

- 여러 타입을 한 번에 구현할 수 있다: `object : Base(), Clickable, Closeable { }`
- Java 익명 클래스와 달리 바깥의 var 지역 변수를 읽고 바꿀 수 있다.
- 객체 식은 실행될 때마다 새 객체를 만든다. `object` 선언은 싱글턴이다.
- 메서드가 하나뿐인 인터페이스라면 람다가 더 짧다. 메서드가 둘 이상이거나 객체가 자기 상태를 가져야 할 때 객체 식을 쓴다.
- 람다 안의 `this`는 바깥 클래스이고, 객체 식 안의 `this`는 그 객체 자신이다. 리스너 안에서 자기 자신을 해제해야 하면 객체 식을 쓴다.

#### this 표기

| 표기 | 가리키는 것 |
| --- | --- |
| `this` | 가장 안쪽의 수신 객체 |
| `this@Outer` | 바깥 클래스 Outer의 인스턴스 |
| `this@apply` | apply 블록의 수신 객체(함수 이름이 라벨) |
| `super@Outer.f()` | 바깥 클래스의 상위 구현 |

#### 누수와의 관계

- inner class, 그리고 바깥 멤버를 쓰는 객체 식과 람다는 바깥 인스턴스를 붙잡는다.
- 이런 객체를 싱글턴, static 필드, 오래 도는 스레드에 넘기면 Activity가 해제되지 않는다.
- Kotlin의 중첩 클래스는 기본이 바깥 참조가 없는 쪽이라 Java보다 실수할 여지가 적다.

### 주의할 점

inner class와 객체 식은 바깥 인스턴스를 붙잡는다. Activity 안의 inner 콜백을 오래 사는 객체에 등록하면 누수된다. 메서드가 하나뿐인 인터페이스라면 객체 식보다 람다가 짧다.

### Android 실무에서는

RecyclerView의 ViewHolder는 중첩 클래스(바깥 참조 없음)로 두고, Adapter의 상태가 필요하면 생성자로 넘긴다.

### 직접 써 보기

~~~kotlin
class Outer(private val name: String) {
    class Nested {
        fun hello() = "Nested"
    }
    ____ Inner {
        fun hello() = "Inner of ${____.name}"
    }
}

interface ClickListener { fun onClick(id: Int) }

fun main() {
    println(Outer.Nested().hello())
    println(Outer("A").Inner().hello())

    var clicks = 0
    val listener = ____ ClickListener {
        override fun onClick(id: Int) {
            clicks++
        }
    }
    listener.onClick(1)
    listener.onClick(2)
    println(clicks)
}
~~~

<details><summary>빈칸 정답</summary>

1. `inner class`
2. `this@Outer`
3. `object :`

</details>

### 확인 문제

**문제 1.** Kotlin의 class A { class B } 에서 B는 A 인스턴스를 참조하는가?

- 아니다. Java의 static 중첩과 같다
- 그렇다. Java의 내부 클래스와 같다
- inner를 붙여도 참조하지 않는다

<details><summary>정답과 해설</summary>

**아니다. Java의 static 중첩과 같다**

Kotlin은 기본이 바깥 참조 없는 중첩 클래스다. 참조가 필요할 때만 inner를 붙인다.

</details>

**문제 2.** inner class 안에서 바깥 클래스의 인스턴스를 가리키는 표현은?

- this@Outer
- Outer.this
- super

<details><summary>정답과 해설</summary>

**this@Outer**

Kotlin은 라벨 문법을 쓴다. Java의 Outer.this가 this@Outer다.

</details>

## 종합 실습

읽기 전용 공개 count와 내부 increment()를 가진 Counter를 작성하세요.

<details><summary>예시 답안</summary>

~~~kotlin
class Counter {
    var count = 0
        private set
    fun increment() { count++ }
}
~~~

</details>

## 면접에서 설명해 보기

프로퍼티가 필드와 동일한가? 아니다. 접근자를 통해 노출되는 개념이며 backing field가 없을 수도 있다.

---

> fun main이 있는 예제는 Kotlin Playground에서 그대로 실행할 수 있습니다. Android 예제는 발췌 코드이며 Gradle 의존성과 import가 필요합니다.
