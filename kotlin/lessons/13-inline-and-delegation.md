# 13강. inline, reified, 위임

> 고차 함수 최적화와 타입 정보, 위임 프로퍼티를 알아봅니다.

[목차](../CURRICULUM.md) · [학습실 안내](../README.md)

## 1. inline, noinline, crossinline, reified

### 문법 해부

~~~kotlin
inline fun · noinline · crossinline · reified T · T::class
~~~

### 왜 그렇게 동작할까?

inline 함수는 호출 지점에 함수 본문과 가능한 람다 본문을 펼쳐 넣도록 컴파일러에 요청한다. noinline은 특정 람다 인라이닝을 막아 값으로 저장할 수 있게 한다. crossinline은 해당 람다에서 non-local return을 제한한다. inline의 reified 타입 매개변수는 호출 지점 타입을 활용해 제한된 런타임 타입 검사에 사용한다.

### Kotlin 예제

~~~kotlin
inline fun <reified T> isType(value: Any): Boolean =
    value is T
println(isType<String>("hello"))
inline fun runNow(block: () -> Unit) = block()
runNow { println("작업") }
~~~

### Java 비교 (개념 또는 실무 대응 예시)

~~~java
static <T> boolean isType(Object value, Class<T> clazz) {
    return clazz.isInstance(value);
}
isType("hello", String.class);
~~~

### 실행 순서와 내부 동작

1. 호출 지점의 T가 String임을 컴파일 시 확인
2. reified를 통해 검사 코드 생성
3. inline 람다를 직접 호출 위치에 펼칠 수 있음
4. 코드 크기 증가와 할당 최적화 가능성 존재

<details>
<summary>코드 속 기호와 키워드 (10개)</summary>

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

- **::**: 함수·프로퍼티·클래스 참조 문법이다. 클래스 리터럴 T::class는 KClass를 제공한다.
  ~~~kotlin
  list.map(::twice)
  ~~~

- **<>**: 제네릭 타입 매개변수 또는 실제 타입 인자를 표시한다.
  ~~~kotlin
  List<String>
  ~~~

- **Unit**: 의미 있는 반환값이 없는 함수의 결과 타입. 유일한 Unit 객체가 존재한다.
  ~~~kotlin
  fun log(): Unit
  ~~~

</details>

### 주의할 점

reified도 중첩 제네릭 요소 타입을 완벽히 복원하지 못한다. inline은 무조건 성능을 향상시키지 않는다.

### Android 실무

타입 기반 JSON 변환 헬퍼와 inline 유틸리티에서 사용한다.

### 이해도 확인

일반 fun <T>에서 value is T를 바로 사용할 수 있나?

- A. 가능
- B. 불가능

<details><summary>정답과 해설</summary>

**정답: B. 불가능**

일반 제네릭은 런타임 타입 소거가 일어나므로 reified 등 다른 방식이 필요하다.

</details>

## 2. by, lazy, delegated property

### 문법 해부

~~~kotlin
val value by lazy { ... } · Delegates.observable · class Impl(delegate: I) : I by delegate
~~~

### 왜 그렇게 동작할까?

by는 구현이나 프로퍼티 접근을 다른 객체에 위임한다. lazy는 최초 접근 시 값을 계산한다. observable은 프로퍼티 변경 뒤 콜백을 호출한다. 클래스 위임은 인터페이스 메서드 구현을 지정한 객체로 전달하도록 컴파일러가 코드를 생성한다.

### Kotlin 예제

~~~kotlin
interface Logger { fun log(s: String) }
class Service(logger: Logger) : Logger by logger
val config by lazy { "설정" }
// import kotlin.properties.Delegates
var name: String by Delegates.observable("") { _, old, new ->
    println("$old -> $new")
}
~~~

### Java 비교 (개념 또는 실무 대응 예시)

~~~java
class Service implements Logger {
    private final Logger logger;
    Service(Logger logger) { this.logger = logger; }
    public void log(String s) { logger.log(s); }
}
~~~

### 실행 순서와 내부 동작

1. 클래스 위임으로 전달 메서드 생성
2. lazy가 getValue 규약을 활용해 첫 접근 계산
3. observable setter에서 변경 콜백 호출
4. _는 사용하지 않는 람다 인자 이름

<details>
<summary>코드 속 기호와 키워드 (13개)</summary>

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

- **.. / ..< / until**: 정수 범위 생성. ..은 끝 포함, ..<와 until은 끝 제외다.
  ~~~kotlin
  0 until 10
  ~~~

- **->**: when 분기에서 조건과 실행을 구분하고 람다에서 매개변수와 본문 또는 함수 타입의 반환 타입을 구분한다.
  ~~~kotlin
  { n -> n * 2 }
  ~~~

- **fun**: 함수를 선언한다. 매개변수 이름과 타입, 반환 타입을 지정할 수 있다.
  ~~~kotlin
  fun sum(a: Int): Int = a + 1
  ~~~

- **$ / ${...}**: 문자열 템플릿. 변수 또는 표현식의 값을 문자열에 삽입한다.
  ~~~kotlin
  "이름: $name"
  ~~~

- **// / /* */**: 한 줄 주석과 블록 주석. 설명 텍스트는 실행되지 않는다.
  ~~~kotlin
  // 설명
  ~~~

- **by**: 프로퍼티 접근이나 인터페이스 구현을 다른 객체에 위임한다.
  ~~~kotlin
  val x by lazy { 10 }
  ~~~

- **_**: 구조 분해 또는 람다에서 사용하지 않는 값의 이름을 생략하는 표기다.
  ~~~kotlin
  { _, old, new -> ... }
  ~~~

</details>

### 주의할 점

lazy 기본 모드는 JVM에서 동기화되지만 내부 값의 스레드 안전까지 보장하지 않는다. observable은 상태 스트림과 다르다.

### Android 실무

ViewModel의 지연 생성과 간단한 인터페이스 구현 위임에 활용한다.

### 이해도 확인

by lazy는 매 접근마다 값을 다시 계산하는가?

- A. 예
- B. 아니오

<details><summary>정답과 해설</summary>

**정답: B. 아니오**

성공적으로 초기화된 결과를 저장하고 이후 재사용한다.

</details>

## 종합 코딩 실습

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

## 기술 면접 정리

inline의 장점과 코드 크기 증가 가능성, reified의 제약을 설명하세요.

---

> 예제는 문법과 구조를 설명하는 발췌 코드일 수 있습니다. Android 예제는 적절한 Gradle 의존성, import, 클래스와 실행 환경이 필요합니다. 모든 코드가 개별 컴파일 검증된 것은 아닙니다.
