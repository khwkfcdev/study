# 03강. 조건문, 표현식, 반복문

> return 없는 if부터 when, Range, 반복 제어까지 상세하게 실습합니다.

[목차](../CURRICULUM.md) · [학습실 안내](../README.md)

## 1. if의 마지막 표현식

### 문법 해부

~~~kotlin
val max = if (a > b) { a } else { b }
~~~

### 왜 그렇게 동작할까?

Java에서 if는 보통 동작을 수행하는 문이다. Kotlin에서는 if 전체가 값으로 평가되는 표현식으로도 사용된다. 선택된 중괄호 블록의 마지막 표현식이 그 블록의 결과가 된다. a는 변수 읽기 표현식이며 그 값이 if 전체의 값으로 전달된다. return은 필요 없다. return은 블록에 값을 전달하는 문법이 아니라 함수 자체를 종료하는 문법이다. 결과를 변수에 대입하는 if는 else가 필요하다.

### Kotlin 예제

~~~kotlin
val a = 10
val b = 20
val max = if (a > b) {
    a
} else {
    b
}
println(max) // 20
~~~

### Java 비교 (개념 또는 실무 대응 예시)

~~~java
int a = 10;
int b = 20;
int max;
if (a > b) {
    max = a;
} else {
    max = b;
}
// 또는: int max = a > b ? a : b;
System.out.println(max); // 20
~~~

### 실행 순서와 내부 동작

1. a > b 조건을 Boolean으로 평가 → false
2. if 블록은 건너뛰고 else 블록만 실행
3. 마지막 표현식 b를 읽어 20을 얻음
4. if 전체의 값 20을 max에 대입
5. 이후 println(max) 실행 — 함수는 종료되지 않음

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

- **>, <, >=, <=**: 값의 크기 관계를 평가해 Boolean을 생성한다.
  ~~~kotlin
  a > b
  ~~~

- **// / /* */**: 한 줄 주석과 블록 주석. 설명 텍스트는 실행되지 않는다.
  ~~~kotlin
  // 설명
  ~~~

</details>

### 주의할 점

모든 중괄호가 값을 자동 반환하는 것은 아니다. fun sum(): Int { 1 + 2 }는 오류다. 일반 함수 블록에서는 return이 필요하다. 마지막 표현식이 println(...)이면 Unit이 결과가 된다.

### Android 실무

progressBar.visibility = if (isLoading) View.VISIBLE else View.GONE 처럼 UI 값을 조건에 따라 대입한다.

### 이해도 확인

val x = if (true) { 10; 20 } else { 30 } 에서 x는?

- A. 10
- B. 20
- C. 30
- D. 컴파일 오류

<details><summary>정답과 해설</summary>

**정답: B. 20**

선택된 블록의 마지막 표현식 20이 if의 결과가 된다.

</details>

## 2. when: 값·범위·타입 분기

### 문법 해부

~~~kotlin
when (code) { 200 -> "OK"; else -> "Error" }
~~~

### 왜 그렇게 동작할까?

when은 위에서부터 분기를 검사해 처음 일치하는 분기만 실행한다. -> 왼쪽은 조건, 오른쪽은 실행할 표현식 또는 블록이다. 쉼표로 여러 값을 묶을 수 있다. in은 포함 관계, is는 타입 검사, else는 나머지 조건이다. 대상 없는 when에서는 각 조건이 Boolean이어야 한다. 결과를 값으로 사용할 때는 모든 가능한 경우를 처리해야 한다.

### Kotlin 예제

~~~kotlin
val code = 404
val message = when (code) {
    200, 201 -> "성공"
    in 400..499 -> "요청 오류"
    in 500..599 -> "서버 오류"
    else -> "기타"
}
println(message)
~~~

### Java 비교 (개념 또는 실무 대응 예시)

~~~java
int code = 404;
String message;
if (code == 200 || code == 201) {
    message = "성공";
} else if (code >= 400 && code <= 499) {
    message = "요청 오류";
} else if (code >= 500 && code <= 599) {
    message = "서버 오류";
} else {
    message = "기타";
}
~~~

### 실행 순서와 내부 동작

1. when의 대상 code를 평가
2. 200, 201 불일치
3. 400..499에 포함되는지 검사
4. 일치한 분기의 문자열을 반환
5. 후속 분기는 실행하지 않음

<details>
<summary>코드 속 기호와 키워드 (8개)</summary>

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

- **;**: 같은 줄에 여러 문을 구분할 때 사용할 수 있다. 보통 줄바꿈으로 생략 가능하다.
  ~~~kotlin
  val a = 1; val b = 2
  ~~~

- **.. / ..< / until**: 정수 범위 생성. ..은 끝 포함, ..<와 until은 끝 제외다.
  ~~~kotlin
  0 until 10
  ~~~

- **in / !in**: 범위·컬렉션 포함 검사 또는 for의 순회 구문. !in은 포함되지 않음을 검사한다.
  ~~~kotlin
  3 in 1..5
  ~~~

- **->**: when 분기에서 조건과 실행을 구분하고 람다에서 매개변수와 본문 또는 함수 타입의 반환 타입을 구분한다.
  ~~~kotlin
  { n -> n * 2 }
  ~~~

</details>

### 주의할 점

when은 Java 전통 switch처럼 fall-through하지 않는다. 넓은 조건을 먼저 쓰면 더 구체적인 조건을 가릴 수 있다. enum 전체 분기를 처리하면 else를 생략할 수 있다.

### Android 실무

API 상태 코드별 메시지 및 Compose의 UiState 분기에서 사용한다.

### 이해도 확인

when { score >= 60 -> "D"; score >= 90 -> "A"; else -> "F" }에서 score=95면?

- A. A
- B. D
- C. F

<details><summary>정답과 해설</summary>

**정답: B. D**

첫 번째 참 조건이 선택된다. 나중 조건은 검사하지 않는다.

</details>

## 3. Range, in, for, step

### 문법 해부

~~~kotlin
1..5 · 0 until 5 · 0..<5 · downTo · step · !in
~~~

### 왜 그렇게 동작할까?

..는 양 끝을 포함하는 범위를 만들고 until과 ..<는 끝을 포함하지 않는다. downTo는 감소하는 진행 순서를 만든다. step은 양의 간격을 지정한다. for (i in range)의 i는 매 반복마다 결정되는 읽기 전용 지역 변수다. in은 contains() 규약을 사용하며 범위 검사나 컬렉션 검사에도 쓰인다.

### Kotlin 예제

~~~kotlin
for (i in 0 until 5) {
    println(i) // 0,1,2,3,4
}
for (i in 5 downTo 1 step 2) {
    println(i) // 5,3,1
}
val isValid = 3 in 1..5
~~~

### Java 비교 (개념 또는 실무 대응 예시)

~~~java
for (int i = 0; i < 5; i++) {
    System.out.println(i);
}
for (int i = 5; i >= 1; i -= 2) {
    System.out.println(i);
}
boolean isValid = 3 >= 1 && 3 <= 5;
~~~

### 실행 순서와 내부 동작

1. 범위는 시작·끝·간격으로 표현됨
2. 모든 정수의 리스트를 생성하지 않음
3. for는 순서대로 값을 얻음
4. 정수 범위는 JVM에서 카운터 루프로 최적화 가능

<details>
<summary>코드 속 기호와 키워드 (9개)</summary>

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

- **&& / || / !**: 논리 AND, OR, NOT. &&와 ||는 필요한 경우에만 오른쪽을 평가한다.
  ~~~kotlin
  age > 0 && active
  ~~~

- **.. / ..< / until**: 정수 범위 생성. ..은 끝 포함, ..<와 until은 끝 제외다.
  ~~~kotlin
  0 until 10
  ~~~

- **in / !in**: 범위·컬렉션 포함 검사 또는 for의 순회 구문. !in은 포함되지 않음을 검사한다.
  ~~~kotlin
  3 in 1..5
  ~~~

- **downTo / step**: 내림차순 진행과 양의 증감 간격을 지정한다.
  ~~~kotlin
  5 downTo 1 step 2
  ~~~

- **// / /* */**: 한 줄 주석과 블록 주석. 설명 텍스트는 실행되지 않는다.
  ~~~kotlin
  // 설명
  ~~~

</details>

### 주의할 점

인덱스는 보통 0..size가 아니라 0 until size 또는 indices를 사용한다. ..<는 Kotlin 1.9부터 안정 지원.

### Android 실무

리스트의 유효한 인덱스에만 접근하고 반복할 항목 수를 제어한다.

### 이해도 확인

for (i in 10 downTo 1 step 3)의 값은?

- A. 10,7,4,1
- B. 10,7,4
- C. 1,4,7,10

<details><summary>정답과 해설</summary>

**정답: A. 10,7,4,1**

10에서 3씩 감소하며 1까지 포함한다.

</details>

## 4. while, break, continue, Label

### 문법 해부

~~~kotlin
while (condition) · do { ... } while (...) · break@outer · continue
~~~

### 왜 그렇게 동작할까?

while은 조건이 참이면 실행하며 처음부터 거짓이면 실행하지 않는다. do-while은 먼저 실행하므로 최소 1회 실행한다. break는 가장 가까운 반복문을 끝내고 continue는 현재 반복을 건너뛴다. outer@는 반복문에 이름(라벨)을 붙인다. break@outer는 지정한 반복문을 종료한다.

### Kotlin 예제

~~~kotlin
var count = 0
while (count < 3) {
    count++
}
outer@ for (i in 1..3) {
    for (j in 1..3) {
        if (j == 2) break@outer
        println("$i,$j")
    }
}
~~~

### Java 비교 (개념 또는 실무 대응 예시)

~~~java
int count = 0;
while (count < 3) {
    count++;
}
outer:
for (int i = 1; i <= 3; i++) {
    for (int j = 1; j <= 3; j++) {
        if (j == 2) break outer;
        System.out.println(i + "," + j);
    }
}
~~~

### 실행 순서와 내부 동작

1. while 조건을 반복 시작 전에 검사
2. count++로 반복 조건을 변화시킴
3. 첫 번째 이중 반복의 i=1,j=1 출력
4. j=2에서 outer라는 바깥 반복문 종료

<details>
<summary>코드 속 기호와 키워드 (11개)</summary>

- **var**: 재대입 가능한 변수 또는 프로퍼티 선언. 값이 바뀔 수 있다.
  ~~~kotlin
  var n = 10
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

- **== / !=**: 구조적 동등성 비교 또는 그 부정이다. 참조의 equals() 호출에 해당하는 의미다.
  ~~~kotlin
  a == b
  ~~~

- **>, <, >=, <=**: 값의 크기 관계를 평가해 Boolean을 생성한다.
  ~~~kotlin
  a > b
  ~~~

- **+= / ++**: 복합 대입 및 1 증가 연산. var 값에 다시 대입하며 값의 타입에 따라 operator 규약을 사용한다. 증가 연산은 원자성을 보장하지 않는다.
  ~~~kotlin
  count++
  ~~~

- **.. / ..< / until**: 정수 범위 생성. ..은 끝 포함, ..<와 until은 끝 제외다.
  ~~~kotlin
  0 until 10
  ~~~

- **in / !in**: 범위·컬렉션 포함 검사 또는 for의 순회 구문. !in은 포함되지 않음을 검사한다.
  ~~~kotlin
  3 in 1..5
  ~~~

- **@label / break@label**: @는 라벨 문법에도 사용된다. 라벨이 붙은 반복문 또는 람다로 제어 흐름의 대상을 명확히 한다.
  ~~~kotlin
  outer@ for (...) { break@outer }
  ~~~

- **$ / ${...}**: 문자열 템플릿. 변수 또는 표현식의 값을 문자열에 삽입한다.
  ~~~kotlin
  "이름: $name"
  ~~~

</details>

### 주의할 점

무한 루프나 큰 작업을 Android 메인 스레드에서 실행하면 UI가 멈출 수 있다. 반복의 종료 조건을 확인한다.

### Android 실무

데이터 탐색에서 첫 번째 일치 항목을 찾으면 break 또는 find를 사용한다.

### 이해도 확인

do-while의 조건이 처음부터 false일 때 실행 횟수는?

- A. 0
- B. 1
- C. 무한

<details><summary>정답과 해설</summary>

**정답: B. 1**

do 블록을 실행한 다음 조건을 검사한다.

</details>

## 5. 컬렉션 순회와 forEach

### 문법 해부

~~~kotlin
indices · withIndex() · (index, item) · forEach { it } · return@forEach
~~~

### 왜 그렇게 동작할까?

indices는 인덱스 범위다. withIndex()는 인덱스와 값을 함께 제공하며 (index, item)은 component1(), component2()를 이용한 구조 분해 선언이다. forEach는 함수이며 중괄호 안은 전달되는 람다(함수 값)다. 인자가 하나면 이름을 생략해 it으로 접근한다. return@forEach는 현재 람다 호출만 끝낸다.

### Kotlin 예제

~~~kotlin
val names = listOf("Kim", "Lee", "Park")
for ((index, name) in names.withIndex()) {
    println("$index: $name")
}
names.forEach {
    if (it == "Lee") return@forEach
    println(it)
}
~~~

### Java 비교 (개념 또는 실무 대응 예시)

~~~java
List<String> names = Arrays.asList("Kim", "Lee", "Park");
for (int i = 0; i < names.size(); i++) {
    System.out.println(i + ": " + names.get(i));
}
for (String name : names) {
    if (name.equals("Lee")) continue;
    System.out.println(name);
}
~~~

### 실행 순서와 내부 동작

1. 일반 Iterable은 iterator(), hasNext(), next()로 순회
2. withIndex()가 index/value 제공
3. 람다 인자 it에 현재 요소 전달
4. return@forEach로 현재 호출만 종료

<details>
<summary>코드 속 기호와 키워드 (11개)</summary>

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

- **== / !=**: 구조적 동등성 비교 또는 그 부정이다. 참조의 equals() 호출에 해당하는 의미다.
  ~~~kotlin
  a == b
  ~~~

- **in / !in**: 범위·컬렉션 포함 검사 또는 for의 순회 구문. !in은 포함되지 않음을 검사한다.
  ~~~kotlin
  3 in 1..5
  ~~~

- **return / return@label**: 함수를 종료하여 값을 반환하거나 지정한 라벨의 람다 실행을 종료한다.
  ~~~kotlin
  return@forEach
  ~~~

- **@label / break@label**: @는 라벨 문법에도 사용된다. 라벨이 붙은 반복문 또는 람다로 제어 흐름의 대상을 명확히 한다.
  ~~~kotlin
  outer@ for (...) { break@outer }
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

inline forEach에서 라벨 없는 return은 바깥 함수를 종료할 수 있다. break/continue가 필요한 경우 일반 for가 명확하다.

### Android 실무

리스트의 항목 개수와 인덱스를 표시하고 특정 항목만 건너뛴다.

### 이해도 확인

names.forEach { if (it == "Lee") return@forEach; println(it) }의 출력은?

- A. Kim, Park
- B. Kim
- C. Lee

<details><summary>정답과 해설</summary>

**정답: A. Kim, Park**

return@forEach는 Lee에 대한 람다만 종료한다.

</details>

## 종합 코딩 실습

HTTP 코드에 따라 메시지를 결정하는 when을 작성하고, 0부터 9까지 짝수만 출력하는 for를 만들어 보세요.

<details><summary>예시 답안</summary>

~~~kotlin
fun message(code: Int) = when (code) {
    in 200..299 -> "성공"
    in 400..499 -> "요청 오류"
    in 500..599 -> "서버 오류"
    else -> "기타"
}
for (i in 0 until 10 step 2) println(i)
~~~

</details>

## 기술 면접 정리

if의 반환과 return 차이? 표현식이 값을 만들지만 return은 함수 제어 흐름을 종료한다. when은 조건에 따라 분기 명령 또는 switch 계열로 컴파일될 수 있다.

---

> 예제는 문법과 구조를 설명하는 발췌 코드일 수 있습니다. Android 예제는 적절한 Gradle 의존성, import, 클래스와 실행 환경이 필요합니다. 모든 코드가 개별 컴파일 검증된 것은 아닙니다.
