# 01강. 변수, 자료형, 문자열

> Java의 변수 선언을 Kotlin으로 바꾸면서 타입과 값의 관계를 정확히 이해합니다.

[목차](../CURRICULUM.md) · [학습실 안내](../README.md)

## 1. val과 var

### 문법 해부

~~~kotlin
val name: String = "Kim"
var count = 0
~~~

### 왜 그렇게 동작할까?

val은 재할당할 수 없는 변수, var는 재할당 가능한 변수다. 콜론 뒤는 변수의 타입이며 = 오른쪽은 초기값이다. 타입을 생략하면 컴파일러가 초기값을 바탕으로 추론한다. val은 객체 내부까지 불변으로 보장하지 않는다.

### Kotlin 예제

~~~kotlin
val name: String = "Kim"
var count = 0
count += 1
val items = mutableListOf("A")
items.add("B") // 객체 내부 변경 가능
// name = "Lee" // 컴파일 오류
~~~

### Java 비교 (개념 또는 실무 대응 예시)

~~~java
final String name = "Kim";
int count = 0;
count += 1;
final List<String> items = new ArrayList<>();
items.add("B");
~~~

### 실행 순서와 내부 동작

1. name은 String 타입의 재할당 불가 변수로 선언
2. count는 Int로 추론되어 증가 가능
3. items 참조는 고정되지만 리스트는 변경 가능

<details>
<summary>코드 속 기호와 키워드 (8개)</summary>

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

- **.**: 객체의 멤버나 확장 함수 접근, 패키지 경로 구분 등에 사용한다.
  ~~~kotlin
  name.length
  ~~~

- **+= / ++**: 복합 대입 및 1 증가 연산. var 값에 다시 대입하며 값의 타입에 따라 operator 규약을 사용한다. 증가 연산은 원자성을 보장하지 않는다.
  ~~~kotlin
  count++
  ~~~

- **// / /* */**: 한 줄 주석과 블록 주석. 설명 텍스트는 실행되지 않는다.
  ~~~kotlin
  // 설명
  ~~~

</details>

### 주의할 점

val과 immutable 객체는 다르다. MutableList를 val로 잡아도 요소를 추가할 수 있다.

### Android 실무

ViewModel에서 변경할 필요가 없는 Repository 참조에는 val을 사용한다.

### 이해도 확인

val list = mutableListOf(1) 이후 list.add(2)는?

- A. 가능하다
- B. 컴파일 오류
- C. 실행 중 예외

<details><summary>정답과 해설</summary>

**정답: A. 가능하다**

val은 변수 재할당을 막지 객체의 변경을 막지는 않는다.

</details>

## 2. 숫자 타입과 변환

### 문법 해부

~~~kotlin
Int · Long · Double · Float · Boolean · Char
~~~

### 왜 그렇게 동작할까?

Kotlin은 정적 타입 언어다. Int, Long 등은 객체처럼 메서드를 호출할 수 있지만 JVM에서는 가능한 경우 기본형으로 표현된다. L은 Long 리터럴, f는 Float 리터럴, 작은따옴표는 Char, 큰따옴표는 String이다. 숫자 변수끼리의 변환은 명시적인 함수 호출이 원칙이다.

### Kotlin 예제

~~~kotlin
val count: Int = 10
val total = 10L
val ratio = 0.5f
val character = 'A'
val result: Long = count.toLong()
val parsed: Int? = "123".toIntOrNull()
~~~

### Java 비교 (개념 또는 실무 대응 예시)

~~~java
int count = 10;
long total = 10L;
float ratio = 0.5f;
char character = 'A';
long result = count;
int parsed = Integer.parseInt("123");
~~~

### 실행 순서와 내부 동작

1. 10은 Int로 추론
2. toLong()으로 Long 변환
3. toIntOrNull()은 파싱 실패 시 null 반환
4. Int? 또는 제네릭에서 boxing 가능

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

- **.**: 객체의 멤버나 확장 함수 접근, 패키지 경로 구분 등에 사용한다.
  ~~~kotlin
  name.length
  ~~~

- **?**: 타입 바로 뒤의 ?는 null이 허용됨을 의미한다.
  ~~~kotlin
  String?
  ~~~

</details>

### 주의할 점

toInt()는 유효하지 않은 문자열에서 NumberFormatException을 던진다. 큰 숫자의 축소 변환에도 주의한다.

### Android 실무

EditText 입력을 숫자로 바꿀 때 toIntOrNull()을 사용한다.

### 이해도 확인

val n = 100; val l: Long = n 은?

- A. 정상 컴파일
- B. 컴파일 오류
- C. l은 자동으로 Double

<details><summary>정답과 해설</summary>

**정답: B. 컴파일 오류**

Int 변수는 Long으로 암시적으로 대입할 수 없다. n.toLong()을 사용한다.

</details>

## 3. 문자열 템플릿과 Raw String

### 문법 해부

~~~kotlin
$name · ${expression} · """ · trimIndent()
~~~

### 왜 그렇게 동작할까?

달러 기호 뒤의 변수명은 문자열에 값으로 삽입된다. 중괄호는 연산이나 프로퍼티 접근 같은 복합 표현식을 묶는다. 큰따옴표 세 개는 Raw String의 시작/끝이며, 줄바꿈과 역슬래시를 그대로 보존한다. trimIndent()는 공통 들여쓰기와 양끝 빈 줄을 정리한다.

### Kotlin 예제

~~~kotlin
val name = "Kim"
val length = name.length
println("이름: $name, 길이: ${name.length}")
val json = """
    {
        "name": "$name"
    }
""".trimIndent()
val regex = """\d+""".toRegex()
~~~

### Java 비교 (개념 또는 실무 대응 예시)

~~~java
String name = "Kim";
System.out.println("이름: " + name + ", 길이: " + name.length());
String json = "{\"name\": \"" + name + "\"}";
Pattern regex = Pattern.compile("\\d+");
~~~

### 실행 순서와 내부 동작

1. $name을 현재 값으로 치환
2. 중괄호 표현식은 먼저 평가
3. Raw String은 이스케이프를 처리하지 않음
4. 문자열 템플릿은 Raw String에서도 작동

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

- **.**: 객체의 멤버나 확장 함수 접근, 패키지 경로 구분 등에 사용한다.
  ~~~kotlin
  name.length
  ~~~

- **$ / ${...}**: 문자열 템플릿. 변수 또는 표현식의 값을 문자열에 삽입한다.
  ~~~kotlin
  "이름: $name"
  ~~~

- **"""**: Raw String의 경계. 줄바꿈·역슬래시를 그대로 보존하며 템플릿은 동작한다.
  ~~~kotlin
  """\d+"""
  ~~~

</details>

### 주의할 점

Raw String에서 \n은 줄바꿈이 아니라 역슬래시와 n이다. 달러를 실제 문자로 출력할 때 템플릿 문법에 주의한다.

### Android 실무

JSON 테스트 데이터와 Room SQL 문자열을 읽기 쉽게 작성한다.

### 이해도 확인

Raw String의 역슬래시 n은?

- A. 줄바꿈
- B. 문자 그대로
- C. 컴파일 오류

<details><summary>정답과 해설</summary>

**정답: B. 문자 그대로**

Raw String은 역슬래시 이스케이프를 해석하지 않는다.

</details>

## 종합 코딩 실습

사용자 이름과 입력한 개수를 문자열로 출력하고, 잘못된 숫자 입력도 안전하게 처리해 보세요.

<details><summary>예시 답안</summary>

~~~kotlin
val name = "Kim"
val raw = "12"
val count = raw.toIntOrNull() ?: 0
println("$name: $count 개")
~~~

</details>

## 기술 면접 정리

val과 var의 차이는? val은 재할당 제한이며 깊은 불변성과는 별개다.

---

> 예제는 문법과 구조를 설명하는 발췌 코드일 수 있습니다. Android 예제는 적절한 Gradle 의존성, import, 클래스와 실행 환경이 필요합니다. 모든 코드가 개별 컴파일 검증된 것은 아닙니다.
