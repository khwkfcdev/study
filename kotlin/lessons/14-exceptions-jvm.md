# 14강. 예외, 연산자, Java 상호운용

> 예외를 값으로 다루는 방법, 연산자 규약, 그리고 Java와 Kotlin을 한 프로젝트에서 섞어 쓸 때의 규칙을 다룹니다.

[목차](../CURRICULUM.md) · [학습실 안내](../README.md)

## 1. try Expression, catch, finally, throw

**한 줄 요약:** try도 값을 내는 식이다. checked exception이 없어서 throws 선언과 강제 catch가 사라진다. 대신 어떤 예외가 나는지는 문서로 확인해야 한다.

~~~text
val n = try { ... } catch (e: Exception) { ... } finally { ... }
~~~

### Java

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

### Kotlin

~~~kotlin
import java.io.IOException

fun parse(text: String): Int = try {
    text.toInt()
} catch (e: NumberFormatException) {
    -1
} finally {
    println("parse($text) 종료")     // 결과값에는 영향 없음
}

fun download(): String = throw IOException("네트워크 오류")   // throws 선언 불필요

fun main() {
    println(parse("42"))
    println(parse("abc"))
    val text = try { download() } catch (e: IOException) { "실패: ${e.message}" }
    println(text)
}
~~~

<details><summary>실행 결과</summary>

~~~text
parse(42) 종료
42
parse(abc) 종료
-1
실패: 네트워크 오류
~~~

</details>

### 코드 따라가기

1. try 블록이 성공하면 그 마지막 식이 결과
2. 예외가 나면 일치하는 catch 블록의 마지막 식이 결과
3. finally는 항상 실행되지만 결과값을 바꾸지 않음
4. IOException을 던지는 함수도 throws 선언이나 강제 catch가 없음

### 개념 정리

try도 표현식으로 사용할 수 있다. 정상 실행된 try 또는 예외 처리된 catch 블록의 마지막 표현식이 결과다. finally는 정리 작업을 수행하며 결과값을 결정하지 않는다. Kotlin은 Java처럼 checked exception의 선언과 처리를 강제하지 않는다.

#### 예외 문법과 Java 대응

| Java | Kotlin |
| --- | --- |
| `throw new E()` | `throw E()` |
| `try { } catch (E e) { } finally { }` | `try { } catch (e: E) { } finally { }`. 값을 내는 식이다 |
| `catch (A \| B e)` | 없다. 공통 상위 타입으로 잡고 `when (e) { is A, is B -> }` |
| `try (resource) { }` | 없다. `resource.use { }` |
| `throws IOException` | 없다. Java에서 부르는 함수에는 `@Throws(IOException::class)` |

- 예외 클래스는 Java의 것을 그대로 쓴다. `IllegalArgumentException`, `IllegalStateException`, `IOException` 등.
- `throw`는 식이고 타입은 Nothing이다. 그래서 `val x = a ?: throw E()`가 된다.

#### checked exception이 없다

- Java에서 반드시 catch해야 했던 IOException, SQLException도 강제되지 않는다.
- 어떤 예외가 나는지는 함수의 문서(KDoc, Javadoc)로 확인해야 한다.
- 원칙: 복구할 수 있는 곳에서만 잡는다. 화면 계층(ViewModel)에서 한 번 잡아 오류 상태로 바꾸는 것이 보통이다.

#### 실패를 표현하는 세 가지 방법

| 상황 | 방법 | 예 |
| --- | --- | --- |
| 프로그래밍 오류(잘못된 인자, 있을 수 없는 상태) | 예외 | `require`, `check` |
| 실패가 흔한 조회와 변환 | null 반환 | `toIntOrNull()`, `firstOrNull()`, `find { }` |
| 실패한 이유가 필요한 작업 | 결과 타입 | `Result<T>`, sealed 타입 |

- 표준 라이브러리는 짝을 제공한다: `toInt()`와 `toIntOrNull()`, `first()`와 `firstOrNull()`, `single()`과 `singleOrNull()`, `getValue(k)`와 `get(k)`.

#### 주의할 점

- `catch (e: Exception)`으로 전부 잡아 무시하지 않는다. 최소한 로그를 남긴다.
- 코루틴 안에서 Exception을 잡으면 취소 신호(CancellationException)도 잡힌다. 다시 던져야 한다.
- `catch (e: Throwable)`은 OutOfMemoryError 같은 Error까지 잡는다.
- finally 안에서 return하면 원래 결과나 예외가 사라진다.

### 주의할 점

finally에서 return 또는 새 예외를 발생시키면 기존 결과나 예외를 가릴 수 있다. 무조건 Exception 전체를 삼키지 않는다.

### Android 실무에서는

API 파싱이나 파일 읽기 실패 시 명확한 오류 상태로 변환한다.

### 직접 써 보기

~~~kotlin
import java.io.IOException

fun parse(text: String): Int = ____ {
    text.toInt()
} ____ {
    -1
} ____ {
    println("parse($text) 종료")
}

fun download(): String = throw IOException("네트워크 오류")

fun main() {
    println(parse("42"))
    println(parse("abc"))
    val text = try { download() } catch (e: IOException) { "실패: ${e.message}" }
    println(text)
}
~~~

<details><summary>빈칸 정답</summary>

1. `try`
2. `catch (e: NumberFormatException)`
3. `finally`

</details>

### 확인 문제

**문제 1.** try-catch 표현식에서 일반 finally의 마지막 값은 결과값인가?

- 예
- 아니오
- catch가 없을 때만 결과값이 된다

<details><summary>정답과 해설</summary>

**아니오**

결과는 try 또는 catch 블록에서 결정된다.

</details>

**문제 2.** IOException을 던질 수 있는 함수를 try-catch 없이 호출하면?

- 그대로 컴파일된다
- throws를 선언해야 컴파일된다
- 컴파일러가 자동으로 catch를 추가한다

<details><summary>정답과 해설</summary>

**그대로 컴파일된다**

예외 처리는 선택이다. 그래서 어디서 잡을지를 직접 설계해야 한다.

</details>

**문제 3.** 출력 순서는?

~~~kotlin
fun f(): Int {
    try {
        return 1
    } finally {
        println("끝")
    }
}

fun main() { println(f()) }
~~~

- 끝, 1
- 1, 끝
- 1

<details><summary>정답과 해설</summary>

**끝, 1**

return의 값이 정해진 뒤 finally가 실행되고, 그다음에 호출한 곳으로 돌아간다.

</details>

## 2. runCatching, Result, use

**한 줄 요약:** try-with-resources는 use { } 다. 성공과 실패를 값으로 다루려면 runCatching과 Result를 쓴다.

~~~text
resource.use { ... } · runCatching { ... } · getOrNull() · getOrDefault(값) · onSuccess { } · onFailure { } · fold
~~~

### Java

~~~java
try (Connection conn = new Connection("db")) {
    String data = conn.query();
}   // 자동으로 close()

// 결과를 값으로 다루려면 Optional이나 직접 만든 Result 클래스가 필요하다.
Integer port;
try {
    port = Integer.parseInt(text);
} catch (NumberFormatException e) {
    port = null;
}
~~~

### Kotlin

~~~kotlin
class Connection(private val name: String) : AutoCloseable {
    fun query() = "$name 결과"
    override fun close() = println("$name 닫힘")
}

fun parsePort(text: String): Result<Int> = runCatching {
    val port = text.toInt()
    require(port in 1..65535) { "범위 밖: $port" }
    port
}

fun main() {
    val data = Connection("db").use { it.query() }   // 블록이 끝나면 close
    println(data)

    println(parsePort("8080").getOrNull())
    println(parsePort("abc").getOrDefault(80))
    parsePort("99999")
        .onSuccess { println("포트 $it") }
        .onFailure { println("실패: ${it.message}") }
    val message = parsePort("443").fold(
        onSuccess = { "OK $it" },
        onFailure = { "ERR" }
    )
    println(message)
}
~~~

<details><summary>실행 결과</summary>

~~~text
db 닫힘
db 결과
8080
80
실패: 범위 밖: 99999
OK 443
~~~

</details>

### 코드 따라가기

1. use가 블록을 실행한 뒤 finally에서 close를 호출
2. runCatching이 블록의 예외를 잡아 Result.failure로 포장
3. getOrNull과 getOrDefault로 실패를 기본값으로 대체
4. onFailure는 실패일 때만 실행되고 Result를 그대로 반환
5. fold는 두 경우를 하나의 값으로 합침

### 개념 정리

use는 Closeable과 AutoCloseable의 확장 함수로, 블록이 정상 종료하든 예외로 끝나든 close()를 호출한다. Kotlin에는 try-with-resources 문법이 따로 없다. runCatching은 블록을 실행해 성공하면 Result.success(값), 예외가 나면 Result.failure(예외)를 돌려준다. Result는 getOrNull, getOrDefault, getOrElse, map, fold, onSuccess, onFailure로 처리한다. 예외를 호출 스택으로 던지는 대신 값으로 전달할 수 있어 계층 경계에서 쓰기 좋다.

#### Result의 함수

| 함수 | 성공일 때 | 실패일 때 |
| --- | --- | --- |
| `getOrNull()` | 값 | null |
| `getOrDefault(d)` | 값 | d |
| `getOrElse { e -> }` | 값 | 람다의 결과 |
| `getOrThrow()` | 값 | 예외를 던진다 |
| `exceptionOrNull()` | null | 예외 |
| `map { }` | 값을 변환 | 그대로 |
| `recover { e -> }` | 그대로 | 값으로 바꿔 성공으로 |
| `onSuccess { }`, `onFailure { }` | 블록 실행 후 Result를 그대로 반환 | 같음 |
| `fold(onSuccess, onFailure)` | 두 경우를 하나의 값으로 | 같음 |

- 직접 만들 때: `Result.success(value)`, `Result.failure(exception)`
- 상태 확인: `isSuccess`, `isFailure`

#### Result와 직접 만든 sealed 타입

| 항목 | `Result<T>` | sealed 결과 타입 |
| --- | --- | --- |
| 실패의 표현 | 항상 Throwable | 원하는 종류와 데이터 |
| 처리 | `fold`, `getOrElse` | `when`으로 빠짐없이 |
| 맞는 곳 | 계층 사이의 단순한 성공/실패 | 실패 종류에 따라 화면이 달라질 때 |

#### use

- `Closeable`과 `AutoCloseable`의 확장 함수다. 블록의 결과를 돌려준다.
- 블록이 예외로 끝나도 close를 호출한다. close에서 난 예외는 원래 예외에 덧붙는다.
- 자원이 둘이면 중첩한다: `input.use { i -> output.use { o -> i.copyTo(o) } }`
- 대상: InputStream, OutputStream, Reader, Writer, Cursor, Socket, ZipFile, OkHttp의 Response

#### 파일을 읽는 짧은 방법

| 코드 | 동작 |
| --- | --- |
| `file.readText()` | 전체를 문자열로. 작은 파일만 |
| `file.readLines()` | 줄 리스트로 |
| `file.forEachLine { }` | 한 줄씩 처리 |
| `file.useLines { lines -> }` | 줄 Sequence. 끝나면 닫는다 |
| `file.bufferedReader().use { }` | 직접 제어 |
| `file.writeText(text)`, `file.appendText(text)` | 쓰기 |

### 주의할 점

runCatching은 Throwable 전부를 잡는다. 코루틴 안에서 쓰면 CancellationException까지 삼켜 취소가 전파되지 않는다. suspend 코드에서는 try-catch로 필요한 예외만 잡거나, 잡은 뒤 CancellationException은 다시 던진다.

### Android 실무에서는

contentResolver.openInputStream(uri)?.use { it.readBytes() } 나 cursor.use { ... } 처럼 스트림과 Cursor는 항상 use로 감싼다. Repository가 Result<T>를 반환하고 ViewModel이 fold로 UiState를 만드는 구조가 흔하다.

### 직접 써 보기

~~~kotlin
class Connection(private val name: String) : AutoCloseable {
    fun query() = "$name 결과"
    override fun close() = println("$name 닫힘")
}

fun parsePort(text: String): Result<Int> = ____ {
    val port = text.toInt()
    require(port in 1..65535) { "범위 밖: $port" }
    port
}

fun main() {
    val data = Connection("db").____ { it.query() }
    println(data)

    println(parsePort("8080").getOrNull())
    println(parsePort("abc").____(80))
    parsePort("99999")
        .onSuccess { println("포트 $it") }
        .onFailure { println("실패: ${it.message}") }
    val message = parsePort("443").____(
        onSuccess = { "OK $it" },
        onFailure = { "ERR" }
    )
    println(message)
}
~~~

<details><summary>빈칸 정답</summary>

1. `runCatching`
2. `use`
3. `getOrDefault`
4. `fold`

</details>

### 확인 문제

**문제 1.** Java의 try-with-resources에 해당하는 Kotlin 코드는?

- resource.use { ... }
- try (resource) { ... }
- resource.apply { close() }

<details><summary>정답과 해설</summary>

**resource.use { ... }**

use는 블록 실행 후 예외 여부와 상관없이 close()를 호출한다.

</details>

**문제 2.** runCatching { "x".toInt() }.getOrDefault(0) 의 결과는?

- 0
- NumberFormatException이 발생한다
- null

<details><summary>정답과 해설</summary>

**0**

예외가 Result.failure에 담기고 getOrDefault가 기본값 0을 돌려준다.

</details>

**문제 3.** 코루틴 안에서 runCatching을 조심해야 하는 이유는?

- 취소 신호까지 잡아 버려서
- suspend 함수를 호출할 수 없어서
- 실행하는 동안 메인 스레드를 막아서

<details><summary>정답과 해설</summary>

**취소 신호까지 잡아 버려서**

취소는 예외로 전달된다. 모든 Throwable을 잡으면 코루틴이 취소된 줄 모르고 계속 실행된다.

</details>

## 3. 연산자 오버로딩과 비교

**한 줄 요약:** Kotlin의 연산자는 정해진 이름의 함수 호출이다. a + b는 a.plus(b), a[i]는 a.get(i), a < b는 a.compareTo(b) < 0, a == b는 a.equals(b)다.

~~~text
operator fun plus · get · contains · invoke · compareTo · == (equals) · === · compareBy · sortedWith
~~~

### Java

~~~java
// 연산자 오버로딩이 없어 메서드로 호출한다.
Money sum = a.plus(b.times(2));
boolean bigger = a.compareTo(b) > 0;
boolean same = a.equals(new Money(1000));   // == 는 참조 비교
BigDecimal total = price.add(tax);          // Kotlin: price + tax
users.sort(Comparator.comparing(User::getAge).thenComparing(User::getName));
~~~

### Kotlin

~~~kotlin
data class Money(val amount: Int) : Comparable<Money> {
    operator fun plus(other: Money) = Money(amount + other.amount)
    operator fun times(n: Int) = Money(amount * n)
    override fun compareTo(other: Money) = amount.compareTo(other.amount)
}

class Grid(private val cells: List<List<Int>>) {
    operator fun get(row: Int, col: Int) = cells[row][col]
    operator fun contains(value: Int) = cells.any { value in it }
}

fun main() {
    val a = Money(1000)
    val b = Money(500)
    println(a + b * 2)              // plus, times
    println(a > b)                  // compareTo
    println(a == Money(1000))       // equals
    println(a === Money(1000))      // 참조 비교
    val grid = Grid(listOf(listOf(1, 2), listOf(3, 4)))
    println(grid[1, 0])             // get(1, 0)
    println(4 in grid)              // contains(4)
    val part = "tlin"
    println("ko" + part == "kotlin")   // 문자열도 ==로 내용 비교
    val users = listOf("Lee" to 30, "Kim" to 30, "Park" to 20)
    println(users.sortedWith(compareBy({ it.second }, { it.first })))
}
~~~

<details><summary>실행 결과</summary>

~~~text
Money(amount=2000)
true
true
false
3
true
true
[(Park, 20), (Kim, 30), (Lee, 30)]
~~~

</details>

### 코드 따라가기

1. a + b * 2는 a.plus(b.times(2))로 컴파일
2. a > b는 a.compareTo(b) > 0
3. ==는 data class가 만든 equals로 값을 비교
4. grid[1, 0]은 get(1, 0), 4 in grid는 contains(4)
5. compareBy는 여러 기준을 순서대로 적용하는 Comparator를 생성

### 개념 정리

Kotlin은 연산자 기호마다 대응하는 함수 이름을 정해 두었다. 그 이름의 함수에 operator를 붙이면 기호로 호출할 수 있다. 새로운 기호를 만들 수는 없다. Comparable<T>를 구현하면 <, >, <=, >=를 쓸 수 있다. ==는 null을 안전하게 처리한 equals 호출이고, ===는 참조가 같은지 비교한다. Java에서 문자열을 ==로 비교하면 버그였지만 Kotlin에서는 ==가 올바른 내용 비교다.

#### 연산자와 함수 대응표

| 식 | 호출되는 함수 |
| --- | --- |
| `a + b`, `a - b`, `a * b`, `a / b`, `a % b` | `plus`, `minus`, `times`, `div`, `rem` |
| `a += b` | `plusAssign`. 없으면 `a = a.plus(b)` |
| `-a`, `+a`, `!a` | `unaryMinus`, `unaryPlus`, `not` |
| `a++`, `a--` | `inc`, `dec` |
| `a == b`, `a != b` | `equals` |
| `a > b`, `a < b`, `a >= b`, `a <= b` | `compareTo` |
| `a[i]`, `a[i] = v` | `get`, `set` |
| `a in b`, `a !in b` | `b.contains(a)` |
| `a..b`, `a..<b` | `rangeTo`, `rangeUntil` |
| `a()` | `invoke` |
| `for (x in a)` | `iterator()` |
| `val (x, y) = a` | `component1()`, `component2()` |
| `val p by d` | `getValue`, `setValue` |

- 오버로딩할 수 없는 것: `===`, `&&`, `||`, `?:`, `?.`, `!!`, `=`
- `and`, `or`, `shl` 등은 연산자가 아니라 infix 함수다.

#### 같음과 순서

| 연산 | 의미 | Java |
| --- | --- | --- |
| `a == b` | 값이 같은가. null이어도 안전하다 | `Objects.equals(a, b)` |
| `a === b` | 같은 객체인가 | `a == b` |
| `a < b` | 순서. `Comparable`을 구현하거나 `operator fun compareTo`가 있어야 한다 | `a.compareTo(b) < 0` |

- equals를 재정의하면 hashCode도 재정의해야 한다. data class는 둘 다 만들어 준다.
- 일반 class는 equals를 재정의하지 않으면 `==`도 같은 객체인지를 본다.

#### Comparator를 만드는 함수

| 함수 | 용도 |
| --- | --- |
| `compareBy { it.age }` | 키 하나 |
| `compareBy({ it.age }, { it.name })` | 키 여러 개 |
| `compareByDescending { it.age }` | 내림차순 |
| `.thenBy { }`, `.thenByDescending { }` | 다음 기준 덧붙이기 |
| `.reversed()` | 뒤집기 |
| `nullsFirst()`, `nullsLast()` | null 위치 지정 |

#### 표준 라이브러리가 제공하는 연산자 사용

- 컬렉션: `list + item`, `list - item`, `map + (k to v)`, `x in set`, `map[k] = v`
- Java 타입: `BigDecimal`과 `BigInteger`에 `+`, `-`, `*`, `/`를, `Comparable`을 구현한 날짜 타입에 `<`, `>`를 쓸 수 있다.
- 문자열: `"a" + "b"`, `'a' in "abc"`, `"abc"[0]`

### 주의할 점

의미가 분명하지 않은 연산자 오버로딩은 코드를 읽기 어렵게 만든다. 금액, 벡터, 기간처럼 수학적 의미가 있는 타입에만 쓴다. data class가 아닌 일반 클래스는 equals를 재정의하지 않으면 ==도 참조 비교가 된다.

### Android 실무에서는

Java의 BigDecimal과 Duration, Compose의 Dp와 Offset은 Kotlin에서 +, -, *, 비교 연산자로 쓸 수 있다. map[key], key in map, list[0] 도 같은 규약이다.

### 직접 써 보기

~~~kotlin
data class Money(val amount: Int) : Comparable<Money> {
    ____(other: Money) = Money(amount + other.amount)
    operator fun times(n: Int) = Money(amount * n)
    override fun ____(other: Money) = amount.compareTo(other.amount)
}

class Grid(private val cells: List<List<Int>>) {
    operator fun get(row: Int, col: Int) = cells[row][col]
    ____(value: Int) = cells.any { value in it }
}

fun main() {
    val a = Money(1000)
    val b = Money(500)
    println(a + b * 2)
    println(a > b)
    println(a == Money(1000))
    println(a ____ Money(1000))
    val grid = Grid(listOf(listOf(1, 2), listOf(3, 4)))
    println(grid[1, 0])
    println(4 in grid)
    val part = "tlin"
    println("ko" + part == "kotlin")
    val users = listOf("Lee" to 30, "Kim" to 30, "Park" to 20)
    println(users.sortedWith(____({ it.second }, { it.first })))
}
~~~

<details><summary>빈칸 정답</summary>

1. `operator fun plus`
2. `compareTo`
3. `operator fun contains`
4. `===`
5. `compareBy`

</details>

### 확인 문제

**문제 1.** Kotlin에서 두 String의 내용이 같은지 비교하는 방법은?

- a == b
- a === b
- a.equals(b)로만 가능하다

<details><summary>정답과 해설</summary>

**a == b**

==는 equals 호출로 컴파일된다. ===가 Java의 ==(참조 비교)에 해당한다.

</details>

**문제 2.** a[i] = v 가 호출하는 함수는?

- a.set(i, v)
- a.get(i)
- a.put(v)

<details><summary>정답과 해설</summary>

**a.set(i, v)**

인덱스 읽기는 get, 인덱스 대입은 set 규약이다.

</details>

**문제 3.** operator fun invoke()를 가진 객체 f를 호출하는 방법은?

- f()
- f.call()
- invoke f

<details><summary>정답과 해설</summary>

**f()**

invoke 규약이 있으면 객체를 함수처럼 괄호로 호출할 수 있다. UseCase 클래스에서 자주 쓴다.

</details>

**문제 4.** 출력은?

~~~kotlin
val a = 1 to 2
val b = 1 to 2
println("${a == b} ${a === b}")
~~~

- true false
- true true
- false false

<details><summary>정답과 해설</summary>

**true false**

==는 equals로 내용을, ===는 같은 객체인지를 비교한다. Pair는 data class다.

</details>

## 4. Java에서 호출하기 좋게: @Jvm 어노테이션 (심화)

**한 줄 요약:** Java 코드가 Kotlin을 부를 때 어색한 부분(Companion, 기본 인자, getter, 예외)을 @Jvm 어노테이션으로 Java 관례에 맞춘다.

~~~text
@JvmStatic · @JvmOverloads · @JvmField · @Throws · @file:JvmName · const val
~~~

### Java

~~~java
// Java에서 호출
Config c1 = Config.create();          // @JvmStatic + @JvmOverloads
Config c2 = Config.create("prod");
String name = c2.name;                // @JvmField
int v = Config.VERSION;               // const val
try {
    FileKt.load("");                  // 최상위 함수는 '파일명Kt' 클래스에
} catch (IOException e) { }           // @Throws가 없으면 이 catch가 컴파일 오류

// 어노테이션이 없다면
// Config.Companion.create("default");  c2.getName();
~~~

### Kotlin

~~~kotlin
import java.io.IOException

class Config(@JvmField val name: String) {        // Java: config.name (getter 없이)
    companion object {
        const val VERSION = 1                      // Java: Config.VERSION
        @JvmStatic                                 // Java: Config.create()
        @JvmOverloads                              // Java용 오버로드 생성
        fun create(name: String = "default") = Config(name)
    }
}

@Throws(IOException::class)                        // Java가 catch할 수 있게 선언
fun load(path: String): String {
    if (path.isEmpty()) throw IOException("경로 없음")
    return "data"
}

fun main() {
    println(Config.create().name)
    println(Config.create("prod").name)
    println(load("a.txt"))
}
~~~

<details><summary>실행 결과</summary>

~~~text
default
prod
data
~~~

</details>

### 코드 따라가기

1. @JvmStatic이 Config 클래스에 static create 메서드를 추가
2. @JvmOverloads가 create()와 create(String) 두 메서드를 생성
3. @JvmField는 getter 없이 public 필드로 노출
4. @Throws가 메서드 시그니처에 throws IOException을 기록

### 개념 정리

@는 어노테이션으로 컴파일러나 도구에 메타데이터를 전달한다. @JvmStatic은 companion/object 멤버의 static 브리지를, @JvmOverloads는 기본 인자에 대한 Java 호출용 오버로드를 생성한다. @JvmField는 프로퍼티를 JVM 필드로 노출할 수 있게 한다. @Throws는 Java 호출 시 checked exception 선언 정보를 제공한다. package는 이름 공간, import는 다른 이름 공간의 선언에 접근하는 문법이다.

#### Java에 보이는 모습을 바꾸는 어노테이션

| 어노테이션 | 붙는 곳 | 효과 |
| --- | --- | --- |
| `@JvmStatic` | object나 companion의 멤버 | `Obj.INSTANCE.f()` 대신 `Obj.f()` |
| `@JvmField` | 프로퍼티 | getter 대신 public 필드 |
| `@JvmOverloads` | 기본 인자가 있는 함수와 생성자 | 뒤쪽 인자부터 생략한 오버로드 생성 |
| `@JvmName("x")` | 함수, 접근자 | JVM 메서드 이름 변경 |
| `@file:JvmName("Utils")` | 파일 첫 줄 | 최상위 함수의 클래스 이름을 `UtilsKt`에서 `Utils`로 |
| `@Throws(E::class)` | 함수 | 메서드에 `throws E` 선언 추가 |
| `@JvmSuppressWildcards` | 제네릭 타입 | `List<? extends T>` 대신 `List<T>`로 생성(Dagger에서 자주 필요) |
| `@JvmInline` | value class | value class 선언에 필수 |
| `@Volatile`, `@Synchronized`, `@Transient` | 프로퍼티, 함수 | Java의 volatile, synchronized, transient |

#### 어노테이션을 붙일 대상 지정

Kotlin 프로퍼티 하나는 JVM에서 필드, getter, setter, 생성자 매개변수로 나뉜다. 어노테이션이 어디에 붙을지 접두사로 정한다.

| 접두사 | 붙는 곳 | 예 |
| --- | --- | --- |
| `@field:` | 필드 | `@field:SerializedName("user_id") val userId: Long` |
| `@get:` | getter | `@get:Rule val rule = MainDispatcherRule()` |
| `@set:` | setter | `@set:Inject var repo: Repo` |
| `@param:` | 생성자 매개변수 | `@param:Json(name = "id") val id: Long` |
| `@file:` | 파일 | `@file:JvmName("Strings")` |
| `@all:` | 매개변수, 프로퍼티, 필드, getter, setter 중 해당하는 곳 전부(Kotlin 2.4부터) | `@all:Email val email: String` |

- 접두사를 쓰지 않으면 생성자 매개변수와, 프로퍼티(불가능하면 필드)에 붙는다. Kotlin 2.4 전에는 매개변수에만 붙었으므로 필드에 필요한 어노테이션은 `@field:`로 적어 두는 편이 안전하다.

#### Kotlin 선언이 Java에서 보이는 모습

| Kotlin | Java |
| --- | --- |
| Foo.kt의 최상위 `fun f()` | `FooKt.f()` |
| `val x` / `var x` | `getX()` / `getX()`, `setX()` |
| `val isOk: Boolean` | `isOk()` |
| `object A` | `A.INSTANCE` |
| companion object의 멤버 | `A.Companion.f()` |
| `fun f(a: Int = 0)` | `f(int)` 하나뿐. 기본값을 쓸 수 없다 |
| `fun String.f()` | `FooKt.f(String)` |
| `internal fun f()` | public이고 이름이 바뀐다 |
| `suspend fun f(): T` | `f(Continuation<T>)` |
| `(A) -> B` 타입 | `Function1<A, B>` |
| `Unit` 반환 | `void` |

### 주의할 점

Kotlin의 모든 프로퍼티가 Java public field가 되는 것은 아니다. const는 허용 타입의 최상위/object/companion 프로퍼티 등에 제한된다.

### Android 실무에서는

Java Android 레거시 모듈에서 새 Kotlin 함수 호출 인터페이스를 설계한다.

### 직접 써 보기

~~~kotlin
import java.io.IOException

class Config(____ val name: String) {
    companion object {
        const val VERSION = 1
        ____
        ____
        fun create(name: String = "default") = Config(name)
    }
}

____(IOException::class)
fun load(path: String): String {
    if (path.isEmpty()) throw IOException("경로 없음")
    return "data"
}

fun main() {
    println(Config.create().name)
    println(Config.create("prod").name)
    println(load("a.txt"))
}
~~~

<details><summary>빈칸 정답</summary>

1. `@JvmField`
2. `@JvmStatic`
3. `@JvmOverloads`
4. `@Throws`

</details>

### 확인 문제

**문제 1.** Java가 Kotlin 기본 인자 함수의 생략 호출을 자연스럽게 하려면?

- @JvmOverloads를 붙인다
- 아무것도 하지 않아도 된다
- @JvmStatic을 붙인다

<details><summary>정답과 해설</summary>

**@JvmOverloads를 붙인다**

@JvmOverloads로 기본 인자에 따라 추가 JVM 오버로드를 만들 수 있다.

</details>

**문제 2.** @JvmStatic 없이 Java에서 companion object의 create()를 호출하는 코드는?

- Config.Companion.create()
- Config.create()
- new Config.create()

<details><summary>정답과 해설</summary>

**Config.Companion.create()**

companion object는 Companion이라는 이름의 static 필드에 담긴 객체다. @JvmStatic이 클래스에 static 메서드를 추가해 준다.

</details>

## 5. Java와 Kotlin을 섞어 쓸 때 달라지는 것

**한 줄 요약:** 같은 프로젝트에서 서로 자유롭게 호출된다. 조심할 것은 셋이다. Java에서 온 값의 null 여부, getter/setter가 프로퍼티로 보이는 것, 읽기 전용 List가 Java에서는 그냥 List라는 것.

~~~text
String! (플랫폼 타입) · @Nullable / @NonNull · obj.time ↔ getTime() · isLenient ↔ isLenient() · List ↔ java.util.List
~~~

### Java

~~~java
// Java에서 Kotlin 호출
// data class User(val name: String, var age: Int)
User user = new User("Kim", 30);
user.getName();                      // val → getter
user.setAge(31);                     // var → getter + setter
List<String> names = repo.names();   // Kotlin의 List<String>
names.add("x");                      // 컴파일됨. 예외가 나거나 원본이 바뀔 수 있다

// Kotlin이 null 여부를 알 수 있게 Java 쪽에 어노테이션을 붙인다
@Nullable String findName(@NonNull String id) { ... }
~~~

### Kotlin

~~~kotlin
import java.util.ArrayDeque
import java.util.Date
import java.util.GregorianCalendar
import java.util.concurrent.Callable

fun main() {
    // 1) Java getter/setter → 프로퍼티 문법
    val date = Date(0)
    date.time = 1000L                   // setTime(1000)
    println(date.time)                  // getTime()
    val calendar = GregorianCalendar()
    calendar.isLenient = false          // setLenient(false)
    println(calendar.isLenient)         // isLenient()

    // 2) 플랫폼 타입: Java가 null을 줄 수 있는지 컴파일러는 모른다
    val queue = ArrayDeque<String>()
    val head = queue.peek()             // 타입 String! (비어 있으면 null)
    println(head?.length ?: "null이 옴")
    val safe: String? = queue.peek()    // 권장: nullable로 받기
    println(safe)
    // val bad: String = queue.peek()   // 컴파일되지만 실행 중 예외

    // 3) Java 인터페이스 자리에 람다(SAM 변환)
    val call = Callable { 21 * 2 }
    println(call.call())

    // 4) 읽기 전용 List는 같은 객체를 보는 창일 뿐
    val javaList = java.util.ArrayList<String>()
    javaList.add("a")
    val readOnly: List<String> = javaList
    javaList.add("b")
    println(readOnly)
}
~~~

<details><summary>실행 결과</summary>

~~~text
1000
false
null이 옴
null
42
[a, b]
~~~

</details>

### 코드 따라가기

1. date.time 대입은 setTime, 읽기는 getTime 호출로 컴파일
2. boolean getter isLenient()는 프로퍼티 isLenient로 보임
3. peek()의 반환은 플랫폼 타입이라 null 검사가 선택 사항
4. nullable 타입으로 받아 두면 이후 사용에서 컴파일러가 검사
5. readOnly는 같은 ArrayList를 읽기 전용 인터페이스로 볼 뿐이라 변경이 그대로 보임

### 개념 정리

Kotlin 컴파일러는 Java 선언에 붙은 @Nullable, @NonNull(androidx.annotation, JSpecify 등)을 읽어 String?와 String으로 구분한다. 어노테이션이 없으면 플랫폼 타입(String!)이 되어 null 검사를 강제하지 않는다. Java의 getX(), setX(), isX()는 Kotlin에서 프로퍼티 x로 접근한다. 반대로 Kotlin 프로퍼티는 Java에서 getter와 setter로 보인다. Kotlin의 List와 MutableList는 둘 다 java.util.List로 컴파일되므로 Java 코드는 읽기 전용 List에도 add를 호출할 수 있다.

#### Kotlin에서 Java를 쓸 때 보이는 모습

| Java | Kotlin에서 |
| --- | --- |
| `getX()`, `setX(v)` | `obj.x`, `obj.x = v` |
| `isX()` | `obj.isX` |
| `void f()` | Unit을 반환하는 함수 |
| `Object` | `Any!` |
| `int` / `Integer` | `Int` / `Int!` |
| `int[]` / `String[]` | `IntArray` / `Array<String>` |
| `List<T>` | `(Mutable)List<T!>!` |
| static 멤버 | `ClassName.member` |
| `Foo.class` | `Foo::class.java` |
| SAM 인터페이스 | 람다 |
| 가변 인자 `String...` | `f("a", "b")` 또는 `f(*array)` |
| checked exception | catch가 강제되지 않는다 |

- Java 멤버의 이름이 Kotlin 키워드(`in`, `is`, `object`, `when`, `fun`)와 같으면 백틱으로 감싸서 부른다. System의 in, Mockito의 when이 그렇다.

#### 같은 타입의 두 이름

| Java | Kotlin |
| --- | --- |
| `java.lang.Object` | `kotlin.Any` |
| `java.lang.String` | `kotlin.String` |
| `int`, `java.lang.Integer` | `kotlin.Int` |
| `java.util.List` | `kotlin.collections.List`, `MutableList` |
| `java.util.Map` | `Map`, `MutableMap` |
| `java.lang.Iterable` | `Iterable`, `MutableIterable` |

- 변환 비용은 없다. 같은 객체를 다른 타입 이름으로 볼 뿐이다.
- Java 컬렉션을 Kotlin에서 받을 때 읽기 전용(`List`)으로 볼지 가변(`MutableList`)으로 볼지는 받는 쪽이 정한다.

#### 한 프로젝트에 섞을 때의 사실들

- 같은 모듈에 .java와 .kt 파일이 함께 있을 수 있고 서로 참조한다.
- Kotlin 소스에서 동작하는 어노테이션 프로세서는 KSP(또는 kapt)로 설정한다. Room, Hilt, Moshi가 해당한다.
- Lombok이 만든 getter는 Kotlin 컴파일러에 보이지 않을 수 있다. Lombok 클래스부터 Kotlin으로 옮긴다.
- Kotlin 클래스는 기본이 final이다. Java 쪽에서 상속하던 클래스를 변환하면 `open`을 붙여야 한다.

### 주의할 점

플랫폼 타입을 non-null 타입 변수에 받으면 컴파일은 되지만 null이 오는 순간 예외가 난다. 오래된 Java 라이브러리의 반환값은 일단 nullable로 받는다. Kotlin의 읽기 전용 List를 Java에 넘기면 Java가 수정할 수 있으므로, 지켜야 하면 toList()로 복사본을 넘긴다.

### Android 실무에서는

레거시 Java 모델 클래스에 @Nullable과 @NonNull을 먼저 붙여 두면 Kotlin에서 호출하는 코드가 훨씬 안전해진다. Android SDK는 대부분 어노테이션이 붙어 있어 intent.getStringExtra()가 String?로 보인다.

### 직접 써 보기

~~~kotlin
import java.util.ArrayDeque
import java.util.Date
import java.util.GregorianCalendar
import java.util.concurrent.Callable

fun main() {
    val date = Date(0)
    date.____ = 1000L
    println(date.time)
    val calendar = GregorianCalendar()
    calendar.____ = false
    println(calendar.isLenient)

    val queue = ArrayDeque<String>()
    val head = queue.peek()
    println(head?.length ?: "null이 옴")
    val safe: ____ = queue.peek()
    println(safe)

    val call = ____ { 21 * 2 }
    println(call.call())

    val javaList = java.util.ArrayList<String>()
    javaList.add("a")
    val readOnly: List<String> = javaList
    javaList.add("b")
    println(readOnly)
}
~~~

<details><summary>빈칸 정답</summary>

1. `time`
2. `isLenient`
3. `String?`
4. `Callable`

</details>

### 확인 문제

**문제 1.** Java 메서드 String getTitle()을 Kotlin에서 읽는 자연스러운 코드는?

- obj.title
- obj.getTitle 프로퍼티
- obj::title()

<details><summary>정답과 해설</summary>

**obj.title**

Java의 getter와 setter는 Kotlin에서 프로퍼티 문법으로 접근한다. obj.getTitle()도 동작하지만 IDE가 프로퍼티 문법을 권한다.

</details>

**문제 2.** null 어노테이션이 없는 Java 메서드의 반환값을 가장 안전하게 받는 방법은?

- nullable 타입(String?) 변수로 받는다
- !!를 붙여 받는다
- non-null 타입(String) 변수로 받는다

<details><summary>정답과 해설</summary>

**nullable 타입(String?) 변수로 받는다**

nullable로 받으면 이후 사용할 때마다 컴파일러가 null 처리를 요구한다.

</details>

**문제 3.** Kotlin의 fun names(): List<String> 결과에 Java 코드가 add()를 호출하면?

- 오류 없이 컴파일된다
- add가 없다는 컴파일 오류가 난다
- Kotlin 컴파일러가 막아 준다

<details><summary>정답과 해설</summary>

**오류 없이 컴파일된다**

읽기 전용은 Kotlin 컴파일러만 지키는 규칙이다. Java 쪽에서는 보통의 List다.

</details>

## 종합 실습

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

## 면접에서 설명해 보기

Kotlin/JVM의 기본형 boxing, 최상위 함수, null 어노테이션이 상호운용성에 미치는 영향은?

---

> fun main이 있는 예제는 Kotlin Playground에서 그대로 실행할 수 있습니다. Android 예제는 발췌 코드이며 Gradle 의존성과 import가 필요합니다.
