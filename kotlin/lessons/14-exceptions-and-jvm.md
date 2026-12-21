# 14강. 예외, 비교, 연산자와 JVM 상호운용

> 기존 Java 프로젝트에서 Kotlin 코드를 안전하게 섞어 사용합니다.

[목차](../CURRICULUM.md) · [학습실 안내](../README.md)

## 1. try Expression, catch, finally, throw

### 문법 해부

~~~kotlin
val n = try { ... } catch (e: Exception) { ... } finally { ... }
~~~

### 왜 그렇게 동작할까?

try도 표현식으로 사용할 수 있다. 정상 실행된 try 또는 예외 처리된 catch 블록의 마지막 표현식이 결과다. finally는 정리 작업을 수행하며 결과값을 결정하지 않는다. Kotlin은 Java처럼 checked exception의 선언과 처리를 강제하지 않는다.

### Kotlin 예제

~~~kotlin
val number = try {
    "abc".toInt()
} catch (e: NumberFormatException) {
    0
} finally {
    println("완료")
}
println(number)
~~~

### Java 비교 (개념 또는 실무 대응 예시)

~~~java
int number;
try {
    number = Integer.parseInt("abc");
} catch (NumberFormatException e) {
    number = 0;
} finally {
    System.out.println("완료");
}
~~~

### 실행 순서와 내부 동작

1. try의 숫자 변환 실패
2. catch에서 일치하는 예외 처리
3. 마지막 표현식 0이 결과
4. finally 정리 코드 실행

<details>
<summary>코드 속 기호와 키워드 (6개)</summary>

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

- **.. / ..< / until**: 정수 범위 생성. ..은 끝 포함, ..<와 until은 끝 제외다.
  ~~~kotlin
  0 until 10
  ~~~

</details>

### 주의할 점

finally에서 return 또는 새 예외를 발생시키면 기존 결과나 예외를 가릴 수 있다. 무조건 Exception 전체를 삼키지 않는다.

### Android 실무

API 파싱이나 파일 읽기 실패 시 명확한 오류 상태로 변환한다.

### 이해도 확인

try-catch 표현식에서 일반 finally의 마지막 값은 결과값인가?

- A. 예
- B. 아니오

<details><summary>정답과 해설</summary>

**정답: B. 아니오**

결과는 try 또는 catch 블록에서 결정된다.

</details>

## 2. JVM 표현과 어노테이션

### 문법 해부

~~~kotlin
@JvmStatic · @JvmOverloads · @JvmField · @Throws · package · import
~~~

### 왜 그렇게 동작할까?

@는 어노테이션으로 컴파일러나 도구에 메타데이터를 전달한다. @JvmStatic은 companion/object 멤버의 static 브리지를, @JvmOverloads는 기본 인자에 대한 Java 호출용 오버로드를 생성한다. @JvmField는 프로퍼티를 JVM 필드로 노출할 수 있게 한다. @Throws는 Java 호출 시 checked exception 선언 정보를 제공한다. package는 이름 공간, import는 다른 이름 공간의 선언에 접근하는 문법이다.

### Kotlin 예제

~~~kotlin
package example
class Utils {
    companion object {
        @JvmStatic
        @JvmOverloads
        fun greet(name: String = "Guest") = "Hello $name"
        const val VERSION = 1
    }
}
~~~

### Java 비교 (개념 또는 실무 대응 예시)

~~~java
// Java 호출
String text = Utils.greet();
String text2 = Utils.greet("Kim");
int version = Utils.VERSION;
~~~

### 실행 순서와 내부 동작

1. Kotlin 파일이 JVM 클래스와 메서드로 컴파일
2. 기본 인자에 대한 overload 생성
3. static 브리지로 Java의 클래스명 호출 지원
4. const val은 컴파일 타임 상수로 사용 가능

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

- **fun**: 함수를 선언한다. 매개변수 이름과 타입, 반환 타입을 지정할 수 있다.
  ~~~kotlin
  fun sum(a: Int): Int = a + 1
  ~~~

- **$ / ${...}**: 문자열 템플릿. 변수 또는 표현식의 값을 문자열에 삽입한다.
  ~~~kotlin
  "이름: $name"
  ~~~

- **@Annotation**: 컴파일러 또는 프레임워크가 이용하는 메타데이터. 어노테이션마다 효과가 다르다.
  ~~~kotlin
  @Composable
  ~~~

- **object**: 싱글턴 선언 또는 익명 객체 표현식을 만드는 키워드다.
  ~~~kotlin
  object Session
  ~~~

- **const**: 컴파일 시간 상수에 붙이며 기본 타입이나 문자열 값 등 조건을 만족해야 한다.
  ~~~kotlin
  const val VERSION = 1
  ~~~

</details>

### 주의할 점

Kotlin의 모든 프로퍼티가 Java public field가 되는 것은 아니다. const는 허용 타입의 최상위/object/companion 프로퍼티 등에 제한된다.

### Android 실무

Java Android 레거시 모듈에서 새 Kotlin 함수 호출 인터페이스를 설계한다.

### 이해도 확인

Java가 Kotlin 기본 인자 함수의 생략 호출을 자연스럽게 하려면?

- A. @JvmOverloads 고려
- B. 무조건 자동 생성
- C. !! 사용

<details><summary>정답과 해설</summary>

**정답: A. @JvmOverloads 고려**

@JvmOverloads로 기본 인자에 따라 추가 JVM 오버로드를 만들 수 있다.

</details>

## 종합 코딩 실습

Kotlin Utils를 만들고 Java에서 호출 가능한 기본 인자 오버로드를 설계하세요.

<details><summary>예시 답안</summary>

~~~kotlin
class Utils {
    companion object {
        @JvmStatic
        @JvmOverloads
        fun greet(name: String = "Guest") = "Hello $name"
    }
}
// Java: Utils.greet()
~~~

</details>

## 기술 면접 정리

Kotlin/JVM의 기본형 boxing, 최상위 함수, null 어노테이션이 상호운용성에 미치는 영향은?

---

> 예제는 문법과 구조를 설명하는 발췌 코드일 수 있습니다. Android 예제는 적절한 Gradle 의존성, import, 클래스와 실행 환경이 필요합니다. 모든 코드가 개별 컴파일 검증된 것은 아닙니다.
