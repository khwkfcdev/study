# 06강. Data Class, enum, object, sealed, value class

> 데이터 모델, 고정 상수, 싱글턴, 닫힌 상태 계층을 표현하는 선언을 익힙니다.

[목차](../CURRICULUM.md) · [학습실 안내](../README.md)

## 1. data class와 구조 분해

**한 줄 요약:** equals, hashCode, toString, getter를 직접 쓰던 DTO는 data class 한 줄이다. 값을 바꿀 때는 setter 대신 copy로 새 객체를 만든다.

~~~text
data class User(val id: Int, val name: String) · copy · componentN · == · ===
~~~

### Java

~~~java
// Java record (지원되는 Java 환경)
record User(int id, String name) {}
User a = new User(1, "Kim");
User b = new User(a.id(), "Lee");
System.out.println(a.equals(b));
~~~

### Kotlin

~~~kotlin
data class User(val id: Int, val name: String)

fun main() {
    val a = User(1, "Kim")
    val b = a.copy(name = "Lee")   // id는 그대로
    val c = User(1, "Kim")
    println(a)                     // toString 자동 생성
    println(a == c)                // equals: 값 비교
    println(a === c)               // 참조 비교
    val (id, name) = b             // 구조 분해
    println("$id $name")
}
~~~

<details><summary>실행 결과</summary>

~~~text
User(id=1, name=Kim)
true
false
1 Lee
~~~

</details>

### 코드 따라가기

1. 주 생성자의 val을 데이터 필드로 정의
2. copy가 새 User를 생성
3. 구조 분해로 두 프로퍼티 꺼냄
4. equals는 주 생성자 프로퍼티 기준 비교

### 개념 정리

data class는 주 생성자의 프로퍼티를 기반으로 equals, hashCode, toString, componentN, copy 등을 자동 생성한다. ==는 구조적 동등성을 검사하고 ===는 참조 동일성을 검사한다. 구조 분해의 괄호는 component1, component2 등을 순서대로 호출한다.

#### 자동으로 만들어지는 멤버

| 멤버 | 내용 |
| --- | --- |
| `equals()` / `hashCode()` | 주 생성자 프로퍼티의 값으로 비교 |
| `toString()` | `User(id=1, name=Kim)` 형태 |
| `copy(...)` | 일부 프로퍼티만 바꾼 새 객체 |
| `component1()`, `component2()` ... | 구조 분해 `val (id, name) = user` |

- 본문에 선언한 프로퍼티는 위 멤버들에 포함되지 않는다.

#### 조건과 제약

- 주 생성자에 매개변수가 하나 이상 있어야 하고 모두 val이나 var여야 한다.
- data class 자신은 final이다. open, abstract, sealed, inner를 붙일 수 없다.
- 인터페이스를 구현하거나 sealed 타입의 하위 타입이 되는 것은 된다.
- equals나 toString을 직접 쓰면 그것이 쓰인다.

#### Java record와 비교

| 항목 | Kotlin data class | Java record |
| --- | --- | --- |
| 프로퍼티 변경 | val 권장, var도 가능 | 항상 final |
| 일부만 바꾼 복사 | `copy(name = "Lee")` | 없다. 생성자를 다시 호출 |
| 구조 분해 | `val (a, b) = x` | Java 21 패턴 매칭 |
| 다른 클래스 상속 | 가능 | 불가 |

#### 주의할 점

- `copy`는 얕은 복사다. 안에 든 MutableList는 원본과 복사본이 함께 쓴다.
- var 프로퍼티를 가진 data class를 HashSet이나 HashMap의 키로 넣은 뒤 값을 바꾸면 찾을 수 없게 된다. 프로퍼티는 val로 둔다.
- 배열 프로퍼티는 equals가 참조로 비교된다. List를 쓴다.
- 프로퍼티가 많으면 구조 분해보다 이름으로 접근하는 편이 안전하다.
- 의미가 있는 두 값은 Pair보다 이름 있는 data class로 만든다.

#### 쓰이는 곳

서버 응답 DTO, Room의 Entity, 화면 상태(UiState), Navigation 인자, 테스트의 기대값 비교(`assertEquals(expected, actual)`).

### 주의할 점

copy는 깊은 복사가 아니라 얕은 복사다. 내부 mutable 객체 참조도 공유될 수 있다.

### Android 실무에서는

Compose UI State에 data class와 copy를 적용해 변경 상태를 새 객체로 만든다.

### 직접 써 보기

~~~kotlin
____ User(val id: Int, val name: String)

fun main() {
    val a = User(1, "Kim")
    val b = a.____(name = "Lee")
    val c = User(1, "Kim")
    println(a)
    println(a == c)
    println(a ____ c)
    val ____ = b
    println("$id $name")
}
~~~

<details><summary>빈칸 정답</summary>

1. `data class`
2. `copy`
3. `===`
4. `(id, name)`

</details>

### 확인 문제

**문제 1.** data class의 copy는 기본적으로 깊은 복사인가?

- 예
- 아니오
- 컬렉션 프로퍼티만 깊은 복사한다

<details><summary>정답과 해설</summary>

**아니오**

참조 타입 필드는 같은 객체를 가리킬 수 있다.

</details>

**문제 2.** data class P(val a: Int) { var memo = "" } 에서 memo만 다른 두 객체를 ==로 비교하면?

- true: 주 생성자의 프로퍼티만 비교한다
- false: 모든 프로퍼티를 비교한다
- 컴파일 오류가 난다

<details><summary>정답과 해설</summary>

**true: 주 생성자의 프로퍼티만 비교한다**

data class가 만드는 equals, hashCode, toString, copy는 주 생성자에 선언된 프로퍼티만 사용한다.

</details>

**문제 3.** 출력은?

~~~kotlin
data class P(val a: Int, val tags: MutableList<Int>)

fun main() {
    val x = P(1, mutableListOf(1))
    val y = x.copy(a = 2)
    y.tags.add(9)
    println(x.tags)
}
~~~

- [1, 9]
- [1]
- [9]

<details><summary>정답과 해설</summary>

**[1, 9]**

copy는 얕은 복사다. x와 y가 같은 MutableList를 가리킨다.

</details>

## 2. enum class

**한 줄 요약:** Java enum과 거의 같다. 선언이 enum class이고, 목록은 values() 대신 entries, switch 대신 else 없는 when으로 쓴다.

~~~text
enum class Level(val label: String) { LOW("낮음"), HIGH("높음"); fun ... } · entries · valueOf · name · ordinal
~~~

### Java

~~~java
enum Level {
    LOW("낮음"), MID("보통"), HIGH("높음");
    private final String label;
    Level(String label) { this.label = label; }
    String getLabel() { return label; }
}
String color(Level level) {
    switch (level) {
        case LOW: return "green";
        case MID: return "yellow";
        default: return "red";   // default가 누락 검사를 가린다
    }
}
~~~

### Kotlin

~~~kotlin
enum class Level(val label: String) {
    LOW("낮음"), MID("보통"), HIGH("높음");   // 멤버가 뒤따르면 ; 필요

    fun isAtLeast(other: Level) = ordinal >= other.ordinal
}

fun color(level: Level): String = when (level) {   // else 없음
    Level.LOW -> "green"
    Level.MID -> "yellow"
    Level.HIGH -> "red"
}

fun main() {
    println(Level.entries)
    println(Level.valueOf("MID").label)
    println(Level.HIGH.isAtLeast(Level.MID))
    println(color(Level.LOW))
    println(Level.entries.map { it.name.lowercase() })
}
~~~

<details><summary>실행 결과</summary>

~~~text
[LOW, MID, HIGH]
보통
true
green
[low, mid, high]
~~~

</details>

### 코드 따라가기

1. 각 상수는 생성자 인자를 받은 단일 인스턴스
2. entries가 선언 순서대로 담긴 리스트를 반환
3. valueOf는 이름이 일치하는 상수를 찾고 없으면 예외
4. when이 세 상수를 모두 처리했으므로 else가 필요 없음

### 개념 정리

enum class는 정해진 개수의 인스턴스만 갖는 타입이다. 생성자 프로퍼티와 메서드를 가질 수 있고, 상수 목록 뒤에 멤버를 선언하려면 세미콜론으로 구분한다(Kotlin에서 세미콜론이 꼭 필요한 드문 자리다). 모든 상수를 처리한 when은 else 없이 값으로 쓸 수 있고, 상수를 추가하면 처리하지 않은 when이 컴파일 오류가 된다. entries는 Kotlin 1.9부터 values()를 대신하는 불변 리스트다.

#### enum이 제공하는 멤버

| 멤버 | 설명 |
| --- | --- |
| `name` | 상수 이름(String) |
| `ordinal` | 선언 순서. 0부터 |
| `entries` | 전체 상수 목록. Kotlin 1.9부터 `values()`를 대신한다 |
| `valueOf("X")` | 이름으로 상수 찾기. 없으면 IllegalArgumentException |
| `a < b`, `compareTo` | 선언 순서로 비교 |
| `enumValueOf<T>("X")`, `enumEntries<T>()` | 타입 인자로 받는 버전 |

#### enum 안에 둘 수 있는 것

- 생성자 프로퍼티, 메서드, 인터페이스 구현, companion object
- 상수마다 다른 구현(추상 메서드):

~~~kotlin
enum class Op(val symbol: String) {
    PLUS("+") { override fun apply(a: Int, b: Int) = a + b },
    MINUS("-") { override fun apply(a: Int, b: Int) = a - b };

    abstract fun apply(a: Int, b: Int): Int

    companion object {
        fun from(symbol: String): Op? = entries.find { it.symbol == symbol }
    }
}
~~~

- 다른 클래스를 상속할 수는 없다.

#### enum과 sealed 타입의 선택

| 항목 | enum class | sealed class / interface |
| --- | --- | --- |
| 인스턴스 | 상수마다 하나 | 하위 타입마다 여러 개 만들 수 있다 |
| 상태별 데이터 | 모든 상수가 같은 프로퍼티 구성 | 타입마다 다른 프로퍼티 |
| 전체 목록 | `entries` | 없다 |
| 저장·전송 | 이름 문자열로 간단 | 직접 변환해야 한다 |

#### when과 함께

- 모든 상수를 분기하면 else가 필요 없다.
- else를 넣어 두면 상수를 추가했을 때 컴파일러가 알려 주지 않는다.
- 서버에서 모르는 값이 올 수 있으면 `UNKNOWN` 상수를 두고 변환 함수에서 처리한다.

### 주의할 점

valueOf는 없는 이름에 IllegalArgumentException을 던진다. 서버 문자열을 바꿀 때는 entries.find { it.name == value } 로 null을 받는다. ordinal을 DB에 저장하면 상수 순서를 바꾸는 순간 데이터가 깨진다. 이름이나 별도 코드 값을 저장한다.

### Android 실무에서는

정렬 기준이나 필터 탭처럼 딸린 데이터가 없는 고정 선택지는 enum, 상태마다 다른 데이터를 가지면 sealed 타입을 쓴다.

### 직접 써 보기

~~~kotlin
____ Level(val label: String) {
    LOW("낮음"), MID("보통"), HIGH("높음")____

    fun isAtLeast(other: Level) = ordinal >= other.ordinal
}

fun color(level: Level): String = when (level) {
    Level.LOW -> "green"
    Level.MID -> "yellow"
    Level.HIGH -> "red"
}

fun main() {
    println(Level.____)
    println(Level.____("MID").label)
    println(Level.HIGH.isAtLeast(Level.MID))
    println(color(Level.LOW))
    println(Level.entries.map { it.name.lowercase() })
}
~~~

<details><summary>빈칸 정답</summary>

1. `enum class`
2. `;`
3. `entries`
4. `valueOf`

</details>

### 확인 문제

**문제 1.** enum 상수 목록 뒤에 함수를 선언할 때 필요한 것은?

- 마지막 상수 뒤의 세미콜론
- companion object
- open 키워드

<details><summary>정답과 해설</summary>

**마지막 상수 뒤의 세미콜론**

상수 목록과 멤버 선언을 세미콜론으로 구분한다.

</details>

**문제 2.** enum에 상수 ARCHIVED를 추가했다. else 없이 값으로 쓰던 when은 어떻게 되나?

- 컴파일 오류로 누락을 알려 준다
- 실행 중 조용히 null을 반환한다
- 자동으로 첫 번째 분기를 선택한다

<details><summary>정답과 해설</summary>

**컴파일 오류로 누락을 알려 준다**

값으로 쓰는 when은 모든 경우를 처리해야 한다. else를 넣지 않았기 때문에 컴파일러가 누락을 잡아 준다.

</details>

## 3. object와 companion object

**한 줄 요약:** static 키워드가 없다. 싱글턴은 object, 클래스에 딸린 static 멤버와 팩토리는 companion object에 둔다.

~~~text
object Session · companion object · object : Interface
~~~

### Java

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

### Kotlin

~~~kotlin
object Session {                          // 싱글턴
    var token: String? = null
}

class User private constructor(val name: String) {
    companion object {
        const val MAX_NAME = 10
        fun create(name: String) = User(name.take(MAX_NAME))
    }
}

fun main() {
    Session.token = "abc"
    println(Session.token)
    val user = User.create("KotlinDeveloper")   // 클래스 이름으로 호출
    println(user.name)
    val task = object : Runnable {              // 익명 객체
        override fun run() = println("Run")
    }
    task.run()
}
~~~

<details><summary>실행 결과</summary>

~~~text
abc
KotlinDeve
Run
~~~

</details>

### 코드 따라가기

1. object는 단일 인스턴스 제공
2. companion은 클래스와 연결된 객체
3. create로 private 생성자 접근
4. 익명 object는 인터페이스 구현 객체 생성

### 개념 정리

object 선언은 이름을 가진 싱글턴 객체를 정의한다. JVM에서 필요 시 초기화되며 싱글턴 인스턴스를 사용한다. companion object는 클래스 인스턴스 없이 접근하는 객체로 팩토리나 상수를 담기 적합하다. object : Interface는 익명 객체를 생성하는 객체 표현식이다.

#### object 키워드의 쓰임

| 형태 | 의미 | 만들어지는 시점 |
| --- | --- | --- |
| `object Name { }` | 싱글턴 선언 | 처음 접근할 때. 스레드에 안전하다 |
| `companion object { }` | 클래스에 딸린 객체. 클래스당 하나 | 바깥 클래스가 로딩될 때 |
| `object : T { }` | 익명 객체 식 | 그 코드가 실행될 때마다 |
| `data object Name` | toString이 이름으로 나오는 싱글턴(Kotlin 1.9부터) | 처음 접근할 때 |

#### Java static을 옮기는 곳

| Java | Kotlin |
| --- | --- |
| static 유틸 메서드 | 최상위 함수 |
| static 팩토리 메서드 | companion object의 함수 |
| `static final` 상수 | `const val`(최상위 또는 companion) |
| static 필드 | object나 companion의 프로퍼티 |
| static 초기화 블록 | companion의 `init { }` |
| 싱글턴 클래스 | `object` |

#### companion object 세부

- 바깥 클래스의 private 생성자와 멤버에 접근할 수 있다. 그래서 팩토리 함수를 두기에 맞다.
- 이름을 붙이거나(`companion object Factory`) 인터페이스를 구현할 수 있다.
- 확장할 수 있다: `fun User.Companion.fromJson(json: String): User`
- JVM의 진짜 static이 아니라 `Companion`이라는 객체의 멤버다. Java에서는 `User.Companion.create()`로 보인다.
- `@JvmStatic`, `@JvmField`, `const`를 붙이면 Java에서 static처럼 접근된다.

#### const val의 조건

- 최상위, object, companion object 안에서만 선언한다.
- 기본 타입과 String만 된다. 함수 호출 결과는 넣을 수 없다.
- 컴파일할 때 사용하는 쪽에 값이 그대로 박힌다. 프로퍼티 중에서 어노테이션 인자로 쓸 수 있는 것은 const val뿐이다.

#### 싱글턴을 쓸 때

- object는 생성자 매개변수를 가질 수 없다. Context처럼 인자가 필요한 싱글턴은 DI(Hilt의 `@Singleton`)로 만든다.
- object 안의 var는 전역 가변 상태다. 테스트끼리 서로 영향을 주고 동시 접근에도 보호되지 않는다.

### 주의할 점

object의 초기화 안전성이 내부 mutable 상태의 동시성까지 보장하지는 않는다. companion 멤버는 JVM static과 동일하지 않을 수 있다.

### Android 실무에서는

상수나 팩토리에는 companion을, 의존성은 가능하면 DI로 관리한다.

### 직접 써 보기

~~~kotlin
____ Session {
    var token: String? = null
}

class User ____(val name: String) {
    ____ {
        ____ MAX_NAME = 10
        fun create(name: String) = User(name.take(MAX_NAME))
    }
}

fun main() {
    Session.token = "abc"
    println(Session.token)
    val user = User.create("KotlinDeveloper")
    println(user.name)
    val task = object : Runnable {
        override fun run() = println("Run")
    }
    task.run()
}
~~~

<details><summary>빈칸 정답</summary>

1. `object`
2. `private constructor`
3. `companion object`
4. `const val`

</details>

### 확인 문제

**문제 1.** companion object의 일반 함수가 항상 Java static 메서드인가?

- 예
- 아니오
- private 함수만 static이 된다

<details><summary>정답과 해설</summary>

**아니오**

companion 객체의 멤버이며 @JvmStatic으로 Java static 브리지를 만들 수 있다.

</details>

**문제 2.** Kotlin의 object Session { var token: String? = null } 을 Java에서 읽는 코드는?

- Session.INSTANCE.getToken()
- Session.getToken()
- new Session().getToken()

<details><summary>정답과 해설</summary>

**Session.INSTANCE.getToken()**

object는 INSTANCE라는 static 필드에 담긴 싱글턴으로 컴파일된다. @JvmStatic이나 @JvmField를 붙이면 더 짧게 접근할 수 있다.

</details>

## 4. sealed 타입과 빠짐없는 when

**한 줄 요약:** 상태마다 들고 있는 데이터가 다르면 enum 대신 sealed 타입을 쓴다. 하위 타입이 컴파일 시점에 닫혀 있어 when에서 빠뜨린 경우를 컴파일러가 잡는다.

~~~text
sealed interface · data object · data class · when (else 없음)
~~~

### Java

~~~java
// Java 17+: sealed interface + record
sealed interface UiState permits Loading, Success, Error {}
record Loading() implements UiState {}
record Success(List<String> names) implements UiState {}
record Error(String message) implements UiState {}
// Java 21의 switch 패턴 매칭 전에는 instanceof 체인으로 분기했다.
~~~

### Kotlin

~~~kotlin
sealed interface UiState {
    data object Loading : UiState
    data class Success(val names: List<String>) : UiState
    data class Error(val message: String) : UiState
}

fun label(state: UiState): String = when (state) {     // else 없음
    UiState.Loading -> "로딩"
    is UiState.Success -> "성공 ${state.names.size}건"   // 스마트 캐스트
    is UiState.Error -> "실패: ${state.message}"
}

fun main() {
    println(label(UiState.Loading))
    println(label(UiState.Success(listOf("A", "B"))))
    println(label(UiState.Error("timeout")))
    println(UiState.Loading)     // data object라 이름이 출력됨
}
~~~

<details><summary>실행 결과</summary>

~~~text
로딩
성공 2건
실패: timeout
Loading
~~~

</details>

### 코드 따라가기

1. sealed interface가 하위 타입을 이 파일의 세 가지로 제한
2. Loading은 데이터 없는 단일 객체, Success와 Error는 각자 다른 데이터를 보유
3. when의 is 분기 안에서 state가 해당 타입으로 스마트 캐스트
4. 세 경우를 모두 처리했으므로 else 없이 값으로 사용

### 개념 정리

sealed 타입은 직접 하위 타입을 같은 모듈의 같은 패키지 안에서만 선언할 수 있게 닫아 둔 타입이다. 하위 타입마다 다른 프로퍼티를 가질 수 있어 로딩, 성공, 실패처럼 모양이 다른 상태를 표현하기 좋다. 데이터가 없는 상태는 data object로 선언하면 toString이 이름으로 나온다(Kotlin 1.9+). 컴파일러가 하위 타입 전체를 알고 있으므로 when이 모든 경우를 처리했는지 검사한다.

#### sealed class와 sealed interface

| 항목 | sealed class | sealed interface |
| --- | --- | --- |
| 생성자와 공통 프로퍼티 | 가질 수 있다 | 없다 |
| 하위 타입이 여러 개를 구현 | 불가(클래스는 하나만 상속) | 가능 |
| 고르는 기준 | 공통 상태가 필요할 때 | 그 밖의 경우(기본) |

- 하위 타입은 같은 모듈의 같은 패키지 안에서만 선언할 수 있다. 보통 sealed 타입 안에 중첩해서 `UiState.Loading`처럼 쓴다.

#### 하위 타입으로 쓸 수 있는 것

| 선언 | 쓰는 경우 |
| --- | --- |
| `data object Loading` | 데이터가 없는 상태 |
| `data class Success(val items: List<Item>)` | 데이터가 있는 상태 |
| 일반 `class` | 값 비교가 필요 없을 때 |
| 또 다른 sealed 타입 | 계층을 나눌 때 |

#### 빠짐없는 when이 되는 조건

- when의 대상이 sealed 타입이고 모든 하위 타입을 분기했다.
- object 하위 타입은 이름만으로(`UiState.Loading ->`), class 하위 타입은 `is`로 분기한다.
- 값으로 쓰는 when은 항상 검사하고, 문으로 쓰는 when도 Kotlin 1.7부터 누락이 오류다.

#### 자주 쓰는 모양

~~~kotlin
sealed interface LoadResult<out T> {
    data class Success<T>(val data: T) : LoadResult<T>
    data class Failure(val error: Throwable) : LoadResult<Nothing>
}
~~~

- 화면 상태(UiState), 작업 결과, 사용자 동작(Action), 오류 종류, 내비게이션 목적지를 이렇게 표현한다.

#### Java와 비교

- Java 17의 `sealed ... permits A, B`와 같다. Kotlin은 permits 목록 없이 선언 위치로 정한다.
- 라이브러리의 공개 API로 내보낸 sealed 타입에 하위 타입을 추가하면 사용하는 쪽의 when이 컴파일되지 않게 된다.

### 주의할 점

when에 else를 넣으면 새 상태를 추가해도 컴파일러가 알려 주지 않는다. sealed 타입 분기에는 else를 쓰지 않는다. 공통 프로퍼티나 생성자가 필요 없으면 sealed class보다 sealed interface를 쓴다.

### Android 실무에서는

로딩, 성공, 실패 상태 각각에 필요한 데이터만 갖게 한다.

### 직접 써 보기

~~~kotlin
____ UiState {
    ____ Loading : UiState
    data class Success(val names: List<String>) : UiState
    data class Error(val message: String) : UiState
}

fun label(state: UiState): String = when (state) {
    UiState.Loading -> "로딩"
    ____ UiState.Success -> "성공 ${state.names.size}건"
    is UiState.Error -> "실패: ${state.message}"
}

fun main() {
    println(label(UiState.Loading))
    println(label(UiState.Success(listOf("A", "B"))))
    println(label(UiState.Error("timeout")))
    println(UiState.Loading)
}
~~~

<details><summary>빈칸 정답</summary>

1. `sealed interface`
2. `data object`
3. `is`

</details>

### 확인 문제

**문제 1.** sealed UiState에 새 상태를 추가하고 exhaustive when에서 빠뜨리면?

- 새 상태는 조용히 무시된다
- 컴파일 오류가 난다
- 실행 중 NPE가 난다

<details><summary>정답과 해설</summary>

**컴파일 오류가 난다**

모든 경우를 처리해야 하는 when 표현식에서는 누락된 분기를 추가해야 한다.

</details>

**문제 2.** sealed 타입을 when으로 분기하면서 else를 넣으면 생기는 문제는?

- 새 타입을 빠뜨려도 알려 주지 않는다
- 스마트 캐스트가 되지 않아 오류가 난다
- 실행 속도가 크게 느려진다

<details><summary>정답과 해설</summary>

**새 타입을 빠뜨려도 알려 주지 않는다**

else가 나머지 전부를 받아 버려서 새 타입이 조용히 else로 처리된다.

</details>

## 5. value class와 typealias (심화)

**한 줄 요약:** String userId, String orderId처럼 같은 타입이 섞이는 실수를 value class로 막는다. 실행 중에는 대부분 감싼 값 그대로라 객체 할당 비용이 거의 없다.

~~~text
@JvmInline value class UserId(val value: String) · typealias Handler = (Int) -> Unit
~~~

### Java

~~~java
// 대응 문법이 없어 래퍼 클래스를 만든다(객체 할당 발생).
final class UserId {
    final String value;
    UserId(String value) { this.value = value; }
}
// 그래서 실무에서는 String을 그대로 넘기다 순서를 바꿔 넣는 버그가 생긴다.
String cancel(String userId, String orderId) { ... }
~~~

### Kotlin

~~~kotlin
@JvmInline
value class UserId(val value: String)

@JvmInline
value class OrderId(val value: String) {
    init { require(value.startsWith("O-")) { "주문 ID 형식 오류" } }
}

typealias ClickHandler = (UserId) -> Unit   // 별명일 뿐 새 타입이 아님

fun cancel(user: UserId, order: OrderId) =
    "${user.value}가 ${order.value} 취소"

fun main() {
    val user = UserId("U-1")
    val order = OrderId("O-9")
    println(cancel(user, order))
    // cancel(order, user)   // 컴파일 오류: 순서를 바꿔 넣을 수 없음
    val onClick: ClickHandler = { println("clicked ${it.value}") }
    onClick(user)
    println(user)
}
~~~

<details><summary>실행 결과</summary>

~~~text
U-1가 O-9 취소
clicked U-1
UserId(value=U-1)
~~~

</details>

### 코드 따라가기

1. UserId와 OrderId는 컴파일할 때 서로 다른 타입으로 검사
2. init 블록이 생성 시 형식을 검증
3. 바이트코드에서는 대부분 String으로 치환되어 전달
4. ClickHandler는 (UserId) -> Unit의 다른 이름일 뿐

### 개념 정리

value class는 프로퍼티 하나를 감싸는 타입이다. 컴파일러는 UserId와 OrderId를 서로 다른 타입으로 검사하지만, 바이트코드에서는 가능한 한 내부 값(String)으로 바꿔 넣어 래퍼 객체를 만들지 않는다. JVM에서는 @JvmInline을 붙여야 한다. typealias는 새 타입을 만들지 않고 긴 타입에 별명만 붙인다. 그래서 typealias로는 두 String을 구분할 수 없다.

#### 세 가지 비교

| 항목 | value class | typealias | 프로퍼티 1개인 data class |
| --- | --- | --- | --- |
| 새 타입인가 | 그렇다 | 아니다. 같은 타입의 다른 이름 | 그렇다 |
| 실행 중 비용 | 대부분 없다 | 없다 | 객체 할당 |
| equals | 감싼 값으로 비교 | – | 값으로 비교 |
| Java에서 사용 | 어렵다 | 원래 타입 그대로 | 쉽다 |

#### value class 규칙

- JVM에서는 선언 위에 `@JvmInline`을 붙여야 한다.
- 주 생성자에 val 프로퍼티 하나만 둔다.
- init 블록, 메서드, 계산 프로퍼티, 인터페이스 구현은 된다. 저장소가 있는 프로퍼티를 더 두거나 상속하는 것은 안 된다.
- `===`(참조 비교)는 쓸 수 없다.
- 감싼 객체가 실제로 만들어지는(박싱되는) 경우: 제네릭 인자로 쓸 때(`List<UserId>`), 인터페이스 타입으로 다룰 때, 기본 타입을 감싼 것을 nullable로 쓸 때.
- 표준 라이브러리의 예: `kotlin.time.Duration`, `UInt`, `Result`.

#### typealias를 쓰는 곳

- 긴 함수 타입에 이름 붙이기: `typealias OnResult = (Result<User>) -> Unit`
- 긴 제네릭 타입 줄이기: `typealias UserMap = Map<String, List<User>>`
- 최상위에 선언한다. Kotlin 2.3부터는 클래스, 인터페이스, object 안에도 선언할 수 있다. 함수 안에는 선언할 수 없다.
- 이름이 겹치는 두 클래스를 함께 쓸 때는 typealias 대신 import 별칭도 된다: `import com.a.User as RemoteUser`

### 주의할 점

value class를 제네릭 인자, nullable 타입, 인터페이스 타입으로 쓰면 박싱되어 객체가 생긴다. Java에서는 value class를 받는 함수의 이름이 바뀌어(맹글링) 호출하기 어렵다. Java와 공유하는 API에는 쓰지 않는다.

### Android 실무에서는

Compose의 Color, Dp와 kotlin.time.Duration이 value class다. 직접 쓸 때는 ID, 금액, 단위처럼 원시 타입이 섞이기 쉬운 값에 적용한다.

### 직접 써 보기

~~~kotlin
@JvmInline
____ UserId(val value: String)

@JvmInline
value class OrderId(val value: String) {
    ____ { require(value.startsWith("O-")) { "주문 ID 형식 오류" } }
}

____ ClickHandler = (UserId) -> Unit

fun cancel(user: UserId, order: OrderId) =
    "${user.value}가 ${order.value} 취소"

fun main() {
    val user = UserId("U-1")
    val order = OrderId("O-9")
    println(cancel(user, order))

    val onClick: ClickHandler = { println("clicked ${it.value}") }
    onClick(user)
    println(user)
}
~~~

<details><summary>빈칸 정답</summary>

1. `value class`
2. `init`
3. `typealias`

</details>

### 확인 문제

**문제 1.** typealias Name = String 으로 선언한 Name과 String의 관계는?

- 완전히 같은 타입이라 서로 그대로 대입된다
- 서로 다른 타입이라 변환이 필요하다
- Name이 String의 하위 타입이다

<details><summary>정답과 해설</summary>

**완전히 같은 타입이라 서로 그대로 대입된다**

typealias는 별명만 만든다. 타입을 구분하려면 value class를 써야 한다.

</details>

**문제 2.** value class를 쓰는 주된 이유는?

- 할당 비용 없이 타입을 구분한다
- 여러 프로퍼티를 묶어 equals를 생성한다
- 값을 여러 스레드에서 공유한다

<details><summary>정답과 해설</summary>

**할당 비용 없이 타입을 구분한다**

프로퍼티는 하나만 가질 수 있고, 컴파일러가 가능한 곳에서 내부 값으로 대체한다.

</details>

## 종합 실습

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

## 면접에서 설명해 보기

data class의 equals/hashCode/copy는 어떤 프로퍼티를 기준으로 생성되는가?

---

> fun main이 있는 예제는 Kotlin Playground에서 그대로 실행할 수 있습니다. Android 예제는 발췌 코드이며 Gradle 의존성과 import가 필요합니다.
