# 11강. Scope Function: let, run, with, apply, also

> 무엇으로 객체를 가리키는지(it/this)와 무엇을 돌려주는지(객체/결과) 두 기준으로 다섯 함수를 구분합니다.

[목차](../CURRICULUM.md) · [학습실 안내](../README.md)

## 1. let과 also: it

**한 줄 요약:** if (x != null) { x를 사용 } 은 x?.let { ... } 이다. let은 람다 결과를, also는 원래 객체를 돌려준다.

~~~text
obj.let { it.property } · obj.also { println(it) }
~~~

### Java

~~~java
String name = "Kim";
Integer length = name == null ? null : name.length();
String text = "hello";
System.out.println("log: " + text);
~~~

### Kotlin

~~~kotlin
fun main() {
    val name: String? = "Kim"
    val length = name?.let {
        println("이름: $it")
        it.length                  // let의 결과 = 람다의 마지막 식
    }
    println(length)

    val none: String? = null
    println(none?.let { it.length })   // 람다를 실행하지 않고 null

    val list = mutableListOf(1, 2)
        .also { println("생성: $it") }  // 원래 객체를 그대로 반환
    list.add(3)
    println(list)
}
~~~

<details><summary>실행 결과</summary>

~~~text
이름: Kim
3
null
생성: [1, 2]
[1, 2, 3]
~~~

</details>

### 코드 따라가기

1. ?.가 name이 null인지 확인
2. null이 아니면 let의 it에 값이 전달됨
3. 람다의 마지막 식 it.length가 let의 결과
4. none은 null이라 람다가 실행되지 않고 결과도 null
5. also는 로그를 남긴 뒤 원래 리스트를 그대로 반환

### 개념 정리

let은 객체를 람다 인자로 전달하며 기본 이름은 it이다. 반환값은 람다 마지막 표현식이다. also도 it을 사용하지만 람다 결과를 버리고 원래 객체를 반환한다. ?.let은 null 아닐 때만 람다를 실행한다.

#### 다섯 스코프 함수의 실제 선언

~~~kotlin
inline fun <T, R> T.let(block: (T) -> R): R
inline fun <T> T.also(block: (T) -> Unit): T
inline fun <T, R> T.run(block: T.() -> R): R
inline fun <T> T.apply(block: T.() -> Unit): T
inline fun <T, R> with(receiver: T, block: T.() -> R): R
~~~

- 선언만 봐도 차이가 드러난다. `(T) ->`이면 it, `T.() ->`이면 this다. 반환 타입이 `R`이면 람다 결과, `T`이면 객체 자신이다.
- 모두 inline이라 람다 객체가 만들어지지 않는다.

#### let을 쓰는 자리

| 패턴 | 코드 |
| --- | --- |
| null이 아닐 때만 실행 | `x?.let { use(it) }` |
| null이면 기본값 | `x?.let { f(it) } ?: 기본값` |
| 식의 결과를 변수 없이 이어서 쓰기 | `compute().let { save(it); log(it) }` |
| 체인 끝에서 감싸기 | `list.filter { }.let { Page(it) }` |

- 블록이 길어지면 이름을 붙인다: `x?.let { user -> ... }`
- `x?.let { A } ?: run { B }`를 if-else처럼 쓰지 않는다. A의 결과가 null이면 B도 실행된다.

#### also를 쓰는 자리

- 값은 그대로 두고 옆에서 하는 일: 로그, 검증, 캐시에 넣기
- `return result.also { cache[key] = it }`
- 두 변수의 값 바꾸기: `a = b.also { b = a }`

#### it과 this 중에서

- 객체를 다른 함수의 인자로 넘기거나 바깥 클래스의 this와 헷갈릴 수 있으면 it(let, also).
- 객체의 멤버를 여러 번 부르면 this(run, apply, with).

### 주의할 점

also에 변환 결과를 넣어도 반환값은 원래 객체다. 복잡한 중첩 it은 명시적 인자 이름을 쓰는 것이 읽기 쉽다.

### Android 실무에서는

Nullable API 응답 값을 UI에 반영하거나 also로 진단 메시지를 남긴다.

### 직접 써 보기

~~~kotlin
fun main() {
    val name: String? = "Kim"
    val length = name____ {
        println("이름: $it")
        it.length
    }
    println(length)

    val none: String? = null
    println(none?.let { ____.length })

    val list = mutableListOf(1, 2)
        .____ { println("생성: $it") }
    list.add(3)
    println(list)
}
~~~

<details><summary>빈칸 정답</summary>

1. `?.let`
2. `it`
3. `also`

</details>

### 확인 문제

**문제 1.** "abc".let { it.length }의 결과 타입은?

- String
- Int
- Unit

<details><summary>정답과 해설</summary>

**Int**

let은 람다의 결과인 길이 Int를 반환한다.

</details>

**문제 2.** val r = "abc".also { it.length } 에서 r의 값은?

- "abc"
- 3
- Unit

<details><summary>정답과 해설</summary>

**"abc"**

also는 람다의 결과를 버리고 원래 객체를 돌려준다. 길이를 받으려면 let을 쓴다.

</details>

**문제 3.** 출력은?

~~~kotlin
val r = "abc".also { it.uppercase() }
println(r)
~~~

- abc
- ABC
- kotlin.Unit

<details><summary>정답과 해설</summary>

**abc**

also는 람다의 결과를 버리고 원래 객체를 돌려준다. 변환 결과가 필요하면 let이다.

</details>

## 2. apply, run, with: this

**한 줄 요약:** 객체를 만들고 setter를 줄줄이 부르던 코드는 apply { } 로 묶는다. apply는 객체 자신을, run과 with는 람다 결과를 돌려준다.

~~~text
obj.apply { ... } · obj.run { ... } · with(obj) { ... }
~~~

### Java

~~~java
Options options = new Options();
options.setWidth(320);
options.setHeight(240);
options.setTitle("preview");
int area = options.getWidth() * options.getHeight();
String summary = options.getTitle() + ": " + area;
~~~

### Kotlin

~~~kotlin
class Options {
    var width = 0
    var height = 0
    var title = ""
    override fun toString() = "$title ${width}x$height"
}

fun main() {
    val options = Options().apply {    // this = Options, 반환 = Options
        width = 320
        height = 240
        title = "preview"
    }
    println(options)
    val area = options.run { width * height }        // 반환 = 람다 결과
    println(area)
    val summary = with(options) { "$title: $area" }
    println(summary)
}
~~~

<details><summary>실행 결과</summary>

~~~text
preview 320x240
76800
preview: 76800
~~~

</details>

### 코드 따라가기

1. Options()로 만든 객체가 apply 람다의 this
2. 람다 안의 width = 320은 this.width에 대입
3. apply는 설정이 끝난 같은 객체를 반환
4. run과 with는 람다의 마지막 식을 반환

### 개념 정리

apply는 객체를 receiver this로 제공하고 원래 객체를 반환한다. run은 this를 제공하고 람다 결과를 반환한다. with는 객체를 첫 인자로 받으며 this를 제공하고 람다 결과를 반환한다. receiver를 통해 멤버에 this를 생략하고 접근할 수 있다.

#### 다섯 함수 비교표

| 함수 | 객체를 가리키는 이름 | 반환 | 대표 용도 |
| --- | --- | --- | --- |
| `let` | it | 람다 결과 | null 검사 뒤 변환 |
| `run` | this | 람다 결과 | 객체로 값을 계산 |
| `with(x)` | this | 람다 결과 | 한 객체에 여러 번 호출 |
| `apply` | this | 객체 자신 | 객체 설정 |
| `also` | it | 객체 자신 | 로그 같은 부수 작업 |

- 수신 객체 없이 쓰는 `run { }`도 있다. 여러 문장을 식 하나로 묶을 때 쓴다.

#### apply

- Java의 빌더나 setter 나열을 대신한다.
- `Intent(context, DetailActivity::class.java).apply { putExtra("id", id); flags = Intent.FLAG_ACTIVITY_NEW_TASK }`
- `Paint().apply { color = Color.RED; isAntiAlias = true }`
- `Bundle().apply { putString("key", value) }`

#### run과 with

- `val rows = db.run { open(); query(sql) }`: 객체를 써서 결과를 얻는다.
- `with(binding) { title.text = item.title; subtitle.text = item.subtitle }`: 한 객체에 여러 번 접근한다.
- nullable 객체에는 with가 맞지 않는다. `obj?.run { }`이나 `obj?.apply { }`를 쓴다.

#### 실수하기 쉬운 곳

- 반환값 착각: `val x = obj.apply { compute() }`에서 x는 compute의 결과가 아니라 obj다.
- 이름 가림: apply 블록 안에서 바깥 클래스와 같은 이름의 프로퍼티를 쓰면 수신 객체의 것이 선택된다. 바깥 것은 `this@Outer.name`으로 쓴다.
- 두 단계 이상 중첩하면 this와 it이 누구인지 추적하기 어렵다. 중첩하지 않는다.

### 주의할 점

apply에서 마지막 표현식이 Int라도 반환값은 원본 객체다. this가 여러 개 겹치는 DSL에서는 this@라벨로 명시할 수 있다.

### Android 실무에서는

Intent().apply { putExtra("id", id) }처럼 설정 코드를 모은다.

### 직접 써 보기

~~~kotlin
class Options {
    var width = 0
    var height = 0
    var title = ""
    override fun toString() = "$title ${width}x$height"
}

fun main() {
    val options = Options().____ {
        width = 320
        height = 240
        title = "preview"
    }
    println(options)
    val area = options.____ { width * height }
    println(area)
    val summary = ____(options) { "$title: $area" }
    println(summary)
}
~~~

<details><summary>빈칸 정답</summary>

1. `apply`
2. `run`
3. `with`

</details>

### 확인 문제

**문제 1.** 객체를 설정하고 같은 객체를 반환하고 싶다면?

- let
- run
- apply

<details><summary>정답과 해설</summary>

**apply**

apply는 this로 설정하고 수신 객체를 반환한다.

</details>

**문제 2.** val n = StringBuilder().apply { append("ab") }.length 에서 n은?

- 2
- 0
- Unit

<details><summary>정답과 해설</summary>

**2**

apply는 설정한 StringBuilder 자신을 돌려주므로 이어서 length를 읽을 수 있다.

</details>

## 3. 스코프 함수 고르기와 takeIf

**한 줄 요약:** 기준은 둘이다. 람다 안에서 객체를 it으로 받는가 this로 받는가, 객체를 돌려주는가 람다 결과를 돌려주는가. 헷갈리면 쓰지 않는 편이 낫다.

~~~text
let(it → 결과) · also(it → 객체) · run(this → 결과) · apply(this → 객체) · with(obj)(this → 결과) · takeIf { 조건 }
~~~

### Java

~~~java
User user = find(1);
String label = user != null
    ? user.getName() + "(" + user.getAge() + ")"
    : "없음";
User adult = (user != null && user.getAge() >= 19) ? user : null;
String value = input.isBlank() ? "기본값" : input;
~~~

### Kotlin

~~~kotlin
data class User(val name: String, val age: Int)

fun find(id: Int): User? = if (id == 1) User("Kim", 20) else null

fun main() {
    // null이 아닐 때만 변환: ?.let
    val label = find(1)?.let { "${it.name}(${it.age})" } ?: "없음"
    println(label)
    println(find(2)?.let { it.name } ?: "없음")

    // 조건을 만족할 때만 값으로 인정: takeIf
    val adult = find(1)?.takeIf { it.age >= 19 }
    println(adult?.name)
    val input = "  "
    println(input.takeIf { it.isNotBlank() } ?: "기본값")

    // 여러 값의 null 검사는 let을 중첩하지 말고 if로
    val a: String? = "x"
    val b: String? = "y"
    if (a != null && b != null) println(a + b)
}
~~~

<details><summary>실행 결과</summary>

~~~text
Kim(20)
없음
Kim
기본값
xy
~~~

</details>

### 코드 따라가기

1. find(1)이 User를 반환하므로 let 람다가 실행됨
2. find(2)는 null이라 let을 건너뛰고 Elvis의 오른쪽을 선택
3. takeIf는 조건이 참이면 객체, 거짓이면 null
4. 공백 문자열은 takeIf에서 null이 되어 기본값을 선택
5. 두 값이 모두 non-null인지 볼 때는 if가 더 단순함

### 개념 정리

다섯 함수는 모두 객체를 람다에 넘겨 실행하고, 두 가지만 다르다. 객체를 가리키는 이름이 it(let, also)인지 this(run, apply, with)인지, 반환값이 객체 자신(apply, also)인지 람다 결과(let, run, with)인지다. 용도로 기억하면 쉽다. null 검사 후 변환은 ?.let, 객체 설정은 apply, 로그 같은 부수 작업은 also, 객체로 값을 계산할 때는 run이나 with다. takeIf는 조건이 참이면 객체를, 거짓이면 null을 돌려줘서 ?: 나 ?.let과 이어 쓰기 좋다.

#### 고르는 순서

- null일 수 있는 값을 null이 아닐 때만 쓰는가 → `?.let`
- 객체를 만들면서 설정하고 그 객체가 필요한가 → `apply`
- 값은 그대로 두고 로그나 등록 같은 일을 곁들이는가 → `also`
- 객체를 써서 다른 값을 계산하는가 → `run` 또는 `with`
- 어느 것도 아니면 스코프 함수 없이 쓴다.

#### 같은 일을 하는 세 가지 코드

~~~kotlin
// 1) if: 지역 val이면 가장 단순하다
if (user != null) show(user.name)

// 2) let: var 프로퍼티이거나 식의 결과를 바로 쓸 때
repository.currentUser?.let { show(it.name) }

// 3) safe call 체인
user?.name?.let(::show)
~~~

#### 함께 쓰는 함수

| 함수 | 동작 |
| --- | --- |
| `takeIf { 조건 }` | 조건이 참이면 객체, 거짓이면 null |
| `takeUnless { 조건 }` | 조건이 거짓이면 객체, 참이면 null |
| `x ?: 기본값` | null일 때 대체 |
| `repeat(n) { }` | n번 실행 |
| `use { }` | 끝나면 close |
| `runCatching { }` | 예외를 Result로 |

- `takeIf`는 `?.let`이나 `?:`와 이어 쓴다: `file.takeIf { it.exists() }?.readText() ?: ""`

#### 쓰지 않는 편이 나은 경우

- 블록이 한 줄이고 일반 호출로 충분할 때: `x.let { foo(it) }`보다 `foo(x)`
- 블록이 길어 this나 it이 무엇인지 위로 올라가 확인해야 할 때
- 스코프 함수가 중첩될 때

### 주의할 점

지역 val의 단순 null 검사는 if (x != null)로 충분하다(스마트 캐스트된다). ?.let은 var 프로퍼티처럼 스마트 캐스트가 안 되는 값이나 식의 결과를 바로 이어 쓸 때 쓴다. apply 안에서 바깥 클래스 멤버와 이름이 겹치면 어느 쪽인지 눈으로 구분되지 않는다.

### Android 실무에서는

binding.apply { title.text = name; button.setOnClickListener { ... } } 와 savedInstanceState?.getString(KEY)?.let { restore(it) } 가 흔한 형태다.

### 직접 써 보기

~~~kotlin
data class User(val name: String, val age: Int)

fun find(id: Int): User? = if (id == 1) User("Kim", 20) else null

fun main() {
    val label = find(1)?.____ { "${it.name}(${it.age})" } ?: "없음"
    println(label)
    println(find(2)?.let { it.name } ?: "없음")

    val adult = find(1)?.____ { it.age >= 19 }
    println(adult?.name)
    val input = "  "
    println(input.takeIf { it.____() } ?: "기본값")

    val a: String? = "x"
    val b: String? = "y"
    if (a != null && b != null) println(a + b)
}
~~~

<details><summary>빈칸 정답</summary>

1. `let`
2. `takeIf`
3. `isNotBlank`

</details>

### 확인 문제

**문제 1.** 객체를 설정한 뒤 그 객체 자신을 돌려받고, 람다 안에서는 this로 접근하려면?

- apply
- let
- run

<details><summary>정답과 해설</summary>

**apply**

apply는 this로 접근하고 수신 객체를 반환한다. run은 this로 접근하지만 람다 결과를 반환한다.

</details>

**문제 2.** "".takeIf { it.isNotEmpty() } ?: "none" 의 결과는?

- "none"
- ""
- null

<details><summary>정답과 해설</summary>

**"none"**

조건이 거짓이라 takeIf가 null을 돌려주고 Elvis 연산자가 "none"을 선택한다.

</details>

**문제 3.** 출력은?

~~~kotlin
val name: String? = "Kim"
name?.let {
    println(it)
    null
} ?: println("없음")
~~~

- Kim과 없음이 모두 출력된다
- Kim만 출력된다
- 없음만 출력된다

<details><summary>정답과 해설</summary>

**Kim과 없음이 모두 출력된다**

let의 결과가 null이면 ?: 오른쪽도 실행된다. ?.let { } ?: 를 if-else처럼 쓰면 안 되는 이유다.

</details>

## 종합 실습

Intent를 apply로 구성하고 let으로 nullable 데이터를 변환해 보세요.

<details><summary>예시 답안</summary>

~~~kotlin
// Activity 내부 예시
val intent = Intent(this, DetailActivity::class.java).apply {
    putExtra("id", "1")
}
val title: String? = "Hello"
val length = title?.let { it.length }
~~~

</details>

## 면접에서 설명해 보기

let/run/with는 람다 결과, apply/also는 수신 객체를 반환한다. 객체 참조 방식은 it 또는 this다.

---

> fun main이 있는 예제는 Kotlin Playground에서 그대로 실행할 수 있습니다. Android 예제는 발췌 코드이며 Gradle 의존성과 import가 필요합니다.
