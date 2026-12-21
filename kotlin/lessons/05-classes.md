# 05강. 클래스, 생성자, 프로퍼티

> Java POJO와 비교하며 클래스의 초기화, 접근자, 캡슐화를 이해합니다.

[목차](../CURRICULUM.md) · [학습실 안내](../README.md)

## 1. 클래스와 주 생성자

### 문법 해부

~~~kotlin
class User(val name: String, var age: Int) · init · constructor
~~~

### 왜 그렇게 동작할까?

class는 타입 선언이다. 클래스 이름 뒤 괄호는 주 생성자의 매개변수 목록이다. 매개변수에 val/var를 붙이면 인스턴스 프로퍼티가 된다. init 블록은 객체 생성 과정에서 실행되며 프로퍼티 초기화와 소스 순서대로 진행된다. 부 생성자는 constructor로 선언하고 주 생성자가 있으면 this(...)로 연결해야 한다.

### Kotlin 예제

~~~kotlin
class User(val name: String, var age: Int) {
    init {
        require(age >= 0)
    }
    constructor(name: String) : this(name, 0)
}
val user = User("Kim", 40)
println(user.name)
~~~

### Java 비교 (개념 또는 실무 대응 예시)

~~~java
class User {
    private final String name;
    private int age;
    User(String name, int age) {
        if (age < 0) throw new IllegalArgumentException();
        this.name = name;
        this.age = age;
    }
    User(String name) { this(name, 0); }
    String getName() { return name; }
}
~~~

### 실행 순서와 내부 동작

1. User(...) 호출 시 생성자 실행
2. val name은 읽기 전용 프로퍼티
3. var age는 읽고 쓸 수 있는 프로퍼티
4. init의 require는 조건 실패 시 예외
5. 부 생성자는 주 생성자를 호출

<details>
<summary>코드 속 기호와 키워드 (9개)</summary>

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

- **{}**: 블록, 람다, 클래스 본문 등의 범위를 표시한다. 모든 블록이 마지막 표현식을 반환하는 것은 아니다.
  ~~~kotlin
  if (ok) { 1 } else { 0 }
  ~~~

- **.**: 객체의 멤버나 확장 함수 접근, 패키지 경로 구분 등에 사용한다.
  ~~~kotlin
  name.length
  ~~~

- **>, <, >=, <=**: 값의 크기 관계를 평가해 Boolean을 생성한다.
  ~~~kotlin
  a > b
  ~~~

- **this / super**: this는 현재 수신 객체, super는 상위 타입의 구현을 가리킨다.
  ~~~kotlin
  this.name
  ~~~

</details>

### 주의할 점

Kotlin에서는 new 키워드를 사용하지 않는다. 생성자에 val/var가 없으면 자동으로 프로퍼티가 생성되지 않는다.

### Android 실무

사용자 설정과 DTO 클래스를 간결하게 선언한다.

### 이해도 확인

class User(name: String)에서 name은 자동 프로퍼티인가?

- A. 예
- B. 아니오

<details><summary>정답과 해설</summary>

**정답: B. 아니오**

val 또는 var를 생성자 매개변수에 붙여야 프로퍼티가 된다.

</details>

## 2. getter / setter와 field

### 문법 해부

~~~kotlin
var age = 0
    private set · get() · set(value) · field
~~~

### 왜 그렇게 동작할까?

프로퍼티 접근은 개념적으로 접근자 호출이다. field는 커스텀 접근자 내부에서 backing field(실제 저장소)에 접근할 때 쓴다. val에는 setter가 없다. private set으로 외부 변경을 제한할 수 있다. 계산 프로퍼티는 getter가 값을 계산하므로 저장 공간이 필요 없을 수 있다.

### Kotlin 예제

~~~kotlin
class Counter {
    var count: Int = 0
        private set
    val doubled: Int
        get() = count * 2
    fun increment() {
        count++
    }
}
class User {
    var name = ""
        set(value) {
            field = value.trim()
        }
}
~~~

### Java 비교 (개념 또는 실무 대응 예시)

~~~java
class Counter {
    private int count = 0;
    public int getCount() { return count; }
    public int getDoubled() { return count * 2; }
    public void increment() { count++; }
}
~~~

### 실행 순서와 내부 동작

1. count에 기본 getter와 제한된 setter 생성
2. doubled는 읽을 때마다 계산
3. set(value)는 대입된 값 전달
4. field에 저장하면 setter 재호출을 피함

<details>
<summary>코드 속 기호와 키워드 (10개)</summary>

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

- **{}**: 블록, 람다, 클래스 본문 등의 범위를 표시한다. 모든 블록이 마지막 표현식을 반환하는 것은 아니다.
  ~~~kotlin
  if (ok) { 1 } else { 0 }
  ~~~

- **.**: 객체의 멤버나 확장 함수 접근, 패키지 경로 구분 등에 사용한다.
  ~~~kotlin
  name.length
  ~~~

- **+, -, *, /, %**: 덧셈·뺄셈·곱셈·나눗셈·나머지. Int끼리 나누면 정수 몫을 얻는다.
  ~~~kotlin
  n % 2 == 0
  ~~~

- **+= / ++**: 복합 대입 및 1 증가 연산. var 값에 다시 대입하며 값의 타입에 따라 operator 규약을 사용한다. 증가 연산은 원자성을 보장하지 않는다.
  ~~~kotlin
  count++
  ~~~

- **fun**: 함수를 선언한다. 매개변수 이름과 타입, 반환 타입을 지정할 수 있다.
  ~~~kotlin
  fun sum(a: Int): Int = a + 1
  ~~~

</details>

### 주의할 점

setter 내부에서 name = value를 쓰면 setter가 다시 호출되어 재귀 문제가 생길 수 있다. field를 사용한다.

### Android 실무

ViewModel 내부의 상태를 외부에서 직접 수정하지 못하도록 캡슐화한다.

### 이해도 확인

set(value) 안에서 field를 사용하는 이유는?

- A. 실제 저장값에 접근
- B. 클래스 생성
- C. null 검사

<details><summary>정답과 해설</summary>

**정답: A. 실제 저장값에 접근**

field는 backing field에 접근하며 접근자 재귀를 방지한다.

</details>

## 3. 가시성, lateinit, lazy

### 문법 해부

~~~kotlin
public / private / protected / internal · lateinit var · by lazy
~~~

### 왜 그렇게 동작할까?

기본 가시성은 public이다. private은 선언 위치에 따른 제한, protected는 클래스와 하위 클래스, internal은 같은 모듈 범위다. lateinit은 non-null var의 초기화를 뒤로 미루며 초기화 전에 읽으면 예외가 발생한다. by lazy는 첫 접근 때 계산하고 결과를 캐시하는 프로퍼티 위임이다.

### Kotlin 예제

~~~kotlin
class Screen {
    private lateinit var title: String
    private val label by lazy { "화면 제목" }
    fun setup() {
        title = "Hello"
        println(label)
    }
}
~~~

### Java 비교 (개념 또는 실무 대응 예시)

~~~java
class Screen {
    private String title;
    private String label;
    void setup() {
        title = "Hello";
        if (label == null) label = "화면 제목";
        System.out.println(label);
    }
}
~~~

### 실행 순서와 내부 동작

1. lateinit은 초기화 책임을 개발자에게 위임
2. 첫 접근 전 setup에서 title 대입
3. label은 최초 접근 시 lazy 람다 계산
4. 이후 같은 값 반환

<details>
<summary>코드 속 기호와 키워드 (9개)</summary>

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

- **{}**: 블록, 람다, 클래스 본문 등의 범위를 표시한다. 모든 블록이 마지막 표현식을 반환하는 것은 아니다.
  ~~~kotlin
  if (ok) { 1 } else { 0 }
  ~~~

- **+, -, *, /, %**: 덧셈·뺄셈·곱셈·나눗셈·나머지. Int끼리 나누면 정수 몫을 얻는다.
  ~~~kotlin
  n % 2 == 0
  ~~~

- **fun**: 함수를 선언한다. 매개변수 이름과 타입, 반환 타입을 지정할 수 있다.
  ~~~kotlin
  fun sum(a: Int): Int = a + 1
  ~~~

- **by**: 프로퍼티 접근이나 인터페이스 구현을 다른 객체에 위임한다.
  ~~~kotlin
  val x by lazy { 10 }
  ~~~

</details>

### 주의할 점

lateinit은 nullable 타입과 기본형에 사용할 수 없고 접근 전 초기화를 보장해야 한다. lazy는 Activity보다 View 수명이 짧은 Fragment 바인딩에는 수명을 고려해야 한다.

### Android 실무

Activity에서 onCreate 이후 초기화되는 필드는 lateinit을 고려하되 Fragment View 참조는 onDestroyView에서 해제한다.

### 이해도 확인

by lazy의 계산 시점은?

- A. 클래스 선언 시
- B. 첫 접근 시
- C. 매 접근 시

<details><summary>정답과 해설</summary>

**정답: B. 첫 접근 시**

기본 lazy는 첫 접근 시 계산하고 값을 보관한다.

</details>

## 종합 코딩 실습

읽기 전용 공개 count와 내부 increment()를 가진 Counter를 작성하세요.

<details><summary>예시 답안</summary>

~~~kotlin
class Counter {
    var count = 0
        private set
    fun increment() { count++ }
}
~~~

</details>

## 기술 면접 정리

프로퍼티가 필드와 동일한가? 아니다. 접근자를 통해 노출되는 개념이며 backing field가 없을 수도 있다.

---

> 예제는 문법과 구조를 설명하는 발췌 코드일 수 있습니다. Android 예제는 적절한 Gradle 의존성, import, 클래스와 실행 환경이 필요합니다. 모든 코드가 개별 컴파일 검증된 것은 아닙니다.
