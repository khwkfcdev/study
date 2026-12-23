# 04강. 함수와 인자

> 함수 선언, 기본 인자와 이름 붙인 인자, 최상위 함수와 인자 검증까지 다룹니다.

[목차](../CURRICULUM.md) · [학습실 안내](../README.md)

## 1. fun, 반환 타입과 표현식 본문

**한 줄 요약:** 반환 타입은 뒤에 쓴다(fun f(a: Int): Int). 한 줄짜리는 = 식 으로 쓰고, void 대신 Unit이다.

~~~text
fun sum(a: Int, b: Int): Int { return a + b }
fun sum(a: Int, b: Int) = a + b
~~~

### Java

~~~java
static int sum(int a, int b) {
    return a + b;
}
static int multiply(int a, int b) {
    return a * b;
}
static void log(String message) {
    System.out.println(message);
}
~~~

### Kotlin

~~~kotlin
fun sum(a: Int, b: Int): Int {
    return a + b
}

fun multiply(a: Int, b: Int) = a * b   // 반환 타입 Int로 추론

fun log(message: String) {             // 반환 타입 Unit 생략
    println("[LOG] $message")
}

fun main() {
    println(sum(2, 3))
    println(multiply(2, 3))
    log("done")
}
~~~

<details><summary>실행 결과</summary>

~~~text
5
6
[LOG] done
~~~

</details>

### 코드 따라가기

1. 호출 시 인자와 타입 검사
2. 매개변수는 읽기 전용
3. 블록 본문에서 return 수행 또는 = 표현식 평가
4. Kotlin/JVM의 최상위 함수는 보통 파일 파사드의 static 메서드로 컴파일

### 개념 정리

fun은 함수 선언 키워드, 괄호는 매개변수 목록, 각 콜론 뒤는 타입이다. 괄호 뒤 콜론은 반환 타입이다. 중괄호를 쓰는 일반 함수는 값을 돌려주려면 return을 사용한다. = 뒤에 표현식을 쓰는 단일 표현식 본문에서는 표현식의 값이 반환되고 반환 타입을 추론할 수 있다. 반환할 값이 없는 함수의 타입은 Unit이다.

#### 선언 문법

`fun <T> 수신타입.이름(매개변수: 타입 = 기본값): 반환타입 { 본문 }` 형태에서 필요한 부분만 쓴다. 앞에는 `private`, `suspend`, `inline`, `infix`, `operator`, `override`, `tailrec` 같은 수식어가 올 수 있다.

#### 본문의 두 형태

| 항목 | 블록 본문 `{ }` | 식 본문 `= 식` |
| --- | --- | --- |
| return | 필요하다 | 쓰지 않는다 |
| 반환 타입 | 적어야 한다(Unit이면 생략 가능) | 추론된다 |
| 쓰는 경우 | 여러 문장 | 식 하나 |

- 흔한 실수: `fun f() = { 1 }`은 Int가 아니라 람다(`() -> Int`)를 반환한다. `=`와 중괄호를 함께 쓰지 않는다.

#### 반환 타입

| 타입 | 의미 |
| --- | --- |
| `Unit` | 돌려줄 값이 없다(Java의 void). 생략할 수 있다 |
| `Nothing` | 정상적으로 돌아오지 않는다(항상 예외) |
| `T?` | null일 수 있다 |
| `Pair<A, B>`, data class | 값 여러 개. 받는 쪽에서 `val (a, b) = f()`로 분해 |

#### 매개변수 규칙

- 타입을 생략할 수 없다.
- 항상 val이다. Java처럼 매개변수에 다시 대입할 수 없다. 바꿀 값은 지역 변수로 새로 선언한다.
- 전달 방식은 Java와 같다. 객체는 참조 값이 복사되므로 함수 안에서 객체의 내용을 바꾸면 호출한 쪽에도 보인다.

#### 이름 규칙

| 대상 | 규칙 | 예 |
| --- | --- | --- |
| 함수, 변수, 매개변수 | 소문자로 시작하는 카멜 표기 | `loadUser`, `itemCount` |
| 클래스, 인터페이스, object | 대문자로 시작 | `UserRepository` |
| `const val`, 최상위 불변 상수 | 대문자와 밑줄 | `MAX_COUNT` |
| 값을 반환하지 않는 @Composable | 대문자로 시작하는 명사 | `PhotoCard` |
| 외부에 숨기는 프로퍼티 | 밑줄로 시작 | `_uiState` |

#### 함수를 둘 수 있는 곳

- 최상위(파일에 바로), 클래스 멤버, 다른 함수 안(지역 함수), 확장 함수
- 프로그램 진입점은 `fun main()` 또는 `fun main(args: Array<String>)`다. 클래스로 감쌀 필요가 없다.
- `tailrec fun`은 꼬리 재귀를 컴파일러가 반복문으로 바꿔 스택이 쌓이지 않는다.

### 주의할 점

블록 본문에서 반환 타입이 Int라면 마지막 줄만 적는 것으로는 값이 반환되지 않는다. Unit 함수에서 return은 생략 가능하다.

### Android 실무에서는

기존 Java 유틸리티 클래스의 static 함수를 Kotlin 최상위 함수로 옮길 수 있다.

### 직접 써 보기

~~~kotlin
fun sum(a: Int, b: Int)____ {
    ____ a + b
}

fun multiply(a: Int, b: Int) ____ a * b

fun log(message: String) {
    println("[LOG] $message")
}

fun main() {
    println(sum(2, 3))
    println(multiply(2, 3))
    log("done")
}
~~~

<details><summary>빈칸 정답</summary>

1. `: Int`
2. `return`
3. `=`

</details>

### 확인 문제

**문제 1.** fun sum(a: Int,b: Int): Int { a+b }는?

- 정상
- 컴파일 오류
- 실행 중 예외

<details><summary>정답과 해설</summary>

**컴파일 오류**

블록 본문에서 Int 값을 반환하려면 return이 필요하다.

</details>

**문제 2.** fun greet() = println("hi") 의 반환 타입은?

- Unit
- String
- Nothing

<details><summary>정답과 해설</summary>

**Unit**

println의 결과 타입이 Unit이므로 식 본문 함수의 반환 타입도 Unit으로 추론된다.

</details>

**문제 3.** f()의 반환 타입은?

~~~kotlin
fun f() = { 1 }
~~~

- () -> Int
- Int
- Unit

<details><summary>정답과 해설</summary>

**() -> Int**

= 뒤의 중괄호는 블록이 아니라 람다다. 1을 돌려주려면 fun f() = 1로 쓴다.

</details>

## 2. 기본 인자, Named Argument, vararg

**한 줄 요약:** Java에서 오버로딩 여러 개로 하던 일을 기본 인자 하나로 한다. 호출할 때 이름 = 값 으로 순서와 상관없이 넘길 수 있다.

~~~text
fun greet(name: String = "Guest", count: Int = 1)
greet(count = 2) · vararg · *
~~~

### Java

~~~java
void greet(String name, int count) {
    for (int i = 0; i < count; i++) {
        System.out.println(name);
    }
}
void greet(int count) { greet("Guest", count); }
int total(int... numbers) {
    int sum = 0;
    for (int n : numbers) sum += n;
    return sum;
}
~~~

### Kotlin

~~~kotlin
fun greet(name: String = "Guest", count: Int = 1) {
    repeat(count) { println("Hello, $name") }
}

fun total(vararg numbers: Int): Int = numbers.sum()

fun main() {
    greet()                          // 기본값 둘 다 사용
    greet(count = 2)                 // name은 기본값
    greet(count = 1, name = "Kim")   // 순서 무관
    val nums = intArrayOf(1, 2, 3)
    println(total(*nums, 4))         // 배열을 펼치고 4 추가
}
~~~

<details><summary>실행 결과</summary>

~~~text
Hello, Guest
Hello, Guest
Hello, Guest
Hello, Kim
10
~~~

</details>

### 코드 따라가기

1. greet 호출에서 count만 2로 지정
2. name은 기본값 Guest 적용
3. repeat는 지정된 횟수만큼 람다 호출
4. spread는 배열을 개별 가변 인자로 전달

### 개념 정리

매개변수 뒤 = 초기값은 인자가 생략될 때 사용할 기본값이다. 호출 시 name = 값으로 인자 이름을 지정하면 의미가 명확해진다. vararg는 가변 개수의 인자를 받아 배열처럼 다룬다. 배열을 가변 인자로 펼칠 때 *가 spread 연산자다. JVM에서는 기본 인자 처리를 위한 보조 메서드 등이 생성될 수 있다.

#### 인자 전달 규칙

- 위치 인자는 앞에서부터 채워진다. 이름을 붙인 인자는 순서와 상관없다.
- 기본값이 있는 매개변수는 뒤쪽에 둔다. 앞에 두면 뒤의 필수 인자를 이름으로 넘겨야 한다. 마지막 람다 매개변수는 예외다.
- 기본값은 호출할 때마다 계산되는 식이다. 앞의 매개변수를 참조할 수 있다: `fun f(a: Int, b: Int = a * 2)`
- 재정의(override)하는 함수에서는 기본값을 다시 쓸 수 없고 상위 함수의 것을 따른다.
- 생성자와 data class의 `copy`에도 똑같이 적용된다.

#### Java에서 하던 방식과 비교

| Java | Kotlin |
| --- | --- |
| 인자 수가 다른 오버로드 여러 개 | 기본 인자 |
| Builder 패턴 | 이름 붙인 인자와 기본값 |
| `f(true, false)` 같은 뜻 모를 Boolean 인자 | `f(animate = true, force = false)` |

#### vararg

- `vararg items: T`는 함수 안에서 `Array<out T>`로 보인다. Int 같은 기본 타입이면 `IntArray`다.
- 함수당 하나만 쓸 수 있고 보통 마지막에 둔다.
- 이미 있는 배열은 `*`(spread)로 펼쳐 넘긴다: `f(*arr)`, `f(1, *arr, 2)`
- List는 배열로 바꿔서 펼친다: `f(*list.toTypedArray())`, Int 리스트는 `f(*list.toIntArray())`
- Java의 `String... args` 메서드도 같은 방식으로 호출한다.

#### Java에서 호출할 때

- Java에는 이름 붙인 인자가 없고 기본값도 쓸 수 없다. 모든 인자를 넘겨야 한다.
- `@JvmOverloads`를 붙이면 뒤쪽 인자부터 생략한 오버로드가 만들어진다.

### 주의할 점

Java에서 Kotlin 함수의 named argument를 호출할 수 없다. Java용 오버로드가 필요하면 @JvmOverloads 사용을 검토한다.

### Android 실무에서는

Compose의 padding, color, text 등 여러 설정을 named argument로 전달하면 읽기 쉽다.

### 직접 써 보기

~~~kotlin
fun greet(name: String = ____, count: Int = 1) {
    repeat(count) { println("Hello, $name") }
}

fun total(____ numbers: Int): Int = numbers.sum()

fun main() {
    greet()
    greet(____ = 2)
    greet(count = 1, name = "Kim")
    val nums = intArrayOf(1, 2, 3)
    println(total(____nums, 4))
}
~~~

<details><summary>빈칸 정답</summary>

1. `"Guest"`
2. `vararg`
3. `count`
4. `*`

</details>

### 확인 문제

**문제 1.** greet(count = 2)는 무엇을 출력할까?

- Guest 한 번
- Guest 두 번
- 컴파일 오류

<details><summary>정답과 해설</summary>

**Guest 두 번**

name은 기본값이고 count는 2로 지정된다.

</details>

**문제 2.** fun f(a: Int = 1, b: Int) 를 f(5)로 호출하면?

- b에 넣을 값이 없어 컴파일 오류
- a = 1, b = 5로 호출된다
- a = 5, b = 0으로 호출된다

<details><summary>정답과 해설</summary>

**b에 넣을 값이 없어 컴파일 오류**

위치 인자는 앞에서부터 채워진다. b만 넘기려면 f(b = 5)처럼 이름을 붙인다.

</details>

## 3. 오버로딩, Nothing, 중위 호출 (심화)

**한 줄 요약:** 절대 정상 반환하지 않는 함수의 반환 타입은 Nothing이다. 컴파일러는 그 뒤 코드가 실행되지 않는다는 것을 알고 타입 추론에 활용한다.

~~~text
fun parse(s: String) · Nothing · infix
~~~

### Java

~~~java
String describe(int n) { return "Int: " + n; }
String describe(String s) { return "String: " + s; }
String requireName(String name) {
    if (name == null) throw new IllegalStateException("이름 필요");
    return name;
}
~~~

### Kotlin

~~~kotlin
fun describe(n: Int) = "Int: $n"
fun describe(s: String) = "String: $s"

fun fail(message: String): Nothing =
    throw IllegalStateException(message)

fun requireName(name: String?): String =
    name ?: fail("이름 필요")      // fail은 반환하지 않으므로 결과 타입은 String

infix fun Int.plusTwice(other: Int) = this + other * 2

fun main() {
    println(describe(1))
    println(describe("a"))
    println(requireName("Kim"))
    val pair = "name" to "Kim"    // to도 infix 함수
    println(pair.first)
    println(1 plusTwice 3)
}
~~~

<details><summary>실행 결과</summary>

~~~text
Int: 1
String: a
Kim
name
7
~~~

</details>

### 코드 따라가기

1. 컴파일러가 인자 타입으로 오버로드를 선택
2. Elvis 오른쪽 fail은 정상 반환하지 않음
3. 따라서 결과는 String
4. to는 Pair를 만드는 infix 함수

### 개념 정리

오버로딩은 같은 함수 이름에 다른 매개변수 목록을 사용한다. 반환 타입만 바꿔서는 오버로딩할 수 없다. Nothing은 정상적으로 값을 반환하지 않는 표현식의 타입이다. throw나 정상 반환하지 않는 함수에서 사용된다. infix 함수는 멤버 또는 확장 함수이고 매개변수가 하나인 경우 중위 표기법으로 호출할 수 있다.

#### 특수한 타입

| 타입 | 가질 수 있는 값 | 쓰임 |
| --- | --- | --- |
| `Unit` | `Unit` 하나 | 돌려줄 것이 없는 함수 |
| `Nothing` | 없다 | throw, 항상 예외를 던지는 함수 |
| `Nothing?` | null 하나 | null 리터럴의 타입 |
| `Any` / `Any?` | 모든 값 | 최상위 타입 |

- Nothing은 모든 타입의 하위 타입이다. 그래서 `val x: String = TODO()`와 `val s = a ?: throw E()`가 컴파일된다.
- `emptyList()`의 타입이 `List<Nothing>`이라 어떤 리스트 타입 자리에도 넣을 수 있다.
- Nothing을 반환하는 함수 뒤의 코드는 도달할 수 없다고 판단된다. `val u = user ?: fail("없음")` 다음 줄에서 u는 non-null이다.
- 표준 함수: `TODO()`(NotImplementedError), `error("메시지")`(IllegalStateException).

#### 오버로드 규칙

- 컴파일할 때의 인자 타입으로 고른다. `f(Any)`와 `f(String)`이 있으면 `f("a")`는 String 쪽이 호출된다.
- 반환 타입만 다른 오버로드는 만들 수 없다.
- 기본 인자로 표현할 수 있으면 오버로드를 만들지 않는다.

#### infix 함수

- 조건: 멤버 함수나 확장 함수이고, 매개변수가 정확히 하나이며, vararg나 기본값이 아니어야 한다.
- 표준 라이브러리의 infix 함수: `to`, `until`, `downTo`, `step`, `and`, `or`, `xor`, `shl`, `shr`, `zip`
- 우선순위는 산술 연산자보다 낮다. `1 shl 2 + 3`은 `1 shl 5`로 계산된다.
- `to`처럼 읽었을 때 자연스러운 경우에만 만든다.

### 주의할 점

Nothing은 null이나 Unit과 다르다. 정상적으로 반환하는 값이 없음을 타입 체계에서 표현한다.

### Android 실무에서는

필수 환경 설정이 없을 때 명확한 예외로 실패하도록 처리한다.

### 직접 써 보기

~~~kotlin
fun describe(n: Int) = "Int: $n"
fun describe(s: String) = "String: $s"

fun fail(message: String): ____ =
    throw IllegalStateException(message)

fun requireName(name: String?): String =
    name ?: fail("이름 필요")

____ fun Int.plusTwice(other: Int) = this + other * 2

fun main() {
    println(describe(1))
    println(describe("a"))
    println(requireName("Kim"))
    val pair = "name" ____ "Kim"
    println(pair.first)
    println(1 plusTwice 3)
}
~~~

<details><summary>빈칸 정답</summary>

1. `Nothing`
2. `infix`
3. `to`

</details>

### 확인 문제

**문제 1.** Nothing 반환 함수는 정상적으로 값을 돌려줄 수 있나?

- 가능
- 불가능
- null만 돌려줄 수 있다

<details><summary>정답과 해설</summary>

**불가능**

Nothing은 정상 완료하는 값이 없는 타입이다.

</details>

**문제 2.** 표준 라이브러리 TODO() 함수의 반환 타입은?

- Nothing
- Unit
- Any

<details><summary>정답과 해설</summary>

**Nothing**

TODO()는 항상 예외를 던지므로 Nothing이다. 그래서 어떤 타입이 필요한 자리에든 임시로 써 둘 수 있다.

</details>

## 4. 최상위 함수, 지역 함수, require와 check

**한 줄 요약:** Java의 XxxUtils static 메서드는 클래스 없이 파일에 바로 쓰는 최상위 함수로 옮긴다. 인자와 상태 검증은 require, check 한 줄로 쓴다.

~~~text
fun 최상위() · fun 바깥() { fun 지역() } · require(조건) { 메시지 } · check(조건) · requireNotNull(값)
~~~

### Java

~~~java
public final class StringUtils {
    private StringUtils() {}
    public static String maskEmail(String email) {
        if (!email.contains("@")) {
            throw new IllegalArgumentException("이메일 형식이 아님: " + email);
        }
        String[] parts = email.split("@");
        return parts[0].substring(0, 2) + "***@" + parts[1];
    }
}
// Java에서 Kotlin 최상위 함수 호출: StringUtilsKt.maskEmail("a@b.c")
~~~

### Kotlin

~~~kotlin
// StringUtils.kt: 클래스 없이 파일에 바로 선언
fun maskEmail(email: String): String {
    require(email.contains("@")) { "이메일 형식이 아님: $email" }
    val (id, domain) = email.split("@")
    return id.take(2) + "***@" + domain
}

fun register(name: String?, age: Int): String {
    fun validate(value: Int, label: String) {      // 지역 함수
        require(value >= 0) { "$label 값은 음수일 수 없다" }
    }
    validate(age, "age")
    val safeName = requireNotNull(name) { "name 필수" }   // String으로 좁혀짐
    return "$safeName($age)"
}

fun main() {
    println(maskEmail("kotlin@example.com"))
    println(register("Kim", 30))
    try {
        register("Lee", -1)
    } catch (e: IllegalArgumentException) {
        println(e.message)
    }
}
~~~

<details><summary>실행 결과</summary>

~~~text
ko***@example.com
Kim(30)
age 값은 음수일 수 없다
~~~

</details>

### 코드 따라가기

1. maskEmail이 호출되면 require가 먼저 조건을 검사
2. 조건이 거짓이면 람다의 메시지로 IllegalArgumentException 발생
3. validate는 register 안에서만 보이는 지역 함수
4. requireNotNull이 null이 아님을 확인하고 String 타입 값을 반환
5. 음수 나이는 예외가 되어 catch에서 메시지 출력

### 개념 정리

Kotlin은 함수를 클래스 안에 넣도록 강제하지 않는다. 파일에 바로 선언한 최상위 함수는 JVM에서 '파일명Kt' 클래스의 static 메서드로 컴파일된다. 함수 안에 선언한 지역 함수는 바깥 함수의 매개변수와 지역 변수에 접근할 수 있어 반복되는 검증 로직을 묶기 좋다. require는 인자가 잘못됐을 때 IllegalArgumentException을, check는 객체 상태가 잘못됐을 때 IllegalStateException을 던진다. requireNotNull과 checkNotNull은 검사와 동시에 non-null 값을 돌려준다.

#### 함수를 둘 수 있는 위치

| 위치 | Kotlin에서 호출 | Java에서 호출 |
| --- | --- | --- |
| 최상위(Foo.kt) | `f()` | `FooKt.f()` |
| 확장 함수 | `x.f()` | `FooKt.f(x)` |
| 클래스 멤버 | `obj.f()` | `obj.f()` |
| companion object | `Foo.f()` | `Foo.Companion.f()` |
| object | `Foo.f()` | `Foo.INSTANCE.f()` |
| 지역 함수 | 선언한 함수 안에서만 | – |

- 최상위 선언의 `private`은 그 파일 안에서만 보인다는 뜻이다.
- 최상위에는 프로퍼티와 상수도 둘 수 있다: `const val TIMEOUT = 30`
- private 생성자와 static 메서드만 있는 유틸 클래스는 만들지 않는다.

#### 검증 함수

| 함수 | 실패할 때 던지는 예외 | 용도 |
| --- | --- | --- |
| `require(조건) { 메시지 }` | IllegalArgumentException | 인자 검증 |
| `requireNotNull(x) { 메시지 }` | IllegalArgumentException | 인자가 null이 아님을 확인하고 값 반환 |
| `check(조건) { 메시지 }` | IllegalStateException | 객체 상태 검증 |
| `checkNotNull(x) { 메시지 }` | IllegalStateException | 상태 값이 null이 아님을 확인 |
| `error(메시지)` | IllegalStateException | 올 수 없는 분기 |
| `TODO(메시지)` | NotImplementedError | 아직 구현하지 않은 자리 |

- 검사를 통과하면 스마트 캐스트가 된다. `require(x is String)` 뒤에서 x는 String이고, `requireNotNull(x)` 뒤에서 x는 non-null이다.
- 메시지는 람다라서 실패했을 때만 만들어진다.

#### 지역 함수

- 바깥 함수의 매개변수와 지역 변수를 그대로 쓸 수 있다.
- 한 함수 안에서만 반복되는 로직을 묶을 때 쓴다. 다른 곳에서도 쓰게 되면 private 함수로 꺼낸다.

### 주의할 점

최상위 함수에 너무 일반적인 이름을 붙이면 프로젝트 전체 자동완성에 섞인다. 특정 타입에 붙는 동작이면 확장 함수로, 한 파일에서만 쓰면 private으로 둔다. require의 메시지는 람다라서 실패할 때만 계산된다.

### Android 실무에서는

Fragment의 requireContext(), requireArguments()가 같은 관례다. 필수 Intent extra는 val id = requireNotNull(intent.getStringExtra("id")) { "id 누락" } 으로 받는다.

### 직접 써 보기

~~~kotlin
fun maskEmail(email: String): String {
    ____(email.contains("@")) { "이메일 형식이 아님: $email" }
    val ____ = email.split("@")
    return id.take(2) + "***@" + domain
}

fun register(name: String?, age: Int): String {
    fun validate(value: Int, label: String) {
        require(value >= 0) { "$label 값은 음수일 수 없다" }
    }
    validate(age, "age")
    val safeName = ____(name) { "name 필수" }
    return "$safeName($age)"
}

fun main() {
    println(maskEmail("kotlin@example.com"))
    println(register("Kim", 30))
    try {
        register("Lee", -1)
    } catch (e: IllegalArgumentException) {
        println(e.message)
    }
}
~~~

<details><summary>빈칸 정답</summary>

1. `require`
2. `(id, domain)`
3. `requireNotNull`

</details>

### 확인 문제

**문제 1.** require(false) { "x" } 가 던지는 예외는?

- IllegalArgumentException
- IllegalStateException
- NullPointerException

<details><summary>정답과 해설</summary>

**IllegalArgumentException**

require는 인자 검증용이라 IllegalArgumentException, check는 상태 검증용이라 IllegalStateException을 던진다.

</details>

**문제 2.** Utils.kt 파일에 최상위 함수 fun hello()를 선언했다. Java에서 호출하는 코드는?

- UtilsKt.hello()
- Utils.hello()
- new Utils().hello()

<details><summary>정답과 해설</summary>

**UtilsKt.hello()**

최상위 함수는 '파일명Kt' 클래스의 static 메서드가 된다. 파일 맨 위에 @file:JvmName("Utils")를 쓰면 이름을 바꿀 수 있다.

</details>

## 종합 실습

기본 timeout 값을 갖는 API 요청 함수와 가변 인자 합계 함수를 만들어 보세요.

<details><summary>예시 답안</summary>

~~~kotlin
fun request(path: String, timeout: Int = 30) =
    "$path (timeout=$timeout)"
fun sum(vararg values: Int): Int = values.sum()
println(sum(1, 2, 3))
~~~

</details>

## 면접에서 설명해 보기

블록 본문과 표현식 본문의 반환 타입 추론 차이를 설명해 보세요.

---

> fun main이 있는 예제는 Kotlin Playground에서 그대로 실행할 수 있습니다. Android 예제는 발췌 코드이며 Gradle 의존성과 import가 필요합니다.
