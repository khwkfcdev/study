# 10강. 확장 함수와 수신 객체

> 기존 클래스를 고치지 않고 함수와 프로퍼티를 덧붙이는 방법과 DSL의 기반 문법을 익힙니다.

[목차](../CURRICULUM.md) · [학습실 안내](../README.md)

## 1. extension function과 receiver

**한 줄 요약:** StringUtils.shout(text) 같은 유틸 호출을 text.shout()으로 바꾼다. 실제로는 수신 객체를 첫 인자로 받는 static 함수다.

~~~text
fun String.shout(): String = this.uppercase() · this
~~~

### Java

~~~java
static String shout(String receiver) {
    return receiver.toUpperCase(Locale.ROOT) + "!";
}
String text = "hello";
System.out.println(shout(text));
~~~

### Kotlin

~~~kotlin
fun String.shout(): String = this.uppercase() + "!"

fun List<Int>.secondOrNull(): Int? = if (size >= 2) this[1] else null

open class Shape
class Circle : Shape()
fun Shape.name() = "Shape"
fun Circle.name() = "Circle"

fun main() {
    println("hello".shout())
    println(listOf(1, 2, 3).secondOrNull())
    println(emptyList<Int>().secondOrNull())
    val shape: Shape = Circle()
    println(shape.name())      // 변수의 선언 타입 기준으로 결정
}
~~~

<details><summary>실행 결과</summary>

~~~text
HELLO!
2
null
Shape
~~~

</details>

### 코드 따라가기

1. String.shout에서 String이 수신 객체 타입, this가 호출 대상
2. List<Int>처럼 타입 인자가 정해진 타입에도 확장 가능
3. 확장 함수는 변수의 선언 타입으로 컴파일할 때 결정됨
4. shape는 Shape로 선언됐으므로 Shape.name()이 호출됨

### 개념 정리

함수 이름 앞에 타입과 점을 붙이면 확장 함수를 선언한다. 앞의 타입은 수신 객체(receiver) 타입이다. 확장 함수 안의 this는 수신 객체를 가리킨다. 실제 클래스에 멤버를 추가하거나 상속하는 것은 아니며 Kotlin/JVM은 일반적으로 receiver를 첫 인자로 받는 static 메서드로 컴파일한다.

#### 선언 문법

- `fun 수신타입.이름(인자): 반환타입`. 본문에서 `this`는 호출 대상이고 생략할 수 있다.
- 제네릭 타입에 붙일 수 있다: `fun <T> List<T>.second(): T = this[1]`
- nullable 타입에 붙일 수 있다: `fun String?.orDash(): String = this ?: "-"`
- companion에도 붙일 수 있다: `fun User.Companion.guest() = User("guest")`

#### 호출이 정해지는 규칙

| 상황 | 결과 |
| --- | --- |
| 같은 시그니처의 멤버 함수가 있다 | 멤버가 호출된다. 확장은 무시된다 |
| 상위 타입과 하위 타입에 같은 확장이 있다 | 변수의 선언 타입으로 정한다(컴파일 시점) |
| 여러 패키지에 같은 이름의 확장이 있다 | import한 것. 겹치면 `import a.f as g`로 이름을 바꾼다 |
| 클래스의 private, protected 멤버 | 접근할 수 없다. 확장은 클래스 밖의 함수다 |

#### 두는 위치

- 보통 파일 최상위에 둔다. 관례적으로 `StringExt.kt`, `ViewExt.kt`처럼 수신 타입별로 모은다.
- 한 파일에서만 쓰면 `private fun`으로 선언한다.
- 클래스 안에 선언하면 그 클래스 안에서만 쓸 수 있는 확장이 된다.

#### Java에서

`fun String.shout()`이 StringExt.kt에 있으면 Java에서는 `StringExtKt.shout("hello")`다. 수신 객체를 첫 인자로 받는 static 메서드다.

#### 이미 쓰고 있는 확장

- 표준 라이브러리 대부분이 확장이다: `String.isBlank()`, `Iterable<T>.map { }`, `File.readText()`
- Android KTX: `view.isVisible`, `bundleOf("id" to 1)`, `prefs.edit { putString(k, v) }`, `context.getSystemService<T>()`, `"https://...".toUri()`

#### 만드는 기준

- 수신 타입의 일반적인 동작일 때 만든다. `String.toUser()`처럼 도메인 로직을 범용 타입에 붙이면 String을 쓰는 모든 곳의 자동완성에 나온다.
- Java의 static 유틸 클래스(`StringUtils`, `ViewUtils`)가 확장 함수의 후보다.

### 주의할 점

확장 함수는 기본적으로 선언된 타입 기준으로 정적으로 해결되며 동일한 시그니처의 실제 멤버 함수가 우선한다.

### Android 실무에서는

fun View.hide() { visibility = View.GONE }처럼 UI 보조 함수를 만들되 지나친 확장 남용은 피한다.

### 직접 써 보기

~~~kotlin
fun ____.shout(): String = ____.uppercase() + "!"

fun ____.secondOrNull(): Int? = if (size >= 2) this[1] else null

open class Shape
class Circle : Shape()
fun Shape.name() = "Shape"
fun Circle.name() = "Circle"

fun main() {
    println("hello".shout())
    println(listOf(1, 2, 3).secondOrNull())
    println(emptyList<Int>().secondOrNull())
    val shape: Shape = Circle()
    println(shape.name())
}
~~~

<details><summary>빈칸 정답</summary>

1. `String`
2. `this`
3. `List<Int>`

</details>

### 확인 문제

**문제 1.** 확장 함수는 원본 클래스의 private 필드에 접근할 수 있는가?

- 예
- 일반적으로 아니오
- 같은 패키지에 있으면 접근할 수 있다

<details><summary>정답과 해설</summary>

**일반적으로 아니오**

외부에서 선언한 확장 함수는 원본 클래스에 실제 멤버를 추가하지 않는다.

</details>

**문제 2.** 위 코드에서 val shape: Shape = Circle() 일 때 shape.name()의 결과는?

- Shape
- Circle
- 컴파일 오류

<details><summary>정답과 해설</summary>

**Shape**

확장 함수는 재정의(동적 디스패치) 대상이 아니다. 실제 객체가 아니라 변수의 선언 타입으로 고른다.

</details>

**문제 3.** 출력은?

~~~kotlin
class C { fun hi() = "멤버" }
fun C.hi() = "확장"

fun main() { println(C().hi()) }
~~~

- 멤버
- 확장
- 컴파일 오류

<details><summary>정답과 해설</summary>

**멤버**

시그니처가 같으면 항상 멤버 함수가 이긴다. 확장은 경고와 함께 무시된다.

</details>

## 2. 확장 프로퍼티와 nullable receiver

**한 줄 요약:** 확장은 프로퍼티로도 만들 수 있지만 값을 저장할 수는 없다(getter 계산만 가능). 수신 타입을 String?로 하면 null에도 호출할 수 있다.

~~~text
val String.lastChar: Char get() = this[lastIndex] · fun String?.orUnknown()
~~~

### Java

~~~java
static char lastChar(String s) {
    return s.charAt(s.length() - 1);
}
static String orUnknown(String s) {
    return s == null ? "Unknown" : s;
}
~~~

### Kotlin

~~~kotlin
val String.lastChar: Char
    get() = this[lastIndex]

val Int.dpLabel: String
    get() = "${this}dp"

fun String?.orUnknown(): String = this ?: "Unknown"

fun main() {
    println("Kotlin".lastChar)
    println(16.dpLabel)
    val name: String? = null
    println(name.orUnknown())      // ?. 없이 호출 가능
    println("Kim".orUnknown())
}
~~~

<details><summary>실행 결과</summary>

~~~text
n
16dp
Unknown
Kim
~~~

</details>

### 코드 따라가기

1. getter가 호출될 때 수신 문자열 읽기
2. 인덱스로 마지막 문자 반환
3. nullable receiver는 null을 그대로 받음
4. Elvis로 대체값 제공

### 개념 정리

확장 프로퍼티는 수신 객체에 대한 계산형 프로퍼티를 제공한다. 원본 인스턴스에 backing field를 추가할 수 없으므로 값을 저장하지 않는다. 수신 타입에 ?를 붙이면 null receiver에서도 확장 함수 호출이 가능하다.

#### 규칙

- 확장 프로퍼티는 저장소가 없다. 초기화식을 쓸 수 없고 getter(var면 setter까지)로만 정의한다.

~~~kotlin
val String.lastChar: Char
    get() = this[lastIndex]

var View.visible: Boolean          // View에 이미 있는 isShown 같은 이름은 멤버가 우선해 가려진다
    get() = visibility == View.VISIBLE
    set(value) { visibility = if (value) View.VISIBLE else View.GONE }
~~~

- 값을 객체에 붙여 저장해야 한다면 확장으로는 할 수 없다.
- 제네릭도 된다: `val <T> List<T>.penultimate: T get() = this[size - 2]`

#### nullable 수신 타입

| 선언 | null 값에 호출 | 함수 안의 this |
| --- | --- | --- |
| `fun String.f()` | `s?.f()`로 써야 한다 | `String` |
| `fun String?.f()` | `s.f()`로 쓸 수 있다 | `String?`. null 처리를 직접 해야 한다 |

- 표준 라이브러리의 예: `isNullOrEmpty()`, `isNullOrBlank()`, `orEmpty()`(String, List, Map), `toString()`(Any?)
- 그래서 `s?.orEmpty()`가 아니라 `s.orEmpty()`로 쓴다.

#### 프로퍼티와 함수 중에서

- 값을 계산만 하고 가벼우면 프로퍼티(`view.isVisible`, `list.lastIndex`).
- 인자가 필요하거나 무거운 작업이면 함수(`file.readText()`).

#### 자주 만드는 것

- 단위 변환: `val Int.dp: Int get() = (this * Resources.getSystem().displayMetrics.density).toInt()`
- 표시용 값: `val User.displayName: String get() = nickname ?: name`

#### 시간 단위에서 보는 확장 프로퍼티

| 코드 | 의미 |
| --- | --- |
| `5.seconds`, `300.milliseconds` | `Duration` 값. `delay(300.milliseconds)`처럼 쓴다 |
| `duration.inWholeMinutes` | 정수 분으로 변환 |
| `measureTime { }` | 블록이 걸린 시간 |
| `java.time.Instant`, `LocalDate` | 시각과 날짜. Java와 같은 클래스를 그대로 쓴다 |

- `5.seconds`는 `import kotlin.time.Duration.Companion.seconds`가 있어야 보인다. 숫자만 쓰는 것보다 단위가 드러나 실수가 적다.

### 주의할 점

빈 문자열의 lastIndex는 -1이므로 lastChar 접근은 예외가 될 수 있다. 안전한 lastOrNull()을 고려한다.

### Android 실무에서는

String?의 표시 값을 일관되게 처리하는 UI 포맷 함수에 활용한다.

### 직접 써 보기

~~~kotlin
val ____.lastChar: Char
    ____ = this[lastIndex]

val Int.dpLabel: String
    get() = "${this}dp"

fun ____.orUnknown(): String = this ?: "Unknown"

fun main() {
    println("Kotlin".lastChar)
    println(16.dpLabel)
    val name: String? = null
    println(name.orUnknown())
    println("Kim".orUnknown())
}
~~~

<details><summary>빈칸 정답</summary>

1. `String`
2. `get()`
3. `String?`

</details>

### 확인 문제

**문제 1.** 확장 프로퍼티에 자체 backing field를 만들 수 있나?

- 가능
- 불가능
- val일 때만 가능하다

<details><summary>정답과 해설</summary>

**불가능**

원본 클래스 내부 저장 공간을 추가하는 기능이 아니다.

</details>

**문제 2.** fun String?.orUnknown() 을 null 값에 name.orUnknown() 으로 호출하면?

- 함수가 실행되고 그 안에서 this가 null이다
- NullPointerException이 발생한다
- 컴파일 오류가 난다

<details><summary>정답과 해설</summary>

**함수가 실행되고 그 안에서 this가 null이다**

수신 타입이 nullable인 확장 함수는 null에 대해서도 호출된다. isNullOrEmpty()가 같은 방식이다.

</details>

## 3. 수신 객체 지정 람다와 DSL (심화)

**한 줄 요약:** T.() -> Unit 타입의 람다 안에서는 this가 T다. apply, buildString, Compose와 Gradle의 중괄호 블록이 모두 이 문법으로 만들어져 있다.

~~~text
block: StringBuilder.() -> Unit · buildString { append(...) } · fun request(block: Request.() -> Unit)
~~~

### Java

~~~java
// 메서드 체이닝 빌더 패턴으로 구현하던 것
Request req = new Request.Builder()
    .url("https://example.com/photos")
    .header("Accept", "application/json")
    .build();

StringBuilder sb = new StringBuilder();
sb.append("a");
sb.append(1 + 1);
String text = sb.toString();
~~~

### Kotlin

~~~kotlin
class Request {
    var url = ""
    private val headers = mutableMapOf<String, String>()
    fun header(name: String, value: String) { headers[name] = value }
    override fun toString() = "GET $url $headers"
}

// 수신 객체 지정 람다를 받는 빌더 함수
fun request(block: Request.() -> Unit): Request {
    val req = Request()
    req.block()               // 람다 안의 this = req
    return req
}

fun main() {
    val req = request {
        url = "https://example.com/photos"     // this.url
        header("Accept", "application/json")   // this.header(...)
    }
    println(req)

    val text = buildString {                   // StringBuilder.() -> Unit
        append("a")
        append(1 + 1)
    }
    println(text)
}
~~~

<details><summary>실행 결과</summary>

~~~text
GET https://example.com/photos {Accept=application/json}
a2
~~~

</details>

### 코드 따라가기

1. request 함수가 Request 인스턴스를 생성
2. req.block()으로 req를 수신 객체로 삼아 람다를 실행
3. 람다 안의 url, header는 this.url, this.header
4. buildString은 StringBuilder를 만들어 람다를 실행한 뒤 toString을 반환

### 개념 정리

함수 타입 앞에 수신 타입을 붙인 T.() -> R을 수신 객체 지정 함수 타입이라고 한다. 이 타입의 람다 본문에서는 T의 멤버를 this 없이 호출할 수 있다. 확장 함수가 이름 있는 함수에 수신 객체를 붙인 것이라면, 이것은 람다에 수신 객체를 붙인 것이다. 호출하는 쪽은 객체를 만들고 그 객체 위에서 람다를 실행한다(obj.block()). 중괄호 안에 설정 함수를 나열하는 선언형 코드(DSL)가 이 방식으로 동작한다.

#### 두 함수 타입 비교

| 타입 | 람다 안에서 객체 | 호출하는 쪽 | 쓰는 함수 |
| --- | --- | --- | --- |
| `(T) -> R` | `it` | `block(obj)` | let, also, map, filter |
| `T.() -> R` | `this`(생략 가능) | `obj.block()` | apply, run, with, buildString |

#### 표준 라이브러리와 라이브러리의 수신 객체 람다

| 함수 | 블록 안의 this |
| --- | --- |
| `apply { }`, `run { }`, `with(x) { }` | 대상 객체 |
| `buildString { }` | StringBuilder |
| `buildList { }`, `buildMap { }` | MutableList, MutableMap |
| `sequence { }` | SequenceScope. `yield()`를 쓸 수 있다 |
| `flow { }` | FlowCollector. `emit()`을 쓸 수 있다 |
| `launch { }`, `coroutineScope { }` | CoroutineScope. `launch`, `async`를 쓸 수 있다 |
| `LazyColumn { }` | LazyListScope. `item`, `items`를 쓸 수 있다 |

- 블록 안에서만 쓸 수 있는 함수가 있는 이유가 이것이다. 그 함수들은 수신 객체의 멤버이거나 수신 타입의 확장이다.

#### DSL을 만드는 재료

- 수신 객체 지정 람다, 확장 함수, 마지막 람다를 괄호 밖에 쓰는 문법, infix 함수, 연산자 오버로딩(`invoke`, `unaryPlus`)
- `@DslMarker` 어노테이션은 중첩된 블록에서 바깥 수신 객체의 멤버가 실수로 호출되는 것을 막는다.

#### Gradle Kotlin DSL 읽기

~~~kotlin
android {                      // Project.android(block: ApplicationExtension.() -> Unit)
    defaultConfig {            // this = ApplicationExtension
        minSdk = 24            // this = DefaultConfig, 프로퍼티 대입
    }
}
dependencies {
    implementation("androidx.core:core-ktx:1.13.1")   // DependencyHandlerScope의 확장 함수
}
~~~

### 주의할 점

수신 객체 람다를 중첩하면 this가 여러 개 겹쳐 어느 객체의 멤버인지 헷갈린다. 바깥 것을 쓸 때는 this@request처럼 라벨을 붙인다. 단순 콜백에는 일반 (T) -> Unit과 it이 더 읽기 쉽다.

### Android 실무에서는

LazyColumn { items(list) { ... } }, NavHost { composable(...) { ... } }, build.gradle.kts의 android { defaultConfig { ... } } 가 모두 수신 객체 지정 람다다. 블록 안에서 쓸 수 있는 함수가 블록 밖과 다른 이유가 이것이다.

### 직접 써 보기

~~~kotlin
class Request {
    var url = ""
    private val headers = mutableMapOf<String, String>()
    fun header(name: String, value: String) { headers[name] = value }
    override fun toString() = "GET $url $headers"
}

fun request(block: ____): Request {
    val req = Request()
    ____
    return req
}

fun main() {
    val req = request {
        url = "https://example.com/photos"
        header("Accept", "application/json")
    }
    println(req)

    val text = ____ {
        append("a")
        append(1 + 1)
    }
    println(text)
}
~~~

<details><summary>빈칸 정답</summary>

1. `Request.() -> Unit`
2. `req.block()`
3. `buildString`

</details>

### 확인 문제

**문제 1.** block: StringBuilder.() -> Unit 타입의 람다 안에서 append("x")를 this 없이 호출할 수 있는 이유는?

- 람다의 this가 StringBuilder라서
- append가 최상위에 선언된 함수라서
- it이 자동으로 생략돼서

<details><summary>정답과 해설</summary>

**람다의 this가 StringBuilder라서**

수신 객체 지정 람다 안에서는 수신 타입의 멤버를 this 없이 쓸 수 있다.

</details>

**문제 2.** (Request) -> Unit 과 Request.() -> Unit 의 차이는?

- 앞은 it으로, 뒤는 this로 Request에 접근한다
- 앞은 값을 반환할 수 있고 뒤는 못 한다
- 표기만 다르고 완전히 같은 타입이다

<details><summary>정답과 해설</summary>

**앞은 it으로, 뒤는 this로 Request에 접근한다**

인자로 받으면 it(또는 이름 붙인 매개변수), 수신 객체로 받으면 this다.

</details>

## 종합 실습

View 표시/숨김 확장과 nullable 문자열 표시용 확장 함수를 작성하세요.

<details><summary>예시 답안</summary>

~~~kotlin
fun String?.displayName(): String = this ?: "Unknown"
// Android View 확장
fun View.hide() { visibility = View.GONE }
~~~

</details>

## 면접에서 설명해 보기

확장 함수가 동적 디스패치되는 멤버 함수와 어떻게 다른가?

---

> fun main이 있는 예제는 Kotlin Playground에서 그대로 실행할 수 있습니다. Android 예제는 발췌 코드이며 Gradle 의존성과 import가 필요합니다.
