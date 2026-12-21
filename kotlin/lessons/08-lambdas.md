# 08강. 람다와 고차 함수

> 함수를 값처럼 다루는 방법과 콜백을 이해합니다.

[목차](../CURRICULUM.md) · [학습실 안내](../README.md)

## 1. 함수 타입과 람다

### 문법 해부

~~~kotlin
(Int, Int) -> Int · { a, b -> a + b } · it
~~~

### 왜 그렇게 동작할까?

람다는 이름 없는 함수 표현식이다. 함수 타입의 괄호는 인자 타입 목록이며 -> 뒤는 반환 타입이다. 람다 중괄호에서 -> 앞은 매개변수, 뒤는 실행 본문이다. 마지막 표현식이 람다의 반환값이다. 인자가 하나라 이름을 생략하면 it으로 접근한다.

### Kotlin 예제

~~~kotlin
val sum: (Int, Int) -> Int = { a, b -> a + b }
val double: (Int) -> Int = { it * 2 }
println(sum(3, 4))
println(double(5))
~~~

### Java 비교 (개념 또는 실무 대응 예시)

~~~java
IntBinaryOperator sum = (a, b) -> a + b;
IntUnaryOperator twice = n -> n * 2;
System.out.println(sum.applyAsInt(3, 4));
~~~

### 실행 순서와 내부 동작

1. 함수 타입에 인자·반환 타입 명시
2. 람다를 변수에 저장
3. 호출할 때 값을 전달
4. 마지막 표현식이 호출 결과

<details>
<summary>코드 속 기호와 키워드 (7개)</summary>

- **val**: 읽기 전용 변수 선언. 초기화한 참조를 재대입할 수 없다.
  ~~~kotlin
  val n = 10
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

- **->**: when 분기에서 조건과 실행을 구분하고 람다에서 매개변수와 본문 또는 함수 타입의 반환 타입을 구분한다.
  ~~~kotlin
  { n -> n * 2 }
  ~~~

- **it**: 람다 인자가 하나이고 이름이 생략되면 자동 제공되는 인자 이름이다.
  ~~~kotlin
  list.map { it * 2 }
  ~~~

</details>

### 주의할 점

람다 블록에서 return이 일반 함수와 다르게 작동한다. 람다의 결과는 마지막 표현식 또는 라벨 반환으로 제공한다.

### Android 실무

클릭 리스너, 리스트 변환, 완료 콜백에 활용한다.

### 이해도 확인

val f: (Int) -> Int = { it + 1 }; f(10)은?

- A. 10
- B. 11
- C. Unit

<details><summary>정답과 해설</summary>

**정답: B. 11**

it은 전달받은 10이며 마지막 표현식의 결과는 11이다.

</details>

## 2. 고차 함수, trailing lambda, 함수 참조

### 문법 해부

~~~kotlin
fun apply(value: Int, op: (Int) -> Int) · :: · { ... }
~~~

### 왜 그렇게 동작할까?

고차 함수는 함수를 인자로 받거나 함수 값을 반환하는 함수다. 함수 타입 매개변수가 마지막에 있으면 람다를 호출 괄호 밖에 배치할 수 있다(trailing lambda). ::는 기존 함수나 프로퍼티에 대한 참조를 만든다. 람다가 바깥 지역 변수를 참조하는 것을 캡처라고 한다.

### Kotlin 예제

~~~kotlin
fun apply(value: Int, op: (Int) -> Int): Int {
    return op(value)
}
fun twice(n: Int) = n * 2
println(apply(3, ::twice))
println(apply(3) { it + 5 })
var total = 0
listOf(1, 2).forEach { total += it }
~~~

### Java 비교 (개념 또는 실무 대응 예시)

~~~java
int apply(int value, IntUnaryOperator op) {
    return op.applyAsInt(value);
}
apply(3, n -> n * 2);
~~~

### 실행 순서와 내부 동작

1. op는 함수 값을 받는 매개변수
2. ::twice가 기존 함수 참조 제공
3. trailing lambda는 마지막 인자 위치에 전달
4. 캡처된 total 변경은 공유 참조 형태로 컴파일될 수 있음

<details>
<summary>코드 속 기호와 키워드 (13개)</summary>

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

- **+, -, *, /, %**: 덧셈·뺄셈·곱셈·나눗셈·나머지. Int끼리 나누면 정수 몫을 얻는다.
  ~~~kotlin
  n % 2 == 0
  ~~~

- **+= / ++**: 복합 대입 및 1 증가 연산. var 값에 다시 대입하며 값의 타입에 따라 operator 규약을 사용한다. 증가 연산은 원자성을 보장하지 않는다.
  ~~~kotlin
  count++
  ~~~

- **.. / ..< / until**: 정수 범위 생성. ..은 끝 포함, ..<와 until은 끝 제외다.
  ~~~kotlin
  0 until 10
  ~~~

- **->**: when 분기에서 조건과 실행을 구분하고 람다에서 매개변수와 본문 또는 함수 타입의 반환 타입을 구분한다.
  ~~~kotlin
  { n -> n * 2 }
  ~~~

- **return / return@label**: 함수를 종료하여 값을 반환하거나 지정한 라벨의 람다 실행을 종료한다.
  ~~~kotlin
  return@forEach
  ~~~

- **fun**: 함수를 선언한다. 매개변수 이름과 타입, 반환 타입을 지정할 수 있다.
  ~~~kotlin
  fun sum(a: Int): Int = a + 1
  ~~~

- **it**: 람다 인자가 하나이고 이름이 생략되면 자동 제공되는 인자 이름이다.
  ~~~kotlin
  list.map { it * 2 }
  ~~~

- **::**: 함수·프로퍼티·클래스 참조 문법이다. 클래스 리터럴 T::class는 KClass를 제공한다.
  ~~~kotlin
  list.map(::twice)
  ~~~

</details>

### 주의할 점

캡처한 값을 여러 스레드에서 수정해도 자동으로 동기화되지 않는다. 람다 때문에 반드시 객체 할당이 발생하는 것은 아니다.

### Android 실무

RecyclerView 항목 클릭 및 Compose 이벤트를 (Item) -> Unit 타입으로 외부에 전달한다.

### 이해도 확인

apply(3) { it + 5 }는 apply(3, { it + 5 })와 같은가?

- A. 예
- B. 아니오

<details><summary>정답과 해설</summary>

**정답: A. 예**

마지막 인자가 람다이면 괄호 밖에 작성할 수 있다.

</details>

## 종합 코딩 실습

정수와 변환 함수 두 개를 받는 고차 함수를 작성하고 함수 참조로 호출하세요.

<details><summary>예시 답안</summary>

~~~kotlin
fun transform(n: Int, first: (Int) -> Int, second: (Int) -> Int): Int =
    second(first(n))
fun twice(n: Int) = n * 2
println(transform(3, ::twice) { it + 1 }) // 7
~~~

</details>

## 기술 면접 정리

람다와 일반 함수에서 마지막 표현식, return의 차이를 설명하세요.

---

> 예제는 문법과 구조를 설명하는 발췌 코드일 수 있습니다. Android 예제는 적절한 Gradle 의존성, import, 클래스와 실행 환경이 필요합니다. 모든 코드가 개별 컴파일 검증된 것은 아닙니다.
