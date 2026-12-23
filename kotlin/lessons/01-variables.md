# 01강. 변수, 자료형, 문자열

> Java의 변수 선언을 Kotlin으로 옮기면서 val/var, 타입 추론, 문자열 템플릿을 익힙니다.

[목차](../CURRICULUM.md) · [학습실 안내](../README.md)

## 1. val과 var

**한 줄 요약:** val은 Java의 final 변수, var는 일반 변수다. 기본은 val로 두고 값을 바꿔야 할 때만 var를 쓴다.

~~~text
val name: String = "Kim"
var count = 0
~~~

### Java

~~~java
final String name = "Kim";
int count = 0;
count += 1;
final List<String> items = new ArrayList<>();
items.add("B");
~~~

### Kotlin

~~~kotlin
fun main() {
    val name: String = "Kim"
    var count = 0            // 타입 생략 → Int로 추론
    count += 1
    val items = mutableListOf("A")
    items.add("B")           // 참조는 그대로, 내용만 변경
    // name = "Lee"          // 컴파일 오류: val은 재대입 불가
    println("$name $count $items")
}
~~~

<details><summary>실행 결과</summary>

~~~text
Kim 1 [A, B]
~~~

</details>

### 코드 따라가기

1. name은 String 타입의 재할당 불가 변수로 선언
2. count는 Int로 추론되어 증가 가능
3. items 참조는 고정되지만 리스트는 변경 가능

### 개념 정리

val은 재할당할 수 없는 변수, var는 재할당 가능한 변수다. 콜론 뒤는 변수의 타입이며 = 오른쪽은 초기값이다. 타입을 생략하면 컴파일러가 초기값을 바탕으로 추론한다. val은 객체 내부까지 불변으로 보장하지 않는다.

#### 변수 선언 형태

| 선언 | 의미 | Java 대응 |
| --- | --- | --- |
| `val x = 1` | 한 번만 대입(읽기 전용) | `final int x = 1;` |
| `var x = 1` | 재대입 가능 | `int x = 1;` |
| `val x: Int` 선언 후 `x = 1` | 선언과 초기화 분리(한 번만 대입) | `final int x; x = 1;` |
| `const val MAX = 10` | 컴파일 시점 상수. 최상위나 object 안에서만, 기본 타입과 String만 | `static final int MAX = 10;` |
| `lateinit var x: Foo` | 나중에 초기화하는 non-null 프로퍼티 | 초기화하지 않은 필드 |

#### 타입 추론 규칙

- 초기값이 있으면 타입을 생략할 수 있다. `1`은 Int, `1L`은 Long, `1.0`은 Double, `1.0f`는 Float, `"a"`는 String, `'a'`는 Char, `true`는 Boolean으로 추론된다.
- 추론된 타입은 고정이다. `var n = 1` 뒤에 `n = "a"`는 컴파일 오류다. Kotlin은 정적 타입 언어다.
- 초기값 없이 선언하려면 타입을 써야 한다(`val n: Int`). 지역 변수는 읽기 전에 반드시 대입돼 있어야 컴파일된다.
- 공개 함수의 반환 타입과 공개 프로퍼티는 추론에 맡기지 않고 타입을 적는 것이 관례다.

#### val은 불변이 아니라 재대입 금지다

- `val list = mutableListOf(1)`에서 `list.add(2)`는 되고 `list = ...`만 안 된다.
- 내용까지 못 바꾸게 하려면 타입을 읽기 전용(`List<Int>`)으로 두거나 data class와 `copy`로 새 객체를 만든다.
- 커스텀 getter가 있는 val은 읽을 때마다 값이 달라질 수 있다.

#### 고르는 기준

- 기본은 val이다. var는 누적값, 카운터, 화면 상태처럼 실제로 바뀌는 값에만 쓴다.
- IDE가 한 번도 재대입하지 않은 var에 "val로 바꿀 수 있음" 경고를 준다. 그대로 따르면 된다.

### 주의할 점

val과 immutable 객체는 다르다. MutableList를 val로 잡아도 요소를 추가할 수 있다.

### Android 실무에서는

ViewModel에서 변경할 필요가 없는 Repository 참조에는 val을 사용한다.

### 직접 써 보기

~~~kotlin
fun main() {
    ____ name: String = "Kim"
    ____ count = 0
    count += 1
    val items = ____("A")
    items.add("B")

    println("$name $count $items")
}
~~~

<details><summary>빈칸 정답</summary>

1. `val`
2. `var`
3. `mutableListOf`

</details>

### 확인 문제

**문제 1.** val list = mutableListOf(1) 이후 list.add(2)는?

- 가능하다
- 컴파일 오류
- 실행 중 예외

<details><summary>정답과 해설</summary>

**가능하다**

val은 변수 재할당을 막지 객체의 변경을 막지는 않는다.

</details>

**문제 2.** 다음 중 컴파일되지 않는 코드는?

- val a = 1; a = 2
- var b = 1; b = 2
- val c = mutableListOf(1); c.add(2)

<details><summary>정답과 해설</summary>

**val a = 1; a = 2**

val은 재대입을 막는다. var는 재대입할 수 있고, val로 잡은 가변 리스트는 내용을 바꿀 수 있다.

</details>

**문제 3.** 출력은?

~~~kotlin
val a = mutableListOf(1)
val b = a
b.add(2)
println(a)
~~~

- [1, 2]
- [1]
- 컴파일 오류

<details><summary>정답과 해설</summary>

**[1, 2]**

a와 b는 같은 리스트를 가리킨다. val은 참조를 고정할 뿐 복사하지 않는다.

</details>

## 2. 숫자 타입과 변환

**한 줄 요약:** 정수는 Byte, Short, Int, Long, 실수는 Float, Double이다. int와 Integer의 구분 없이 Int 하나이고, 자동 확장(int → long)이 없어서 toLong()처럼 직접 변환한다.

~~~text
Byte · Short · Int · Long · Float · Double · UInt · Boolean · Char · toLong()
~~~

### Java

~~~java
int count = 10;
long total = 10L;
float ratio = 0.5f;
long big = count;                    // 자동 확장
Integer parsed;
try {
    parsed = Integer.parseInt("12a");
} catch (NumberFormatException e) {
    parsed = null;
}
~~~

### Kotlin

~~~kotlin
fun main() {
    val count: Int = 10
    val total = 10L                  // Long
    val ratio = 0.5f                 // Float
    val big: Long = count.toLong()   // 자동 확장 없음
    val parsed: Int? = "12a".toIntOrNull()
    println(big + total)
    println(parsed)
    println(7 / 2)                   // 정수 나눗셈
    println(7 / 2.0)
    println(ratio)
    val small: Byte = 127            // 받는 쪽 타입에 맞춰짐
    val port: Short = 8080
    println(small + port)            // Byte + Short는 Int
    val unsigned: UInt = 4_000_000_000u   // Int로는 담을 수 없는 값
    println(unsigned)
    val letter: Char = 'A'
    val isUpper: Boolean = letter in 'A'..'Z'
    println("$letter ${letter.code} $isUpper")
    println(Int.MAX_VALUE + 1)       // 넘치면 음수로 순환
}
~~~

<details><summary>실행 결과</summary>

~~~text
20
null
3
3.5
0.5
8207
4000000000
A 65 true
-2147483648
~~~

</details>

### 코드 따라가기

1. 10은 Int, 10L은 Long, 0.5f는 Float로 추론
2. Int를 Long 변수에 넣으려면 toLong()을 호출
3. toIntOrNull()은 숫자가 아니면 예외 대신 null 반환
4. Int끼리 나누면 소수점 아래를 버림

### 개념 정리

Kotlin은 정적 타입 언어다. Int, Long 등은 객체처럼 메서드를 호출할 수 있지만 JVM에서는 가능한 경우 기본형으로 표현된다. L은 Long 리터럴, f는 Float 리터럴, 작은따옴표는 Char, 큰따옴표는 String이다. 숫자 변수끼리의 변환은 명시적인 함수 호출이 원칙이다.

#### 기본 타입 전체

| 타입 | 크기 | 범위·정밀도 | 리터럴 | Java |
| --- | --- | --- | --- | --- |
| `Byte` | 8비트 | -128 ~ 127 | 전용 리터럴 없음. `val b: Byte = 1` | byte |
| `Short` | 16비트 | -32,768 ~ 32,767 | 전용 리터럴 없음 | short |
| `Int` | 32비트 | 약 ±21억 | `10`, `1_000_000`, `0xFF`, `0b1010` | int |
| `Long` | 64비트 | 약 ±922경 | `10L` | long |
| `Float` | 32비트 | 유효 숫자 6~7자리 | `1.5f` | float |
| `Double` | 64비트 | 유효 숫자 15~16자리 | `1.5`, `1e3` | double |
| `Boolean` | – | true / false | `true` | boolean |
| `Char` | 16비트 | 문자 하나 | `'A'`, `'\n'` | char |
| `String` | – | 문자열(불변) | `"abc"` | String |
| `UByte`, `UShort`, `UInt`, `ULong` | 8~64비트 | 부호 없는 정수 | `10u`, `10uL` | 없음 |

- 정수 리터럴은 Int로, Int 범위를 넘으면 Long으로 추론된다. 소수 리터럴은 Double이다. Byte, Short, Float는 타입을 적거나 접미사를 붙여야 한다.
- 8진수 리터럴은 없다. 밑줄(`1_000_000`)로 자릿수를 구분할 수 있다.
- Java와 달리 `Char`는 숫자가 아니다. `'a' + 1`은 `'b'`(Char)이고, 코드 값은 `'a'.code`로 얻는다.

#### 타입 변환

- 변수끼리는 자동 확장이 없다. `val l: Long = intValue`는 오류이고 `intValue.toLong()`으로 쓴다.
- 정수 타입에는 `toByte()`, `toShort()`, `toInt()`, `toLong()`, `toFloat()`, `toDouble()`이 모두 있다. Float와 Double에서 Byte나 Short로는 바로 갈 수 없어 `d.toInt().toByte()`처럼 Int를 거친다.
- 리터럴은 받는 쪽 타입에 맞춰진다. `val l: Long = 1`과 `val b: Byte = 1`은 된다. 단 `val d: Double = 1`은 오류라서 `1.0`으로 써야 한다.
- 연산에서는 큰 쪽으로 맞춰진다. `1 + 2L`은 Long, `1 + 1.5`는 Double이다.
- 축소 변환은 값이 잘린다. `300.toByte()`는 44, `3.9.toInt()`는 3(버림)이다. 반올림은 `roundToInt()`를 쓴다.
- 문자열 변환: `"12".toInt()`(실패하면 NumberFormatException), `"12".toIntOrNull()`, `"1.5".toDouble()`, `12.toString()`.

#### 연산 규칙

| 항목 | Kotlin |
| --- | --- |
| 정수 나눗셈 | `7 / 2`는 3. Java와 같다 |
| 오버플로 | 예외 없이 순환한다. `Int.MAX_VALUE + 1`은 `Int.MIN_VALUE` |
| 비트 연산 | 기호가 아니라 이름: `shl`, `shr`, `ushr`, `and`, `or`, `xor`, `inv()` |
| 다른 타입 비교 | `1 == 1L`은 컴파일 오류. 한쪽을 변환해야 한다 |
| 상수 | `Int.MAX_VALUE`, `Long.MIN_VALUE`, `Double.NaN` |

#### 박싱

- `Int`는 JVM에서 `int`로 컴파일된다. `Int?`와 제네릭 인자(`List<Int>`)는 `Integer`로 박싱된다.
- 박싱된 값을 `===`로 비교하면 같은 숫자라도 false가 나올 수 있다. 숫자는 항상 `==`로 비교한다.
- 배열도 구분된다. `IntArray`는 `int[]`, `Array<Int>`는 `Integer[]`다.

#### 난수

- `(1..6).random()`은 범위에서, `list.random()`은 목록에서 하나를 고른다. `Random.nextInt(10)`은 0 이상 10 미만이다.
- 테스트에서는 `Random(42)`처럼 시드를 고정하면 매번 같은 값이 나온다.

### 주의할 점

toInt()는 유효하지 않은 문자열에서 NumberFormatException을 던진다. 큰 숫자의 축소 변환에도 주의한다.

### Android 실무에서는

EditText 입력을 숫자로 바꿀 때 toIntOrNull()을 사용한다.

### 직접 써 보기

~~~kotlin
fun main() {
    val count: Int = 10
    val total = ____
    val ratio = ____
    val big: Long = count.____
    val parsed: Int? = "12a".____
    println(big + total)
    println(parsed)
    println(7 / 2)
    println(7 / 2.0)
    println(ratio)
    val small: Byte = 127
    val port: Short = 8080
    println(small + port)
    val unsigned: ____ = 4_000_000_000u
    println(unsigned)
    val letter: Char = 'A'
    val isUpper: Boolean = letter in 'A'..'Z'
    println("$letter ${letter.____} $isUpper")
    println(Int.MAX_VALUE + 1)
}
~~~

<details><summary>빈칸 정답</summary>

1. `10L`
2. `0.5f`
3. `toLong()`
4. `toIntOrNull()`
5. `UInt`
6. `code`

</details>

### 확인 문제

**문제 1.** val n = 100; val l: Long = n 은?

- 정상 컴파일
- 컴파일 오류
- l은 자동으로 Double

<details><summary>정답과 해설</summary>

**컴파일 오류**

Int 변수는 Long으로 암시적으로 대입할 수 없다. n.toLong()을 사용한다.

</details>

**문제 2.** println(7 / 2)의 출력은?

- 3
- 3.5
- 4

<details><summary>정답과 해설</summary>

**3**

Int끼리의 나눗셈은 정수 몫만 남긴다. 소수 결과가 필요하면 한쪽을 Double로 바꾼다(7 / 2.0).

</details>

**문제 3.** 출력은?

~~~kotlin
println(10 / 4 * 2.0)
~~~

- 4.0
- 5.0
- 4

<details><summary>정답과 해설</summary>

**4.0**

왼쪽부터 계산한다. 10 / 4가 먼저 정수 나눗셈으로 2가 되고, 2 * 2.0이 4.0이다.

</details>

## 3. 문자열 템플릿과 Raw String

**한 줄 요약:** 문자열을 +로 잇는 대신 "$변수"와 "${식}"을 쓴다. 여러 줄 문자열과 정규식은 """Raw String"""으로 이스케이프 없이 쓴다.

~~~text
$name · ${expression} · """ · trimIndent()
~~~

### Java

~~~java
String name = "Kim";
System.out.println("이름: " + name + ", 길이: " + name.length());
String json = "{\"name\": \"" + name + "\"}";
Pattern regex = Pattern.compile("\\d+");
~~~

### Kotlin

~~~kotlin
fun main() {
    val name = "Kim"
    println("이름: $name, 길이: ${name.length}")
    val json = """
        {
            "name": "$name"
        }
    """.trimIndent()
    println(json)
    val regex = """\d+""".toRegex()      // \\d+ 로 쓸 필요 없음
    println(regex.find("order-42")?.value)
    println("템플릿 문법: \$name")        // 달러 기호를 그대로 출력
}
~~~

<details><summary>실행 결과</summary>

~~~text
이름: Kim, 길이: 3
{
    "name": "Kim"
}
42
템플릿 문법: $name
~~~

</details>

### 코드 따라가기

1. $name을 현재 값으로 치환
2. 중괄호 표현식은 먼저 평가
3. Raw String은 이스케이프를 처리하지 않음
4. 문자열 템플릿은 Raw String에서도 작동

### 개념 정리

달러 기호 뒤의 변수명은 문자열에 값으로 삽입된다. 중괄호는 연산이나 프로퍼티 접근 같은 복합 표현식을 묶는다. 큰따옴표 세 개는 Raw String의 시작/끝이며, 줄바꿈과 역슬래시를 그대로 보존한다. trimIndent()는 공통 들여쓰기와 양끝 빈 줄을 정리한다.

#### 템플릿 규칙

- `$name`은 식별자 하나를, `${식}`은 임의의 식을 넣는다. 프로퍼티 접근(`${user.name}`), 함수 호출, 연산, if 식 모두 가능하다.
- `$name.length`는 name 값 뒤에 ".length"라는 글자가 붙는다. 프로퍼티를 넣으려면 `${name.length}`로 쓴다.
- 변수 뒤에 한글이 바로 붙으면 중괄호가 필요하다. 한글도 식별자 문자라서 `$count개`는 `count개`라는 변수를 찾는다. `${count}개`로 쓴다.
- `$` 자체를 출력하려면 일반 문자열에서는 `\$`, Raw String에서는 `${'$'}`를 쓴다.

#### 문자열 종류

| 종류 | 표기 | 이스케이프 | 템플릿 |
| --- | --- | --- | --- |
| 일반 문자열 | `"..."` | `\n`, `\t`, `\"`, `\\`, `\$`, `\uXXXX` | 동작 |
| Raw String | `"""..."""` | 없음. 역슬래시와 줄바꿈이 그대로 | 동작 |
| 문자 | `'a'` | `'\n'`, `'\''` | – |

- `$`가 많은 문자열(JSON 스키마, 쉘 스크립트)은 앞에 `$`를 여러 개 붙인다. `$$"""{"$ref": "$$name"}"""`에서는 `$$name`만 치환되고 `$ref`는 그대로 남는다(Kotlin 2.2부터).
- `trimIndent()`는 공통 들여쓰기와 첫·마지막 빈 줄을 없앤다. `trimMargin()`은 각 줄에서 `|` 기호까지를 없앤다.

#### 자주 쓰는 String 함수와 Java 대응

| Java | Kotlin |
| --- | --- |
| `s.equals(t)` | `s == t` |
| `s.equalsIgnoreCase(t)` | `s.equals(t, ignoreCase = true)` |
| `s == null \|\| s.isEmpty()` | `s.isNullOrEmpty()`, `s.isNullOrBlank()` |
| `s.charAt(0)` | `s[0]`, `s.first()`, `s.last()` |
| `s.substring(0, 3)` | `s.substring(0, 3)`, `s.take(3)`, `s.drop(3)`, `s.substringBefore("@")`, `s.substringAfter("@")` |
| `s.contains("a")` | `"a" in s` |
| `s.toUpperCase()` | `s.uppercase()`, `s.lowercase()` |
| `String.format("%05d", n)` | `"%05d".format(n)`, `n.toString().padStart(5, '0')` |
| `String.join(",", list)` | `list.joinToString(",")` |
| `s.split(",")` | `s.split(",")` |
| `new StringBuilder()` | `buildString { append("a") }` |

- `split`의 차이에 주의한다. Java는 인자를 정규식으로, Kotlin은 일반 문자열로 해석한다. 정규식으로 나누려면 `s.split(Regex("\\s+"))`를 쓴다. 또 Java는 끝의 빈 문자열을 버리지만 Kotlin은 남긴다. `"a,b,,".split(",")`의 결과는 4개다.
- String은 불변이다. `s[0] = 'x'`는 안 된다.

#### 콘솔에서 읽기

- `readln()`은 한 줄을 읽고 입력이 끝났으면 예외를 던진다. `readlnOrNull()`은 그때 null을 준다. 알고리즘 문제에서 Scanner 대신 쓴다.
- 숫자 여러 개는 `val (a, b) = readln().split(" ").map { it.toInt() }`로 읽는다.

### 주의할 점

Raw String에서 \n은 줄바꿈이 아니라 역슬래시와 n이다. 달러를 실제 문자로 출력할 때 템플릿 문법에 주의한다.

### Android 실무에서는

JSON 테스트 데이터와 Room SQL 문자열을 읽기 쉽게 작성한다.

### 직접 써 보기

~~~kotlin
fun main() {
    val name = "Kim"
    println("이름: $name, 길이: ____")
    val json = """
        {
            "name": "$name"
        }
    """.____()
    println(json)
    val regex = """\d+""".toRegex()
    println(regex.find("order-42")?.value)
    println("템플릿 문법: ____name")
}
~~~

<details><summary>빈칸 정답</summary>

1. `${name.length}`
2. `trimIndent`
3. `\$`

</details>

### 확인 문제

**문제 1.** Raw String의 역슬래시 n은?

- 줄바꿈
- 문자 그대로
- 컴파일 오류

<details><summary>정답과 해설</summary>

**문자 그대로**

Raw String은 역슬래시 이스케이프를 해석하지 않는다.

</details>

**문제 2.** val a = 3 일 때 println("a + 1 = ${a + 1}")의 출력은?

- a + 1 = 4
- a + 1 = ${a + 1}
- a + 1 = 31

<details><summary>정답과 해설</summary>

**a + 1 = 4**

${ } 안의 식이 먼저 계산되어 4가 문자열에 들어간다.

</details>

## 종합 실습

사용자 이름과 입력한 개수를 문자열로 출력하고, 잘못된 숫자 입력도 안전하게 처리해 보세요.

<details><summary>예시 답안</summary>

~~~kotlin
val name = "Kim"
val raw = "12"
val count = raw.toIntOrNull() ?: 0
println("$name: $count 개")
~~~

</details>

## 면접에서 설명해 보기

val과 var의 차이는? val은 재할당 제한이며 깊은 불변성과는 별개다.

---

> fun main이 있는 예제는 Kotlin Playground에서 그대로 실행할 수 있습니다. Android 예제는 발췌 코드이며 Gradle 의존성과 import가 필요합니다.
