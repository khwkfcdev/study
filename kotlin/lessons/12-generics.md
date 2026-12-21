# 12강. 제네릭, variance, reified

> 타입 안전성을 유지하면서 유연한 API를 작성합니다.

[목차](../CURRICULUM.md) · [학습실 안내](../README.md)

## 1. 타입 매개변수와 제약

### 문법 해부

~~~kotlin
class Box<T>(val value: T) · fun <T> · <T : Any> · where
~~~

### 왜 그렇게 동작할까?

T는 실제 타입을 호출/생성 시 정하도록 하는 타입 매개변수다. 꺾쇠 괄호는 타입 인자 또는 매개변수를 나타낸다. T : Any는 null이 아닌 타입만 허용하는 상한 제약이다. 여러 제약은 where로 표현할 수 있다. 일반 제네릭 타입 정보는 JVM에서 대부분 소거된다.

### Kotlin 예제

~~~kotlin
class Box<T>(val value: T)
fun <T> first(items: List<T>): T? = items.firstOrNull()
fun <T : Any> requireValue(value: T): T = value
val box = Box("hello")
~~~

### Java 비교 (개념 또는 실무 대응 예시)

~~~java
class Box<T> {
    final T value;
    Box(T value) { this.value = value; }
}
static <T> T first(List<T> items) {
    return items.isEmpty() ? null : items.get(0);
}
~~~

### 실행 순서와 내부 동작

1. Box 생성 시 T가 String으로 결정
2. first는 목록 타입에 맞춰 T 추론
3. 상한 제약으로 허용 타입 제한
4. JVM에서 대부분 타입 인자 소거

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

- **?**: 타입 바로 뒤의 ?는 null이 허용됨을 의미한다.
  ~~~kotlin
  String?
  ~~~

- **fun**: 함수를 선언한다. 매개변수 이름과 타입, 반환 타입을 지정할 수 있다.
  ~~~kotlin
  fun sum(a: Int): Int = a + 1
  ~~~

- **<>**: 제네릭 타입 매개변수 또는 실제 타입 인자를 표시한다.
  ~~~kotlin
  List<String>
  ~~~

</details>

### 주의할 점

런타임에 value is List<String>으로 검사할 수 없다. List<*>와 요소 검사 또는 reified의 한계를 이해해야 한다.

### Android 실무

ApiResponse<T>나 Repository<T> 같이 모델 타입을 재사용한다.

### 이해도 확인

fun <T : Any>에서 null을 T 값으로 전달할 수 있는가?

- A. 가능
- B. 불가능

<details><summary>정답과 해설</summary>

**정답: B. 불가능**

Any 상한은 non-null 타입을 요구한다.

</details>

## 2. out, in, star projection

### 문법 해부

~~~kotlin
interface Source<out T> · interface Sink<in T> · List<*>
~~~

### 왜 그렇게 동작할까?

out은 공변성: 값을 생산하는 방향으로 T를 안전하게 사용할 수 있다. String은 Any의 하위 타입이므로 Source<String>은 Source<Any>로 취급 가능하다. in은 반공변성: T를 소비하는 방향으로 사용할 수 있다. *는 타입 인자를 알 수 없는 상황의 안전한 projection이다.

### Kotlin 예제

~~~kotlin
interface Source<out T> { fun get(): T }
interface Sink<in T> { fun put(value: T) }
fun read(source: Source<Any>) = source.get()
fun inspect(items: List<*>) {
    println(items.firstOrNull())
}
~~~

### Java 비교 (개념 또는 실무 대응 예시)

~~~java
interface Source<T> { T get(); }
interface Sink<T> { void put(T value); }
Object read(Source<? extends Object> source) {
    return source.get();
}
void inspect(List<?> items) { /* ... */ }
~~~

### 실행 순서와 내부 동작

1. out T로 생산자 타입 범위를 확장
2. in T로 소비자 타입 안전성 확보
3. List<*>에서 읽은 값은 Any? 등 상한으로 취급
4. 변경 가능한 컬렉션은 불변성(invariance)이 필요할 수 있음

<details>
<summary>코드 속 기호와 키워드 (9개)</summary>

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

- **in / !in**: 범위·컬렉션 포함 검사 또는 for의 순회 구문. !in은 포함되지 않음을 검사한다.
  ~~~kotlin
  3 in 1..5
  ~~~

- **fun**: 함수를 선언한다. 매개변수 이름과 타입, 반환 타입을 지정할 수 있다.
  ~~~kotlin
  fun sum(a: Int): Int = a + 1
  ~~~

- **<>**: 제네릭 타입 매개변수 또는 실제 타입 인자를 표시한다.
  ~~~kotlin
  List<String>
  ~~~

- *** (spread / projection)**: 가변 인자 호출의 *array는 배열을 펼치고 타입 인자 List<*>의 *는 모르는 타입을 안전하게 투영한다.
  ~~~kotlin
  sum(*nums)
  ~~~

</details>

### 주의할 점

MutableList<String>을 MutableList<Any>에 바로 대입할 수 없다. Any 값을 넣으면 String 타입 안전성이 깨진다.

### Android 실무

UI 이벤트 소비자와 데이터 생산자 인터페이스의 타입 안전성을 설계한다.

### 이해도 확인

out T는 주로 T를 생산하는가, 소비하는가?

- A. 생산
- B. 소비

<details><summary>정답과 해설</summary>

**정답: A. 생산**

out은 반환 위치처럼 생산자 역할에 적합하다.

</details>

## 종합 코딩 실습

Box<T>, Source<out T>, Sink<in T>를 각각 만들고 하위 타입 대입 가능성을 확인하세요.

<details><summary>예시 답안</summary>

~~~kotlin
class Box<T>(val value: T)
interface Source<out T> { fun get(): T }
interface Sink<in T> { fun put(value: T) }
fun read(source: Source<Any>) = source.get()
~~~

</details>

## 기술 면접 정리

PECS와 Kotlin의 선언 위치 variance를 비교해 보세요.

---

> 예제는 문법과 구조를 설명하는 발췌 코드일 수 있습니다. Android 예제는 적절한 Gradle 의존성, import, 클래스와 실행 환경이 필요합니다. 모든 코드가 개별 컴파일 검증된 것은 아닙니다.
