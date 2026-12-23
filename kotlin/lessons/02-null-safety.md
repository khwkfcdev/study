# 02강. Null Safety와 형변환

> null을 담을 수 있는 타입과 없는 타입을 구분해 NPE를 컴파일 단계에서 막습니다.

[목차](../CURRICULUM.md) · [학습실 안내](../README.md)

## 1. Nullable 타입과 Safe Call

**한 줄 요약:** 타입에 ?가 없으면 null을 담을 수 없다. Java의 if (x != null) 검사는 ?.와 ?: 로 줄인다.

~~~text
String? · ?. · ?: · !!
~~~

### Java

~~~java
int length(String name) {
    return name != null ? name.length() : 0;
}
~~~

### Kotlin

~~~kotlin
fun length(name: String?): Int {
    return name?.length ?: 0
}

fun main() {
    val title: String? = null
    println(title?.length)        // null이면 호출하지 않고 null
    println(length(title))
    println(length("Kotlin"))
    // val s: String = null       // 컴파일 오류
    // println(title!!.length)    // 실행하면 NullPointerException
}
~~~

<details><summary>실행 결과</summary>

~~~text
null
0
6
~~~

</details>

### 코드 따라가기

1. String? 타입은 null 가능
2. name?.length 결과는 Int?
3. ?: 0이 null을 0으로 대체
4. 함수 반환 타입은 Int

### 개념 정리

타입 뒤 ?는 null을 저장할 수 있는 타입이라는 뜻이다. ?.는 왼쪽 값이 null이면 호출하지 않고 null을 반환한다. ?:는 왼쪽이 null이면 오른쪽 값을 평가한다. !!는 null이 아님을 강제하며 실제 null이면 NPE를 던진다.

#### null 관련 문법 전체

| 문법 | 이름 | 동작 |
| --- | --- | --- |
| `T?` | nullable 타입 | null을 담을 수 있다 |
| `a?.b` | safe call | a가 null이면 null, 아니면 `a.b` |
| `a ?: b` | Elvis 연산자 | a가 null이면 b |
| `a!!` | non-null 단언 | a가 null이면 NullPointerException |
| `a as? T` | 안전 캐스트 | 타입이 맞지 않으면 null |
| `a?.let { }` | – | a가 null이 아닐 때만 블록 실행 |
| `a ?: return`, `a ?: throw E()` | 조기 종료 | null이면 함수를 끝내거나 예외 |

#### 타입 규칙

- `String`은 `String?`의 하위 타입이다. String 값을 String? 자리에 넣을 수 있고 반대는 안 된다.
- `String?` 값에 `.length`를 바로 쓰면 컴파일 오류다. `?.`를 쓰거나, null 검사를 하거나, `!!`를 붙여야 한다.
- 체이닝하면 중간에 하나라도 null일 때 전체가 null이다. `user?.address?.city`의 타입은 `String?`다.
- `a?.b = c`는 a가 null이면 대입 자체를 건너뛴다. 오른쪽 식도 평가하지 않는다.
- `if (s != null)` 블록 안에서는 s가 자동으로 `String`으로 취급된다(스마트 캐스트).

#### !!를 대신하는 방법

| 상황 | 쓸 것 |
| --- | --- |
| null이면 쓸 기본값이 있다 | `x ?: 기본값` |
| null이면 할 일이 없다 | `x?.f()`, `x?.let { }`, `x ?: return` |
| null이면 버그다 | `requireNotNull(x) { "이유" }`, `checkNotNull(x)` |
| 선언 시점에 값을 줄 수 없다 | `lateinit var`, `by lazy` |

#### null을 다루는 표준 함수

- 문자열: `isNullOrEmpty()`, `isNullOrBlank()`, `orEmpty()`
- 컬렉션: `orEmpty()`, `filterNotNull()`, `firstOrNull()`, `getOrNull(i)`, `listOfNotNull(a, b)`
- 변환: `toIntOrNull()`, `mapNotNull { }`

#### 그래도 NPE가 나는 경우

- `!!`를 쓴 곳
- Java에서 온 값(플랫폼 타입)을 non-null로 받은 곳
- 생성자나 init에서 아직 초기화되지 않은 프로퍼티를 읽은 경우
- `lateinit`을 초기화하기 전에 읽은 경우(UninitializedPropertyAccessException)

### 주의할 점

빈 문자열은 null이 아니다. !!은 null을 해결하는 것이 아니라 오류를 런타임으로 미룬다.

### Android 실무에서는

Fragment의 activity?.finish()나 intent.getStringExtra("id") ?: return에 활용한다.

### 직접 써 보기

~~~kotlin
fun length(name: ____): Int {
    return name____length ____ 0
}

fun main() {
    val title: String? = null
    println(title____length)
    println(length(title))
    println(length("Kotlin"))
}
~~~

<details><summary>빈칸 정답</summary>

1. `String?`
2. `?.`
3. `?:`
4. `?.`

</details>

### 확인 문제

**문제 1.** null인 name에 name?.length ?: 5 를 적용하면?

- null
- 0
- 5
- NPE

<details><summary>정답과 해설</summary>

**5**

safe call은 null을 반환하고 Elvis 오른쪽의 5가 선택된다.

</details>

**문제 2.** val s: String? = null 일 때 println(s?.uppercase())의 결과는?

- null이 출력된다
- NullPointerException이 발생한다
- 컴파일 오류가 난다

<details><summary>정답과 해설</summary>

**null이 출력된다**

?.는 수신 객체가 null이면 메서드를 호출하지 않고 null을 결과로 낸다.

</details>

**문제 3.** 출력은?

~~~kotlin
val s: String? = null
println(s?.length?.plus(1) ?: "없음")
~~~

- 없음
- 1
- null

<details><summary>정답과 해설</summary>

**없음**

s가 null이라 뒤의 호출이 모두 건너뛰어져 전체가 null이고, Elvis가 "없음"을 고른다.

</details>

## 2. Smart Cast와 as?

**한 줄 요약:** instanceof 검사 뒤에 하던 캐스트를 컴파일러가 대신 한다(스마트 캐스트). 실패할 수 있는 캐스트는 as?로 null을 받는다.

~~~text
is · !is · as · as? · Any · Any?
~~~

### Java

~~~java
String describe(Object value) {
    if (value instanceof String) {
        return "문자열 길이 " + ((String) value).length();
    }
    if (!(value instanceof Integer)) return "기타";
    return "정수 " + ((Integer) value + 1);
}
// Java 16+ 패턴 매칭: if (value instanceof String s) { s.length(); }
~~~

### Kotlin

~~~kotlin
fun describe(value: Any?): String {
    if (value is String) {
        return "문자열 길이 ${value.length}"   // String으로 스마트 캐스트
    }
    if (value !is Int) return "기타"
    return "정수 ${value + 1}"                 // 여기서는 Int
}

fun main() {
    println(describe("abc"))
    println(describe(41))
    println(describe(null))
    val any: Any = 42
    val text: String? = any as? String        // 실패하면 null
    println(text?.length ?: -1)
    // val bad = any as String                // ClassCastException
}
~~~

<details><summary>실행 결과</summary>

~~~text
문자열 길이 3
정수 42
기타
-1
~~~

</details>

### 코드 따라가기

1. is String 검사가 참인 블록 안에서 value는 String
2. !is Int로 걸러 낸 뒤의 코드에서는 value가 Int
3. as?는 타입이 맞지 않으면 예외 대신 null
4. Elvis 연산자로 기본값 -1 선택

### 개념 정리

Any는 Kotlin 비널 타입의 최상위 타입이고 Any?는 null도 허용한다. is는 런타임 타입을 확인한다. 조건이 확인되고 참조가 안정적이면 컴파일러가 해당 영역에서 타입을 좁히는 Smart Cast를 수행한다. as는 강제 캐스트, as?는 실패 시 null을 반환하는 안전 캐스트다.

#### 타입 검사와 변환 연산자

| 연산자 | 동작 | Java |
| --- | --- | --- |
| `x is T` | 타입 검사 | `x instanceof T` |
| `x !is T` | 부정 | `!(x instanceof T)` |
| `x as T` | 캐스트. 실패하면 ClassCastException | `(T) x` |
| `x as? T` | 캐스트. 실패하면 null | 없음 |

#### 스마트 캐스트가 일어나는 자리

- `if (x is String) { ... }` 블록 안
- `if (x !is String) return` 다음 줄부터
- `&&`의 오른쪽: `x is String && x.length > 0`
- `||`의 오른쪽: `x !is String || x.isEmpty()`
- `when (x) { is Int -> ... }`의 각 분기 안
- null 검사 뒤: `if (x != null)`

#### 되는 변수와 안 되는 변수

| 대상 | 스마트 캐스트 |
| --- | --- |
| 지역 val, 함수 매개변수 | 된다 |
| 지역 var | 검사와 사용 사이에 대입이 없고, 값을 바꾸는 람다에 잡혀 있지 않으면 된다 |
| val 프로퍼티 | 같은 모듈 안이고 커스텀 getter와 open이 아니면 된다 |
| var 프로퍼티 | 안 된다. 다른 스레드나 코드가 그 사이에 바꿀 수 있다 |

- 검사 결과를 지역 val에 담아도 스마트 캐스트가 이어진다(Kotlin 2.0부터): `val isText = x is String; if (isText) x.length`
- 안 될 때는 지역 val에 복사하거나(`val item = box.item`), `(box.item as? String)?.length`처럼 안전 캐스트와 safe call을 쓴다.

#### Any와 캐스트의 한계

- `Any`는 모든 non-null 타입의 최상위 타입이다(Java의 Object). null까지 포함하는 최상위는 `Any?`다.
- 숫자 변환은 캐스트가 아니다. `42 as Long`은 ClassCastException이고 `42.toLong()`이 맞다.
- 제네릭 타입 인자는 검사할 수 없다. `x is List<String>`은 컴파일 오류이고 `x is List<*>`까지만 된다.

### 주의할 점

변경 가능한 멤버 var나 커스텀 getter는 Smart Cast하기 어려울 수 있다. 지역 val로 복사하거나 ?.를 사용한다.

### Android 실무에서는

(view as? TextView)?.text = "안녕" 처럼 View 타입이 맞을 때만 업데이트한다.

### 직접 써 보기

~~~kotlin
fun describe(value: Any?): String {
    if (value ____ String) {
        return "문자열 길이 ${value.length}"
    }
    if (value ____ Int) return "기타"
    return "정수 ${value + 1}"
}

fun main() {
    println(describe("abc"))
    println(describe(41))
    println(describe(null))
    val any: Any = 42
    val text: String? = any ____ String
    println(text?.length ?: -1)
}
~~~

<details><summary>빈칸 정답</summary>

1. `is`
2. `!is`
3. `as?`

</details>

### 확인 문제

**문제 1.** val x: Any = 42; val s = x as? String의 결과는?

- "42"
- null
- ClassCastException

<details><summary>정답과 해설</summary>

**null**

as?는 변환 함수가 아니라 캐스트이며 실패하면 null이다.

</details>

**문제 2.** class Box { var item: Any? = null } 에서 if (box.item is String) box.item.length 가 컴파일되지 않는 이유는?

- var라서 그 사이에 값이 바뀔 수 있어서
- Any? 타입에는 is를 쓸 수 없어서
- String에 length 프로퍼티가 없어서

<details><summary>정답과 해설</summary>

**var라서 그 사이에 값이 바뀔 수 있어서**

스마트 캐스트는 값이 바뀌지 않는다고 보장될 때만 된다. 지역 val에 복사하거나 (box.item as? String)?.length 로 쓴다.

</details>

## 3. 조기 반환과 Platform Type

**한 줄 요약:** ?: return 으로 null이면 바로 빠져나오면 그 아래에서는 non-null로 쓸 수 있다. Java에서 온 값(String!)은 컴파일러가 null을 검사해 주지 않는다.

~~~text
?: return · ?: throw · String! · List<String?>?
~~~

### Java

~~~java
void show(String input) {
    if (input == null) return;
    System.out.println(input.length());
}
~~~

### Kotlin

~~~kotlin
fun show(input: String?) {
    val text = input ?: return     // null이면 여기서 함수 종료
    println(text.length)           // text는 String
}

fun main() {
    show("Kotlin")
    show(null)                     // 아무것도 출력하지 않음
    val items: List<String?>? = listOf("A", null, "B")
    val safe: List<String> = items?.filterNotNull() ?: emptyList()
    println(safe)
}
~~~

<details><summary>실행 결과</summary>

~~~text
6
[A, B]
~~~

</details>

### 코드 따라가기

1. input이 null이면 함수 종료
2. 그 이후 text는 String
3. List<String?>?는 리스트와 요소 둘 다 null 가능
4. filterNotNull()이 null 요소 제거

### 개념 정리

Elvis 오른쪽은 값뿐 아니라 return 또는 throw도 가능하다. return은 바깥 함수를 종료한다. Java의 null 정보가 불분명한 참조 타입은 Kotlin에서 Platform Type으로 취급되며 IDE가 String! 형태로 보여줄 수 있다. 제네릭에서 ? 위치는 컬렉션 자체 또는 요소의 null 허용을 결정한다.

#### Elvis 오른쪽에 올 수 있는 것

값뿐 아니라 `return`, `throw`, `continue`, `break`도 올 수 있다. 이들은 식의 타입이 Nothing이라서 `val x = a ?: return` 뒤의 x는 non-null이 된다.

~~~kotlin
val id = intent.getStringExtra("id") ?: return                 // 없으면 조용히 종료
val user = repo.find(id) ?: throw IllegalStateException("사용자 없음")   // 없으면 실패
val name = input?.trim()?.takeIf { it.isNotEmpty() } ?: "이름 없음"     // 없으면 기본값
for (line in lines) {
    val n = line.toIntOrNull() ?: continue                     // 숫자가 아닌 줄은 건너뜀
    println(n)
}
~~~

#### 플랫폼 타입

Java 선언에 null 어노테이션이 없으면 Kotlin은 그 타입을 플랫폼 타입으로 본다. IDE에는 `String!`로 표시되며 코드에 직접 쓸 수는 없다. nullable로도 non-null로도 쓸 수 있고 컴파일러는 검사를 강제하지 않는다.

| Java 선언 | Kotlin에서 보이는 타입 |
| --- | --- |
| `@Nullable String f()` | `String?` |
| `@NonNull String f()` | `String` |
| `String f()` | `String!` |
| `List<String> f()` | `(Mutable)List<String!>!` |

#### 받는 쪽 타입이 방어선이다

| 받는 코드 | null이 왔을 때 |
| --- | --- |
| `val s: String? = javaObj.f()` | 안전. 이후 사용에서 컴파일러가 검사한다 |
| `val s: String = javaObj.f()` | 대입하는 줄에서 바로 예외 |
| `val s = javaObj.f()` | 플랫폼 타입이 그대로 퍼지고, 실제로 쓰는 먼 곳에서 NPE |

- Kotlin이 읽는 어노테이션: `androidx.annotation`, `org.jetbrains.annotations`, JSR-305(`javax.annotation`), JSpecify 등.

#### ?의 위치

| 타입 | 의미 |
| --- | --- |
| `List<String?>` | 리스트는 있고 요소가 null일 수 있다 |
| `List<String>?` | 리스트 자체가 null일 수 있다 |
| `List<String?>?` | 둘 다 |
| `Map<String, Int?>` | 값이 null일 수 있다 |

### 주의할 점

Java에서 오는 Platform Type은 명시적으로 Nullable 타입에 받거나 라이브러리의 null 어노테이션을 확인한다.

### Android 실무에서는

Java 레거시 SDK의 getName() 반환값을 String?에 담아 안전하게 사용한다.

### 직접 써 보기

~~~kotlin
fun show(input: String?) {
    val text = input ____
    println(text.length)
}

fun main() {
    show("Kotlin")
    show(null)
    val items: List<String?>? = listOf("A", null, "B")
    val safe: List<String> = items?.____() ?: ____()
    println(safe)
}
~~~

<details><summary>빈칸 정답</summary>

1. `?: return`
2. `filterNotNull`
3. `emptyList`

</details>

### 확인 문제

**문제 1.** List<String?>에서 ?가 의미하는 것은?

- 리스트 자체가 null 가능
- 요소가 null 가능
- 둘 다 불가

<details><summary>정답과 해설</summary>

**요소가 null 가능**

타입 인자 String?에 붙었으므로 요소가 nullable이다.

</details>

**문제 2.** null을 반환할 수 있는 Java 메서드 String getName()의 결과를 val n: String = user.name 으로 받으면?

- null이 오면 대입하는 순간 예외가 난다
- 타입이 맞지 않아 컴파일 오류가 난다
- null이 저장되고 아무 일도 일어나지 않는다

<details><summary>정답과 해설</summary>

**null이 오면 대입하는 순간 예외가 난다**

플랫폼 타입은 검사를 강제하지 않는다. non-null 타입에 대입할 때 컴파일러가 넣은 null 검사에서 예외가 난다.

</details>

## 종합 실습

Intent에서 필수 id가 null이면 종료하고, 이름은 기본값으로 표시하는 함수를 작성해 보세요.

<details><summary>예시 답안</summary>

~~~kotlin
fun show(id: String?, name: String?) {
    val userId = id ?: return
    val label = name ?: "Unknown"
    println("$userId: $label")
}
~~~

</details>

## 면접에서 설명해 보기

Kotlin에서도 NPE가 발생할 수 있는 이유? !!, Java 상호운용, 초기화 중 접근 등이 대표적이다.

---

> fun main이 있는 예제는 Kotlin Playground에서 그대로 실행할 수 있습니다. Android 예제는 발췌 코드이며 Gradle 의존성과 import가 필요합니다.
