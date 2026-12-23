# 15강. 어노테이션과 최신 문법

> 어노테이션을 만들고 정확한 위치에 붙이는 방법, Kotlin 2.4와 2.5에서 정식이 된 이름 기반 구조 분해, 반환값 검사, 컨텍스트 매개변수를 다룹니다.

[목차](../CURRICULUM.md) · [학습실 안내](../README.md)

## 1. 어노테이션 만들기, 붙이는 위치, @OptIn

**한 줄 요약:** annotation class로 어노테이션을 만든다. 프로퍼티는 필드, getter, 매개변수로 나뉘므로 @field:, @get:으로 붙일 곳을 정한다. 실험 API는 @OptIn으로 동의하고 쓴다.

~~~text
annotation class Name(val x: String) · @Target · @Retention · @field: / @get: / @param: / @all: / @file: · @OptIn(Api::class)
~~~

### Java

~~~java
@Target(ElementType.METHOD)
@Retention(RetentionPolicy.RUNTIME)
@interface Route {
    String path();
    boolean auth() default false;
}

class Api {
    @Route(path = "/users")
    String users() { return "users"; }

    @Route(path = "/me", auth = true)
    String me() { return "me"; }
}
// @OptIn에 해당하는 표준 장치는 없다.
~~~

### Kotlin

~~~kotlin
@Target(AnnotationTarget.FUNCTION)             // 함수에만 붙일 수 있다
@Retention(AnnotationRetention.RUNTIME)        // 실행 중에도 읽을 수 있다
annotation class Route(val path: String, val auth: Boolean = false)

@RequiresOptIn("바뀔 수 있는 API입니다")
annotation class UnstableApi

class Api {
    @Route("/users") fun users() = "users"
    @Route("/me", auth = true) fun me() = "me"
    fun helper() = "helper"
}

@UnstableApi
fun newFeature() = "새 기능"

@OptIn(UnstableApi::class)                     // 빼면 컴파일 오류
fun useIt() = newFeature()

fun main() {
    for (m in Api::class.java.declaredMethods.sortedBy { it.name }) {
        val route = m.getAnnotation(Route::class.java) ?: continue
        println("${m.name}: ${route.path} auth=${route.auth}")
    }
    println(useIt())
}
~~~

<details><summary>실행 결과</summary>

~~~text
me: /me auth=true
users: /users auth=false
새 기능
~~~

</details>

### 코드 따라가기

1. @Target이 Route를 붙일 수 있는 자리를 함수로 제한
2. 어노테이션의 값은 생성자 매개변수로 선언하고 기본값도 둘 수 있음
3. getAnnotation이 null이면 continue로 건너뛰어 helper는 출력되지 않음
4. @RequiresOptIn이 붙은 어노테이션은 사용하는 쪽에 동의를 요구
5. @OptIn이 그 동의를 표시해 newFeature를 호출할 수 있게 함

### 개념 정리

어노테이션은 코드에 붙이는 표식이고, 스스로 하는 일은 없다. KSP나 컴파일러 플러그인이 빌드 중에 읽거나, 라이브러리가 실행 중에 리플렉션으로 읽어야 효과가 생긴다. Java와 가장 다른 점은 붙는 위치다. Kotlin의 val 하나는 생성자 매개변수, 필드, getter로 컴파일되기 때문에 Java 라이브러리가 보는 자리에 정확히 붙여야 한다. @OptIn은 앞으로 바뀔 수 있는 API를 알고 쓴다고 표시하는 장치다.

#### 붙이는 위치 지정

| 표기 | 붙는 곳 | 쓰는 예 |
| --- | --- | --- |
| `@field:` | Java에서 보이는 필드 | 필드를 읽는 라이브러리 |
| `@get:` | getter | `@get:Rule`(JUnit4) |
| `@set:` | setter | setter 주입 |
| `@param:` | 생성자 매개변수 | `@param:ApplicationContext`(Hilt) |
| `@all:` | 해당하는 모든 자리(Kotlin 2.4) | 검증용 어노테이션 |
| `@file:` | 파일 전체 | `@file:OptIn(...)`, `@file:JvmName("Utils")` |

- 위치를 쓰지 않으면 어노테이션의 `@Target`이 허용하는 자리에 따라 정해진다. Kotlin 2.4부터는 생성자의 val에 붙이면 매개변수와 함께 프로퍼티나 필드에도 적용된다.

#### 어노테이션 선언에 쓰는 것

| 어노테이션 | 역할 | 기본값 |
| --- | --- | --- |
| `@Target` | 붙일 수 있는 자리 제한 | 대부분의 선언에 가능 |
| `@Retention` | 언제까지 남는지 | RUNTIME(Java의 기본은 CLASS) |
| `@Repeatable` | 같은 자리에 여러 번 허용 | 한 번만 |
| `@MustBeDocumented` | 문서에 표시 | 표시 안 함 |

- 매개변수로 쓸 수 있는 타입은 기본형, String, enum, `KClass`, 다른 어노테이션, 그리고 이들의 배열뿐이다.
- 클래스를 넘길 때는 `Foo::class`, 배열은 `[A::class, B::class]`로 쓴다.

#### 읽는 쪽에 따른 분류

| 읽는 시점 | 예 |
| --- | --- |
| 컴파일러 | `@Deprecated`, `@Suppress`, `@JvmStatic`, `@OptIn` |
| 컴파일러 플러그인 | `@Composable`, `@Serializable`, `@Parcelize` |
| KSP(코드 생성) | `@Entity`, `@Dao`, `@HiltViewModel` |
| 실행 중 리플렉션 | Retrofit의 `@GET`, JUnit의 `@Test` |

#### 자주 보는 표준 어노테이션

| 어노테이션 | 의미 |
| --- | --- |
| `@Deprecated("이유", ReplaceWith("newFun()"))` | 사용 중단 표시. IDE가 바꿀 코드를 제안 |
| `@Suppress("UNCHECKED_CAST")` | 특정 경고 숨기기 |
| `@OptIn(X::class)` | 실험 API를 알고 쓴다는 동의 |
| `@RequiresOptIn` | 내가 만든 API에 동의를 요구 |

### 주의할 점

Kotlin 프로퍼티에 Java용 어노테이션을 그대로 붙였는데 동작하지 않으면 위치를 의심한다. 필드를 읽는 라이브러리에는 @field:, getter를 읽는 라이브러리에는 @get:을 쓴다. JUnit4의 규칙은 @get:Rule이어야 한다.

### Android 실무에서는

Compose와 코루틴 코드에서 @OptIn(ExperimentalMaterial3Api::class), @OptIn(ExperimentalCoroutinesApi::class)를 자주 본다. 파일 전체에 적용할 때는 첫 줄에 @file:OptIn(...)을 쓴다. 실험 API는 라이브러리를 올릴 때 깨질 수 있으므로 쓰는 범위를 좁게 둔다.

### 직접 써 보기

~~~kotlin
@____(AnnotationTarget.FUNCTION)
@____(AnnotationRetention.RUNTIME)
____ Route(val path: String, val auth: Boolean = false)

@RequiresOptIn("바뀔 수 있는 API입니다")
annotation class UnstableApi

class Api {
    @Route("/users") fun users() = "users"
    @Route("/me", auth = true) fun me() = "me"
    fun helper() = "helper"
}

@UnstableApi
fun newFeature() = "새 기능"

____(UnstableApi::class)
fun useIt() = newFeature()

fun main() {
    for (m in Api::class.java.declaredMethods.sortedBy { it.name }) {
        val route = m.getAnnotation(Route::class.java) ?: continue
        println("${m.name}: ${route.path} auth=${route.auth}")
    }
    println(useIt())
}
~~~

<details><summary>빈칸 정답</summary>

1. `Target`
2. `Retention`
3. `annotation class`
4. `@OptIn`

</details>

### 확인 문제

**문제 1.** JUnit4 규칙에 @Rule이 아니라 @get:Rule을 붙이는 이유는?

- JUnit이 public getter에 붙은 것을 읽기 때문에
- Kotlin에서는 모든 어노테이션에 get:이 필요하기 때문에
- 규칙을 테스트마다 새로 만들어야 하기 때문에

<details><summary>정답과 해설</summary>

**JUnit이 public getter에 붙은 것을 읽기 때문에**

val의 필드는 private이라 JUnit이 쓸 수 없다. 어노테이션을 public getter에 붙여야 규칙으로 인식한다.

</details>

**문제 2.** annotation class를 선언하고 함수에 붙이기만 했다. 어떤 효과가 있나?

- 읽는 코드가 없으면 아무 효과도 없다
- 함수가 호출될 때마다 자동으로 실행된다
- 컴파일러가 구현 코드를 만들어 준다

<details><summary>정답과 해설</summary>

**읽는 코드가 없으면 아무 효과도 없다**

어노테이션은 표식일 뿐이다. KSP, 컴파일러 플러그인, 리플렉션처럼 읽고 처리하는 쪽이 있어야 한다.

</details>

**문제 3.** @RequiresOptIn이 붙은 API를 @OptIn 없이 호출하면?

- 기본 설정에서 컴파일 오류가 난다
- 실행 중에 예외가 발생한다
- 아무 표시 없이 그대로 실행된다

<details><summary>정답과 해설</summary>

**기본 설정에서 컴파일 오류가 난다**

RequiresOptIn의 level 기본값은 ERROR다. WARNING으로 선언한 API는 경고만 낸다.

</details>

## 2. 이름 기반 구조 분해와 반환값 검사 (Kotlin 2.5)

**한 줄 요약:** (val email, val name) = user는 순서가 아니라 프로퍼티 이름으로 꺼낸다. val (a, b) = user는 여전히 위치 기준이다. 쓰지 않은 반환값은 경고가 나고, 일부러 버릴 때는 val _ = 를 쓴다.

~~~text
(val a, val b) = obj · (val x = prop) = obj · [val a, val b] = list · val _ = f()
~~~

### Java

~~~java
record User(String name, String email, int age) {}

User user = new User("Kim", "kim@a.com", 20);

// 이름으로 하나씩 꺼낸다
String email = user.email();
String name = user.name();

// Java 21의 레코드 패턴은 위치 기준이다
if (user instanceof User(String n, String e, int age)) {
    System.out.println(n + " " + e);
}
~~~

### Kotlin

~~~kotlin
data class User(val name: String, val email: String, val age: Int)

fun save(user: User): Boolean = user.age >= 0

fun main() {
    val user = User("Kim", "kim@a.com", 20)

    val (a, b) = user                            // 위치 기준
    println("$a $b")

    (val email, val name) = user                 // 이름 기준. 순서가 달라도 된다
    println("$name $email")

    (val mail = email, val years = age) = user   // 다른 이름으로 받기
    println("$mail $years")

    [val first, val second] = listOf(10, 20)     // 위치 기준임을 드러내는 표기
    println(first + second)

    val _ = save(user)                           // 반환값을 일부러 버린다
}
~~~

<details><summary>실행 결과</summary>

~~~text
Kim kim@a.com
Kim kim@a.com
kim@a.com 20
30
~~~

</details>

### 코드 따라가기

1. val (a, b)는 component1과 component2를 순서대로 호출
2. 괄호 안에 val을 쓰면 email과 name 프로퍼티를 이름으로 찾음
3. val mail = email은 email 프로퍼티를 mail이라는 변수로 받음
4. 대괄호는 리스트처럼 순서가 의미인 값에 사용
5. val _ 는 결과를 알고도 쓰지 않는다는 표시

### 개념 정리

위치 기반 구조 분해는 data class의 프로퍼티 순서에 의존한다. 순서를 바꾸거나 중간에 하나를 끼워 넣으면 타입이 같은 경우 오류 없이 값만 뒤바뀐다. Kotlin 2.5는 이름으로 꺼내는 문법을 정식으로 넣어 이 문제를 막는다. 함께 정식이 된 반환값 검사는 계산만 하고 결과를 쓰지 않은 코드를 찾아낸다. 문자열이나 리스트처럼 원본을 바꾸지 않고 새 값을 돌려주는 함수에서 특히 도움이 된다.

#### 표기에 따른 기준

| 표기 | 기준 | 쓰기 좋은 대상 |
| --- | --- | --- |
| `val (a, b) = x` | 위치(기본 설정) | Pair, Map 항목 |
| `(val a, val b) = x` | 이름 | data class |
| `(val a = prop) = x` | 이름. 다른 변수명으로 받음 | 이름이 겹칠 때 |
| `[val a, val b] = x` | 위치 | List, 배열 |
| `[a, b] ->` (람다) | 위치 | `map.map { [key, value] -> }` |

- 이름 기준은 일부 프로퍼티만 골라 꺼낼 수 있다. 필요 없는 자리를 `_`로 채우지 않아도 된다.
- for문에서도 된다: `for ((val name, val age) in people) { }`
- 람다의 매개변수에는 위치 기준만 쓸 수 있다.
- data class가 아닌 일반 클래스에서도 이름 기준은 된다. 위치 기준에는 componentN이 필요하지만 이름 기준은 프로퍼티만 있으면 된다.

#### 앞으로의 방향

| `-Xname-based-destructuring` 값 | 동작 |
| --- | --- |
| `only-syntax` | 기본값. `val (a, b)`는 위치 기준 |
| `name-mismatch` | 위치 기준이지만 변수명이 프로퍼티명과 다르면 경고(실험) |
| `complete` | `val (a, b)`도 이름 기준(실험) |

- data class를 `val (a, b)`로 분해할 때 변수명을 프로퍼티명과 같게 써 두면 나중에 설정이 바뀌어도 안전하다.

#### 반환값 검사

| 상황 | 기본(check) 동작 |
| --- | --- |
| 표준 라이브러리 함수의 결과를 버림(`list.map { }`, `s.trim()`) | 경고 |
| `list.add(x)`처럼 무시해도 되는 함수 | 경고 없음 |
| 내가 만든 함수의 결과를 버림 | 표시한 것만 경고 |
| `val _ = f()` | 경고 없음 |

- 내 함수도 검사하려면 클래스나 파일에 `@MustUseReturnValues`를 붙이거나, 검사 모드를 `full`로 바꾼다.
- 무시해도 되는 함수에는 `@IgnorableReturnValue`를 붙인다.

### 주의할 점

val (email, name) = user는 이름 기준이 아니다. val이 괄호 밖에 있으면 위치 기준이라 email에 이름이 들어간다. 두 표기의 차이는 val의 위치뿐이다.

### Android 실무에서는

2.4 이하 버전을 쓰는 프로젝트에서는 이 문법이 정식이 아니다. 먼저 프로젝트의 Kotlin 버전을 확인한다. 버전을 올린 뒤 반환값 경고가 나오면 대부분 결과를 받지 않은 진짜 실수이므로 val _ 로 덮기 전에 한 번 읽어 본다.

### 직접 써 보기

~~~kotlin
data class User(val name: String, val email: String, val age: Int)

fun save(user: User): Boolean = user.age >= 0

fun main() {
    val user = User("Kim", "kim@a.com", 20)

    val (a, b) = user
    println("$a $b")

    ____ = user
    println("$name $email")

    (val mail = ____, val years = ____) = user
    println("$mail $years")

    ____ = listOf(10, 20)
    println(first + second)

    val ____ = save(user)
}
~~~

<details><summary>빈칸 정답</summary>

1. `(val email, val name)`
2. `email`
3. `age`
4. `[val first, val second]`
5. `_`

</details>

### 확인 문제

**문제 1.** 출력은?

~~~kotlin
data class User(val name: String, val email: String)

fun main() {
    val (email, name) = User("Kim", "a@a.com")
    println(email)
}
~~~

- Kim
- a@a.com
- 컴파일 오류

<details><summary>정답과 해설</summary>

**Kim**

val이 괄호 밖에 있으면 위치 기준이다. 변수 이름이 email이어도 첫 번째 프로퍼티인 name의 값을 받는다.

</details>

**문제 2.** 출력은?

~~~kotlin
data class User(val name: String, val email: String)

fun main() {
    (val email, val name) = User("Kim", "a@a.com")
    println(email)
}
~~~

- a@a.com
- Kim
- 컴파일 오류

<details><summary>정답과 해설</summary>

**a@a.com**

val이 괄호 안에 있으면 프로퍼티 이름으로 찾는다. 순서는 상관없다.

</details>

**문제 3.** text.trim() 한 줄만 쓰고 결과를 받지 않았다. Kotlin 2.5의 기본 설정에서는?

- 쓰지 않은 반환값이라는 경고가 나온다
- text의 앞뒤 공백이 사라진다
- 컴파일 오류가 나서 빌드가 멈춘다

<details><summary>정답과 해설</summary>

**쓰지 않은 반환값이라는 경고가 나온다**

String은 바뀌지 않으므로 결과를 받지 않으면 아무 일도 하지 않은 것과 같다. 2.5의 반환값 검사가 이런 줄을 경고로 알려 준다.

</details>

## 3. 컨텍스트 매개변수: context(...) (심화)

**한 줄 요약:** context(logger: Logger)를 함수 앞에 쓰면 호출할 때 인자로 넘기지 않아도 문맥에 있는 logger를 컴파일러가 넣어 준다. 문맥에 없으면 컴파일되지 않는다.

~~~text
context(name: Type) fun f() · context(value) { f() } · contextOf<T>() · context(_: Type)
~~~

### Java

~~~java
class UserService {
    // 필요한 값을 모든 메서드가 인자로 넘겨받는다
    String loadUser(Logger logger, long id) {
        logger.log("load " + id);
        return "user-" + id;
    }

    void rename(Logger logger, Transaction tx, long id, String name) {
        String user = loadUser(logger, id);
        tx.queries.add(user + " -> " + name);
        logger.log("rename " + user);
    }
}
service.rename(console, tx, 7, "Kim");
~~~

### Kotlin

~~~kotlin
interface Logger { fun log(msg: String) }

class Transaction { val queries = mutableListOf<String>() }

context(logger: Logger)
fun loadUser(id: Long): String {
    logger.log("load $id")
    return "user-$id"
}

context(logger: Logger, tx: Transaction)
fun rename(id: Long, name: String) {
    val user = loadUser(id)            // logger는 자동으로 전달된다
    tx.queries += "$user -> $name"
    logger.log("rename $user")
}

fun main() {
    val console = object : Logger {
        override fun log(msg: String) = println("[log] $msg")
    }
    val tx = Transaction()
    context(console, tx) {             // 이 블록 안에 문맥을 만든다
        rename(7, "Kim")
    }
    println(tx.queries)
}
~~~

<details><summary>실행 결과</summary>

~~~text
[log] load 7
[log] rename user-7
[user-7 -> Kim]
~~~

</details>

### 코드 따라가기

1. context(logger: Logger)가 함수에 필요한 문맥 값을 선언
2. 함수 본문에서는 일반 매개변수처럼 logger 이름으로 사용
3. rename은 Logger와 Transaction 두 개를 요구
4. rename 안에서 loadUser를 부르면 같은 타입의 logger가 자동으로 전달
5. main의 context(console, tx) 블록이 두 값을 문맥에 제공

### 개념 정리

로거, 트랜잭션, 권한처럼 여러 함수가 줄줄이 넘겨받는 값이 있다. 전역 싱글턴으로 두면 테스트에서 바꾸기 어렵고, 모든 함수에 인자로 넘기면 중간 함수는 쓰지도 않는 값을 전달만 한다. 컨텍스트 매개변수는 필요한 값을 함수 선언에 드러내면서 전달은 컴파일러에게 맡긴다. Kotlin 2.4에서 정식이 됐다.

#### 비슷한 방법과 비교

| 방법 | 호출하는 쪽 | 알맞은 경우 |
| --- | --- | --- |
| 일반 매개변수 | 매번 직접 넘긴다 | 호출마다 값이 다를 때 |
| 생성자 주입 | 객체를 만들 때 한 번 | 클래스가 계속 쓰는 의존성 |
| 확장 함수 `T.f()` | `t.f()` | 대상 객체가 하나이고 주어일 때 |
| 수신 객체 람다 `T.() -> R` | 블록 안에서 this로 | DSL |
| 컨텍스트 매개변수 | 문맥에서 자동 | 여러 함수를 관통하는 값 |

#### 규칙

- 이름이 필요 없으면 `context(_: Logger)`로 쓰고 `contextOf<Logger>()`로 꺼낸다.
- 문맥 값은 `context(value) { }` 블록, 바깥 함수의 컨텍스트 매개변수, 둘러싼 this에서 찾는다.
- 확장 함수의 수신 객체와 함께 쓸 수 있다: `context(log: Logger) fun User.save()`
- 프로퍼티에도 붙일 수 있지만 초기값과 `by` 위임은 쓸 수 없다.
- 생성자에는 붙일 수 없다.

#### 함수 타입

`context(Logger) (Long) -> String`처럼 함수 타입에도 쓴다. 이때는 이름을 적지 않고 타입만 쓴다.

#### 읽을 때 확인할 것

- 함수 위에 `context(...)`가 있으면 호출하는 곳 주변에 같은 타입의 값이 있는지 찾아본다.
- 이름 없이 타입만 쓴 `context(Logger) fun f()`는 예전 실험 문법이다. 지금 버전에서는 `context(logger: Logger)`로 바꾼다.

### 주의할 점

문맥은 타입으로 찾는다. 같은 단계에 Logger 타입의 값이 둘 있으면 어느 것인지 정할 수 없어 컴파일되지 않는다. String이나 Int처럼 흔한 타입을 컨텍스트로 쓰지 말고 의미가 있는 전용 타입을 쓴다.

### Android 실무에서는

Android 앱 코드에서는 생성자 주입(Hilt)이 먼저다. 컨텍스트 매개변수는 로깅, 트랜잭션, DSL처럼 여러 단계의 함수를 관통하는 값에 어울린다. 예전 글의 context(Logger)는 이름 없는 옛 문법(context receivers)이고 지금은 쓰지 않는다.

### 직접 써 보기

~~~kotlin
interface Logger { fun log(msg: String) }

class Transaction { val queries = mutableListOf<String>() }

context(logger: Logger)
fun loadUser(id: Long): String {
    logger.log("load $id")
    return "user-$id"
}

____(logger: Logger, tx: Transaction)
fun rename(id: Long, name: String) {
    val user = ____(id)
    tx.queries += "$user -> $name"
    logger.log("rename $user")
}

fun main() {
    val console = object : Logger {
        override fun log(msg: String) = println("[log] $msg")
    }
    val tx = Transaction()
    ____(console, tx) {
        rename(7, "Kim")
    }
    println(tx.queries)
}
~~~

<details><summary>빈칸 정답</summary>

1. `context`
2. `loadUser`
3. `context`

</details>

### 확인 문제

**문제 1.** 필요한 문맥 값이 없는 곳에서 context 함수를 호출하면?

- 컴파일 오류가 난다
- 실행 중에 NullPointerException이 난다
- 빈 구현이 자동으로 만들어져 들어간다

<details><summary>정답과 해설</summary>

**컴파일 오류가 난다**

컴파일러가 호출 위치에서 타입으로 값을 찾는다. 찾지 못하면 빌드가 되지 않으므로 실행 중에 빠질 일이 없다.

</details>

**문제 2.** 출력은?

~~~kotlin
class Tag(val name: String)

context(tag: Tag)
fun print2(msg: String) = println("${tag.name}: $msg")

fun main() {
    context(Tag("A")) {
        print2("1")
        context(Tag("B")) { print2("2") }
    }
}
~~~

- A: 1, B: 2 순서로 두 줄
- A: 1, A: 2 순서로 두 줄
- 값이 둘이라 컴파일 오류

<details><summary>정답과 해설</summary>

**A: 1, B: 2 순서로 두 줄**

안쪽 블록에서는 더 가까운 Tag("B")를 쓴다. 모호하다는 오류는 같은 단계에 같은 타입이 둘 있을 때 난다.

</details>

## 종합 실습

기능 설정 목록에서 이름 기반 구조 분해로 key와 enabled를 꺼내고, 컨텍스트 매개변수로 받은 로거로 켜진 기능만 출력하세요.

<details><summary>예시 답안</summary>

~~~kotlin
data class Feature(val id: Int, val key: String, val enabled: Boolean)

interface Logger { fun log(msg: String) }

context(logger: Logger)
fun report(features: List<Feature>): Int {
    var count = 0
    for ((val enabled, val key) in features) {     // 선언 순서와 무관하게 이름으로 꺼냄
        if (!enabled) continue
        logger.log("켜짐: $key")
        count++
    }
    return count
}

fun main() {
    val features = listOf(Feature(1, "dark", true), Feature(2, "beta", false), Feature(3, "sync", true))
    val console = object : Logger { override fun log(msg: String) = println(msg) }
    val count = context(console) { report(features) }
    println("${count}개")   // 켜짐: dark, 켜짐: sync, 2개
}
~~~

</details>

## 면접에서 설명해 보기

위치 기반 구조 분해의 위험, 컨텍스트 매개변수와 일반 인자의 차이, @field: 같은 사용 위치 지정이 필요한 이유를 설명하세요.

---

> fun main이 있는 예제는 Kotlin Playground에서 그대로 실행할 수 있습니다. Android 예제는 발췌 코드이며 Gradle 의존성과 import가 필요합니다.
