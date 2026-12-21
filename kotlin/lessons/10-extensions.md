# 10강. 확장 함수와 프로퍼티

> 기존 클래스 수정 없이 새로운 호출 문법을 제공합니다.

[목차](../CURRICULUM.md) · [학습실 안내](../README.md)

## 1. extension function과 receiver

### 문법 해부

~~~kotlin
fun String.shout(): String = this.uppercase() · this
~~~

### 왜 그렇게 동작할까?

함수 이름 앞에 타입과 점을 붙이면 확장 함수를 선언한다. 앞의 타입은 수신 객체(receiver) 타입이다. 확장 함수 안의 this는 수신 객체를 가리킨다. 실제 클래스에 멤버를 추가하거나 상속하는 것은 아니며 Kotlin/JVM은 일반적으로 receiver를 첫 인자로 받는 static 메서드로 컴파일한다.

### Kotlin 예제

~~~kotlin
fun String.shout(): String = this.uppercase() + "!"
val text = "hello"
println(text.shout())
~~~

### Java 비교 (개념 또는 실무 대응 예시)

~~~java
static String shout(String receiver) {
    return receiver.toUpperCase(Locale.ROOT) + "!";
}
String text = "hello";
System.out.println(shout(text));
~~~

### 실행 순서와 내부 동작

1. String 타입을 수신 객체로 선언
2. text.shout() 호출의 receiver는 text
3. this로 receiver 접근
4. 결과 문자열 반환

<details>
<summary>코드 속 기호와 키워드 (8개)</summary>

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

- **.**: 객체의 멤버나 확장 함수 접근, 패키지 경로 구분 등에 사용한다.
  ~~~kotlin
  name.length
  ~~~

- **+, -, *, /, %**: 덧셈·뺄셈·곱셈·나눗셈·나머지. Int끼리 나누면 정수 몫을 얻는다.
  ~~~kotlin
  n % 2 == 0
  ~~~

- **fun**: 함수를 선언한다. 매개변수 이름과 타입, 반환 타입을 지정할 수 있다.
  ~~~kotlin
  fun sum(a: Int): Int = a + 1
  ~~~

- **this / super**: this는 현재 수신 객체, super는 상위 타입의 구현을 가리킨다.
  ~~~kotlin
  this.name
  ~~~

</details>

### 주의할 점

확장 함수는 기본적으로 선언된 타입 기준으로 정적으로 해결되며 동일한 시그니처의 실제 멤버 함수가 우선한다.

### Android 실무

fun View.hide() { visibility = View.GONE }처럼 UI 보조 함수를 만들되 지나친 확장 남용은 피한다.

### 이해도 확인

확장 함수는 원본 클래스의 private 필드에 접근할 수 있는가?

- A. 예
- B. 일반적으로 아니오

<details><summary>정답과 해설</summary>

**정답: B. 일반적으로 아니오**

외부에서 선언한 확장 함수는 원본 클래스에 실제 멤버를 추가하지 않는다.

</details>

## 2. 확장 프로퍼티와 nullable receiver

### 문법 해부

~~~kotlin
val String.lastChar: Char get() = this[lastIndex] · fun String?.orUnknown()
~~~

### 왜 그렇게 동작할까?

확장 프로퍼티는 수신 객체에 대한 계산형 프로퍼티를 제공한다. 원본 인스턴스에 backing field를 추가할 수 없으므로 값을 저장하지 않는다. 수신 타입에 ?를 붙이면 null receiver에서도 확장 함수 호출이 가능하다.

### Kotlin 예제

~~~kotlin
val String.lastChar: Char
    get() = this[lastIndex]
fun String?.orUnknown(): String = this ?: "Unknown"
val name: String? = null
println(name.orUnknown()) // Unknown
~~~

### Java 비교 (개념 또는 실무 대응 예시)

~~~java
static char lastChar(String s) {
    return s.charAt(s.length() - 1);
}
static String orUnknown(String s) {
    return s == null ? "Unknown" : s;
}
~~~

### 실행 순서와 내부 동작

1. getter가 호출될 때 수신 문자열 읽기
2. 인덱스로 마지막 문자 반환
3. nullable receiver는 null을 그대로 받음
4. Elvis로 대체값 제공

<details>
<summary>코드 속 기호와 키워드 (12개)</summary>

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

- **.**: 객체의 멤버나 확장 함수 접근, 패키지 경로 구분 등에 사용한다.
  ~~~kotlin
  name.length
  ~~~

- **?**: 타입 바로 뒤의 ?는 null이 허용됨을 의미한다.
  ~~~kotlin
  String?
  ~~~

- **?.**: Safe Call. 수신 값이 null이면 멤버 접근 대신 null을 반환한다.
  ~~~kotlin
  name?.length
  ~~~

- **?:**: Elvis. 왼쪽이 null일 때만 오른쪽 표현식을 평가한다.
  ~~~kotlin
  name ?: "Unknown"
  ~~~

- **fun**: 함수를 선언한다. 매개변수 이름과 타입, 반환 타입을 지정할 수 있다.
  ~~~kotlin
  fun sum(a: Int): Int = a + 1
  ~~~

- **this / super**: this는 현재 수신 객체, super는 상위 타입의 구현을 가리킨다.
  ~~~kotlin
  this.name
  ~~~

- **[]**: 인덱스 접근·대입. operator get/set 규약이 구현된 객체에 사용할 수 있다.
  ~~~kotlin
  names[0]
  ~~~

- **// / /* */**: 한 줄 주석과 블록 주석. 설명 텍스트는 실행되지 않는다.
  ~~~kotlin
  // 설명
  ~~~

</details>

### 주의할 점

빈 문자열의 lastIndex는 -1이므로 lastChar 접근은 예외가 될 수 있다. 안전한 lastOrNull()을 고려한다.

### Android 실무

String?의 표시 값을 일관되게 처리하는 UI 포맷 함수에 활용한다.

### 이해도 확인

확장 프로퍼티에 자체 backing field를 만들 수 있나?

- A. 가능
- B. 불가능

<details><summary>정답과 해설</summary>

**정답: B. 불가능**

원본 클래스 내부 저장 공간을 추가하는 기능이 아니다.

</details>

## 종합 코딩 실습

View 표시/숨김 확장과 nullable 문자열 표시용 확장 함수를 작성하세요.

<details><summary>예시 답안</summary>

~~~kotlin
fun String?.displayName(): String = this ?: "Unknown"
// Android View 확장
fun View.hide() { visibility = View.GONE }
~~~

</details>

## 기술 면접 정리

확장 함수가 동적 디스패치되는 멤버 함수와 어떻게 다른가?

---

> 예제는 문법과 구조를 설명하는 발췌 코드일 수 있습니다. Android 예제는 적절한 Gradle 의존성, import, 클래스와 실행 환경이 필요합니다. 모든 코드가 개별 컴파일 검증된 것은 아닙니다.
