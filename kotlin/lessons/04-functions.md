# 04강. 함수와 인자

> 함수 선언부터 기본 인자, named argument, vararg, Unit과 Nothing을 배웁니다.

[목차](../CURRICULUM.md) · [학습실 안내](../README.md)

## 1. fun, 반환 타입과 표현식 본문

### 문법 해부

~~~kotlin
fun sum(a: Int, b: Int): Int { return a + b }
fun sum(a: Int, b: Int) = a + b
~~~

### 왜 그렇게 동작할까?

fun은 함수 선언 키워드, 괄호는 매개변수 목록, 각 콜론 뒤는 타입이다. 괄호 뒤 콜론은 반환 타입이다. 중괄호를 쓰는 일반 함수는 값을 돌려주려면 return을 사용한다. = 뒤에 표현식을 쓰는 단일 표현식 본문에서는 표현식의 값이 반환되고 반환 타입을 추론할 수 있다. 반환할 값이 없는 함수의 타입은 Unit이다.

### Kotlin 예제

~~~kotlin
fun sum(a: Int, b: Int): Int {
    return a + b
}
fun multiply(a: Int, b: Int) = a * b
fun log(message: String): Unit {
    println(message)
}
~~~

### Java 비교 (개념 또는 실무 대응 예시)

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

### 실행 순서와 내부 동작

1. 호출 시 인자와 타입 검사
2. 매개변수는 읽기 전용
3. 블록 본문에서 return 수행 또는 = 표현식 평가
4. Kotlin/JVM의 최상위 함수는 보통 파일 파사드의 static 메서드로 컴파일

<details>
<summary>코드 속 기호와 키워드 (8개)</summary>

- **:**: 변수·매개변수·반환 타입을 명시하거나 상위 타입과 타입 상한을 지정한다.
  ~~~kotlin
  val n: Int = 10
  ~~~

- **=**: 초기화·대입 또는 표현식 본문에 쓰인다. == 비교 연산자와 다르다.
  ~~~kotlin
  fun sum() = 1 + 2
  ~~~

- **()**: 함수 호출 인자 목록·매개변수 목록 또는 연산 그룹을 표현한다.
  ~~~kotlin
  println(10)
  ~~~

- **{}**: 블록, 람다, 클래스 본문 등의 범위를 표시한다. 모든 블록이 마지막 표현식을 반환하는 것은 아니다.
  ~~~kotlin
  if (ok) { 1 } else { 0 }
  ~~~

- **+, -, *, /, %**: 덧셈·뺄셈·곱셈·나눗셈·나머지. Int끼리 나누면 정수 몫을 얻는다.
  ~~~kotlin
  n % 2 == 0
  ~~~

- **return / return@label**: 함수를 종료하여 값을 반환하거나 지정한 라벨의 람다 실행을 종료한다.
  ~~~kotlin
  return@forEach
  ~~~

- **fun**: 함수를 선언한다. 매개변수 이름과 타입, 반환 타입을 지정할 수 있다.
  ~~~kotlin
  fun sum(a: Int): Int = a + 1
  ~~~

- **Unit**: 의미 있는 반환값이 없는 함수의 결과 타입. 유일한 Unit 객체가 존재한다.
  ~~~kotlin
  fun log(): Unit
  ~~~

</details>

### 주의할 점

블록 본문에서 반환 타입이 Int라면 마지막 줄만 적는 것으로는 값이 반환되지 않는다. Unit 함수에서 return은 생략 가능하다.

### Android 실무

기존 Java 유틸리티 클래스의 static 함수를 Kotlin 최상위 함수로 옮길 수 있다.

### 이해도 확인

fun sum(a: Int,b: Int): Int { a+b }는?

- A. 정상
- B. 컴파일 오류

<details><summary>정답과 해설</summary>

**정답: B. 컴파일 오류**

블록 본문에서 Int 값을 반환하려면 return이 필요하다.

</details>

## 2. 기본 인자, Named Argument, vararg

### 문법 해부

~~~kotlin
fun greet(name: String = "Guest", count: Int = 1)
greet(count = 2) · vararg · *
~~~

### 왜 그렇게 동작할까?

매개변수 뒤 = 초기값은 인자가 생략될 때 사용할 기본값이다. 호출 시 name = 값으로 인자 이름을 지정하면 의미가 명확해진다. vararg는 가변 개수의 인자를 받아 배열처럼 다룬다. 배열을 가변 인자로 펼칠 때 *가 spread 연산자다. JVM에서는 기본 인자 처리를 위한 보조 메서드 등이 생성될 수 있다.

### Kotlin 예제

~~~kotlin
fun greet(name: String = "Guest", count: Int = 1) {
    repeat(count) { println(name) }
}
greet(count = 2)
fun total(vararg numbers: Int): Int = numbers.sum()
val nums = intArrayOf(1, 2, 3)
println(total(*nums)) // 6
~~~

### Java 비교 (개념 또는 실무 대응 예시)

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

### 실행 순서와 내부 동작

1. greet 호출에서 count만 2로 지정
2. name은 기본값 Guest 적용
3. repeat는 지정된 횟수만큼 람다 호출
4. spread는 배열을 개별 가변 인자로 전달

<details>
<summary>코드 속 기호와 키워드 (10개)</summary>

- **val**: 읽기 전용 변수 선언. 초기화한 참조를 재대입할 수 없다.
  ~~~kotlin
  val n = 10
  ~~~

- **:**: 변수·매개변수·반환 타입을 명시하거나 상위 타입과 타입 상한을 지정한다.
  ~~~kotlin
  val n: Int = 10
  ~~~

- **=**: 초기화·대입 또는 표현식 본문에 쓰인다. == 비교 연산자와 다르다.
  ~~~kotlin
  fun sum() = 1 + 2
  ~~~

- **()**: 함수 호출 인자 목록·매개변수 목록 또는 연산 그룹을 표현한다.
  ~~~kotlin
  println(10)
  ~~~

- **{}**: 블록, 람다, 클래스 본문 등의 범위를 표시한다. 모든 블록이 마지막 표현식을 반환하는 것은 아니다.
  ~~~kotlin
  if (ok) { 1 } else { 0 }
  ~~~

- **.**: 객체의 멤버나 확장 함수 접근, 패키지 경로 구분 등에 사용한다.
  ~~~kotlin
  name.length
  ~~~

- **fun**: 함수를 선언한다. 매개변수 이름과 타입, 반환 타입을 지정할 수 있다.
  ~~~kotlin
  fun sum(a: Int): Int = a + 1
  ~~~

- *** (spread / projection)**: 가변 인자 호출의 *array는 배열을 펼치고 타입 인자 List<*>의 *는 모르는 타입을 안전하게 투영한다.
  ~~~kotlin
  sum(*nums)
  ~~~

- **// / /* */**: 한 줄 주석과 블록 주석. 설명 텍스트는 실행되지 않는다.
  ~~~kotlin
  // 설명
  ~~~

- **vararg**: 0개 이상의 가변 개수 인자를 받는 매개변수를 선언한다.
  ~~~kotlin
  fun total(vararg nums: Int)
  ~~~

</details>

### 주의할 점

Java에서 Kotlin 함수의 named argument를 호출할 수 없다. Java용 오버로드가 필요하면 @JvmOverloads 사용을 검토한다.

### Android 실무

Compose의 padding, color, text 등 여러 설정을 named argument로 전달하면 읽기 쉽다.

### 이해도 확인

greet(count = 2)는 무엇을 출력할까?

- A. Guest 한 번
- B. Guest 두 번
- C. 컴파일 오류

<details><summary>정답과 해설</summary>

**정답: B. Guest 두 번**

name은 기본값이고 count는 2로 지정된다.

</details>

## 3. 오버로딩, Nothing, 중위 호출

### 문법 해부

~~~kotlin
fun parse(s: String) · Nothing · infix
~~~

### 왜 그렇게 동작할까?

오버로딩은 같은 함수 이름에 다른 매개변수 목록을 사용한다. 반환 타입만 바꿔서는 오버로딩할 수 없다. Nothing은 정상적으로 값을 반환하지 않는 표현식의 타입이다. throw나 정상 반환하지 않는 함수에서 사용된다. infix 함수는 멤버 또는 확장 함수이고 매개변수가 하나인 경우 중위 표기법으로 호출할 수 있다.

### Kotlin 예제

~~~kotlin
fun describe(n: Int) = "Int: $n"
fun describe(s: String) = "String: $s"
fun fail(message: String): Nothing =
    throw IllegalStateException(message)
fun requireName(name: String?): String =
    name ?: fail("이름 필요")
val pair = "name" to "Kim"
~~~

### Java 비교 (개념 또는 실무 대응 예시)

~~~java
String describe(int n) { return "Int: " + n; }
String describe(String s) { return "String: " + s; }
String requireName(String name) {
    if (name == null) throw new IllegalStateException("이름 필요");
    return name;
}
~~~

### 실행 순서와 내부 동작

1. 컴파일러가 인자 타입으로 오버로드를 선택
2. Elvis 오른쪽 fail은 정상 반환하지 않음
3. 따라서 결과는 String
4. to는 Pair를 만드는 infix 함수

<details>
<summary>코드 속 기호와 키워드 (9개)</summary>

- **val**: 읽기 전용 변수 선언. 초기화한 참조를 재대입할 수 없다.
  ~~~kotlin
  val n = 10
  ~~~

- **:**: 변수·매개변수·반환 타입을 명시하거나 상위 타입과 타입 상한을 지정한다.
  ~~~kotlin
  val n: Int = 10
  ~~~

- **=**: 초기화·대입 또는 표현식 본문에 쓰인다. == 비교 연산자와 다르다.
  ~~~kotlin
  fun sum() = 1 + 2
  ~~~

- **()**: 함수 호출 인자 목록·매개변수 목록 또는 연산 그룹을 표현한다.
  ~~~kotlin
  println(10)
  ~~~

- **?**: 타입 바로 뒤의 ?는 null이 허용됨을 의미한다.
  ~~~kotlin
  String?
  ~~~

- **?:**: Elvis. 왼쪽이 null일 때만 오른쪽 표현식을 평가한다.
  ~~~kotlin
  name ?: "Unknown"
  ~~~

- **fun**: 함수를 선언한다. 매개변수 이름과 타입, 반환 타입을 지정할 수 있다.
  ~~~kotlin
  fun sum(a: Int): Int = a + 1
  ~~~

- **$ / ${...}**: 문자열 템플릿. 변수 또는 표현식의 값을 문자열에 삽입한다.
  ~~~kotlin
  "이름: $name"
  ~~~

- **Nothing**: 정상 반환이 가능한 값이 없는 타입. throw 및 종료되는 흐름의 타입으로 사용된다.
  ~~~kotlin
  fun fail(): Nothing
  ~~~

</details>

### 주의할 점

Nothing은 null이나 Unit과 다르다. 정상적으로 반환하는 값이 없음을 타입 체계에서 표현한다.

### Android 실무

필수 환경 설정이 없을 때 명확한 예외로 실패하도록 처리한다.

### 이해도 확인

Nothing 반환 함수는 정상적으로 값을 돌려줄 수 있나?

- A. 가능
- B. 불가능

<details><summary>정답과 해설</summary>

**정답: B. 불가능**

Nothing은 정상 완료하는 값이 없는 타입이다.

</details>

## 종합 코딩 실습

기본 timeout 값을 갖는 API 요청 함수와 가변 인자 합계 함수를 만들어 보세요.

<details><summary>예시 답안</summary>

~~~kotlin
fun request(path: String, timeout: Int = 30) =
    "$path (timeout=$timeout)"
fun sum(vararg values: Int): Int = values.sum()
println(sum(1, 2, 3))
~~~

</details>

## 기술 면접 정리

블록 본문과 표현식 본문의 반환 타입 추론 차이를 설명해 보세요.

---

> 예제는 문법과 구조를 설명하는 발췌 코드일 수 있습니다. Android 예제는 적절한 Gradle 의존성, import, 클래스와 실행 환경이 필요합니다. 모든 코드가 개별 컴파일 검증된 것은 아닙니다.
