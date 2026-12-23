# 03강. 조건문, 표현식, 반복문

> 값을 내는 if와 when, 범위와 반복문을 Java 문법과 나란히 놓고 익힙니다.

[목차](../CURRICULUM.md) · [학습실 안내](../README.md)

## 1. if의 마지막 표현식

**한 줄 요약:** Kotlin에는 삼항 연산자(? :)가 없다. if 자체가 값을 내므로 val x = if (조건) a else b 로 쓴다.

~~~text
val max = if (a > b) { a } else { b }
~~~

### Java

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

### Kotlin

~~~kotlin
fun main() {
    val a = 10
    val b = 20
    val max = if (a > b) {
        a
    } else {
        b
    }
    println(max)
    val label = if (max >= 15) "큼" else "작음"
    println(label)
}
~~~

<details><summary>실행 결과</summary>

~~~text
20
큼
~~~

</details>

### 코드 따라가기

1. a > b 조건을 Boolean으로 평가 → false
2. if 블록은 건너뛰고 else 블록만 실행
3. 마지막 표현식 b를 읽어 20을 얻음
4. if 전체의 값 20을 max에 대입
5. 이후 println(max) 실행 — 함수는 종료되지 않음

### 개념 정리

Java에서 if는 보통 동작을 수행하는 문이다. Kotlin에서는 if 전체가 값으로 평가되는 표현식으로도 사용된다. 선택된 중괄호 블록의 마지막 표현식이 그 블록의 결과가 된다. a는 변수 읽기 표현식이며 그 값이 if 전체의 값으로 전달된다. return은 필요 없다. return은 블록에 값을 전달하는 문법이 아니라 함수 자체를 종료하는 문법이다. 결과를 변수에 대입하는 if는 else가 필요하다.

#### 식과 문: Java와 다른 부분

| 구문 | Java | Kotlin |
| --- | --- | --- |
| `if` | 문 | 식(값을 낸다) |
| `switch` / `when` | 문(Java 14부터 switch 식) | 식 |
| `try` | 문 | 식 |
| 대입 `a = b` | 식 | 문(값을 내지 않는다) |
| 삼항 `c ? a : b` | 있다 | 없다 |

- 대입이 식이 아니므로 `a = b = c`, `if ((x = f()) != null)`, `while ((line = r.readLine()) != null)` 같은 코드는 쓸 수 없다. 마지막 패턴은 `reader.forEachLine { }`이나 `generateSequence { r.readLine() }`로 바꾼다.

#### if를 값으로 쓸 때의 규칙

- else가 반드시 있어야 한다. else가 없으면 값이 없는 경로가 생긴다.
- 중괄호 블록에서는 마지막 식이 값이다. 그 앞에 문장을 여러 개 둘 수 있다.
- 분기의 타입이 다르면 공통 상위 타입이 된다. `if (c) 1 else "a"`는 Int도 String도 아닌 상위 타입(Comparable, Serializable)이 되어 `length`나 `+`를 쓸 수 없다. 의도한 타입인지 본다.
- 함수 본문으로 바로 쓸 수 있다: `fun max(a: Int, b: Int) = if (a > b) a else b`
- 세 갈래 이상이면 `else if`를 잇기보다 when이 읽기 쉽다.
- 값이 필요한 자리면 어디든 쓴다: `return if (ok) a else b`, `val x = if (ok) a else b`, `println(if (ok) "예" else "아니요")`

#### 조건은 Boolean만

- `if (list.size)`나 `if (obj)` 같은 코드는 컴파일되지 않는다.
- nullable Boolean은 `if (flag == true)`처럼 비교해서 쓴다.

#### if 대신 쓰는 표준 함수

| 하려는 일 | 함수 |
| --- | --- |
| 둘 중 큰/작은 값 | `maxOf(a, b)`, `minOf(a, b)` |
| 범위 안으로 맞추기 | `x.coerceIn(0, 100)`, `coerceAtLeast(0)`, `coerceAtMost(100)` |
| 조건이 맞을 때만 값으로 인정 | `x.takeIf { it > 0 }` |

### 주의할 점

모든 중괄호가 값을 자동 반환하는 것은 아니다. fun sum(): Int { 1 + 2 }는 오류다. 일반 함수 블록에서는 return이 필요하다. 마지막 표현식이 println(...)이면 Unit이 결과가 된다.

### Android 실무에서는

progressBar.visibility = if (isLoading) View.VISIBLE else View.GONE 처럼 UI 값을 조건에 따라 대입한다.

### 직접 써 보기

~~~kotlin
fun main() {
    val a = 10
    val b = 20
    val max = ____ (a > b) {
        a
    } else {
        b
    }
    println(max)
    val label = if (max >= 15) "큼" ____ "작음"
    println(label)
}
~~~

<details><summary>빈칸 정답</summary>

1. `if`
2. `else`

</details>

### 확인 문제

**문제 1.** val x = if (true) { 10; 20 } else { 30 } 에서 x는?

- 10
- 20
- 30
- 컴파일 오류

<details><summary>정답과 해설</summary>

**20**

선택된 블록의 마지막 표현식 20이 if의 결과가 된다.

</details>

**문제 2.** Java의 cond ? a : b 에 해당하는 Kotlin 코드는?

- if (cond) a else b
- cond ?: a : b
- cond ? a : b 를 그대로 쓴다

<details><summary>정답과 해설</summary>

**if (cond) a else b**

Kotlin에는 삼항 연산자가 없고 if가 식이다. ?: 는 null 처리용 Elvis 연산자다.

</details>

## 2. when: 값·범위·타입 분기

**한 줄 요약:** switch의 대체다. break가 필요 없고 범위(in), 타입(is), 여러 값(,)을 한 분기로 쓰며 결과를 값으로 받을 수 있다.

~~~text
when (code) { 200 -> "OK"; else -> "Error" }
~~~

### Java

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

### Kotlin

~~~kotlin
fun message(code: Int): String = when (code) {
    200, 201 -> "성공"
    in 400..499 -> "요청 오류"
    in 500..599 -> "서버 오류"
    else -> "기타"
}

fun describe(x: Any): String = when (x) {
    is String -> "문자열(${x.length})"       // 분기 안에서 스마트 캐스트
    is Int -> if (x % 2 == 0) "짝수" else "홀수"
    else -> "모름"
}

fun main() {
    println(message(404))
    println(message(201))
    println(describe("abc"))
    println(describe(7))
}
~~~

<details><summary>실행 결과</summary>

~~~text
요청 오류
성공
문자열(3)
홀수
~~~

</details>

### 코드 따라가기

1. when의 대상 code를 평가
2. 200, 201 불일치
3. 400..499에 포함되는지 검사
4. 일치한 분기의 문자열을 반환
5. 후속 분기는 실행하지 않음

### 개념 정리

when은 위에서부터 분기를 검사해 처음 일치하는 분기만 실행한다. -> 왼쪽은 조건, 오른쪽은 실행할 표현식 또는 블록이다. 쉼표로 여러 값을 묶을 수 있다. in은 포함 관계, is는 타입 검사, else는 나머지 조건이다. 대상 없는 when에서는 각 조건이 Boolean이어야 한다. 결과를 값으로 사용할 때는 모든 가능한 경우를 처리해야 한다.

#### 분기 조건의 형태

| 형태 | 예 |
| --- | --- |
| 상수 | `1 ->`, `"a" ->`, `Color.RED ->` |
| 여러 값 | `1, 2, 3 ->` |
| 범위·컬렉션 포함 | `in 1..10 ->`, `!in list ->` |
| 타입 | `is String ->`, `!is Int ->` |
| 임의의 식 | `limit + 1 ->` (대상과 값이 같은지 비교) |
| 조건식(대상 없는 when) | `when { a > b -> ...; else -> ... }` |
| 나머지 | `else ->` |

#### return when: when이 올 수 있는 자리

when은 값을 내는 식이라서 값이 필요한 곳이면 어디든 쓴다. 실제 코드에서 가장 자주 보는 형태는 `return when`이다.

~~~kotlin
fun message(code: Int): String {
    val prefix = "[$code]"                 // 앞에 다른 문장이 있을 때
    return when (code) {                   // 고른 값을 그대로 반환
        200 -> "$prefix 성공"
        404 -> "$prefix 없음"
        else -> "$prefix 기타"
    }
}
~~~

| 자리 | 예 |
| --- | --- |
| 반환 | `return when (x) { ... }` |
| 함수의 식 본문 | `fun f(x: Int) = when (x) { ... }` |
| 변수 초기화 | `val label = when (x) { ... }` |
| 함수 인자 | `println(when (x) { ... })` |
| Elvis 오른쪽 | `cached ?: when (x) { ... }` |

- 함수가 when 하나뿐이면 `= when`, 앞에 다른 문장이 있으면 `return when`을 쓴다.
- 분기마다 return을 쓰지 않는다. `when`이 고른 값을 바깥의 return 하나가 돌려준다.
- 분기 안에 `return`이나 `throw`를 쓰면 값을 내는 대신 함수를 바로 끝낸다: `404 -> return null`
- `return if (a > b) a else b`, `return try { ... } catch (e: IOException) { null }`도 같은 원리다.

#### 규칙

- 위에서부터 검사해 처음 일치한 분기 하나만 실행한다. fall-through가 없어서 break도 없다.
- 값으로 쓰는 when은 모든 경우를 처리해야 한다. enum, sealed 타입, Boolean을 전부 나열했거나 else가 있어야 한다.
- enum과 sealed 타입은 문으로 쓰는 when에서도 빠진 경우가 있으면 오류다(Kotlin 1.7부터).
- 대상을 변수로 잡을 수 있다: `when (val r = load()) { is Ok -> r.data; is Fail -> r.error }`
- 분기 본문은 식 하나 또는 `{ }` 블록이고, 블록은 마지막 식이 값이다.
- Kotlin 2.2부터 분기에 추가 조건을 붙일 수 있다: `is Success if s.items.isEmpty() -> ...`

#### Java switch와 비교

| 항목 | Java switch(전통적 형태) | Kotlin when |
| --- | --- | --- |
| 대상 타입 | 정수, String, enum | 모든 타입 |
| fall-through | 있다(break 필요) | 없다 |
| 범위·타입 조건 | 없다(Java 21 패턴 매칭 이전) | 있다 |
| 값 반환 | Java 14부터 | 항상 가능 |
| 누락 검사 | 없다 | enum·sealed에 대해 컴파일러가 검사 |

#### if-else 체인과의 관계

대상 없는 when은 if-else if 체인과 같다. 조건이 셋 이상이면 when으로 쓰는 것이 관례다. 순서가 의미를 가지므로 좁은 조건을 위에 둔다.

### 주의할 점

when은 Java 전통 switch처럼 fall-through하지 않는다. 넓은 조건을 먼저 쓰면 더 구체적인 조건을 가릴 수 있다. enum 전체 분기를 처리하면 else를 생략할 수 있다.

### Android 실무에서는

API 상태 코드별 메시지 및 Compose의 UiState 분기에서 사용한다.

### 직접 써 보기

~~~kotlin
fun message(code: Int): String = ____ (code) {
    ____ -> "성공"
    ____ 400..499 -> "요청 오류"
    in 500..599 -> "서버 오류"
    ____ -> "기타"
}

fun describe(x: Any): String = when (x) {
    ____ String -> "문자열(${x.length})"
    is Int -> if (x % 2 == 0) "짝수" else "홀수"
    else -> "모름"
}

fun main() {
    println(message(404))
    println(message(201))
    println(describe("abc"))
    println(describe(7))
}
~~~

<details><summary>빈칸 정답</summary>

1. `when`
2. `200, 201`
3. `in`
4. `else`
5. `is`

</details>

### 확인 문제

**문제 1.** when { score >= 60 -> "D"; score >= 90 -> "A"; else -> "F" }에서 score=95면?

- A
- D
- F

<details><summary>정답과 해설</summary>

**D**

첫 번째 참 조건이 선택된다. 나중 조건은 검사하지 않는다.

</details>

**문제 2.** when을 값으로 쓸 때 else를 생략할 수 있는 경우는?

- enum의 모든 상수를 분기했을 때
- 분기가 세 개 이상 있을 때
- 대상이 Int나 String 타입일 때

<details><summary>정답과 해설</summary>

**enum의 모든 상수를 분기했을 때**

컴파일러가 모든 경우가 처리됐다고 확인할 수 있을 때만 else 없이 값으로 쓸 수 있다.

</details>

**문제 3.** 출력은?

~~~kotlin
val x: Any = 5
println(when (x) {
    is Number -> "수"
    is Int -> "정수"
    else -> "기타"
})
~~~

- 수
- 정수
- 기타

<details><summary>정답과 해설</summary>

**수**

Int는 Number의 하위 타입이라 첫 분기에서 이미 일치한다. 좁은 타입을 위에 둔다.

</details>

**문제 4.** 출력은?

~~~kotlin
fun grade(score: Int): String {
    return when {
        score >= 60 -> "통과"
        score >= 90 -> "우수"
        else -> "재시험"
    }
}

fun main() = println(grade(95))
~~~

- 통과
- 우수
- 컴파일 오류

<details><summary>정답과 해설</summary>

**통과**

위에서부터 검사해 처음 맞는 분기의 값이 return된다. 95는 60 이상이라 첫 분기에서 끝난다. 좁은 조건을 위에 둔다.

</details>

## 3. Range, in, for, step

**한 줄 요약:** for (int i = 0; i < n; i++)는 for (i in 0 until n)이다. 끝 포함은 .., 끝 제외는 until 또는 ..<, 역순은 downTo다.

~~~text
1..5 · 0 until 5 · 0..<5 · downTo · step · !in
~~~

### Java

~~~java
for (int i = 0; i < 5; i++) {
    System.out.println(i);
}
for (int i = 5; i >= 1; i -= 2) {
    System.out.println(i);
}
boolean isValid = 3 >= 1 && 3 <= 5;
~~~

### Kotlin

~~~kotlin
fun main() {
    for (i in 0 until 3) print("$i ")
    println()
    for (i in 1..3) print("$i ")
    println()
    for (i in 5 downTo 1 step 2) print("$i ")
    println()
    println(3 in 1..5)
    println(6 !in 1..5)
    println((0..<3).toList())
}
~~~

<details><summary>실행 결과</summary>

~~~text
0 1 2
1 2 3
5 3 1
true
true
[0, 1, 2]
~~~

</details>

### 코드 따라가기

1. 범위는 시작·끝·간격으로 표현됨
2. 모든 정수의 리스트를 생성하지 않음
3. for는 순서대로 값을 얻음
4. 정수 범위는 JVM에서 카운터 루프로 최적화 가능

### 개념 정리

..는 양 끝을 포함하는 범위를 만들고 until과 ..<는 끝을 포함하지 않는다. downTo는 감소하는 진행 순서를 만든다. step은 양의 간격을 지정한다. for (i in range)의 i는 매 반복마다 결정되는 읽기 전용 지역 변수다. in은 contains() 규약을 사용하며 범위 검사나 컬렉션 검사에도 쓰인다.

#### 범위를 만드는 방법

| 식 | 포함하는 값 | 비고 |
| --- | --- | --- |
| `1..5` | 1, 2, 3, 4, 5 | 끝 포함 |
| `1..<5` | 1, 2, 3, 4 | 끝 제외. Kotlin 1.9부터 |
| `1 until 5` | 1, 2, 3, 4 | `..<`와 같다(이전 표기) |
| `5 downTo 1` | 5, 4, 3, 2, 1 | 감소 |
| `1..10 step 3` | 1, 4, 7, 10 | 간격 |
| `'a'..'e'` | a, b, c, d, e | 문자 범위 |
| `1.0..2.0` | 닫힌 실수 구간 | `in` 검사만 가능. 반복은 못 한다 |

- `5..1`은 오류가 아니라 빈 범위다. 반복이 한 번도 실행되지 않는다. 역순은 `downTo`를 쓴다.

#### for가 순회할 수 있는 것

`iterator()`를 제공하는 모든 것이다. 범위, List·Set, 배열, 문자열(문자 단위), Map(`for ((k, v) in map)`), Sequence. Java의 `for (init; cond; step)` 형태는 없다.

#### 인덱스 반복 패턴

| 목적 | 코드 |
| --- | --- |
| 인덱스만 | `for (i in list.indices)` |
| 인덱스와 값 | `for ((i, v) in list.withIndex())` |
| 마지막 인덱스 | `list.lastIndex` |
| n번 반복 | `repeat(n) { i -> }` |
| 역순 | `for (i in list.indices.reversed())` |
| 2칸씩 | `for (i in 0 until n step 2)` |

#### 범위에 쓸 수 있는 것

- 포함 검사: `x in 1..10`, `x !in 1..10`. if와 when 조건에 그대로 쓴다.
- 프로퍼티와 함수: `first`, `last`, `step`, `count()`, `toList()`, `random()`, `sum()`
- `x.coerceIn(1..10)`으로 범위 안에 맞춘다.
- `for (i in 0 until n)`은 범위 객체를 만들지 않고 일반 카운터 루프로 컴파일된다. 성능을 걱정할 필요가 없다.

### 주의할 점

인덱스는 보통 0..size가 아니라 0 until size 또는 indices를 사용한다. ..<는 Kotlin 1.9부터 안정 지원.

### Android 실무에서는

리스트의 유효한 인덱스에만 접근하고 반복할 항목 수를 제어한다.

### 직접 써 보기

~~~kotlin
fun main() {
    for (i in 0 ____ 3) print("$i ")
    println()
    for (i in 1____3) print("$i ")
    println()
    for (i in 5 ____ 1 ____ 2) print("$i ")
    println()
    println(3 in 1..5)
    println(6 ____ 1..5)
    println((0..<3).toList())
}
~~~

<details><summary>빈칸 정답</summary>

1. `until`
2. `..`
3. `downTo`
4. `step`
5. `!in`

</details>

### 확인 문제

**문제 1.** for (i in 10 downTo 1 step 3)의 값은?

- 10,7,4,1
- 10,7,4
- 1,4,7,10

<details><summary>정답과 해설</summary>

**10,7,4,1**

10에서 3씩 감소하며 1까지 포함한다.

</details>

**문제 2.** for (i in 0..list.size) 로 list[i]를 읽으면?

- 마지막 반복에서 예외가 난다
- 모든 요소를 정상으로 읽는다
- 마지막 요소를 읽지 못한다

<details><summary>정답과 해설</summary>

**마지막 반복에서 예외가 난다**

..는 끝을 포함하므로 i가 size까지 간다. 0 until list.size 나 list.indices 를 쓴다.

</details>

**문제 3.** 출력은?

~~~kotlin
println((5..1).count() + (5 downTo 1).count())
~~~

- 5
- 10
- 0

<details><summary>정답과 해설</summary>

**5**

5..1은 빈 범위라 0개다. 역순은 downTo로 만든다.

</details>

## 4. while, break, continue, Label

**한 줄 요약:** while, do-while, break, continue는 Java와 같다. 라벨만 outer: 대신 outer@, break outer 대신 break@outer로 쓴다.

~~~text
while (condition) · do { ... } while (...) · break@outer · continue
~~~

### Java

~~~java
int count = 0;
while (count < 3) count++;

int n = 10;
do { n++; } while (n < 5);

outer:
for (int i = 1; i <= 3; i++) {
    for (int j = 1; j <= 3; j++) {
        if (j == 2) continue outer;
        if (i == 3) break outer;
        System.out.println(i + "," + j);
    }
}
~~~

### Kotlin

~~~kotlin
fun main() {
    var count = 0
    while (count < 3) {
        count++
    }
    println(count)

    var n = 10
    do {
        n++
    } while (n < 5)      // 조건이 거짓이어도 한 번은 실행
    println(n)

    outer@ for (i in 1..3) {
        for (j in 1..3) {
            if (j == 2) continue@outer   // 바깥 반복의 다음 회차로
            if (i == 3) break@outer      // 바깥 반복 종료
            println("$i,$j")
        }
    }
}
~~~

<details><summary>실행 결과</summary>

~~~text
3
11
1,1
2,1
~~~

</details>

### 코드 따라가기

1. while은 조건을 먼저 검사하고 count가 3이 되면 종료
2. do-while은 본문을 먼저 실행하므로 n은 11
3. j가 2가 되면 continue@outer로 바깥 반복의 다음 i로 이동
4. i가 3이면 break@outer로 두 반복문을 모두 종료

### 개념 정리

while은 조건이 참이면 실행하며 처음부터 거짓이면 실행하지 않는다. do-while은 먼저 실행하므로 최소 1회 실행한다. break는 가장 가까운 반복문을 끝내고 continue는 현재 반복을 건너뛴다. outer@는 반복문에 이름(라벨)을 붙인다. break@outer는 지정한 반복문을 종료한다.

#### 반복문 종류

| 구문 | 특징 |
| --- | --- |
| `for (x in 대상)` | 컬렉션과 범위 순회. `for (;;)` 형태는 없다 |
| `while (조건) { }` | 조건을 먼저 검사 |
| `do { } while (조건)` | 본문을 먼저 실행. do 블록 안에서 선언한 변수를 조건에서 쓸 수 있다 |
| `repeat(n) { }` | 정해진 횟수 |
| `list.forEach { }` | 함수 호출 형태 |

#### 흐름 제어

| 문법 | 의미 |
| --- | --- |
| `break` | 가장 가까운 반복문 종료 |
| `continue` | 다음 회차로 |
| `break@label`, `continue@label` | 라벨이 붙은 반복문에 적용 |
| `return` | 함수 종료 |
| `return@label` | 람다 종료 |

- 라벨은 `이름@`으로 붙이고 `@이름`으로 가리킨다. Java의 `outer:`와 `break outer`에 해당한다.
- 람다 안의 `break`와 `continue`는 람다를 감싼 바깥 반복문에 적용된다. Kotlin 2.2부터, inline 함수에 넘긴 람다에서만 쓸 수 있다. forEach 자체를 멈추거나 건너뛰는 문법이 아니므로, 바깥에 for나 while이 없으면 컴파일 오류다.

#### 반복문 대신 쓰는 함수

| 하려는 일 | 함수 |
| --- | --- |
| 첫 일치 항목 찾기 | `firstOrNull { }`, `find { }` |
| 조건 만족 여부 | `any { }`, `all { }`, `none { }` |
| 개수 세기 | `count { }` |
| 누적 | `sumOf { }`, `fold(초기값) { acc, x -> }` |
| 조건이 맞는 동안만 | `takeWhile { }`, `dropWhile { }` |
| 값을 계속 만들어 내기 | `generateSequence(시작값) { 다음값 }` |

- Java의 `while ((line = reader.readLine()) != null)`은 `reader.forEachLine { }`이나 `reader.useLines { lines -> }`로 쓴다.

### 주의할 점

무한 루프나 큰 작업을 Android 메인 스레드에서 실행하면 UI가 멈출 수 있다. 반복의 종료 조건을 확인한다.

### Android 실무에서는

데이터 탐색에서 첫 번째 일치 항목을 찾으면 break 또는 find를 사용한다.

### 직접 써 보기

~~~kotlin
fun main() {
    var count = 0
    while (count < 3) {
        count++
    }
    println(count)

    var n = 10
    do {
        n++
    } while (n < 5)
    println(n)

    ____ for (i in 1..3) {
        for (j in 1..3) {
            if (j == 2) ____
            if (i == 3) ____
            println("$i,$j")
        }
    }
}
~~~

<details><summary>빈칸 정답</summary>

1. `outer@`
2. `continue@outer`
3. `break@outer`

</details>

### 확인 문제

**문제 1.** do-while의 조건이 처음부터 false일 때 실행 횟수는?

- 0
- 1
- 무한

<details><summary>정답과 해설</summary>

**1**

do 블록을 실행한 다음 조건을 검사한다.

</details>

**문제 2.** 중첩 반복문 안에서 break@outer가 종료하는 것은?

- 라벨이 붙은 반복문
- 가장 안쪽 반복문만
- 반복문을 감싼 함수 전체

<details><summary>정답과 해설</summary>

**라벨이 붙은 반복문**

라벨이 붙은 break는 그 라벨의 반복문을 끝낸다. 라벨이 없으면 가장 가까운 반복문만 끝난다.

</details>

**문제 3.** 출력은?

~~~kotlin
for (i in 1..3) {
    for (j in 1..3) {
        if (j == 2) break
        print("$i$j ")
    }
}
~~~

- 11 21 31
- 11
- 11 13 21 23 31 33

<details><summary>정답과 해설</summary>

**11 21 31**

라벨이 없는 break는 안쪽 반복만 끝낸다. 바깥 반복은 계속된다.

</details>

## 5. 컬렉션 순회와 forEach

**한 줄 요약:** 인덱스가 필요하면 withIndex()나 indices, 필요 없으면 for-in이나 forEach를 쓴다. forEach 안에서 continue 역할은 return@forEach다.

~~~text
indices · withIndex() · (index, item) · forEach { it } · return@forEach
~~~

### Java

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

### Kotlin

~~~kotlin
fun main() {
    val names = listOf("Kim", "Lee", "Park")
    for ((index, name) in names.withIndex()) {
        println("$index: $name")
    }
    for (i in names.indices) print(names[i].first())
    println()
    names.forEach {
        if (it == "Lee") return@forEach   // 이 요소만 건너뜀
        println(it)
    }
}
~~~

<details><summary>실행 결과</summary>

~~~text
0: Kim
1: Lee
2: Park
KLP
Kim
Park
~~~

</details>

### 코드 따라가기

1. 일반 Iterable은 iterator(), hasNext(), next()로 순회
2. withIndex()가 index/value 제공
3. 람다 인자 it에 현재 요소 전달
4. return@forEach로 현재 호출만 종료

### 개념 정리

indices는 인덱스 범위다. withIndex()는 인덱스와 값을 함께 제공하며 (index, item)은 component1(), component2()를 이용한 구조 분해 선언이다. forEach는 함수이며 중괄호 안은 전달되는 람다(함수 값)다. 인자가 하나면 이름을 생략해 it으로 접근한다. return@forEach는 현재 람다 호출만 끝낸다.

#### 순회 방법 비교

| 방법 | 인덱스 | break / continue |
| --- | --- | --- |
| `for (x in list)` | 없음 | 가능 |
| `for (i in list.indices)` | 있음 | 가능 |
| `for ((i, x) in list.withIndex())` | 있음 | 가능 |
| `list.forEach { }` | 없음 | `return@forEach`가 continue 역할 |
| `list.forEachIndexed { i, x -> }` | 있음 | `return@forEachIndexed` |
| `for ((k, v) in map)` | – | 가능 |
| `map.forEach { (k, v) -> }` | – | `return@forEach` |

#### 구조 분해 선언

- `val (a, b) = pair`는 `component1()`과 `component2()` 호출이다.
- 쓸 수 있는 대상: Pair, Triple, data class, List(앞의 5개까지), 배열, Map의 항목.
- 필요 없는 자리는 `_`로 건너뛴다: `val (_, name) = user`
- 람다 매개변수에서도 된다: `map.forEach { (key, value) -> }`
- 괄호에 주의한다. `{ a, b -> }`는 인자 두 개, `{ (a, b) -> }`는 인자 하나를 둘로 분해한 것이다.
- 위치 기준이라서 data class의 프로퍼티 순서를 바꾸면 컴파일은 되면서 값이 뒤바뀐다.

#### it

- 람다의 인자가 하나일 때 이름을 생략하면 `it`으로 받는다.
- 람다가 중첩되면 안쪽 `it`이 바깥 `it`을 가린다. 중첩될 때는 이름을 붙인다.

#### 순회 중 수정

- 순회하고 있는 리스트에 add나 remove를 하면 ConcurrentModificationException이 난다(Java와 같다).
- 조건에 맞는 요소 제거는 `mutableList.removeAll { 조건 }`, 새 리스트가 필요하면 `filter { }`를 쓴다.

### 주의할 점

inline forEach에서 라벨 없는 return은 바깥 함수를 종료할 수 있다. break/continue가 필요한 경우 일반 for가 명확하다.

### Android 실무에서는

리스트의 항목 개수와 인덱스를 표시하고 특정 항목만 건너뛴다.

### 직접 써 보기

~~~kotlin
fun main() {
    val names = listOf("Kim", "Lee", "Park")
    for ((index, name) in names.____) {
        println("$index: $name")
    }
    for (i in names.____) print(names[i].first())
    println()
    names.forEach {
        if (it == "Lee") ____
        println(it)
    }
}
~~~

<details><summary>빈칸 정답</summary>

1. `withIndex()`
2. `indices`
3. `return@forEach`

</details>

### 확인 문제

**문제 1.** names.forEach { if (it == "Lee") return@forEach; println(it) }의 출력은?

- Kim, Park
- Kim, Lee
- Lee, Park

<details><summary>정답과 해설</summary>

**Kim, Park**

return@forEach는 Lee에 대한 람다만 종료한다.

</details>

**문제 2.** forEach 람다 안에서 Java의 continue처럼 현재 요소만 건너뛰는 코드는?

- return@forEach
- continue
- break@forEach

<details><summary>정답과 해설</summary>

**return@forEach**

forEach는 반복문이 아니라 함수라서 continue의 대상이 되지 않는다. return@forEach가 현재 요소에 대한 람다 호출만 끝낸다.

</details>

## 종합 실습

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

## 면접에서 설명해 보기

if의 반환과 return 차이? 표현식이 값을 만들지만 return은 함수 제어 흐름을 종료한다. when은 조건에 따라 분기 명령 또는 switch 계열로 컴파일될 수 있다.

---

> fun main이 있는 예제는 Kotlin Playground에서 그대로 실행할 수 있습니다. Android 예제는 발췌 코드이며 Gradle 의존성과 import가 필요합니다.
