# 07강. 상속, 인터페이스, SAM

> 기본이 final인 Kotlin의 상속 규칙과 인터페이스, 람다로 구현하는 인터페이스를 Java와 비교합니다.

[목차](../CURRICULUM.md) · [학습실 안내](../README.md)

## 1. open, override, super

**한 줄 요약:** Java와 반대로 클래스와 메서드가 기본 final이다. 상속과 재정의를 허용하려면 open을 붙이고, 재정의할 때는 override가 필수다.

~~~text
open class Parent · class Child : Parent() · override fun · super
~~~

### Java

~~~java
class Animal {
    final String name;
    Animal(String name) { this.name = name; }
    String speak() { return "..."; }             // 기본이 재정의 가능
    final String intro() { return name + ": " + speak(); }
}
class Dog extends Animal {
    Dog(String name) { super(name); }
    @Override String speak() { return "멍멍"; }    // @Override는 선택
}
~~~

### Kotlin

~~~kotlin
open class Animal(val name: String) {
    open fun speak() = "..."
    fun intro() = "$name: ${speak()}"    // open이 없어 재정의 불가
}

class Dog(name: String) : Animal(name) {
    override fun speak() = "멍멍"
}

class Puppy : Animal("강아지") {
    override fun speak() = super.speak() + " 낑"
}

fun main() {
    val animal: Animal = Dog("바둑이")
    println(animal.intro())       // 실제 타입 Dog의 speak 호출
    println(Puppy().intro())
}
~~~

<details><summary>실행 결과</summary>

~~~text
바둑이: 멍멍
강아지: ... 낑
~~~

</details>

### 코드 따라가기

1. Animal과 speak에 open을 붙여 상속과 재정의를 허용
2. Dog(name)이 상위 생성자 Animal(name)을 호출
3. 변수 타입은 Animal이지만 실행 시 Dog.speak가 선택됨
4. Puppy는 super.speak()로 상위 구현을 재사용

### 개념 정리

Kotlin의 일반 클래스와 멤버는 기본적으로 final이다. 상속이나 오버라이드를 허용할 때 open을 붙인다. 콜론 뒤는 상위 타입, Parent()는 상위 생성자 호출이다. override는 상위 멤버 재정의를 명시하고 super는 상위 구현에 접근한다.

#### 상속에 관한 수식어

| 수식어 | 붙는 곳 | 의미 |
| --- | --- | --- |
| (없음) | 클래스, 멤버 | final. 상속과 재정의 불가 |
| `open` | 클래스, 멤버 | 상속과 재정의 허용 |
| `abstract` | 클래스, 멤버 | 구현이 없다. 자동으로 open |
| `override` | 멤버 | 재정의. 그 자체가 다시 open이다 |
| `final override` | 멤버 | 재정의하되 더 아래에서는 금지 |
| `sealed` | 클래스 | 정해진 하위 타입만 |

- 인터페이스의 멤버는 기본이 open이다.
- 프로퍼티도 재정의한다. `open val x`를 `override val x`로. val을 var로 재정의할 수 있고 반대는 안 된다.

#### 상위 생성자 호출

~~~kotlin
class A(x: Int) : Base(x)                 // 주 생성자에서 바로 호출

class B : Base {                          // 부 생성자만 있을 때
    constructor(x: Int) : super(x)
}
~~~

#### 초기화 순서의 함정

- 상위 클래스의 생성자가 실행되는 동안 하위 클래스의 프로퍼티는 아직 초기화되지 않았다.
- 상위 생성자나 init에서 open 멤버를 부르면 하위의 재정의가 초기화 전 값(null, 0)을 보고 실행된다.
- 생성자와 init에서는 open 멤버를 호출하지 않는다.

#### 기본이 final인 이유와 영향

- 상속을 염두에 두고 설계하지 않은 클래스를 재정의하면 내부 동작이 깨지기 쉽다. Kotlin은 상속을 허용할 곳만 표시하게 했다.
- final 클래스를 상속해야 동작하는 도구와 부딪힌다. Mockito 4까지는 기본 설정으로 final 클래스를 mock하지 못했다. 인터페이스와 Fake를 쓰거나 MockK를 쓴다.
- 구현을 재사용하려는 목적이라면 상속보다 인터페이스와 위임(`by`)을 먼저 본다.

#### Any의 멤버

모든 클래스는 `Any`를 상속하고 `equals`, `hashCode`, `toString`을 재정의할 수 있다. equals를 재정의하면 hashCode도 함께 재정의한다.

### 주의할 점

override 멤버는 기본적으로 다시 override 가능하다. 막으려면 final override를 사용한다. 생성 시 open 멤버 호출은 초기화 순서 때문에 위험하다.

### Android 실무에서는

공통 Base 클래스보다는 기능 인터페이스와 조합을 먼저 고려한다.

### 직접 써 보기

~~~kotlin
____ Animal(val name: String) {
    ____ speak() = "..."
    fun intro() = "$name: ${speak()}"
}

class Dog(name: String) : ____ {
    override fun speak() = "멍멍"
}

class Puppy : Animal("강아지") {
    override fun speak() = ____.speak() + " 낑"
}

fun main() {
    val animal: Animal = Dog("바둑이")
    println(animal.intro())
    println(Puppy().intro())
}
~~~

<details><summary>빈칸 정답</summary>

1. `open class`
2. `open fun`
3. `Animal(name)`
4. `super`

</details>

### 확인 문제

**문제 1.** Kotlin class에 open이 없으면 일반적으로 상속 가능한가?

- 가능
- 불가능
- 같은 파일 안에서만 가능하다

<details><summary>정답과 해설</summary>

**불가능**

Kotlin 클래스는 기본 final이다.

</details>

**문제 2.** 상위 클래스의 open 함수와 같은 시그니처의 함수를 override 없이 선언하면?

- 컴파일 오류가 난다
- 경고만 나오고 동작한다
- Java의 @Override 생략처럼 정상 동작한다

<details><summary>정답과 해설</summary>

**컴파일 오류가 난다**

Kotlin은 override를 반드시 쓰게 해서 의도하지 않은 재정의와 오타를 막는다.

</details>

**문제 3.** 출력은?

~~~kotlin
open class A {
    init { show() }
    open fun show() {}
}
class B : A() {
    val name = "b"
    override fun show() = println(name)
}

fun main() { B() }
~~~

- null
- b
- 컴파일 오류

<details><summary>정답과 해설</summary>

**null**

상위 생성자가 실행될 때 B의 name은 아직 초기화 전이다. 생성자와 init에서 open 멤버를 부르지 않는다.

</details>

## 2. interface, abstract, 다중 구현

**한 줄 요약:** extends와 implements의 구분 없이 콜론 뒤에 나열한다. 인터페이스도 구현을 가질 수 있고, 같은 이름의 기본 구현이 겹치면 super<타입>으로 고른다.

~~~text
interface · abstract class · abstract fun · super<A>.foo()
~~~

### Java

~~~java
interface Logger {
    default void log(String text) { System.out.println("LOG " + text); }
}
interface Tracker {
    String getTag();
    default void log(String text) { System.out.println("TRACK " + text); }
}
abstract class Repository {
    abstract String load();
}
class LocalRepository extends Repository implements Logger, Tracker {
    @Override String load() { return "local data"; }
    @Override public String getTag() { return "local"; }
    @Override public void log(String text) {
        Logger.super.log(text);
        Tracker.super.log(text);
    }
}
~~~

### Kotlin

~~~kotlin
interface Logger {
    fun log(text: String) = println("LOG $text")        // 기본 구현
}
interface Tracker {
    val tag: String                                     // 추상 프로퍼티
    fun log(text: String) = println("TRACK[$tag] $text")
}

abstract class Repository {
    abstract fun load(): String
    fun describe() = "repo=${load()}"
}

class LocalRepository : Repository(), Logger, Tracker {
    override val tag = "local"
    override fun load() = "local data"
    override fun log(text: String) {     // 구현이 겹치므로 직접 골라야 함
        super<Logger>.log(text)
        super<Tracker>.log(text)
    }
}

fun main() {
    val repo = LocalRepository()
    println(repo.describe())
    repo.log("hi")
}
~~~

<details><summary>실행 결과</summary>

~~~text
repo=local data
LOG hi
TRACK[local] hi
~~~

</details>

### 코드 따라가기

1. Repository()는 괄호가 있으니 클래스(생성자 호출), Logger와 Tracker는 인터페이스
2. abstract fun load를 구현하지 않으면 컴파일 오류
3. 두 인터페이스의 log 기본 구현이 겹쳐 override가 필수
4. super<Logger>, super<Tracker>로 각 구현을 지정해 호출

### 개념 정리

인터페이스는 계약과 기본 구현을 정의할 수 있지만 일반적인 backing field는 갖지 않는다. 추상 클래스는 생성자와 상태 및 구현을 가질 수 있고 직접 인스턴스화할 수 없다. 한 클래스는 한 클래스만 상속하지만 여러 인터페이스를 구현할 수 있다.

#### interface와 abstract class 비교

| 항목 | interface | abstract class |
| --- | --- | --- |
| 직접 인스턴스 생성 | 불가 | 불가 |
| 생성자 | 없다 | 있다 |
| 값을 저장하는 프로퍼티 | 없다 | 있다 |
| 구현이 있는 메서드 | 가능 | 가능 |
| 한 클래스가 여러 개 | 여러 개 구현 가능 | 하나만 상속 |
| protected 멤버 | 없다 | 가능 |

- 기본은 interface다. 공통 상태나 생성자 로직, protected 메서드가 필요할 때만 abstract class를 쓴다.

#### 인터페이스의 프로퍼티

~~~kotlin
interface Named {
    val name: String                          // 추상: 구현하는 쪽이 제공
    val display: String get() = "[$name]"     // getter로 구현 제공
}
class User(override val name: String) : Named
~~~

- 인터페이스에는 저장소가 없으므로 `val x = 1`처럼 초기화식을 쓸 수 없다.

#### 구현 충돌 규칙

- 두 인터페이스에 같은 시그니처의 멤버가 있으면 구현하는 클래스가 반드시 override해야 한다. 한쪽에만 구현이 있어도 마찬가지다.
- override 안에서 `super<A>.f()`로 어느 쪽 구현을 쓸지 고른다.

#### 선언 문법

- `class C : Base(), A, B`: 괄호가 있는 것이 상위 클래스(생성자 호출), 나머지가 인터페이스다. 순서는 상관없다.
- 인터페이스가 다른 인터페이스를 상속할 수 있다: `interface B : A`
- Java의 default 메서드가 Kotlin 인터페이스의 구현 있는 메서드에 해당한다.

#### 인터페이스의 변형

| 선언 | 용도 |
| --- | --- |
| `interface` | 일반 |
| `fun interface` | 추상 메서드 하나. 람다로 구현할 수 있다 |
| `sealed interface` | 구현체가 정해진 계층 |

### 주의할 점

인터페이스에는 프로퍼티 선언과 getter 구현이 가능하지만 일반 backing field는 없다.

### Android 실무에서는

Repository 인터페이스를 데이터 계층 구현과 분리해 테스트에서 Fake를 주입한다.

### 직접 써 보기

~~~kotlin
interface Logger {
    fun log(text: String) = println("LOG $text")
}
interface Tracker {
    val tag: String
    fun log(text: String) = println("TRACK[$tag] $text")
}

____ Repository {
    abstract fun load(): String
    fun describe() = "repo=${load()}"
}

class LocalRepository : ____, Logger, Tracker {
    override val tag = "local"
    override fun load() = "local data"
    override fun log(text: String) {
        ____.log(text)
        super<Tracker>.log(text)
    }
}

fun main() {
    val repo = LocalRepository()
    println(repo.describe())
    repo.log("hi")
}
~~~

<details><summary>빈칸 정답</summary>

1. `abstract class`
2. `Repository()`
3. `super<Logger>`

</details>

### 확인 문제

**문제 1.** 여러 인터페이스의 기본 메서드가 충돌하면?

- 자동 무작위 선택
- 명시적 override 필요
- 불가능하게 JVM 종료

<details><summary>정답과 해설</summary>

**명시적 override 필요**

구현 클래스에서 충돌을 해결하고 필요한 상위 구현을 호출한다.

</details>

**문제 2.** class A : B(), C 에서 B와 C는 각각 무엇인가?

- B는 클래스, C는 인터페이스
- B는 인터페이스, C는 클래스
- B와 C 모두 인터페이스

<details><summary>정답과 해설</summary>

**B는 클래스, C는 인터페이스**

상위 클래스는 생성자를 호출해야 하므로 괄호가 붙는다. 인터페이스에는 생성자가 없다.

</details>

## 3. fun interface와 SAM 변환

**한 줄 요약:** new OnClickListener() { ... } 익명 클래스는 람다 한 줄이 된다. Java 인터페이스는 자동으로, Kotlin 인터페이스는 fun interface로 선언해야 람다로 쓸 수 있다.

~~~text
fun interface Validator { fun check(s: String): Boolean } · Validator { it.isNotEmpty() } · view.setOnClickListener { ... }
~~~

### Java

~~~java
@FunctionalInterface
interface Validator { boolean check(String input); }

String validate(String input, Validator validator) {
    return validator.check(input) ? "OK" : "거부";
}
// 익명 클래스
validate("kotlin", new Validator() {
    @Override public boolean check(String input) { return !input.isEmpty(); }
});
// Java 8+ 람다
validate("kotlin", s -> !s.isEmpty());
~~~

### Kotlin

~~~kotlin
fun interface Validator {
    fun check(input: String): Boolean
}

fun validate(input: String, validator: Validator) =
    if (validator.check(input)) "OK" else "거부"

fun main() {
    val notEmpty = Validator { it.isNotEmpty() }      // 람다로 구현 객체 생성
    println(validate("kotlin", notEmpty))
    println(validate("", notEmpty))
    println(validate("12345") { it.length > 8 })      // 람다를 바로 전달

    val task = Runnable { println("Java 인터페이스도 람다로") }
    task.run()
}
~~~

<details><summary>실행 결과</summary>

~~~text
OK
거부
거부
Java 인터페이스도 람다로
~~~

</details>

### 코드 따라가기

1. fun interface 선언이 람다 변환을 허용
2. Validator { ... } 가 check를 구현한 객체를 생성
3. 마지막 인자가 SAM 타입이면 괄호 밖 람다로 전달 가능
4. Java의 Runnable은 선언을 바꾸지 않아도 람다로 대체

### 개념 정리

추상 메서드가 하나뿐인 인터페이스를 SAM(Single Abstract Method) 인터페이스라고 한다. Java로 선언된 SAM 인터페이스(Runnable, View.OnClickListener 등)를 받는 자리에는 Kotlin 람다를 그대로 넘길 수 있다. Kotlin으로 선언한 인터페이스는 fun interface로 선언해야 같은 변환이 된다. 이름과 문서가 필요 없는 단순 콜백이라면 인터페이스 대신 함수 타입 (String) -> Boolean을 쓰는 것이 Kotlin다운 방식이다.

#### 콜백을 표현하는 방법

| 방법 | 선언 | 넘기는 쪽 | 맞는 경우 |
| --- | --- | --- | --- |
| 함수 타입 | `onClick: (Item) -> Unit` | 람다 | Kotlin에서만 쓰는 단순 콜백 |
| fun interface | `fun interface Validator { fun check(s: String): Boolean }` | 람다 또는 객체 | 이름과 문서가 필요하거나 Java에서도 구현할 때 |
| 일반 interface | 메서드 여러 개 | `object : Listener { }` | 콜백이 둘 이상(onSuccess, onError) |

#### SAM 변환 규칙

- Java 인터페이스는 추상 메서드가 하나면 자동으로 람다를 받는다.
- Kotlin 인터페이스는 `fun interface`로 선언한 것만 된다. 추상 메서드가 정확히 하나여야 하고(구현이 있는 메서드는 더 있어도 된다) 추상 프로퍼티는 둘 수 없다.
- 타입 이름을 앞에 써서 객체를 만들 수 있다: `Runnable { work() }`, `Comparator<Int> { a, b -> b - a }`
- 함수 참조도 된다: `executor.execute(::work)`

#### 리스너 등록과 해제

- 람다를 넘길 때마다 새 객체가 만들어질 수 있다. `addListener { }`로 등록하고 `removeListener { }`에 같은 모양의 람다를 넘겨도 해제되지 않는다.
- 해제가 필요한 리스너는 변수에 담아 같은 객체를 넘긴다.

#### Java에서 Kotlin 콜백을 부를 때

- 함수 타입 `(String) -> Unit`은 Java에서 `Function1<String, Unit>`으로 보이고 람다 끝에 `return Unit.INSTANCE;`를 써야 한다.
- Java 코드가 자주 구현하는 콜백이라면 fun interface로 선언하는 편이 낫다.

#### Android에서 보는 SAM 변환

`view.setOnClickListener { }`, `handler.post { }`, `Comparator { a, b -> }`, `liveData.observe(owner) { }`, `Runnable { }`.

### 주의할 점

fun 없이 선언한 Kotlin interface에는 람다를 넘길 수 없고 object : Validator { ... } 를 써야 한다. 리스너를 람다로 등록한 뒤 removeListener에 같은 모양의 람다를 다시 넘기면 다른 객체라서 해제되지 않는다. 해제가 필요하면 변수에 담아 둔다.

### Android 실무에서는

button.setOnClickListener { viewModel.submit() } 이 대표적인 SAM 변환이다. 새로 만드는 Kotlin 콜백은 onClick: (Item) -> Unit 같은 함수 타입 매개변수로 선언한다.

### 직접 써 보기

~~~kotlin
____ Validator {
    fun check(input: String): Boolean
}

fun validate(input: String, validator: Validator) =
    if (validator.check(input)) "OK" else "거부"

fun main() {
    val notEmpty = ____ { it.isNotEmpty() }
    println(validate("kotlin", notEmpty))
    println(validate("", notEmpty))
    println(validate("12345") { ____.length > 8 })

    val task = Runnable { println("Java 인터페이스도 람다로") }
    task.run()
}
~~~

<details><summary>빈칸 정답</summary>

1. `fun interface`
2. `Validator`
3. `it`

</details>

### 확인 문제

**문제 1.** Kotlin으로 선언한 interface Callback { fun done() } 을 받는 함수에 람다를 바로 넘기려면?

- fun interface로 선언한다
- 아무것도 바꾸지 않아도 된다
- open 키워드를 붙인다

<details><summary>정답과 해설</summary>

**fun interface로 선언한다**

Kotlin 인터페이스는 fun interface로 선언해야 SAM 변환 대상이 된다.

</details>

**문제 2.** view.setOnClickListener { } 를 익명 클래스 없이 쓸 수 있는 이유는?

- 추상 메서드가 하나뿐인 Java 인터페이스라서
- View가 Kotlin 전용 확장 함수를 제공해서
- 람다가 View를 상속해서

<details><summary>정답과 해설</summary>

**추상 메서드가 하나뿐인 Java 인터페이스라서**

Java의 단일 추상 메서드 인터페이스 자리에는 Kotlin 람다를 그대로 쓸 수 있다.

</details>

## 종합 실습

Repository 계약과 실제 LocalRepository, FakeRepository를 만들어 같은 방식으로 호출하세요.

<details><summary>예시 답안</summary>

~~~kotlin
interface Repository { fun load(): String }
class LocalRepository : Repository {
    override fun load() = "local"
}
class FakeRepository : Repository {
    override fun load() = "fake"
}
fun show(repo: Repository) = println(repo.load())
~~~

</details>

## 면접에서 설명해 보기

추상 클래스와 인터페이스의 차이를 상태, 생성자, 다중 구현 관점에서 설명하세요.

---

> fun main이 있는 예제는 Kotlin Playground에서 그대로 실행할 수 있습니다. Android 예제는 발췌 코드이며 Gradle 의존성과 import가 필요합니다.
