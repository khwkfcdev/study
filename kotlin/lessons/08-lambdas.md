# 08강. 람다와 고차 함수

> 함수를 값으로 다루는 방법, 람다를 주고받는 함수, 람다 안의 return을 이해합니다.

[목차](../CURRICULUM.md) · [학습실 안내](../README.md)

## 1. 함수 타입과 람다

**한 줄 요약:** Java의 Function, Predicate, Runnable 같은 함수형 인터페이스 대신 (Int) -> Int 함수 타입을 직접 쓴다. 호출도 apply()가 아니라 f(1)이다.

~~~text
(Int, Int) -> Int · { a, b -> a + b } · it
~~~

### Java

~~~java
IntBinaryOperator sum = (a, b) -> a + b;
IntUnaryOperator twice = n -> n * 2;
System.out.println(sum.applyAsInt(3, 4));
~~~

### Kotlin

~~~kotlin
fun main() {
    val sum: (Int, Int) -> Int = { a, b -> a + b }
    val twice: (Int) -> Int = { it * 2 }          // 인자가 하나면 it
    val hello: () -> Unit = { println("hello") }
    println(sum(3, 4))
    println(twice(5))
    hello()
    val describe = { n: Int ->
        val kind = if (n % 2 == 0) "짝수" else "홀수"
        "$n: $kind"                                // 마지막 식이 반환값
    }
    println(describe(7))
}
~~~

<details><summary>실행 결과</summary>

~~~text
7
10
hello
7: 홀수
~~~

</details>

### 코드 따라가기

1. 함수 타입에 인자·반환 타입 명시
2. 람다를 변수에 저장
3. 호출할 때 값을 전달
4. 마지막 표현식이 호출 결과

### 개념 정리

람다는 이름 없는 함수 표현식이다. 함수 타입의 괄호는 인자 타입 목록이며 -> 뒤는 반환 타입이다. 람다 중괄호에서 -> 앞은 매개변수, 뒤는 실행 본문이다. 마지막 표현식이 람다의 반환값이다. 인자가 하나라 이름을 생략하면 it으로 접근한다.

#### 함수 타입 표기

| 타입 | 의미 | Java 대응 |
| --- | --- | --- |
| `() -> Unit` | 인자 없음, 반환 없음 | `Runnable` |
| `(T) -> Unit` | 값을 받아 처리 | `Consumer<T>` |
| `() -> T` | 값을 만들어 냄 | `Supplier<T>` |
| `(T) -> R` | 변환 | `Function<T, R>` |
| `(T) -> Boolean` | 조건 검사 | `Predicate<T>` |
| `(A, B) -> R` | 인자 두 개 | `BiFunction<A, B, R>` |
| `((T) -> R)?` | null일 수 있는 함수 | – |
| `T.() -> R` | 수신 객체 지정 함수 | – |
| `suspend () -> T` | 중단 함수 | – |

- 매개변수에 설명용 이름을 붙일 수 있다: `(id: Int, name: String) -> Unit`
- nullable 함수는 `callback?.invoke(x)`로 호출한다.
- `f(1)`은 `f.invoke(1)`과 같다.

#### 함수 값을 만드는 방법

| 방법 | 예 |
| --- | --- |
| 람다 | `{ a: Int, b: Int -> a + b }` |
| 익명 함수 | `fun(a: Int, b: Int): Int { return a + b }` |
| 함수 참조 | `::isOdd`, `String::length`, `user::save`, `::User` |

#### 람다 문법

- `{ 매개변수 -> 본문 }` 형태다. 매개변수 타입은 문맥에서 알 수 있으면 생략한다.
- 인자가 하나면 이름을 생략하고 `it`으로 쓴다. 인자가 없으면 `{ 본문 }`만 쓴다.
- 마지막 식이 반환값이다. `return`은 쓰지 않는다.
- 쓰지 않는 인자는 `_`로 둔다: `{ _, value -> value }`
- 인자를 분해해서 받을 수 있다: `{ (key, value) -> }`

#### 비용

- 람다는 객체다. 바깥 변수를 캡처하지 않으면 하나를 재사용하고, 캡처하면 실행될 때마다 만들어진다.
- inline 함수(forEach, map, let 등)에 넘긴 람다는 객체가 만들어지지 않는다.
- `(Int) -> Int`는 JVM에서 `Function1<Integer, Integer>`라서 inline이 아니면 인자가 박싱된다.

### 주의할 점

람다 블록에서 return이 일반 함수와 다르게 작동한다. 람다의 결과는 마지막 표현식 또는 라벨 반환으로 제공한다.

### Android 실무에서는

클릭 리스너, 리스트 변환, 완료 콜백에 활용한다.

### 직접 써 보기

~~~kotlin
fun main() {
    val sum: ____ = { a, b -> a + b }
    val twice: (Int) -> Int = { ____ * 2 }
    val hello: ____ = { println("hello") }
    println(sum(3, 4))
    println(twice(5))
    hello()
    val describe = { n: Int ->
        val kind = if (n % 2 == 0) "짝수" else "홀수"
        "$n: $kind"
    }
    println(describe(7))
}
~~~

<details><summary>빈칸 정답</summary>

1. `(Int, Int) -> Int`
2. `it`
3. `() -> Unit`

</details>

### 확인 문제

**문제 1.** val f: (Int) -> Int = { it + 1 }; f(10)은?

- 10
- 11
- Unit

<details><summary>정답과 해설</summary>

**11**

it은 전달받은 10이며 마지막 표현식의 결과는 11이다.

</details>

**문제 2.** val f = { a: Int, b: Int -> a * b } 의 타입은?

- (Int, Int) -> Int
- Function<Int>
- Int

<details><summary>정답과 해설</summary>

**(Int, Int) -> Int**

매개변수 타입 둘과 마지막 식의 타입으로 함수 타입 (Int, Int) -> Int가 추론된다.

</details>

## 2. 고차 함수, trailing lambda, 함수 참조

**한 줄 요약:** 마지막 매개변수가 함수면 람다를 괄호 밖에 쓴다. list.filter { ... } 가 그 모양이다. 이미 있는 함수는 ::이름 으로 넘긴다.

~~~text
fun applyTo(value: Int, op: (Int) -> Int) · ::twice · applyTo(3) { ... }
~~~

### Java

~~~java
int applyTo(int value, IntUnaryOperator op) {
    return op.applyAsInt(value);
}
applyTo(3, this::twice);
applyTo(3, n -> n + 5);
int[] total = {0};                          // 람다에서 지역 변수를 못 바꿔 배열로 우회
List.of(1, 2, 3).forEach(n -> total[0] += n);
~~~

### Kotlin

~~~kotlin
fun applyTo(value: Int, op: (Int) -> Int): Int = op(value)

fun twice(n: Int) = n * 2

fun main() {
    println(applyTo(3, ::twice))          // 함수 참조
    println(applyTo(3) { it + 5 })        // 괄호 밖 람다(trailing lambda)
    var total = 0
    listOf(1, 2, 3).forEach { total += it }   // 바깥 var를 캡처해 수정
    println(total)
    val lengths = listOf("a", "bb").map(String::length)   // 멤버 참조
    println(lengths)
}
~~~

<details><summary>실행 결과</summary>

~~~text
6
8
6
[1, 2]
~~~

</details>

### 코드 따라가기

1. op는 함수 값을 받는 매개변수
2. ::twice가 이미 선언된 함수의 참조를 전달
3. 마지막 인자가 람다라서 괄호 밖에 작성
4. forEach의 람다가 바깥 변수 total을 캡처해 값을 누적

### 개념 정리

고차 함수는 함수를 인자로 받거나 함수 값을 반환하는 함수다. 함수 타입 매개변수가 마지막에 있으면 람다를 호출 괄호 밖에 배치할 수 있다(trailing lambda). ::는 기존 함수나 프로퍼티에 대한 참조를 만든다. 람다가 바깥 지역 변수를 참조하는 것을 캡처라고 한다.

#### 문법 요점

- 함수를 받는 선언: `fun <T> List<T>.pick(predicate: (T) -> Boolean): List<T>`
- 마지막 인자가 람다면 괄호 밖에 쓴다: `f(a) { }`. 람다가 유일한 인자면 괄호도 생략한다: `list.map { }`
- 람다가 둘 이상이면 이름을 붙여 넘기는 편이 읽기 쉽다: `load(onSuccess = { }, onError = { })`
- 함수를 반환할 수 있다: `fun adder(n: Int): (Int) -> Int = { it + n }`
- 람다 매개변수에 기본값을 줄 수 있다: `fun run(onDone: () -> Unit = {})`

#### 함수 참조의 종류

| 형태 | 의미 |
| --- | --- |
| `::topLevel` | 최상위 함수나 지역 함수 |
| `String::length` | 멤버 참조. 첫 인자가 수신 객체가 된다 |
| `user::save` | 특정 객체에 묶인 참조 |
| `::User` | 생성자 |
| `this::onClick` | 자기 자신의 메서드 |

#### 캡처

- 람다는 바깥의 val, var, this를 캡처한다. var도 수정할 수 있다(Java는 effectively final만 가능).
- 캡처된 객체는 람다가 살아 있는 동안 해제되지 않는다. 오래 사는 콜백이 Activity를 캡처하면 누수다.
- 캡처한 var를 여러 스레드에서 바꾸면 보호되지 않는다.

#### 표준 라이브러리의 고차 함수 지도

| 범주 | 함수 |
| --- | --- |
| 변환 | `map`, `flatMap`, `mapNotNull`, `zip` |
| 선택 | `filter`, `take`, `drop`, `first`, `find` |
| 집계 | `fold`, `reduce`, `sumOf`, `count`, `groupBy` |
| 스코프 | `let`, `run`, `apply`, `also`, `with` |
| 실행 제어 | `repeat`, `forEach`, `use`, `runCatching`, `lazy`, `synchronized` |

#### 콜백 설계

- 결과를 콜백으로 돌려주는 `load(callback: (Result) -> Unit)` 형태보다 `suspend fun load(): Result`가 Kotlin의 방식이다.
- 콜백은 클릭 같은 이벤트 전달에 쓴다.

### 주의할 점

캡처한 값을 여러 스레드에서 수정해도 자동으로 동기화되지 않는다. 람다 때문에 반드시 객체 할당이 발생하는 것은 아니다.

### Android 실무에서는

RecyclerView 항목 클릭 및 Compose 이벤트를 (Item) -> Unit 타입으로 외부에 전달한다.

### 직접 써 보기

~~~kotlin
fun applyTo(value: Int, op: ____): Int = op(value)

fun twice(n: Int) = n * 2

fun main() {
    println(applyTo(3, ____))
    println(applyTo(3) { it + 5 })
    var total = 0
    listOf(1, 2, 3).forEach { total += it }
    println(total)
    val lengths = listOf("a", "bb").map(____)
    println(lengths)
}
~~~

<details><summary>빈칸 정답</summary>

1. `(Int) -> Int`
2. `::twice`
3. `String::length`

</details>

### 확인 문제

**문제 1.** applyTo(3) { it + 5 } 와 같은 호출은?

- applyTo(3, { it + 5 })
- applyTo({ it + 5 }, 3)
- applyTo(3).invoke { it + 5 }

<details><summary>정답과 해설</summary>

**applyTo(3, { it + 5 })**

마지막 인자가 람다면 괄호 밖으로 뺄 수 있다. 두 표기는 같은 호출이다.

</details>

**문제 2.** Java 람다는 바깥 지역 변수를 수정할 수 없다. Kotlin에서 var total을 람다 안에서 total += it 하면?

- total의 값이 바뀐다
- 컴파일 오류가 난다
- 복사본만 바뀌고 total은 그대로다

<details><summary>정답과 해설</summary>

**total의 값이 바뀐다**

Kotlin 람다는 var도 캡처해 수정할 수 있다. 다만 여러 스레드에서 동시에 수정하면 안전하지 않다.

</details>

**문제 3.** 출력은?

~~~kotlin
var n = 0
val inc = { n++ }
inc()
inc()
println(n)
~~~

- 2
- 0
- 1

<details><summary>정답과 해설</summary>

**2**

람다는 n의 복사본이 아니라 변수 자체를 캡처한다.

</details>

## 3. 람다 안의 return과 익명 함수 (심화)

**한 줄 요약:** 람다 안의 맨 return은 람다가 아니라 바깥 함수를 끝낸다(inline 함수에서만 허용). 람다만 끝내려면 return@라벨을 쓴다.

~~~text
return (바깥 함수 종료) · return@forEach · return@map 값 · fun(x: Int): Int { return ... }
~~~

### Java

~~~java
// Java 람다의 return은 항상 람다 자신만 끝낸다.
numbers.forEach(n -> {
    if (n < 0) return;      // Kotlin의 return@forEach에 해당
    System.out.print(n + " ");
});
// 바깥 메서드를 끝내려면 일반 for 문을 써야 한다.
for (int n : numbers) {
    if (n < 0) return n;
}
~~~

### Kotlin

~~~kotlin
fun firstNegative(numbers: List<Int>): Int? {
    numbers.forEach {
        if (it < 0) return it        // firstNegative 자체를 종료
    }
    return null
}

fun printPositives(numbers: List<Int>) {
    numbers.forEach {
        if (it < 0) return@forEach   // 이번 요소만 건너뜀
        print("$it ")
    }
    println("끝")
}

fun main() {
    println(firstNegative(listOf(3, -1, -5)))
    printPositives(listOf(1, -2, 3))
    val evens = listOf(1, 2, 3, 4).filter(fun(n: Int): Boolean {
        return n % 2 == 0            // 익명 함수의 return은 자기 자신만 종료
    })
    println(evens)
    val mapped = listOf(1, 2, 3).map { n ->
        if (n == 2) return@map 0     // 이 요소의 결과를 0으로 지정
        n * 10
    }
    println(mapped)
}
~~~

<details><summary>실행 결과</summary>

~~~text
-1
1 3 끝
[2, 4]
[10, 0, 30]
~~~

</details>

### 코드 따라가기

1. forEach는 inline이라 람다 본문이 firstNegative 안에 펼쳐짐
2. 맨 return이 firstNegative를 -1로 종료
3. return@forEach는 현재 요소에 대한 람다 호출만 종료
4. 익명 함수 fun(n)의 return은 그 함수만 종료
5. return@map 0은 해당 요소의 변환 결과를 0으로 지정

### 개념 정리

return은 가장 가까운 fun을 종료한다. 람다는 fun이 아니므로 람다 안의 return은 람다를 감싼 함수를 끝내려 한다. 이것을 non-local return이라고 하며, 람다가 호출 지점에 그대로 펼쳐지는 inline 함수(forEach, let, run 등)에서만 허용된다. inline이 아닌 함수에 넘긴 람다에서는 맨 return이 컴파일 오류다. 람다만 끝내려면 return@함수이름 형태의 라벨 반환을 쓰거나, 그 자체가 fun인 익명 함수를 쓴다.

#### return이 끝내는 대상

| 코드 위치 | `return` | `return@label` |
| --- | --- | --- |
| 일반 함수 본문 | 그 함수 | – |
| inline 함수에 넘긴 람다(forEach, let, run, filter 등) | 람다를 감싼 바깥 함수 | 람다만 |
| inline이 아닌 함수에 넘긴 람다 | 컴파일 오류 | 람다만 |
| crossinline 람다 | 컴파일 오류 | 람다만 |
| 익명 함수 `fun(x) { }` | 그 익명 함수 | – |

#### 라벨

- 람다를 받은 함수의 이름이 자동으로 라벨이 된다: `return@forEach`, `return@let`, `return@launch`
- 직접 붙일 수도 있다: `list.forEach loop@{ if (it < 0) return@loop }`. 같은 함수가 중첩됐을 때 필요하다.
- 값을 함께 돌려줄 수 있다: `return@map 0`

#### 람다의 반환값

- 마지막 식의 값이다.
- Unit을 기대하는 자리의 람다는 마지막 식이 무엇이든 버려진다.
- 중간에서 값을 돌려주려면 `return@라벨 값`을 쓴다.

#### break와 continue에 해당하는 코드

| 원하는 동작 | 코드 |
| --- | --- |
| continue | `return@forEach` |
| break | 일반 for 문으로 바꾸거나 `firstOrNull { }`, `takeWhile { }`, `any { }`를 쓴다 |
| break를 흉내 내기 | `run loop@{ list.forEach { if (it == 3) return@loop } }` |

#### 코루틴 빌더에서

`launch { }`와 `async { }`는 inline이 아니다. 그 안에서 빠져나오려면 `return@launch`를 쓴다.

### 주의할 점

forEach 안의 return@forEach는 break가 아니다. 남은 요소는 계속 처리된다. 중간에 멈춰야 하면 일반 for 문이나 firstOrNull, takeWhile을 쓴다.

### Android 실무에서는

클릭 리스너에서 조건이 안 맞을 때 빠져나오려면 setOnClickListener { if (!enabled) return@setOnClickListener; submit() } 처럼 라벨 반환을 쓴다.

### 직접 써 보기

~~~kotlin
fun firstNegative(numbers: List<Int>): Int? {
    numbers.forEach {
        if (it < 0) ____
    }
    return null
}

fun printPositives(numbers: List<Int>) {
    numbers.forEach {
        if (it < 0) ____
        print("$it ")
    }
    println("끝")
}

fun main() {
    println(firstNegative(listOf(3, -1, -5)))
    printPositives(listOf(1, -2, 3))
    val evens = listOf(1, 2, 3, 4).filter(____(n: Int): Boolean {
        return n % 2 == 0
    })
    println(evens)
    val mapped = listOf(1, 2, 3).map { n ->
        if (n == 2) ____
        n * 10
    }
    println(mapped)
}
~~~

<details><summary>빈칸 정답</summary>

1. `return it`
2. `return@forEach`
3. `fun`
4. `return@map 0`

</details>

### 확인 문제

**문제 1.** test()를 호출하면 무엇이 출력되나?

~~~kotlin
fun test() {
    listOf(1, 2, 3).forEach {
        if (it == 2) return
        print(it)
    }
    print("끝")
}
~~~

- 1
- 13끝
- 1끝

<details><summary>정답과 해설</summary>

**1**

forEach는 inline 함수라서 람다 안의 return이 test 전체를 끝낸다. "끝"도 출력되지 않는다.

</details>

**문제 2.** inline이 아닌 함수에 넘긴 람다 안에서 라벨 없는 return을 쓰면?

- 컴파일 오류가 난다
- 람다만 종료된다
- 바깥 함수가 종료된다

<details><summary>정답과 해설</summary>

**컴파일 오류가 난다**

람다가 나중에 다른 곳에서 실행될 수 있어 바깥 함수를 끝낼 수 없다. return@라벨을 써야 한다.

</details>

**문제 3.** 출력은?

~~~kotlin
listOf(1, 2, 3).forEach {
    if (it == 2) return@forEach
    print(it)
}
~~~

- 13
- 1
- 123

<details><summary>정답과 해설</summary>

**13**

return@forEach는 2에 대한 람다만 끝낸다. break가 아니라 continue처럼 동작한다.

</details>

## 종합 실습

정수와 변환 함수 두 개를 받는 고차 함수를 작성하고 함수 참조로 호출하세요.

<details><summary>예시 답안</summary>

~~~kotlin
fun transform(n: Int, first: (Int) -> Int, second: (Int) -> Int): Int =
    second(first(n))
fun twice(n: Int) = n * 2
println(transform(3, ::twice) { it + 1 }) // 7
~~~

</details>

## 면접에서 설명해 보기

람다와 일반 함수에서 마지막 표현식, return의 차이를 설명하세요.

---

> fun main이 있는 예제는 Kotlin Playground에서 그대로 실행할 수 있습니다. Android 예제는 발췌 코드이며 Gradle 의존성과 import가 필요합니다.
