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

## 4. 실무 코드 읽기: 자주 나오는 모양

**한 줄 요약:** 실제 코드는 return when, ?: return, private val _x, internal, 함수 끝의 람다처럼 정해진 모양이 되풀이된다. 모양과 뜻을 묶어 두면 처음 보는 파일도 위에서 아래로 읽힌다.

~~~text
return when { } · return if (a) b else c · val x = y ?: return · private val _x / val x get() · fun f() = apply { } · internal class
~~~

### Java

~~~java
class OrderRepository {
    private final List<Order> orders = new ArrayList<>();

    List<Order> getOrders() { return Collections.unmodifiableList(orders); }

    OrderRepository add(Order order) {
        orders.add(order);
        return this;
    }
}

static int discount(Order order) {
    String coupon = order.getCoupon();
    if (coupon == null) return 0;
    if (coupon.startsWith("P")) return order.getPrice() * 10 / 100;
    if (coupon.equals("FREE")) return order.getPrice();
    return 0;
}

static String label(Order order) {
    if (order == null) return "주문 없음";
    return "#" + order.getId() + " " + (order.getPrice() - discount(order)) + "원";
}
~~~

### Kotlin

~~~kotlin
internal data class Order(val id: Int, val price: Int, val coupon: String? = null)

internal class OrderRepository {
    private val _orders = mutableListOf<Order>()
    val orders: List<Order> get() = _orders            // 밖에서는 읽기만

    fun add(order: Order) = apply { _orders += order } // 자신을 돌려줘 이어 부르기

    fun find(id: Int): Order? = _orders.firstOrNull { it.id == id }
}

private fun discount(order: Order): Int {
    val coupon = order.coupon ?: return 0              // 없으면 여기서 끝
    return when {                                      // 대상 없는 when
        coupon.startsWith("P") -> order.price * 10 / 100
        coupon == "FREE" -> order.price
        else -> 0
    }
}

internal fun label(order: Order?): String {
    return if (order == null) "주문 없음"
    else with(order) { "#$id ${price - discount(this)}원" }
}

fun main() {
    val repo = OrderRepository()
        .add(Order(1, 10_000, "P10"))
        .add(Order(2, 5_000))
    println(label(repo.find(1)))
    println(label(repo.find(9)))
    repo.orders
        .filterNot { it.coupon.isNullOrEmpty() }
        .also { println("쿠폰 사용 ${it.size}건") }      // 중간 확인
        .forEach { (id) -> println("주문 $id") }
}
~~~

<details><summary>실행 결과</summary>

~~~text
#1 9000원
주문 없음
쿠폰 사용 1건
주문 1
~~~

</details>

### 코드 따라가기

1. _orders는 안에서만 바꾸고 orders는 읽기 전용 타입으로 공개
2. add는 apply로 자신을 돌려줘 점으로 이어 부를 수 있음
3. ?: return 0이 쿠폰이 없는 경우를 먼저 끝냄
4. return when은 처음 맞는 조건의 값을 반환
5. with(order) 안에서는 id와 price를 바로 읽고 this가 order를 가리킴
6. also로 중간 결과를 출력한 뒤 같은 목록을 계속 처리

### 개념 정리

문법을 하나씩 알아도 실제 파일에서 막히는 것은 여러 문법이 한 줄에 겹치기 때문이다. Kotlin 코드에는 관용적인 모양이 많고 대부분 Java의 여러 줄을 줄인 것이다. 읽을 때는 세 가지를 먼저 찾는다. 무엇을 돌려주는지(return이나 =), null이면 어디로 가는지(?:), 람다가 누구의 것인지(it, this, 이름)이다.

#### 값을 돌려주는 모양

| 코드 | 읽는 법 |
| --- | --- |
| `return when (x) { A -> 1; else -> 2 }` | 고른 분기의 값을 반환 |
| `return if (ok) a else b` | 둘 중 하나를 반환 |
| `return try { f() } catch (e: IOException) { null }` | 성공하면 f()의 값, 실패하면 null을 반환 |
| `fun f() = when (x) { }` | 위와 같다. return을 줄인 형태 |
| `return items.map { }.also { log(it) }` | also는 거쳐 갈 뿐, map의 결과를 반환 |
| `return when (val r = load()) { is Ok -> r.data; ... }` | 결과를 r에 담고 그 종류로 분기한 값을 반환 |
| `return with(x) { a + b }` | x의 멤버로 계산한 마지막 값을 반환 |

#### null을 다루는 모양

| 코드 | 읽는 법 |
| --- | --- |
| `val x = y ?: return` | y가 null이면 함수를 끝낸다 |
| `val x = y ?: throw E()` | null이면 예외 |
| `val x = y ?: run { log(); 0 }` | null이면 블록을 실행하고 그 값을 쓴다 |
| `x?.let { f(it) }` | null이 아닐 때만 f 실행 |
| `x?.takeIf { it > 0 } ?: 1` | 조건에 안 맞거나 null이면 1 |
| `list.orEmpty()`, `s.isNullOrBlank()` | null을 빈 값처럼 취급 |
| `if (x == true)` | `Boolean?`에서 null을 false처럼 취급 |

#### 클래스에서 보이는 모양

| 코드 | 읽는 법 |
| --- | --- |
| `private val _ui = MutableStateFlow(...)` / `val ui = _ui.asStateFlow()` | 안에서만 바꾸고 밖에는 읽기 전용 |
| `var count = 0; private set` | 읽기는 공개, 바꾸기는 비공개 |
| `val isEmpty get() = size == 0` | 저장하지 않고 읽을 때마다 계산 |
| `class A(private val repo: Repo) : B()` | repo를 필드로 갖고 B를 상속 |
| `class A @Inject constructor(...)` | 어노테이션을 붙이려고 constructor를 드러낸 주 생성자 |
| `private val x by lazy { }` | 처음 쓸 때 한 번 계산 |
| `val vm: MyViewModel by viewModels()` | 생성을 viewModels에 위임 |
| `internal class`, `internal fun` | 같은 모듈에서만 쓰는 구현 |
| `internal object`, `internal val` | 모듈 안에서 함께 쓰는 싱글턴과 값 |
| `abstract val id: String` | 하위 클래스가 반드시 정해야 하는 프로퍼티 |
| `@VisibleForTesting internal fun` | 테스트 때문에 열어 둔 함수. 앱 코드에서는 부르지 않는다 |
| `private object Keys { }` | 상수를 묶어 둔 파일 안의 싱글턴 |
| `object : Listener { override ... }` | 익명 클래스 |

#### 람다가 보이는 모양

| 코드 | 읽는 법 |
| --- | --- |
| `f(a) { ... }` | 마지막 인자가 람다. 괄호 밖으로 뺀 것 |
| `f { ... }` | 인자가 람다 하나뿐 |
| `f(onOk = { }, onFail = { })` | 이름을 붙여 넘긴 람다 두 개 |
| `{ _, value -> }` | 첫 인자는 쓰지 않음 |
| `{ (key, value) -> }` | 인자 하나를 둘로 분해 |
| `list.map(User::name)` | `{ it.name }`과 같다 |
| `viewModel::save` | save 함수를 값으로 넘김 |
| `block: Builder.() -> Unit` | 블록 안에서 this가 Builder |
| `return@launch` | launch의 람다만 끝낸다 |

#### 그 밖의 관용구

| 코드 | 읽는 법 |
| --- | --- |
| `_state.update { it.copy(loading = true) }` | 지금 값에서 loading만 바꾼 새 값으로 교체 |
| `a = b.also { b = a }` | 두 변수의 값 교환 |
| `TODO("이유")` | 아직 구현 안 함. 실행하면 예외 |
| `@Suppress("DEPRECATION")` | 그 경고를 알고도 숨김 |
| `10_000` | 10000. 밑줄은 읽기 쉽게 끊은 것 |
| `check(x)`, `require(x)` | 거짓이면 예외. require는 인자, check는 상태 검사 |
| `flags and MASK`, `a or b`, `x shl 2` | 비트 연산. Java의 `&`, `\|`, `<<` |

#### 한 줄이 길 때 읽는 순서

- 맨 앞의 `val x =`나 `return`으로 결과가 어디로 가는지 본다.
- 점으로 이어진 호출은 줄마다 타입이 어떻게 바뀌는지 따라간다. IDE의 인레이 힌트가 보여 준다.
- 맨 끝의 `?:`는 앞 전체가 null일 때의 값이다.

### 주의할 점

읽을 때 가장 자주 틀리는 것은 돌려주는 값이다. apply와 also가 끝에 있으면 원래 객체, let과 run과 with가 끝에 있으면 람다의 마지막 식이 결과다. 값이 이상하면 IDE의 타입 힌트로 중간 타입부터 확인한다.

### Android 실무에서는

처음 보는 파일은 공개된 함수의 이름과 반환 타입만 먼저 훑고, 그다음 private 함수를 본다. ViewModel이라면 uiState의 타입, Repository라면 반환 타입이 Flow인지 suspend인지를 먼저 본다.

### 직접 써 보기

~~~kotlin
internal data class Order(val id: Int, val price: Int, val coupon: String? = null)

____ class OrderRepository {
    private val _orders = mutableListOf<Order>()
    val orders: List<Order> get() = _orders

    fun add(order: Order) = apply { _orders += order }

    fun find(id: Int): Order? = _orders.firstOrNull { it.id == id }
}

private fun discount(order: Order): Int {
    val coupon = order.coupon ____ 0
    ____ {
        coupon.startsWith("P") -> order.price * 10 / 100
        coupon == "FREE" -> order.price
        else -> 0
    }
}

internal fun label(order: Order?): String {
    return if (order == null) "주문 없음"
    else ____(order) { "#$id ${price - discount(this)}원" }
}

fun main() {
    val repo = OrderRepository()
        .add(Order(1, 10_000, "P10"))
        .add(Order(2, 5_000))
    println(label(repo.find(1)))
    println(label(repo.find(9)))
    repo.orders
        .filterNot { it.coupon.isNullOrEmpty() }
        ____ { println("쿠폰 사용 ${it.size}건") }
        .forEach { (id) -> println("주문 $id") }
}
~~~

<details><summary>빈칸 정답</summary>

1. `internal`
2. `?: return`
3. `return when`
4. `with`
5. `.also`

</details>

### 확인 문제

**문제 1.** return when { ... } 에서 when 뒤에 괄호가 없다. 분기는 어떻게 고르나?

- 위에서부터 처음 true인 조건
- 마지막으로 true인 조건
- true인 조건을 모두 실행한 뒤 마지막 값

<details><summary>정답과 해설</summary>

**위에서부터 처음 true인 조건**

대상이 없는 when은 if-else if 체인과 같다. 처음 맞는 분기 하나만 실행하고 그 값이 반환된다.

</details>

**문제 2.** 출력은?

~~~kotlin
fun size(s: String?): Int {
    val text = s ?: return -1
    return text.length.also { print("길이 ") }
}

fun main() {
    print(size(null))
    print(" ")
    print(size("abc"))
}
~~~

- -1 길이 3
- 길이 -1 길이 3
- -1 길이 kotlin.Unit

<details><summary>정답과 해설</summary>

**-1 길이 3**

null이면 ?: return -1에서 함수가 끝나 also까지 가지 않는다. also는 원래 값 3을 그대로 돌려준다.

</details>

**문제 3.** private val _state = MutableStateFlow(0) 옆에 val state = _state.asStateFlow()가 있다. 이유는?

- 밖에서 값을 바꾸지 못하게 하려고
- 두 곳에 나눠 저장해 안전하게 백업하려고
- 이름이 밑줄로 시작하면 더 빨라서

<details><summary>정답과 해설</summary>

**밖에서 값을 바꾸지 못하게 하려고**

바꿀 수 있는 쪽은 private으로 숨기고 읽기 전용 타입만 공개한다. 밑줄은 짝이 되는 비공개 프로퍼티라는 이름 규칙이다.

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
