# 12강. 제네릭, variance, reified

> 타입 매개변수와 제약, 공변성과 반공변성, 런타임에 지워지는 타입 정보를 다룹니다.

[목차](../CURRICULUM.md) · [학습실 안내](../README.md)

## 1. 타입 매개변수와 제약

**한 줄 요약:** 선언 방식은 Java와 같지만 T는 기본적으로 nullable 타입(Any?)까지 받는다. null을 막으려면 <T : Any>로 제약한다.

~~~text
class Box<T>(val value: T) · fun <T> · <T : Any> · where
~~~

### Java

~~~java
class Box<T> {
    final T value;
    Box(T value) { this.value = value; }
}
static <T> T first(List<T> items) {
    return items.isEmpty() ? null : items.get(0);
}
~~~

### Kotlin

~~~kotlin
class Box<T>(val value: T)

fun <T> firstOrDefault(items: List<T>, default: T): T =
    items.firstOrNull() ?: default

fun <T : Any> notNull(value: T?): T = value ?: error("값 없음")

fun <T : Comparable<T>> bigger(a: T, b: T): T = if (a > b) a else b

// 제약이 둘 이상이면 where
fun <T> describe(item: T): String where T : CharSequence, T : Comparable<T> =
    "${item.length}글자"

fun main() {
    val box = Box("hello")              // Box<String>으로 추론
    println(box.value.length)
    println(firstOrDefault(emptyList(), 0))
    println(notNull(3))
    println(bigger("apple", "banana"))
    println(describe("kotlin"))
    val nullable = Box<String?>(null)   // 제약 없는 T에는 nullable 타입도 가능
    println(nullable.value)
}
~~~

<details><summary>실행 결과</summary>

~~~text
5
0
3
banana
6글자
null
~~~

</details>

### 코드 따라가기

1. Box("hello")에서 T가 String으로 추론됨
2. T : Any 제약이 있으면 T 자리에 nullable 타입을 넣을 수 없음
3. T : Comparable<T> 제약 덕분에 a > b 비교가 가능
4. where로 두 상한을 동시에 요구
5. 제약이 없는 T의 상한은 Any?라서 null도 허용

### 개념 정리

T는 실제 타입을 호출/생성 시 정하도록 하는 타입 매개변수다. 꺾쇠 괄호는 타입 인자 또는 매개변수를 나타낸다. T : Any는 null이 아닌 타입만 허용하는 상한 제약이다. 여러 제약은 where로 표현할 수 있다. 일반 제네릭 타입 정보는 JVM에서 대부분 소거된다.

#### 제네릭을 선언하는 위치

| 대상 | 문법 |
| --- | --- |
| 클래스 | `class Box<T>(val value: T)` |
| 인터페이스 | `interface Repository<T, ID>` |
| 함수 | `fun <T> first(items: List<T>): T` (이름 앞에 쓴다) |
| 확장 함수 | `fun <T> List<T>.second(): T` |
| 확장 프로퍼티 | `val <T> List<T>.head: T` |

#### 타입 제약

| 문법 | 의미 | Java |
| --- | --- | --- |
| `<T>` | 상한이 `Any?`. null을 허용하는 타입도 들어온다 | `<T>` |
| `<T : Any>` | non-null 타입만 | 없음 |
| `<T : Number>` | Number와 그 하위 타입 | `<T extends Number>` |
| `<T : Comparable<T>>` | 자기 자신과 비교할 수 있는 타입 | `<T extends Comparable<T>>` |
| `where T : A, T : B` | 상한이 둘 이상 | `<T extends A & B>` |

- `T?`는 T가 무엇이든 null을 더한 타입이다. `T & Any`는 null을 뺀 타입이다(Kotlin 1.7부터).

#### 타입 인자의 추론과 명시

- 대부분 추론된다. `listOf(1, 2)`는 `List<Int>`다.
- 추론할 근거가 없으면 적는다: `emptyList<String>()`, `mutableListOf<User>()`
- Java의 다이아몬드(`<>`)와 raw 타입은 없다. 타입 인자를 모를 때는 `List<*>`를 쓴다.

#### 타입 소거로 할 수 없는 것

- 실행 중에는 `List<String>`과 `List<Int>`가 같은 클래스다.
- `x is List<String>`, `T::class`, `x is T`는 컴파일 오류다.
- `fun f(x: List<String>)`과 `fun f(x: List<Int>)`는 JVM 시그니처가 같아 함께 둘 수 없다. `@JvmName`으로 이름을 달리한다.

### 주의할 점

런타임에 value is List<String>으로 검사할 수 없다. List<*>와 요소 검사 또는 reified의 한계를 이해해야 한다.

### Android 실무에서는

ApiResponse<T>나 Repository<T> 같이 모델 타입을 재사용한다.

### 직접 써 보기

~~~kotlin
class Box____(val value: T)

fun <T> firstOrDefault(items: List<T>, default: T): T =
    items.firstOrNull() ?: default

fun ____ notNull(value: T?): T = value ?: error("값 없음")

fun ____ bigger(a: T, b: T): T = if (a > b) a else b

fun <T> describe(item: T): String ____ T : CharSequence, T : Comparable<T> =
    "${item.length}글자"

fun main() {
    val box = Box("hello")
    println(box.value.length)
    println(firstOrDefault(emptyList(), 0))
    println(notNull(3))
    println(bigger("apple", "banana"))
    println(describe("kotlin"))
    val nullable = Box<String?>(null)
    println(nullable.value)
}
~~~

<details><summary>빈칸 정답</summary>

1. `<T>`
2. `<T : Any>`
3. `<T : Comparable<T>>`
4. `where`

</details>

### 확인 문제

**문제 1.** fun <T : Any>에서 null을 T 값으로 전달할 수 있는가?

- 가능
- 불가능
- T가 String일 때만 가능하다

<details><summary>정답과 해설</summary>

**불가능**

Any 상한은 non-null 타입을 요구한다.

</details>

**문제 2.** class Box<T>(val value: T) 에서 Box<String?>(null) 은 가능한가?

- 가능하다. 제약 없는 T의 상한은 Any?다
- 컴파일 오류가 난다
- 컴파일은 되지만 실행 중 NPE가 난다

<details><summary>정답과 해설</summary>

**가능하다. 제약 없는 T의 상한은 Any?다**

Java의 T가 항상 null을 허용하는 것과 달리, Kotlin은 <T : Any>로 null을 배제할 수 있다.

</details>

## 2. out, in, star projection (심화)

**한 줄 요약:** Java의 ? extends T는 out T, ? super T는 in T다. Kotlin은 이것을 사용할 때마다가 아니라 선언에 한 번만 쓴다. 그래서 List<String>을 List<Any> 자리에 그냥 넘길 수 있다.

~~~text
interface Source<out T> · interface Sink<in T> · List<*>
~~~

### Java

~~~java
interface Source<T> { T get(); }
interface Sink<T> { void put(T value); }
Object read(Source<? extends Object> source) {
    return source.get();
}
void inspect(List<?> items) { /* ... */ }
~~~

### Kotlin

~~~kotlin
interface Source<out T> { fun get(): T }         // 꺼내기만 → 공변
interface Sink<in T> { fun put(value: T) }       // 넣기만 → 반공변

fun readAny(source: Source<Any>) = println(source.get())
fun fillString(sink: Sink<String>) = sink.put("hello")

fun main() {
    val strings = object : Source<String> { override fun get() = "text" }
    readAny(strings)                   // Source<String> → Source<Any> 가능

    val anySink = object : Sink<Any> {
        override fun put(value: Any) = println("받음: $value")
    }
    fillString(anySink)                // Sink<Any> → Sink<String> 가능

    val names: List<String> = listOf("a")
    val objects: List<Any> = names     // List는 out으로 선언돼 있어 가능
    println(objects)
    // val m: MutableList<Any> = mutableListOf<String>()   // 컴파일 오류(무공변)
    val unknown: List<*> = names       // 타입 인자를 모를 때
    println(unknown.first())
}
~~~

<details><summary>실행 결과</summary>

~~~text
text
받음: hello
[a]
a
~~~

</details>

### 코드 따라가기

1. out T는 T를 반환 위치에만 쓰겠다는 선언
2. 그래서 Source<String>을 Source<Any> 자리에 안전하게 전달
3. in T는 T를 매개변수 위치에만 쓰겠다는 선언
4. Sink<Any>는 String도 받을 수 있으므로 Sink<String> 자리에 전달
5. 읽기와 쓰기가 모두 되는 MutableList<T>는 무공변(invariant)이라 대입할 수 없음

### 개념 정리

out은 공변성: 값을 생산하는 방향으로 T를 안전하게 사용할 수 있다. String은 Any의 하위 타입이므로 Source<String>은 Source<Any>로 취급 가능하다. in은 반공변성: T를 소비하는 방향으로 사용할 수 있다. *는 타입 인자를 알 수 없는 상황의 안전한 projection이다.

#### 세 가지 변성

| 종류 | 선언 | 하위 타입 관계 | T를 쓸 수 있는 자리 | 예 |
| --- | --- | --- | --- | --- |
| 무공변 | `class Box<T>` | `Box<String>`과 `Box<Any>`는 관계가 없다 | 매개변수와 반환 모두 | `MutableList<T>`, `Array<T>` |
| 공변 | `class Box<out T>` | `Box<String>`은 `Box<Any>`의 하위 타입 | 반환만 | `List<out E>`, `Flow<out T>` |
| 반공변 | `class Box<in T>` | `Box<Any>`가 `Box<String>`의 하위 타입 | 매개변수만 | `Comparable<in T>`, `Comparator<in T>` |

- out은 꺼내는 쪽(생산자), in은 받는 쪽(소비자)이다. Java의 PECS(Producer Extends, Consumer Super)와 같은 규칙이다.

#### 선언 지점과 사용 지점

| 방식 | Kotlin | Java |
| --- | --- | --- |
| 선언할 때 한 번 | `interface List<out E>` | 없다 |
| 쓸 때마다 | `fun copy(from: Array<out Any>, to: Array<in String>)` | `List<? extends T>`, `List<? super T>` |

- Kotlin의 읽기 전용 컬렉션은 선언에 out이 붙어 있어 와일드카드 없이 `List<String>`을 `List<Any>` 자리에 넘길 수 있다.
- 무공변인 타입(MutableList, Array)을 한 방향으로만 쓸 때는 사용 지점에 `out`이나 `in`을 붙인다.

#### 스타 프로젝션

`List<*>`는 타입 인자를 모른다는 뜻이다. 꺼내면 `Any?`로 나오고, `MutableList<*>`에는 값을 넣을 수 없다. Java의 `List<?>`다.

#### MutableList가 무공변이어야 하는 이유

~~~kotlin
val strings: MutableList<String> = mutableListOf("a")
val anys: MutableList<Any> = strings    // 이것이 허용된다면
anys.add(1)                             // String 리스트에 Int가 들어간다
~~~

- Java 배열은 공변이라 같은 코드가 컴파일되고 실행 중에 ArrayStoreException이 난다. Kotlin의 `Array<T>`는 무공변이라 컴파일 단계에서 막힌다.

### 주의할 점

MutableList<String>을 MutableList<Any>에 바로 대입할 수 없다. Any 값을 넣으면 String 타입 안전성이 깨진다.

### Android 실무에서는

UI 이벤트 소비자와 데이터 생산자 인터페이스의 타입 안전성을 설계한다.

### 직접 써 보기

~~~kotlin
interface Source<____ T> { fun get(): T }
interface Sink<____ T> { fun put(value: T) }

fun readAny(source: Source<Any>) = println(source.get())
fun fillString(sink: Sink<String>) = sink.put("hello")

fun main() {
    val strings = object : Source<String> { override fun get() = "text" }
    readAny(strings)

    val anySink = object : Sink<Any> {
        override fun put(value: Any) = println("받음: $value")
    }
    fillString(anySink)

    val names: List<String> = listOf("a")
    val objects: List<Any> = names
    println(objects)

    val unknown: List<____> = names
    println(unknown.first())
}
~~~

<details><summary>빈칸 정답</summary>

1. `out`
2. `in`
3. `*`

</details>

### 확인 문제

**문제 1.** out T는 주로 T를 생산하는가, 소비하는가?

- 생산
- 소비
- 둘 다 제한 없이 할 수 있다

<details><summary>정답과 해설</summary>

**생산**

out은 반환 위치처럼 생산자 역할에 적합하다.

</details>

**문제 2.** Kotlin의 List<String>을 List<Any> 타입 변수에 대입할 수 있는 이유는?

- List의 선언에 out이 붙어 있어서
- 런타임에 타입 인자가 지워져서
- 컴파일러가 자동으로 형변환해서

<details><summary>정답과 해설</summary>

**List의 선언에 out이 붙어 있어서**

읽기 전용 List는 요소를 꺼내기만 하므로 선언에 out이 붙어 있다. MutableList는 넣기도 하므로 무공변이다.

</details>

## 3. 타입 소거와 reified (심화)

**한 줄 요약:** 제네릭 타입 인자는 실행 중에 지워진다(Java와 같다). Class<T>를 인자로 넘기던 코드는 inline fun <reified T>로 대체할 수 있다.

~~~text
inline fun <reified T> · value is T · T::class · List<*> · filterIsInstance<T>()
~~~

### Java

~~~java
// 타입 정보를 인자로 직접 넘겨야 한다.
static <T> boolean isType(Object value, Class<T> type) {
    return type.isInstance(value);
}
isType("hello", String.class);

// Gson: new TypeToken<List<User>>() {}.getType()
// Intent: new Intent(context, DetailActivity.class)
~~~

### Kotlin

~~~kotlin
inline fun <reified T> isType(value: Any?): Boolean = value is T

inline fun <reified T> typeName(): String = T::class.simpleName ?: "?"

fun main() {
    println(isType<String>("hello"))
    println(isType<Int>("hello"))
    println(typeName<Long>())
    val mixed: List<Any> = listOf(1, "two", 3.0, "four")
    println(mixed.filterIsInstance<String>())   // 표준 라이브러리의 reified 함수

    val strings: Any = listOf("a")
    println(strings is List<*>)          // 리스트인지까지만 검사 가능
    // strings is List<String>           // 컴파일 오류: 지워진 타입은 검사 불가
}
~~~

<details><summary>실행 결과</summary>

~~~text
true
false
Long
[two, four]
true
~~~

</details>

### 코드 따라가기

1. isType<String>("hello") 호출 지점에 함수 본문이 복사됨
2. T 자리에 String이 직접 들어가 value is String으로 컴파일
3. T::class도 Long::class로 치환됨
4. List<*> 검사는 리스트인지까지만 확인

### 개념 정리

JVM은 List<String>과 List<Int>를 실행 중에 구분하지 못한다. 그래서 일반 제네릭 함수 안에서는 value is T나 T::class를 쓸 수 없다. inline 함수는 호출 지점에 본문이 복사되므로, 타입 매개변수에 reified를 붙이면 컴파일러가 호출 지점의 실제 타입(String 등)을 본문에 직접 써 넣는다. 그 결과 T를 실제 클래스처럼 검사하고 참조할 수 있다. reified는 inline 함수에서만 쓸 수 있다.

#### 타입 소거로 안 되는 것과 방법

| 하고 싶은 것 | 일반 제네릭 함수 | 방법 |
| --- | --- | --- |
| `value is T` | 컴파일 오류 | reified |
| `T::class`, `T::class.java` | 컴파일 오류 | reified, 또는 `Class<T>`를 인자로 받기 |
| `x is List<String>` | 컴파일 오류 | `x is List<*>` 후 요소를 검사 |
| `value as T` | 경고만 나오고 실제 검사는 없다 | reified |

#### reified의 조건과 한계

- inline 함수의 타입 매개변수에만 붙일 수 있다. 클래스의 타입 매개변수에는 못 붙인다.
- Java에서는 호출할 수 없다.
- 호출하는 곳에서 타입이 구체적으로 정해져 있어야 한다. 일반 제네릭 함수 안에서 자기 T를 그대로 넘길 수는 없다.
- 알 수 있는 것은 가장 바깥 클래스까지다. `typeName<List<String>>()`은 List만 안다. 타입 인자까지 필요하면 `typeOf<List<String>>()`을 쓴다.

#### 이미 쓰고 있는 reified 함수

| 함수 | 대신하는 Java 코드 |
| --- | --- |
| `list.filterIsInstance<String>()` | instanceof 검사와 캐스트 반복 |
| `context.getSystemService<ClipboardManager>()` | `getSystemService(ClipboardManager.class)` |
| `by viewModels<MainViewModel>()` | `new ViewModelProvider(this).get(MainViewModel.class)` |
| `Json.decodeFromString<User>(text)` | `gson.fromJson(text, User.class)` |
| `enumValueOf<Level>("LOW")` | `Level.valueOf("LOW")` |
| `assertIs<Success>(result)` | `assertTrue(result instanceof Success)` |

#### 직접 만드는 헬퍼

~~~kotlin
inline fun <reified T : Activity> Context.start(configure: Intent.() -> Unit = {}) {
    startActivity(Intent(this, T::class.java).apply(configure))
}
// 호출: start<DetailActivity> { putExtra("id", 1L) }
~~~

### 주의할 점

reified가 알려 주는 것은 T 자체뿐이다. T가 List<String>이어도 안쪽 String은 지워져 있다. reified 함수는 Java에서 호출할 수 없고, 본문이 길면 호출 지점마다 복사되어 코드가 커진다.

### Android 실무에서는

inline fun <reified T : Activity> Context.start() = startActivity(Intent(this, T::class.java)) 처럼 Class 인자를 없애는 헬퍼에 쓴다. viewModel<T>(), filterIsInstance<T>()가 같은 문법이다.

### 직접 써 보기

~~~kotlin
____ fun <____ T> isType(value: Any?): Boolean = value is T

inline fun <reified T> typeName(): String = T::class.simpleName ?: "?"

fun main() {
    println(isType<String>("hello"))
    println(isType<Int>("hello"))
    println(typeName<Long>())
    val mixed: List<Any> = listOf(1, "two", 3.0, "four")
    println(mixed.____<String>())

    val strings: Any = listOf("a")
    println(strings is List<____>)
}
~~~

<details><summary>빈칸 정답</summary>

1. `inline`
2. `reified`
3. `filterIsInstance`
4. `*`

</details>

### 확인 문제

**문제 1.** fun <T> check(v: Any) = v is T 가 컴파일되지 않는 이유는?

- 타입 인자 T가 실행 중에는 지워져 있어서
- T가 nullable일 수 있어서
- Any 타입은 is 검사를 지원하지 않아서

<details><summary>정답과 해설</summary>

**타입 인자 T가 실행 중에는 지워져 있어서**

타입 소거 때문에 일반 제네릭 함수는 T가 무엇인지 실행 중에 알 수 없다.

</details>

**문제 2.** reified 타입 매개변수를 쓸 수 있는 함수는?

- inline 함수
- suspend 함수
- 모든 제네릭 함수

<details><summary>정답과 해설</summary>

**inline 함수**

본문이 호출 지점에 복사되어야 실제 타입을 써 넣을 수 있으므로 inline이 조건이다.

</details>

## 종합 실습

Box<T>, Source<out T>, Sink<in T>를 각각 만들고 하위 타입 대입 가능성을 확인하세요.

<details><summary>예시 답안</summary>

~~~kotlin
class Box<T>(val value: T)
interface Source<out T> { fun get(): T }
interface Sink<in T> { fun put(value: T) }
fun read(source: Source<Any>) = source.get()
~~~

</details>

## 면접에서 설명해 보기

PECS와 Kotlin의 선언 위치 variance를 비교해 보세요.

---

> fun main이 있는 예제는 Kotlin Playground에서 그대로 실행할 수 있습니다. Android 예제는 발췌 코드이며 Gradle 의존성과 import가 필요합니다.
