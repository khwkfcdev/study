# 11강. Scope Function: let, run, with, apply, also

> 수신 객체와 반환값이라는 두 축으로 다섯 함수를 구분합니다.

[목차](../CURRICULUM.md) · [학습실 안내](../README.md)

## 1. let과 also: it

### 문법 해부

~~~kotlin
obj.let { it.property } · obj.also { println(it) }
~~~

### 왜 그렇게 동작할까?

let은 객체를 람다 인자로 전달하며 기본 이름은 it이다. 반환값은 람다 마지막 표현식이다. also도 it을 사용하지만 람다 결과를 버리고 원래 객체를 반환한다. ?.let은 null 아닐 때만 람다를 실행한다.

### Kotlin 예제

~~~kotlin
val name: String? = "Kim"
val length = name?.let { it.length }
val text = "hello".also {
    println("log: $it")
}
~~~

### Java 비교 (개념 또는 실무 대응 예시)

~~~java
String name = "Kim";
Integer length = name == null ? null : name.length();
String text = "hello";
System.out.println("log: " + text);
~~~

### 실행 순서와 내부 동작

1. ?.가 name의 null 여부 확인
2. let에서 it에 이름 전달
3. length가 Int?로 저장
4. also는 로그를 남기고 원래 문자열 반환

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

- **?**: 타입 바로 뒤의 ?는 null이 허용됨을 의미한다.
  ~~~kotlin
  String?
  ~~~

- **?.**: Safe Call. 수신 값이 null이면 멤버 접근 대신 null을 반환한다.
  ~~~kotlin
  name?.length
  ~~~

- **it**: 람다 인자가 하나이고 이름이 생략되면 자동 제공되는 인자 이름이다.
  ~~~kotlin
  list.map { it * 2 }
  ~~~

- **$ / ${...}**: 문자열 템플릿. 변수 또는 표현식의 값을 문자열에 삽입한다.
  ~~~kotlin
  "이름: $name"
  ~~~

</details>

### 주의할 점

also에 변환 결과를 넣어도 반환값은 원래 객체다. 복잡한 중첩 it은 명시적 인자 이름을 쓰는 것이 읽기 쉽다.

### Android 실무

Nullable API 응답 값을 UI에 반영하거나 also로 진단 메시지를 남긴다.

### 이해도 확인

"abc".let { it.length }의 결과 타입은?

- A. String
- B. Int
- C. Unit

<details><summary>정답과 해설</summary>

**정답: B. Int**

let은 람다의 결과인 길이 Int를 반환한다.

</details>

## 2. apply, run, with: this

### 문법 해부

~~~kotlin
obj.apply { ... } · obj.run { ... } · with(obj) { ... }
~~~

### 왜 그렇게 동작할까?

apply는 객체를 receiver this로 제공하고 원래 객체를 반환한다. run은 this를 제공하고 람다 결과를 반환한다. with는 객체를 첫 인자로 받으며 this를 제공하고 람다 결과를 반환한다. receiver를 통해 멤버에 this를 생략하고 접근할 수 있다.

### Kotlin 예제

~~~kotlin
val builder = StringBuilder().apply {
    append("Hello")
    append(" Kotlin")
}
val length = builder.run { length }
val text = with(builder) { toString() }
~~~

### Java 비교 (개념 또는 실무 대응 예시)

~~~java
StringBuilder builder = new StringBuilder();
builder.append("Hello");
builder.append(" Kotlin");
int length = builder.length();
String text = builder.toString();
~~~

### 실행 순서와 내부 동작

1. apply 안 this는 StringBuilder
2. append로 원본 설정
3. apply의 결과는 builder
4. run은 length 결과, with는 String 결과 반환

<details>
<summary>코드 속 기호와 키워드 (6개)</summary>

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

- **.**: 객체의 멤버나 확장 함수 접근, 패키지 경로 구분 등에 사용한다.
  ~~~kotlin
  name.length
  ~~~

- **.. / ..< / until**: 정수 범위 생성. ..은 끝 포함, ..<와 until은 끝 제외다.
  ~~~kotlin
  0 until 10
  ~~~

</details>

### 주의할 점

apply에서 마지막 표현식이 Int라도 반환값은 원본 객체다. this가 여러 개 겹치는 DSL에서는 this@라벨로 명시할 수 있다.

### Android 실무

Intent().apply { putExtra("id", id) }처럼 설정 코드를 모은다.

### 이해도 확인

객체를 설정하고 같은 객체를 반환하고 싶다면?

- A. let
- B. run
- C. apply

<details><summary>정답과 해설</summary>

**정답: C. apply**

apply는 this로 설정하고 수신 객체를 반환한다.

</details>

## 종합 코딩 실습

Intent를 apply로 구성하고 let으로 nullable 데이터를 변환해 보세요.

<details><summary>예시 답안</summary>

~~~kotlin
// Activity 내부 예시
val intent = Intent(this, DetailActivity::class.java).apply {
    putExtra("id", "1")
}
val title: String? = "Hello"
val length = title?.let { it.length }
~~~

</details>

## 기술 면접 정리

let/run/with는 람다 결과, apply/also는 수신 객체를 반환한다. 객체 참조 방식은 it 또는 this다.

---

> 예제는 문법과 구조를 설명하는 발췌 코드일 수 있습니다. Android 예제는 적절한 Gradle 의존성, import, 클래스와 실행 환경이 필요합니다. 모든 코드가 개별 컴파일 검증된 것은 아닙니다.
