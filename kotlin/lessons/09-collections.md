# 09강. 컬렉션과 함수형 연산

> List, Set, Map 및 map/filter/flatMap을 실제 데이터에 적용합니다.

[목차](../CURRICULUM.md) · [학습실 안내](../README.md)

## 1. List, Set, Map과 가변성

### 문법 해부

~~~kotlin
listOf · mutableListOf · setOf · mapOf · to · [index]
~~~

### 왜 그렇게 동작할까?

List는 순서와 중복을 허용하며 Set은 유일한 요소를 다룬다. Map은 키에 값을 연결한다. Kotlin의 List와 MutableList는 읽기 전용 인터페이스와 변경 가능한 인터페이스의 차이다. to는 Pair를 만드는 중위 함수다. []는 get/set 규약을 호출하는 문법이다.

### Kotlin 예제

~~~kotlin
val names: List<String> = listOf("A", "B", "A")
val unique = names.toSet()
val mutable = names.toMutableList()
mutable.add("C")
val map = mapOf("A" to 1, "B" to 2)
println(map["A"] ?: 0)
~~~

### Java 비교 (개념 또는 실무 대응 예시)

~~~java
List<String> names = Arrays.asList("A", "B", "A");
Set<String> unique = new HashSet<>(names);
List<String> mutable = new ArrayList<>(names);
mutable.add("C");
Map<String, Integer> map = Map.of("A", 1, "B", 2);
System.out.println(map.getOrDefault("A", 0));
~~~

### 실행 순서와 내부 동작

1. listOf가 읽기 전용 List 타입 제공
2. toSet이 중복 제거
3. toMutableList가 새 가변 리스트 생성
4. map[key]는 키가 없으면 null 가능

<details>
<summary>코드 속 기호와 키워드 (8개)</summary>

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

- **.**: 객체의 멤버나 확장 함수 접근, 패키지 경로 구분 등에 사용한다.
  ~~~kotlin
  name.length
  ~~~

- **?:**: Elvis. 왼쪽이 null일 때만 오른쪽 표현식을 평가한다.
  ~~~kotlin
  name ?: "Unknown"
  ~~~

- **<>**: 제네릭 타입 매개변수 또는 실제 타입 인자를 표시한다.
  ~~~kotlin
  List<String>
  ~~~

- **[]**: 인덱스 접근·대입. operator get/set 규약이 구현된 객체에 사용할 수 있다.
  ~~~kotlin
  names[0]
  ~~~

</details>

### 주의할 점

읽기 전용 List는 다른 가변 참조에 의해 변경될 수 있으므로 진정한 불변성과 구분해야 한다.

### Android 실무

Repository에서 List를 반환하고 내부 변화는 복사본을 만들어 UI에 전달한다.

### 이해도 확인

val items: List<String>에서 items.add("X")는?

- A. 가능
- B. 컴파일 오류

<details><summary>정답과 해설</summary>

**정답: B. 컴파일 오류**

List 인터페이스에는 변경 메서드가 없다.

</details>

## 2. map, filter, flatMap, reduce, fold

### 문법 해부

~~~kotlin
list.map { ... }.filter { ... } · flatMap · fold · reduce
~~~

### 왜 그렇게 동작할까?

map은 각 요소를 다른 값으로 변환한다. filter는 Boolean 조건이 참인 요소만 남긴다. flatMap은 요소마다 컬렉션을 만들고 한 단계로 펼친다. fold는 초기값과 누적 연산을 받는다. reduce는 첫 요소를 초기 누적값으로 사용하므로 빈 컬렉션에서 예외가 발생한다.

### Kotlin 예제

~~~kotlin
val nums = listOf(1, 2, 3, 4)
val result = nums
    .filter { it % 2 == 0 }
    .map { it * 10 }
val nested = listOf(listOf(1, 2), listOf(3))
val flat = nested.flatMap { it }
val sum = nums.fold(0) { acc, n -> acc + n }
~~~

### Java 비교 (개념 또는 실무 대응 예시)

~~~java
List<Integer> result = nums.stream()
    .filter(n -> n % 2 == 0)
    .map(n -> n * 10)
    .collect(Collectors.toList());
int sum = nums.stream().reduce(0, Integer::sum);
~~~

### 실행 순서와 내부 동작

1. filter로 2,4 선택
2. map으로 20,40 변환
3. flatMap으로 [1,2,3] 반환
4. fold는 누적값 0부터 시작해서 10 도달

<details>
<summary>코드 속 기호와 키워드 (10개)</summary>

- **val**: 읽기 전용 변수 선언. 초기화한 참조를 재대입할 수 없다.
  ~~~kotlin
  val n = 10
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

- **== / !=**: 구조적 동등성 비교 또는 그 부정이다. 참조의 equals() 호출에 해당하는 의미다.
  ~~~kotlin
  a == b
  ~~~

- **+, -, *, /, %**: 덧셈·뺄셈·곱셈·나눗셈·나머지. Int끼리 나누면 정수 몫을 얻는다.
  ~~~kotlin
  n % 2 == 0
  ~~~

- **.. / ..< / until**: 정수 범위 생성. ..은 끝 포함, ..<와 until은 끝 제외다.
  ~~~kotlin
  0 until 10
  ~~~

- **->**: when 분기에서 조건과 실행을 구분하고 람다에서 매개변수와 본문 또는 함수 타입의 반환 타입을 구분한다.
  ~~~kotlin
  { n -> n * 2 }
  ~~~

- **it**: 람다 인자가 하나이고 이름이 생략되면 자동 제공되는 인자 이름이다.
  ~~~kotlin
  list.map { it * 2 }
  ~~~

</details>

### 주의할 점

map/filter는 일반 Iterable에서 중간 컬렉션을 생성한다. 모든 데이터가 필요하지 않다면 Sequence나 firstOrNull 등을 고려한다.

### Android 실무

서버 DTO 목록을 화면 모델로 변환하고 특정 상태의 항목만 표시한다.

### 이해도 확인

listOf(1,2,3).filter { it > 1 }.map { it * 2 }는?

- A. [2,3]
- B. [4,6]
- C. [2,4,6]

<details><summary>정답과 해설</summary>

**정답: B. [4,6]**

filter가 2,3을 남기고 map이 각 요소를 두 배로 만든다.

</details>

## 3. 탐색, 정렬, 그룹화와 Sequence

### 문법 해부

~~~kotlin
firstOrNull · find · any · all · sortedBy · groupBy · asSequence · toList
~~~

### 왜 그렇게 동작할까?

firstOrNull은 첫 일치 값을 찾고 없으면 null이다. any는 하나라도, all은 모두 조건을 만족하는지 검사한다. sortedBy는 키로 정렬한 새로운 리스트를 반환한다. groupBy는 키별 리스트의 Map을 만든다. Sequence의 중간 연산은 지연 실행되고 toList, first 같은 종단 연산에서 계산된다.

### Kotlin 예제

~~~kotlin
val names = listOf("Kim", "Lee", "Park")
val grouped = names.groupBy { it.length }
val first = names.asSequence()
    .filter { it.length > 3 }
    .firstOrNull()
val sorted = names.sortedBy { it.length }
~~~

### Java 비교 (개념 또는 실무 대응 예시)

~~~java
Map<Integer, List<String>> grouped = names.stream()
    .collect(Collectors.groupingBy(String::length));
Optional<String> first = names.stream()
    .filter(n -> n.length() > 3).findFirst();
~~~

### 실행 순서와 내부 동작

1. groupBy가 길이별로 그룹을 생성
2. Sequence는 filter를 즉시 전체 실행하지 않음
3. firstOrNull이 첫 일치 요소에서 종료
4. sortedBy는 새 리스트 생성

<details>
<summary>코드 속 기호와 키워드 (7개)</summary>

- **val**: 읽기 전용 변수 선언. 초기화한 참조를 재대입할 수 없다.
  ~~~kotlin
  val n = 10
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

- **it**: 람다 인자가 하나이고 이름이 생략되면 자동 제공되는 인자 이름이다.
  ~~~kotlin
  list.map { it * 2 }
  ~~~

</details>

### 주의할 점

Sequence가 항상 빠른 것은 아니다. 작은 데이터에서는 호출 비용이 더 클 수 있다. all은 빈 컬렉션에서 true다.

### Android 실무

검색 화면에서 일치하는 항목을 탐색하고 카테고리별로 묶어 표시한다.

### 이해도 확인

Sequence의 filter가 모든 계산을 즉시 실행하는가?

- A. 예
- B. 아니오

<details><summary>정답과 해설</summary>

**정답: B. 아니오**

중간 연산은 지연되고 종단 연산에 의해 필요한 만큼 실행된다.

</details>

## 종합 코딩 실습

상품 이름 그룹화, 가격 필터링, UI 모델 변환을 컬렉션 함수로 구현하세요.

<details><summary>예시 답안</summary>

~~~kotlin
data class Product(val name: String, val price: Int)
val products = listOf(Product("A", 1000), Product("Apple", 3000))
val result = products.filter { it.price >= 2000 }
    .groupBy { it.name.first() }
println(result)
~~~

</details>

## 기술 면접 정리

List와 Sequence의 중간 평가, 메모리 사용 차이를 설명하세요.

---

> 예제는 문법과 구조를 설명하는 발췌 코드일 수 있습니다. Android 예제는 적절한 Gradle 의존성, import, 클래스와 실행 환경이 필요합니다. 모든 코드가 개별 컴파일 검증된 것은 아닙니다.
