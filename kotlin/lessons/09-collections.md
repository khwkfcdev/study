# 09강. 컬렉션과 함수형 연산

> List, Set, Map의 읽기 전용/가변 구분과 map, filter, groupBy 같은 변환 함수를 실제 데이터에 적용합니다.

[목차](../CURRICULUM.md) · [학습실 안내](../README.md)

## 1. List, Set, Map과 가변성

**한 줄 요약:** new ArrayList<>() 대신 listOf, mutableListOf를 쓴다. List는 읽기 전용이고 MutableList에만 add와 remove가 있다. 밖으로는 읽기 전용 타입을 노출한다.

~~~text
listOf · mutableListOf · setOf · mapOf · to · [index]
~~~

### Java

~~~java
List<String> names = Arrays.asList("A", "B", "A");
Set<String> unique = new HashSet<>(names);
List<String> mutable = new ArrayList<>(names);
mutable.add("C");
Map<String, Integer> map = Map.of("A", 1, "B", 2);
System.out.println(map.getOrDefault("A", 0));
~~~

### Kotlin

~~~kotlin
fun main() {
    val names: List<String> = listOf("A", "B", "A")
    // names.add("C")                    // 컴파일 오류: List에는 add가 없음
    val unique = names.toSet()
    val mutable = names.toMutableList()  // 복사본
    mutable.add("C")
    val scores = mutableMapOf("A" to 1, "B" to 2)
    scores["C"] = 3                      // put 대신 [] 대입
    println(unique)
    println(mutable)
    println(names)                       // 원본은 그대로
    println(scores["A"])
    println(scores["Z"] ?: 0)            // 없는 키는 null
}
~~~

<details><summary>실행 결과</summary>

~~~text
[A, B]
[A, B, A, C]
[A, B, A]
1
0
~~~

</details>

### 코드 따라가기

1. listOf가 읽기 전용 List를 반환
2. toSet이 중복을 제거
3. toMutableList는 새 리스트를 만들므로 원본 names는 변하지 않음
4. map[key] = 값은 put, map[key]는 키가 없으면 null

### 개념 정리

List는 순서와 중복을 허용하며 Set은 유일한 요소를 다룬다. Map은 키에 값을 연결한다. Kotlin의 List와 MutableList는 읽기 전용 인터페이스와 변경 가능한 인터페이스의 차이다. to는 Pair를 만드는 중위 함수다. []는 get/set 규약을 호출하는 문법이다.

#### 컬렉션 타입 지도

| 읽기 전용 | 가변 | 만드는 함수 | 기본 구현 |
| --- | --- | --- | --- |
| `List<T>` | `MutableList<T>` | `listOf()`, `mutableListOf()` | ArrayList |
| `Set<T>` | `MutableSet<T>` | `setOf()`, `mutableSetOf()`, `hashSetOf()`, `sortedSetOf()` | LinkedHashSet(넣은 순서 유지) |
| `Map<K, V>` | `MutableMap<K, V>` | `mapOf()`, `mutableMapOf()`, `hashMapOf()`, `sortedMapOf()` | LinkedHashMap(넣은 순서 유지) |
| – | `ArrayDeque<T>` | `ArrayDeque()` | 스택, 큐 |

- 그 밖의 생성: `emptyList()`, `listOfNotNull(a, b)`, `List(3) { it * 2 }`, `buildList { add(1); addAll(other) }`, `buildMap { put(k, v) }`

#### 읽기 전용은 불변이 아니다

- `List`에는 변경 메서드가 없을 뿐이다. `val view: List<Int> = mutableList`로 받으면 원본이 바뀔 때 view에도 보인다.
- 확실히 끊으려면 `toList()`로 복사한다.
- JVM에서는 List와 MutableList가 모두 `java.util.List`다. Java 코드는 수정 메서드를 호출할 수 있다. 원본이 바뀌거나 UnsupportedOperationException이 난다.

#### 읽기

| 하려는 일 | 코드 |
| --- | --- |
| 인덱스로 | `list[0]`, `list.getOrNull(5)`, `list.getOrElse(5) { 기본값 }` |
| 처음과 끝 | `first()`, `last()`, `firstOrNull()`, `lastOrNull()` |
| Map 값 | `map[k]`(없으면 null), `map.getValue(k)`(없으면 예외), `map.getOrDefault(k, d)`, `map.getOrElse(k) { }` |
| 포함 여부 | `x in list`, `k in map` |
| 크기 | `size`, `isEmpty()`, `isNotEmpty()`, `indices`, `lastIndex` |

#### 쓰기(Mutable 타입만)

- `add`, `addAll`, `remove`, `removeAt`, `removeAll { 조건 }`, `clear()`, `list[i] = x`, `map[k] = v`, `sort()`, `sortBy { }`
- `+`와 `-`는 새 컬렉션을 만든다: `val b = a + 1`
- `+=`는 타입에 따라 다르게 동작한다. `var list: List<Int>`에서는 새 리스트를 만들어 다시 대입하고, `val list: MutableList<Int>`에서는 add다. `var`와 MutableList를 같이 쓰면 예전 컴파일러는 모호하다는 오류를 냈고, Kotlin 2.5.0에서는 add로 동작한다. 읽는 사람이 헷갈리므로 val과 MutableList, var와 List 중 하나로 쓴다.

#### 배열

| Kotlin | Java | 만드는 함수 |
| --- | --- | --- |
| `Array<String>` | `String[]` | `arrayOf("a", "b")` |
| `IntArray`, `LongArray`, `ByteArray` 등 | `int[]`, `long[]`, `byte[]` | `intArrayOf(1, 2)`, `IntArray(5)` |
| `Array<Int>` | `Integer[]` | `arrayOf(1, 2)` |

- 리스트와 변환: `list.toTypedArray()`, `list.toIntArray()`, `array.toList()`
- 배열의 `==`는 참조 비교다. 내용 비교는 `contentEquals`를 쓴다. 특별한 이유가 없으면 배열보다 List를 쓴다.

### 주의할 점

읽기 전용 List는 다른 가변 참조에 의해 변경될 수 있으므로 진정한 불변성과 구분해야 한다.

### Android 실무에서는

Repository에서 List를 반환하고 내부 변화는 복사본을 만들어 UI에 전달한다.

### 직접 써 보기

~~~kotlin
fun main() {
    val names: List<String> = listOf("A", "B", "A")

    val unique = names.____()
    val mutable = names.____()
    mutable.add("C")
    val scores = ____("A" to 1, "B" to 2)
    scores["C"] = 3
    println(unique)
    println(mutable)
    println(names)
    println(scores["A"])
    println(scores["Z"] ____ 0)
}
~~~

<details><summary>빈칸 정답</summary>

1. `toSet`
2. `toMutableList`
3. `mutableMapOf`
4. `?:`

</details>

### 확인 문제

**문제 1.** val items: List<String>에서 items.add("X")는?

- 가능
- 컴파일 오류
- 실행 중 예외

<details><summary>정답과 해설</summary>

**컴파일 오류**

List 인터페이스에는 변경 메서드가 없다.

</details>

**문제 2.** val map = mapOf("a" to 1) 일 때 val v = map["b"] 의 타입은?

- Int?
- Int
- 예외가 발생해 타입이 없다

<details><summary>정답과 해설</summary>

**Int?**

키가 없을 수 있으므로 Map의 [] 조회는 nullable 타입을 돌려준다.

</details>

**문제 3.** 출력은?

~~~kotlin
val src = mutableListOf(1)
val view: List<Int> = src
val copy = src.toList()
src.add(2)
println("${view.size} ${copy.size}")
~~~

- 2 1
- 1 1
- 2 2

<details><summary>정답과 해설</summary>

**2 1**

view는 같은 객체를 읽기 전용으로 볼 뿐이라 변경이 보인다. toList()는 복사본이다.

</details>

## 2. map, filter, flatMap, reduce, fold

**한 줄 요약:** stream().filter().map().collect()에서 stream()과 collect()가 빠진다. 컬렉션에 바로 filter { }, map { } 을 쓰고 결과는 새 List다.

~~~text
list.map { ... }.filter { ... } · flatMap · fold · reduce
~~~

### Java

~~~java
List<Integer> result = nums.stream()
    .filter(n -> n % 2 == 0)
    .map(n -> n * 10)
    .collect(Collectors.toList());
int sum = nums.stream().reduce(0, Integer::sum);
~~~

### Kotlin

~~~kotlin
fun main() {
    val nums = listOf(1, 2, 3, 4)
    val result = nums.filter { it % 2 == 0 }.map { it * 10 }
    println(result)
    val nested = listOf(listOf(1, 2), listOf(3))
    println(nested.flatMap { it })
    println(nums.fold(100) { acc, n -> acc + n })
    println(nums.reduce { acc, n -> acc * n })
    println(nums.sumOf { it * 2 })
    println(emptyList<Int>().fold(0) { acc, n -> acc + n })
    // emptyList<Int>().reduce { acc, n -> acc + n }   // 예외: 빈 컬렉션
}
~~~

<details><summary>실행 결과</summary>

~~~text
[20, 40]
[1, 2, 3]
110
24
20
0
~~~

</details>

### 코드 따라가기

1. filter가 2와 4만 남긴 새 리스트를 생성
2. map이 각 요소를 10배한 새 리스트를 생성
3. flatMap이 안쪽 리스트를 한 단계 펼침
4. fold는 초기값 100에서 시작해 110
5. reduce는 첫 요소 1에서 시작해 모두 곱한 24

### 개념 정리

map은 각 요소를 다른 값으로 변환한다. filter는 Boolean 조건이 참인 요소만 남긴다. flatMap은 요소마다 컬렉션을 만들고 한 단계로 펼친다. fold는 초기값과 누적 연산을 받는다. reduce는 첫 요소를 초기 누적값으로 사용하므로 빈 컬렉션에서 예외가 발생한다.

#### 변환과 선택

| 함수 | 하는 일 |
| --- | --- |
| `map { }` | 요소마다 변환 |
| `mapIndexed { i, x -> }` | 인덱스와 함께 변환 |
| `mapNotNull { }` | 변환한 뒤 null 제거 |
| `flatMap { }` | 요소마다 리스트를 만들고 하나로 이어 붙임 |
| `flatten()` | 리스트의 리스트를 한 단계 펼침 |
| `filter { }`, `filterNot { }` | 조건에 맞는(맞지 않는) 요소만 |
| `filterNotNull()` | null 제거. 타입도 `List<T>`로 바뀐다 |
| `filterIsInstance<T>()` | 특정 타입만 |
| `distinct()`, `distinctBy { }` | 중복 제거 |
| `take(n)`, `drop(n)`, `takeLast(n)`, `dropLast(n)` | 앞이나 뒤에서 n개 가져오기/버리기 |
| `takeWhile { }`, `dropWhile { }` | 조건이 맞는 동안 |
| `reversed()`, `shuffled()` | 순서 바꾸기 |

#### 집계

| 함수 | 빈 컬렉션일 때 |
| --- | --- |
| `sum()`, `sumOf { }` | 0 |
| `count()`, `count { }` | 0 |
| `average()` | NaN |
| `max()`, `min()`, `maxBy { }`, `minBy { }` | 예외. `maxOrNull()`, `maxByOrNull { }`는 null |
| `fold(초기값) { acc, x -> }` | 초기값 |
| `reduce { acc, x -> }` | 예외. `reduceOrNull { }`은 null |
| `joinToString(", ")` | 빈 문자열 |

- `maxBy { it.price }`는 가장 비싼 요소를, `maxOf { it.price }`는 가장 높은 가격을 돌려준다.

#### Java Stream과 비교

| 항목 | Java Stream | Kotlin 컬렉션 함수 |
| --- | --- | --- |
| 시작과 끝 | `stream()` ... `collect()` | 컬렉션에 바로 호출, 결과가 바로 List |
| 실행 방식 | 지연 | 즉시. 단계마다 새 리스트를 만든다 |
| 재사용 | 한 번 쓰면 끝 | 결과가 컬렉션이라 제한 없음 |
| 병렬 | `parallelStream()` | 없다. 코루틴으로 처리 |
| 지연 실행이 필요하면 | – | `asSequence()` |

- 모든 함수가 새 컬렉션을 돌려주고 원본은 바뀌지 않는다.
- 결과를 다른 타입으로 받으려면 `toSet()`, `toMap()`, `toMutableList()`를 붙인다.

### 주의할 점

map/filter는 일반 Iterable에서 중간 컬렉션을 생성한다. 모든 데이터가 필요하지 않다면 Sequence나 firstOrNull 등을 고려한다.

### Android 실무에서는

서버 DTO 목록을 화면 모델로 변환하고 특정 상태의 항목만 표시한다.

### 직접 써 보기

~~~kotlin
fun main() {
    val nums = listOf(1, 2, 3, 4)
    val result = nums.____ { it % 2 == 0 }.____ { it * 10 }
    println(result)
    val nested = listOf(listOf(1, 2), listOf(3))
    println(nested.____ { it })
    println(nums.____(100) { acc, n -> acc + n })
    println(nums.reduce { acc, n -> acc * n })
    println(nums.____ { it * 2 })
    println(emptyList<Int>().fold(0) { acc, n -> acc + n })
}
~~~

<details><summary>빈칸 정답</summary>

1. `filter`
2. `map`
3. `flatMap`
4. `fold`
5. `sumOf`

</details>

### 확인 문제

**문제 1.** listOf(1,2,3).filter { it > 1 }.map { it * 2 }는?

- [2,3]
- [4,6]
- [2,4,6]

<details><summary>정답과 해설</summary>

**[4,6]**

filter가 2,3을 남기고 map이 각 요소를 두 배로 만든다.

</details>

**문제 2.** emptyList<Int>().reduce { a, b -> a + b } 의 결과는?

- 예외 발생
- 0
- null

<details><summary>정답과 해설</summary>

**예외 발생**

reduce는 첫 요소를 초기값으로 쓰므로 빈 컬렉션에서는 실패한다. fold(0)이나 reduceOrNull을 쓴다.

</details>

**문제 3.** 출력은?

~~~kotlin
println(listOf(1, 2, 3).fold(10) { acc, n -> acc - n })
~~~

- 4
- 16
- -4

<details><summary>정답과 해설</summary>

**4**

10에서 시작해 1, 2, 3을 차례로 뺀다.

</details>

## 3. 탐색, 정렬, 그룹화와 Sequence

**한 줄 요약:** 찾기는 find와 firstOrNull, 검사는 any, all, none, 묶기는 groupBy다. 데이터가 크고 단계가 많을 때만 asSequence()로 지연 평가한다.

~~~text
firstOrNull · find · any · all · sortedBy · groupBy · asSequence · toList
~~~

### Java

~~~java
Map<Integer, List<String>> grouped = names.stream()
    .collect(Collectors.groupingBy(String::length));
Optional<String> first = names.stream()
    .filter(n -> n.length() > 3).findFirst();
~~~

### Kotlin

~~~kotlin
fun main() {
    val names = listOf("Kim", "Lee", "Park", "Choi")
    println(names.find { it.length > 3 })
    println(names.any { it.startsWith("L") })
    println(names.all { it.length == 3 })
    println(names.sortedByDescending { it.length })
    println(names.groupBy { it.length })
    val first = names.asSequence()
        .onEach { print("[$it]") }      // 실제로 처리한 요소 표시
        .filter { it.length > 3 }
        .first()
    println(" → $first")
}
~~~

<details><summary>실행 결과</summary>

~~~text
Park
true
false
[Park, Choi, Kim, Lee]
{3=[Kim, Lee], 4=[Park, Choi]}
[Kim][Lee][Park] → Park
~~~

</details>

### 코드 따라가기

1. find는 조건에 맞는 첫 요소, 없으면 null
2. any와 all은 결과가 정해지는 순간 멈춤
3. sortedByDescending과 groupBy는 새 컬렉션을 생성
4. Sequence는 요소 하나를 끝 단계까지 보낸 뒤 다음 요소로 진행
5. first가 Park을 찾자 Choi는 보지 않고 종료

### 개념 정리

firstOrNull은 첫 일치 값을 찾고 없으면 null이다. any는 하나라도, all은 모두 조건을 만족하는지 검사한다. sortedBy는 키로 정렬한 새로운 리스트를 반환한다. groupBy는 키별 리스트의 Map을 만든다. Sequence의 중간 연산은 지연 실행되고 toList, first 같은 종단 연산에서 계산된다.

#### 찾기와 검사

| 함수 | 결과 |
| --- | --- |
| `find { }`, `firstOrNull { }` | 조건에 맞는 첫 요소. 없으면 null |
| `first { }` | 조건에 맞는 첫 요소. 없으면 NoSuchElementException |
| `lastOrNull { }` | 조건에 맞는 마지막 요소 |
| `single { }`, `singleOrNull { }` | 정확히 하나일 때만 |
| `indexOf(x)`, `indexOfFirst { }` | 인덱스. 없으면 -1 |
| `any { }` | 하나라도 맞으면 true. 빈 컬렉션은 false |
| `all { }` | 모두 맞으면 true. 빈 컬렉션은 true |
| `none { }` | 하나도 없으면 true. 빈 컬렉션은 true |

#### 정렬

| 함수 | 설명 |
| --- | --- |
| `sorted()`, `sortedDescending()` | 요소 자체의 순서로. 새 리스트 |
| `sortedBy { }`, `sortedByDescending { }` | 키 하나로 |
| `sortedWith(compareBy({ it.age }, { it.name }))` | 키 여러 개로 |
| `sortedWith(compareByDescending<User> { it.age }.thenBy { it.name })` | 키마다 방향이 다를 때 |
| `sort()`, `sortBy { }` | MutableList를 제자리에서 정렬 |

- 안정 정렬이다. 키가 같은 요소는 원래 순서를 유지한다.

#### 묶기와 나누기

`groupBy { }`, `partition { }`, `chunked(n)`, `windowed(n)`, `associateBy { }`, `groupingBy { }.eachCount()`.

#### 컬렉션과 Sequence

| 항목 | 컬렉션(즉시) | Sequence(지연) |
| --- | --- | --- |
| 실행 방식 | 단계마다 전체 요소를 처리 | 요소 하나가 모든 단계를 거친 뒤 다음 요소 |
| 중간 결과 | 단계마다 새 리스트 | 없다 |
| first, take로 일찍 끝날 때 | 앞 단계는 전부 실행 | 필요한 만큼만 실행 |
| 유리한 경우 | 작은 컬렉션, 단계 한두 개 | 큰 데이터, 단계가 여럿, 일찍 끝나는 경우 |

- 만드는 방법: `asSequence()`, `sequenceOf()`, `generateSequence(1) { it * 2 }`, `sequence { yield(1) }`
- `toList()`, `first()`, `count()`, `sum()` 같은 종단 연산이 있어야 실행된다.
- `sorted()`는 Sequence에서도 전체를 모아야 한다.
- Sequence의 람다는 inline되지 않는다. 요소가 적으면 일반 컬렉션 함수가 더 빠르다.

### 주의할 점

Sequence가 항상 빠른 것은 아니다. 작은 데이터에서는 호출 비용이 더 클 수 있다. all은 빈 컬렉션에서 true다.

### Android 실무에서는

검색 화면에서 일치하는 항목을 탐색하고 카테고리별로 묶어 표시한다.

### 직접 써 보기

~~~kotlin
fun main() {
    val names = listOf("Kim", "Lee", "Park", "Choi")
    println(names.____ { it.length > 3 })
    println(names.____ { it.startsWith("L") })
    println(names.all { it.length == 3 })
    println(names.sortedByDescending { it.length })
    println(names.____ { it.length })
    val first = names.____()
        .onEach { print("[$it]") }
        .filter { it.length > 3 }
        .first()
    println(" → $first")
}
~~~

<details><summary>빈칸 정답</summary>

1. `find`
2. `any`
3. `groupBy`
4. `asSequence`

</details>

### 확인 문제

**문제 1.** Sequence의 filter가 모든 계산을 즉시 실행하는가?

- 예
- 아니오
- map 뒤에 올 때만 즉시 실행한다

<details><summary>정답과 해설</summary>

**아니오**

중간 연산은 지연되고 종단 연산에 의해 필요한 만큼 실행된다.

</details>

**문제 2.** 위 예제에서 asSequence()를 빼면 onEach가 출력하는 요소는 몇 개인가?

- 4개 전부
- 3개
- 1개

<details><summary>정답과 해설</summary>

**4개 전부**

일반 컬렉션 연산은 단계마다 전체 요소를 처리해 중간 리스트를 만든다. Sequence만 필요한 만큼 처리한다.

</details>

**문제 3.** 출력은?

~~~kotlin
listOf(1, 2, 3).asSequence().map {
    print(it)
    it * 2
}
~~~

- 아무것도 출력되지 않는다
- 123
- 246

<details><summary>정답과 해설</summary>

**아무것도 출력되지 않는다**

Sequence의 중간 연산은 toList나 first 같은 종단 연산이 있어야 실행된다.

</details>

## 4. Map 만들기와 자주 쓰는 변환

**한 줄 요약:** 반복문으로 Map을 채우던 코드는 associateBy나 groupBy 한 줄이 된다. 조건으로 둘로 나누려면 partition, 묶음 단위로 처리하려면 chunked를 쓴다.

~~~text
associateBy { 키 } · associate { 키 to 값 } · partition { 조건 } · zip · chunked(n) · getOrPut(키) { 기본값 }
~~~

### Java

~~~java
Map<Integer, Product> byId = new HashMap<>();
for (Product p : products) byId.put(p.getId(), p);
// 또는
Map<Integer, Product> byId2 = products.stream()
    .collect(Collectors.toMap(Product::getId, p -> p));
Map<Boolean, List<Product>> parts = products.stream()
    .collect(Collectors.partitioningBy(p -> p.getPrice() < 5000));
String v = cache.computeIfAbsent(1, k -> "계산됨");
~~~

### Kotlin

~~~kotlin
data class Product(val id: Int, val name: String, val price: Int)

fun main() {
    val products = listOf(
        Product(1, "펜", 1000), Product(2, "노트", 3000), Product(3, "가방", 30000)
    )
    val byId = products.associateBy { it.id }             // Map<Int, Product>
    println(byId[2]?.name)
    val priceByName = products.associate { it.name to it.price }
    println(priceByName)
    val (cheap, expensive) = products.partition { it.price < 5000 }
    println("${cheap.size} ${expensive.size}")
    println(products.map { it.name }.chunked(2))
    println(listOf("a", "b").zip(listOf(1, 2)))
    val cache = mutableMapOf<Int, String>()
    println(cache.getOrPut(1) { "계산됨" })     // 없으면 넣고 반환
    println(cache.getOrPut(1) { "다시 계산" })  // 있으면 그대로
}
~~~

<details><summary>실행 결과</summary>

~~~text
노트
{펜=1000, 노트=3000, 가방=30000}
2 1
[[펜, 노트], [가방]]
[(a, 1), (b, 2)]
계산됨
계산됨
~~~

</details>

### 코드 따라가기

1. associateBy가 id를 키로 하는 Map을 생성
2. associate는 람다가 돌려준 Pair를 키와 값으로 사용
3. partition의 결과 Pair를 (cheap, expensive)로 구조 분해
4. chunked(2)가 2개씩 끊은 리스트의 리스트를 생성
5. getOrPut은 첫 호출에서만 람다를 실행

### 개념 정리

associateBy는 각 요소에서 키를 뽑아 Map<키, 요소>를 만든다. 키가 겹치면 뒤 요소가 앞 요소를 덮어쓴다. 겹칠 수 있으면 groupBy로 Map<키, List>를 만든다. partition은 조건이 참인 리스트와 거짓인 리스트를 Pair로 돌려주므로 구조 분해로 받는다. getOrPut은 키가 없을 때만 람다를 실행해 값을 넣고 돌려준다. getOrPut을 뺀 나머지는 모두 새 컬렉션을 반환하며 원본을 바꾸지 않는다.

#### Map을 만드는 방법

| 방법 | 결과 |
| --- | --- |
| `mapOf("a" to 1)` | 직접 나열 |
| `list.associateBy { it.id }` | 키 → 요소 |
| `list.associateWith { it.length }` | 요소 → 값 |
| `list.associate { it.id to it.name }` | 키 → 값 |
| `list.groupBy { it.type }` | 키 → 요소 리스트 |
| `list.groupingBy { it.type }.eachCount()` | 키 → 개수 |
| `pairs.toMap()`, `keys.zip(values).toMap()` | Pair 리스트에서 |
| `buildMap { put(k, v) }` | 코드로 채우기 |

#### Map 다루기

| 하려는 일 | 코드 |
| --- | --- |
| 순회 | `for ((k, v) in map)`, `map.forEach { (k, v) -> }` |
| 값만 변환 | `mapValues { (k, v) -> }` |
| 키만 변환 | `mapKeys { (k, v) -> }` |
| 리스트로 변환 | `map { (k, v) -> }` |
| 거르기 | `filter { (k, v) -> }`, `filterKeys { }`, `filterValues { }` |
| 키, 값, 항목 | `keys`, `values`, `entries` |
| 합치기 | `map1 + map2`(같은 키는 뒤쪽 값) |
| 없으면 넣기 | `mutableMap.getOrPut(k) { 값 }` |
| 정렬 | `toSortedMap()`, `entries.sortedBy { it.value }` |

#### Pair와 to

- `a to b`는 `Pair(a, b)`를 만든다. `first`, `second`로 읽거나 `val (x, y) = pair`로 분해한다.
- 세 개는 `Triple`이다.
- 의미가 있는 데이터를 Pair로 넘기기 시작하면 `it.first.second` 같은 코드가 된다. data class를 만든다.

#### 그 밖의 묶기 함수

| 함수 | 결과 |
| --- | --- |
| `partition { }` | 조건이 참인 리스트와 거짓인 리스트의 Pair |
| `zip(other)` | 같은 위치끼리 묶은 Pair 리스트. 짧은 쪽 길이에 맞춘다 |
| `unzip()` | Pair 리스트를 두 리스트로 |
| `chunked(n)` | n개씩 끊기 |
| `windowed(n)` | 한 칸씩 밀면서 n개씩 |
| `zipWithNext()` | 이웃한 요소끼리 Pair |

### 주의할 점

associateBy는 키가 중복되면 조용히 마지막 값만 남긴다. Java의 Collectors.toMap이 중복 키에서 예외를 던지는 것과 다르다. 중복이 있을 수 있으면 groupBy를 쓴다.

### Android 실무에서는

서버에서 받은 목록을 associateBy { it.id } 로 바꿔 두면 항목 갱신이나 선택 상태 조회를 키로 바로 처리할 수 있다.

### 직접 써 보기

~~~kotlin
data class Product(val id: Int, val name: String, val price: Int)

fun main() {
    val products = listOf(
        Product(1, "펜", 1000), Product(2, "노트", 3000), Product(3, "가방", 30000)
    )
    val byId = products.____ { it.id }
    println(byId[2]?.name)
    val priceByName = products.____ { it.name to it.price }
    println(priceByName)
    val (cheap, expensive) = products.____ { it.price < 5000 }
    println("${cheap.size} ${expensive.size}")
    println(products.map { it.name }.chunked(2))
    println(listOf("a", "b").zip(listOf(1, 2)))
    val cache = mutableMapOf<Int, String>()
    println(cache.____(1) { "계산됨" })
    println(cache.getOrPut(1) { "다시 계산" })
}
~~~

<details><summary>빈칸 정답</summary>

1. `associateBy`
2. `associate`
3. `partition`
4. `getOrPut`

</details>

### 확인 문제

**문제 1.** listOf("aa", "b", "cc").associateBy { it.length } 의 결과는?

- {2=cc, 1=b}
- {2=[aa, cc], 1=[b]}
- 중복 키 예외가 발생한다

<details><summary>정답과 해설</summary>

**{2=cc, 1=b}**

같은 키가 다시 나오면 값을 덮어쓴다. 리스트로 모으려면 groupBy를 쓴다.

</details>

**문제 2.** val (a, b) = listOf(1, 2, 3, 4).partition { it > 2 } 에서 a는?

- [3, 4]
- [1, 2]
- [1, 2, 3, 4]

<details><summary>정답과 해설</summary>

**[3, 4]**

partition은 (조건이 참인 요소들, 거짓인 요소들) 순서의 Pair를 돌려준다.

</details>

## 종합 실습

상품 이름 그룹화, 가격 필터링, UI 모델 변환을 컬렉션 함수로 구현하세요.

<details><summary>예시 답안</summary>

~~~kotlin
data class Product(val name: String, val category: String, val price: Int)
data class ProductUi(val title: String, val priceText: String)

fun main() {
    val products = listOf(
        Product("펜", "문구", 1000),
        Product("노트", "문구", 3000),
        Product("가방", "잡화", 30000)
    )
    val result: Map<String, List<ProductUi>> = products
        .filter { it.price >= 2000 }                    // 가격 필터
        .groupBy { it.category }                        // 카테고리별 그룹
        .mapValues { (_, items) ->                      // UI 모델로 변환
            items.map { ProductUi(it.name, "${it.price}원") }
        }
    println(result)
}
~~~

</details>

## 면접에서 설명해 보기

List와 Sequence의 중간 평가, 메모리 사용 차이를 설명하세요.

---

> fun main이 있는 예제는 Kotlin Playground에서 그대로 실행할 수 있습니다. Android 예제는 발췌 코드이며 Gradle 의존성과 import가 필요합니다.
