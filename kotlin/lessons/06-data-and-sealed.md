# 06강. Data Class, enum, object, sealed

> 데이터 모델, 싱글턴, 상태 표현의 주요 문법을 이해합니다.

[목차](../CURRICULUM.md) · [학습실 안내](../README.md)

## 1. data class와 구조 분해

### 문법 해부

~~~kotlin
data class User(val id: Int, val name: String) · copy · componentN · == · ===
~~~

### 왜 그렇게 동작할까?

data class는 주 생성자의 프로퍼티를 기반으로 equals, hashCode, toString, componentN, copy 등을 자동 생성한다. ==는 구조적 동등성을 검사하고 ===는 참조 동일성을 검사한다. 구조 분해의 괄호는 component1, component2 등을 순서대로 호출한다.

### Kotlin 예제

~~~kotlin
data class User(val id: Int, val name: String)
val a = User(1, "Kim")
val b = a.copy(name = "Lee")
val (id, name) = b
println(a == b) // false
println(id) // 1
~~~

### Java 비교 (개념 또는 실무 대응 예시)

~~~java
// Java record (지원되는 Java 환경)
record User(int id, String name) {}
User a = new User(1, "Kim");
User b = new User(a.id(), "Lee");
System.out.println(a.equals(b));
~~~

### 실행 순서와 내부 동작

1. 주 생성자의 val을 데이터 필드로 정의
2. copy가 새 User를 생성
3. 구조 분해로 두 프로퍼티 꺼냄
4. equals는 주 생성자 프로퍼티 기준 비교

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

- **.**: 객체의 멤버나 확장 함수 접근, 패키지 경로 구분 등에 사용한다.
  ~~~kotlin
  name.length
  ~~~

- **== / !=**: 구조적 동등성 비교 또는 그 부정이다. 참조의 equals() 호출에 해당하는 의미다.
  ~~~kotlin
  a == b
  ~~~

- **===**: 참조 동일성 비교. ==는 값의 동등성을 비교한다.
  ~~~kotlin
  a === b
  ~~~

- **(a, b)**: 구조 분해 선언은 component1(), component2() 등을 호출해 여러 값을 별도 변수로 꺼낸다.
  ~~~kotlin
  val (index, item) = pair
  ~~~

- **// / /* */**: 한 줄 주석과 블록 주석. 설명 텍스트는 실행되지 않는다.
  ~~~kotlin
  // 설명
  ~~~

- **data / sealed / enum**: 데이터 클래스, 제한된 타입 계층, 고정 상수 집합을 정의하는 키워드다.
  ~~~kotlin
  sealed interface UiState
  ~~~

</details>

### 주의할 점

copy는 깊은 복사가 아니라 얕은 복사다. 내부 mutable 객체 참조도 공유될 수 있다.

### Android 실무

Compose UI State에 data class와 copy를 적용해 변경 상태를 새 객체로 만든다.

### 이해도 확인

data class의 copy는 기본적으로 깊은 복사인가?

- A. 예
- B. 아니오

<details><summary>정답과 해설</summary>

**정답: B. 아니오**

참조 타입 필드는 같은 객체를 가리킬 수 있다.

</details>

## 2. object와 companion object

### 문법 해부

~~~kotlin
object Session · companion object · object : Interface
~~~

### 왜 그렇게 동작할까?

object 선언은 이름을 가진 싱글턴 객체를 정의한다. JVM에서 필요 시 초기화되며 싱글턴 인스턴스를 사용한다. companion object는 클래스 인스턴스 없이 접근하는 객체로 팩토리나 상수를 담기 적합하다. object : Interface는 익명 객체를 생성하는 객체 표현식이다.

### Kotlin 예제

~~~kotlin
object Session {
    var token: String? = null
}
class User private constructor(val name: String) {
    companion object {
        fun create(name: String) = User(name)
    }
}
val user = User.create("Kim")
val listener = object : Runnable {
    override fun run() { println("Run") }
}
~~~

### Java 비교 (개념 또는 실무 대응 예시)

~~~java
class Session {
    static final Session INSTANCE = new Session();
    String token;
    private Session() {}
}
class User {
    private User(String name) {}
    static User create(String name) { return new User(name); }
}
Runnable listener = new Runnable() {
    public void run() { System.out.println("Run"); }
};
~~~

### 실행 순서와 내부 동작

1. object는 단일 인스턴스 제공
2. companion은 클래스와 연결된 객체
3. create로 private 생성자 접근
4. 익명 object는 인터페이스 구현 객체 생성

<details>
<summary>코드 속 기호와 키워드 (11개)</summary>

- **val**: 읽기 전용 변수 선언. 초기화한 참조를 재대입할 수 없다.
  ~~~kotlin
  val n = 10
  ~~~

- **var**: 재대입 가능한 변수 또는 프로퍼티 선언. 값이 바뀔 수 있다.
  ~~~kotlin
  var n = 10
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

- **?**: 타입 바로 뒤의 ?는 null이 허용됨을 의미한다.
  ~~~kotlin
  String?
  ~~~

- **fun**: 함수를 선언한다. 매개변수 이름과 타입, 반환 타입을 지정할 수 있다.
  ~~~kotlin
  fun sum(a: Int): Int = a + 1
  ~~~

- **object**: 싱글턴 선언 또는 익명 객체 표현식을 만드는 키워드다.
  ~~~kotlin
  object Session
  ~~~

- **open / override**: 상속·재정의를 허용하거나 상위 멤버를 재정의함을 명시한다.
  ~~~kotlin
  override fun load()
  ~~~

</details>

### 주의할 점

object의 초기화 안전성이 내부 mutable 상태의 동시성까지 보장하지는 않는다. companion 멤버는 JVM static과 동일하지 않을 수 있다.

### Android 실무

상수나 팩토리에는 companion을, 의존성은 가능하면 DI로 관리한다.

### 이해도 확인

companion object의 일반 함수가 항상 Java static 메서드인가?

- A. 예
- B. 아니오

<details><summary>정답과 해설</summary>

**정답: B. 아니오**

companion 객체의 멤버이며 @JvmStatic으로 Java static 브리지를 만들 수 있다.

</details>

## 3. enum과 sealed 타입

### 문법 해부

~~~kotlin
enum class · sealed interface · data object · exhaustive when
~~~

### 왜 그렇게 동작할까?

enum은 미리 정의된 유한한 상수의 집합이다. sealed 타입은 직접 하위 타입이 규정된 범위에서만 선언되도록 제한하여 다양한 상태와 상태별 데이터를 나타낼 수 있다. data object는 싱글턴 데이터 상태 표현에 유용하다. 모든 분기를 처리하는 when을 컴파일러가 검사할 수 있다.

### Kotlin 예제

~~~kotlin
sealed interface UiState {
    data object Loading : UiState
    data class Success(val names: List<String>) : UiState
    data class Error(val message: String) : UiState
}
fun label(state: UiState): String = when (state) {
    UiState.Loading -> "로딩"
    is UiState.Success -> "성공"
    is UiState.Error -> state.message
}
~~~

### Java 비교 (개념 또는 실무 대응 예시)

~~~java
enum State { LOADING, SUCCESS, ERROR }
// Java sealed interface + record (현대 Java)로
// 상태별 데이터를 분리하는 구조도 가능함.
~~~

### 실행 순서와 내부 동작

1. sealed interface가 상태 타입의 경계를 제한
2. Loading은 단일 객체
3. Success는 이름 목록을 보유
4. when이 타입을 좁히고 누락 분기를 검사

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

- **{}**: 블록, 람다, 클래스 본문 등의 범위를 표시한다. 모든 블록이 마지막 표현식을 반환하는 것은 아니다.
  ~~~kotlin
  if (ok) { 1 } else { 0 }
  ~~~

- **.**: 객체의 멤버나 확장 함수 접근, 패키지 경로 구분 등에 사용한다.
  ~~~kotlin
  name.length
  ~~~

- **is / !is**: 런타임 타입을 검사한다. !is는 해당 타입이 아님을 확인한다.
  ~~~kotlin
  value is String
  ~~~

- **->**: when 분기에서 조건과 실행을 구분하고 람다에서 매개변수와 본문 또는 함수 타입의 반환 타입을 구분한다.
  ~~~kotlin
  { n -> n * 2 }
  ~~~

- **fun**: 함수를 선언한다. 매개변수 이름과 타입, 반환 타입을 지정할 수 있다.
  ~~~kotlin
  fun sum(a: Int): Int = a + 1
  ~~~

- **<>**: 제네릭 타입 매개변수 또는 실제 타입 인자를 표시한다.
  ~~~kotlin
  List<String>
  ~~~

- **object**: 싱글턴 선언 또는 익명 객체 표현식을 만드는 키워드다.
  ~~~kotlin
  object Session
  ~~~

- **data / sealed / enum**: 데이터 클래스, 제한된 타입 계층, 고정 상수 집합을 정의하는 키워드다.
  ~~~kotlin
  sealed interface UiState
  ~~~

</details>

### 주의할 점

enum으로 상태별 데이터가 꼭 필요할 때는 클래스 계층이 더 명확할 수 있다. sealed 타입의 직접 하위 타입은 같은 패키지와 모듈 등 규칙을 따른다.

### Android 실무

로딩, 성공, 실패 상태 각각에 필요한 데이터만 갖게 한다.

### 이해도 확인

sealed UiState에 새 상태를 추가하고 exhaustive when에서 빠뜨리면?

- A. 항상 무시
- B. 컴파일 오류 가능
- C. 무조건 NPE

<details><summary>정답과 해설</summary>

**정답: B. 컴파일 오류 가능**

모든 경우를 처리해야 하는 when 표현식에서는 누락된 분기를 추가해야 한다.

</details>

## 종합 코딩 실습

로딩, 성공(data), 실패(message) 3가지 상태를 sealed interface로 모델링하고 when으로 UI 메시지를 반환하세요.

<details><summary>예시 답안</summary>

~~~kotlin
sealed interface UiState {
    data object Loading : UiState
    data class Success(val data: String) : UiState
    data class Error(val message: String) : UiState
}
fun label(state: UiState) = when (state) {
    UiState.Loading -> "로딩"
    is UiState.Success -> state.data
    is UiState.Error -> state.message
}
~~~

</details>

## 기술 면접 정리

data class의 equals/hashCode/copy는 어떤 프로퍼티를 기준으로 생성되는가?

---

> 예제는 문법과 구조를 설명하는 발췌 코드일 수 있습니다. Android 예제는 적절한 Gradle 의존성, import, 클래스와 실행 환경이 필요합니다. 모든 코드가 개별 컴파일 검증된 것은 아닙니다.
