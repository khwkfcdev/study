# 07강. 상속, 인터페이스, 추상 클래스

> Kotlin의 final-by-default 설계와 다형성을 Java로 비교합니다.

[목차](../CURRICULUM.md) · [학습실 안내](../README.md)

## 1. open, override, super

### 문법 해부

~~~kotlin
open class Parent · class Child : Parent() · override fun · super
~~~

### 왜 그렇게 동작할까?

Kotlin의 일반 클래스와 멤버는 기본적으로 final이다. 상속이나 오버라이드를 허용할 때 open을 붙인다. 콜론 뒤는 상위 타입, Parent()는 상위 생성자 호출이다. override는 상위 멤버 재정의를 명시하고 super는 상위 구현에 접근한다.

### Kotlin 예제

~~~kotlin
open class Animal {
    open fun speak() = "..."
}
class Dog : Animal() {
    override fun speak() = "멍멍"
}
val animal: Animal = Dog()
println(animal.speak())
~~~

### Java 비교 (개념 또는 실무 대응 예시)

~~~java
class Animal {
    String speak() { return "..."; }
}
class Dog extends Animal {
    @Override String speak() { return "멍멍"; }
}
Animal animal = new Dog();
System.out.println(animal.speak());
~~~

### 실행 순서와 내부 동작

1. Animal에 open으로 상속 허용
2. Dog가 상위 생성자 호출
3. override로 구현 교체
4. 실행 시 실제 Dog 객체의 메서드 선택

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

- **.. / ..< / until**: 정수 범위 생성. ..은 끝 포함, ..<와 until은 끝 제외다.
  ~~~kotlin
  0 until 10
  ~~~

- **fun**: 함수를 선언한다. 매개변수 이름과 타입, 반환 타입을 지정할 수 있다.
  ~~~kotlin
  fun sum(a: Int): Int = a + 1
  ~~~

- **this / super**: this는 현재 수신 객체, super는 상위 타입의 구현을 가리킨다.
  ~~~kotlin
  this.name
  ~~~

- **open / override**: 상속·재정의를 허용하거나 상위 멤버를 재정의함을 명시한다.
  ~~~kotlin
  override fun load()
  ~~~

</details>

### 주의할 점

override 멤버는 기본적으로 다시 override 가능하다. 막으려면 final override를 사용한다. 생성 시 open 멤버 호출은 초기화 순서 때문에 위험하다.

### Android 실무

공통 Base 클래스보다는 기능 인터페이스와 조합을 먼저 고려한다.

### 이해도 확인

Kotlin class에 open이 없으면 일반적으로 상속 가능한가?

- A. 가능
- B. 불가능

<details><summary>정답과 해설</summary>

**정답: B. 불가능**

Kotlin 클래스는 기본 final이다.

</details>

## 2. interface, abstract, 다중 구현

### 문법 해부

~~~kotlin
interface · abstract class · abstract fun · super<A>.foo()
~~~

### 왜 그렇게 동작할까?

인터페이스는 계약과 기본 구현을 정의할 수 있지만 일반적인 backing field는 갖지 않는다. 추상 클래스는 생성자와 상태 및 구현을 가질 수 있고 직접 인스턴스화할 수 없다. 한 클래스는 한 클래스만 상속하지만 여러 인터페이스를 구현할 수 있다.

### Kotlin 예제

~~~kotlin
interface Logger {
    fun log(text: String) { println(text) }
}
abstract class Repository {
    abstract fun load(): String
}
class LocalRepository : Repository(), Logger {
    override fun load() = "local"
}
~~~

### Java 비교 (개념 또는 실무 대응 예시)

~~~java
interface Logger {
    default void log(String text) { System.out.println(text); }
}
abstract class Repository {
    abstract String load();
}
class LocalRepository extends Repository implements Logger {
    @Override String load() { return "local"; }
}
~~~

### 실행 순서와 내부 동작

1. interface가 호출 계약 정의
2. abstract class가 공통 상태와 규칙 정의
3. 구현 클래스가 abstract 멤버 재정의
4. 중복 기본 구현은 super<타입>으로 명시

<details>
<summary>코드 속 기호와 키워드 (8개)</summary>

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

- **fun**: 함수를 선언한다. 매개변수 이름과 타입, 반환 타입을 지정할 수 있다.
  ~~~kotlin
  fun sum(a: Int): Int = a + 1
  ~~~

- **this / super**: this는 현재 수신 객체, super는 상위 타입의 구현을 가리킨다.
  ~~~kotlin
  this.name
  ~~~

- **<>**: 제네릭 타입 매개변수 또는 실제 타입 인자를 표시한다.
  ~~~kotlin
  List<String>
  ~~~

- **open / override**: 상속·재정의를 허용하거나 상위 멤버를 재정의함을 명시한다.
  ~~~kotlin
  override fun load()
  ~~~

</details>

### 주의할 점

인터페이스에는 프로퍼티 선언과 getter 구현이 가능하지만 일반 backing field는 없다.

### Android 실무

Repository 인터페이스를 데이터 계층 구현과 분리해 테스트에서 Fake를 주입한다.

### 이해도 확인

여러 인터페이스의 기본 메서드가 충돌하면?

- A. 자동 무작위 선택
- B. 명시적 override 필요
- C. 불가능하게 JVM 종료

<details><summary>정답과 해설</summary>

**정답: B. 명시적 override 필요**

구현 클래스에서 충돌을 해결하고 필요한 상위 구현을 호출한다.

</details>

## 종합 코딩 실습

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

## 기술 면접 정리

추상 클래스와 인터페이스의 차이를 상태, 생성자, 다중 구현 관점에서 설명하세요.

---

> 예제는 문법과 구조를 설명하는 발췌 코드일 수 있습니다. Android 예제는 적절한 Gradle 의존성, import, 클래스와 실행 환경이 필요합니다. 모든 코드가 개별 컴파일 검증된 것은 아닙니다.
