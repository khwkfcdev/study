// 함수형 프로그래밍 — 강의·주제·퀴즈 데이터. 이 파일을 직접 고친 뒤 scripts/export-lessons.mjs 를 실행하세요.
// 주제 id는 진도 저장 키입니다. 한 번 정한 id는 바꾸지 마세요(순서 변경·추가는 자유).
KA.addPart({
  id: "functional",
  title: "함수형 프로그래밍",
  lessons: [
    {
      id: "lambdas",
      title: "람다와 고차 함수",
      desc: "함수를 값으로 다루는 방법, 람다를 주고받는 함수, 람다 안의 return을 이해합니다.",
      topics: [
        {
          id: "function-types",
          title: "함수 타입과 람다",
          level: "core",
          runnable: true,
          key: "Java의 Function, Predicate, Runnable 같은 함수형 인터페이스 대신 (Int) -> Int 함수 타입을 직접 쓴다. 호출도 apply()가 아니라 f(1)이다.",
          syntax: "(Int, Int) -> Int · { a, b -> a + b } · it",
          why: "람다는 이름 없는 함수 표현식이다. 함수 타입의 괄호는 인자 타입 목록이며 -> 뒤는 반환 타입이다. 람다 중괄호에서 -> 앞은 매개변수, 뒤는 실행 본문이다. 마지막 표현식이 람다의 반환값이다. 인자가 하나라 이름을 생략하면 it으로 접근한다.",
          detail: [
            { h: "함수 타입 표기" },
            {
              table: {
                head: ["타입", "의미", "Java 대응"],
                rows: [
                  ["`() -> Unit`", "인자 없음, 반환 없음", "`Runnable`"],
                  ["`(T) -> Unit`", "값을 받아 처리", "`Consumer<T>`"],
                  ["`() -> T`", "값을 만들어 냄", "`Supplier<T>`"],
                  ["`(T) -> R`", "변환", "`Function<T, R>`"],
                  ["`(T) -> Boolean`", "조건 검사", "`Predicate<T>`"],
                  ["`(A, B) -> R`", "인자 두 개", "`BiFunction<A, B, R>`"],
                  ["`((T) -> R)?`", "null일 수 있는 함수", "–"],
                  ["`T.() -> R`", "수신 객체 지정 함수", "–"],
                  ["`suspend () -> T`", "중단 함수", "–"]
                ]
              }
            },
            {
              list: [
                "매개변수에 설명용 이름을 붙일 수 있다: `(id: Int, name: String) -> Unit`",
                "nullable 함수는 `callback?.invoke(x)`로 호출한다.",
                "`f(1)`은 `f.invoke(1)`과 같다."
              ]
            },
            { h: "함수 값을 만드는 방법" },
            {
              table: {
                head: ["방법", "예"],
                rows: [
                  ["람다", "`{ a: Int, b: Int -> a + b }`"],
                  ["익명 함수", "`fun(a: Int, b: Int): Int { return a + b }`"],
                  ["함수 참조", "`::isOdd`, `String::length`, `user::save`, `::User`"]
                ]
              }
            },
            { h: "람다 문법" },
            {
              list: [
                "`{ 매개변수 -> 본문 }` 형태다. 매개변수 타입은 문맥에서 알 수 있으면 생략한다.",
                "인자가 하나면 이름을 생략하고 `it`으로 쓴다. 인자가 없으면 `{ 본문 }`만 쓴다.",
                "마지막 식이 반환값이다. `return`은 쓰지 않는다.",
                "쓰지 않는 인자는 `_`로 둔다: `{ _, value -> value }`",
                "인자를 분해해서 받을 수 있다: `{ (key, value) -> }`"
              ]
            },
            { h: "비용" },
            {
              list: [
                "람다는 객체다. 바깥 변수를 캡처하지 않으면 하나를 재사용하고, 캡처하면 실행될 때마다 만들어진다.",
                "inline 함수(forEach, map, let 등)에 넘긴 람다는 객체가 만들어지지 않는다.",
                "`(Int) -> Int`는 JVM에서 `Function1<Integer, Integer>`라서 inline이 아니면 인자가 박싱된다."
              ]
            }
          ],
          java: `IntBinaryOperator sum = (a, b) -> a + b;
IntUnaryOperator twice = n -> n * 2;
System.out.println(sum.applyAsInt(3, 4));`,
          kotlin: `fun main() {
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
}`,
          output: `7
10
hello
7: 홀수`,
          steps: [
            "함수 타입에 인자·반환 타입 명시",
            "람다를 변수에 저장",
            "호출할 때 값을 전달",
            "마지막 표현식이 호출 결과"
          ],
          pitfall: "람다 블록에서 return이 일반 함수와 다르게 작동한다. 람다의 결과는 마지막 표현식 또는 라벨 반환으로 제공한다.",
          practice: "클릭 리스너, 리스트 변환, 완료 콜백에 활용한다.",
          fill: `fun main() {
    val sum: «(Int, Int) -> Int» = { a, b -> a + b }
    val twice: (Int) -> Int = { «it» * 2 }
    val hello: «() -> Unit» = { println("hello") }
    println(sum(3, 4))
    println(twice(5))
    hello()
    val describe = { n: Int ->
        val kind = if (n % 2 == 0) "짝수" else "홀수"
        "$n: $kind"
    }
    println(describe(7))
}`,
          quiz: [
            {
              q: "val f: (Int) -> Int = { it + 1 }; f(10)은?",
              options: [
                "10",
                "11",
                "Unit"
              ],
              answer: 1,
              explain: "it은 전달받은 10이며 마지막 표현식의 결과는 11이다."
            },
            {
              q: "val f = { a: Int, b: Int -> a * b } 의 타입은?",
              options: [
                "(Int, Int) -> Int",
                "Function<Int>",
                "Int"
              ],
              answer: 0,
              explain: "매개변수 타입 둘과 마지막 식의 타입으로 함수 타입 (Int, Int) -> Int가 추론된다."
            }
          ]
        },
        {
          id: "higher-order",
          title: "고차 함수, trailing lambda, 함수 참조",
          level: "core",
          runnable: true,
          key: "마지막 매개변수가 함수면 람다를 괄호 밖에 쓴다. list.filter { ... } 가 그 모양이다. 이미 있는 함수는 ::이름 으로 넘긴다.",
          syntax: "fun applyTo(value: Int, op: (Int) -> Int) · ::twice · applyTo(3) { ... }",
          why: "고차 함수는 함수를 인자로 받거나 함수 값을 반환하는 함수다. 함수 타입 매개변수가 마지막에 있으면 람다를 호출 괄호 밖에 배치할 수 있다(trailing lambda). ::는 기존 함수나 프로퍼티에 대한 참조를 만든다. 람다가 바깥 지역 변수를 참조하는 것을 캡처라고 한다.",
          detail: [
            { h: "문법 요점" },
            {
              list: [
                "함수를 받는 선언: `fun <T> List<T>.pick(predicate: (T) -> Boolean): List<T>`",
                "마지막 인자가 람다면 괄호 밖에 쓴다: `f(a) { }`. 람다가 유일한 인자면 괄호도 생략한다: `list.map { }`",
                "람다가 둘 이상이면 이름을 붙여 넘기는 편이 읽기 쉽다: `load(onSuccess = { }, onError = { })`",
                "함수를 반환할 수 있다: `fun adder(n: Int): (Int) -> Int = { it + n }`",
                "람다 매개변수에 기본값을 줄 수 있다: `fun run(onDone: () -> Unit = {})`"
              ]
            },
            { h: "함수 참조의 종류" },
            {
              table: {
                head: ["형태", "의미"],
                rows: [
                  ["`::topLevel`", "최상위 함수나 지역 함수"],
                  ["`String::length`", "멤버 참조. 첫 인자가 수신 객체가 된다"],
                  ["`user::save`", "특정 객체에 묶인 참조"],
                  ["`::User`", "생성자"],
                  ["`this::onClick`", "자기 자신의 메서드"]
                ]
              }
            },
            { h: "캡처" },
            {
              list: [
                "람다는 바깥의 val, var, this를 캡처한다. var도 수정할 수 있다(Java는 effectively final만 가능).",
                "캡처된 객체는 람다가 살아 있는 동안 해제되지 않는다. 오래 사는 콜백이 Activity를 캡처하면 누수다.",
                "캡처한 var를 여러 스레드에서 바꾸면 보호되지 않는다."
              ]
            },
            { h: "표준 라이브러리의 고차 함수 지도" },
            {
              table: {
                head: ["범주", "함수"],
                rows: [
                  ["변환", "`map`, `flatMap`, `mapNotNull`, `zip`"],
                  ["선택", "`filter`, `take`, `drop`, `first`, `find`"],
                  ["집계", "`fold`, `reduce`, `sumOf`, `count`, `groupBy`"],
                  ["스코프", "`let`, `run`, `apply`, `also`, `with`"],
                  ["실행 제어", "`repeat`, `forEach`, `use`, `runCatching`, `lazy`, `synchronized`"]
                ]
              }
            },
            { h: "콜백 설계" },
            {
              list: [
                "결과를 콜백으로 돌려주는 `load(callback: (Result) -> Unit)` 형태보다 `suspend fun load(): Result`가 Kotlin의 방식이다.",
                "콜백은 클릭 같은 이벤트 전달에 쓴다."
              ]
            }
          ],
          java: `int applyTo(int value, IntUnaryOperator op) {
    return op.applyAsInt(value);
}
applyTo(3, this::twice);
applyTo(3, n -> n + 5);
int[] total = {0};                          // 람다에서 지역 변수를 못 바꿔 배열로 우회
List.of(1, 2, 3).forEach(n -> total[0] += n);`,
          kotlin: `fun applyTo(value: Int, op: (Int) -> Int): Int = op(value)

fun twice(n: Int) = n * 2

fun main() {
    println(applyTo(3, ::twice))          // 함수 참조
    println(applyTo(3) { it + 5 })        // 괄호 밖 람다(trailing lambda)
    var total = 0
    listOf(1, 2, 3).forEach { total += it }   // 바깥 var를 캡처해 수정
    println(total)
    val lengths = listOf("a", "bb").map(String::length)   // 멤버 참조
    println(lengths)
}`,
          output: `6
8
6
[1, 2]`,
          steps: [
            "op는 함수 값을 받는 매개변수",
            "::twice가 이미 선언된 함수의 참조를 전달",
            "마지막 인자가 람다라서 괄호 밖에 작성",
            "forEach의 람다가 바깥 변수 total을 캡처해 값을 누적"
          ],
          pitfall: "캡처한 값을 여러 스레드에서 수정해도 자동으로 동기화되지 않는다. 람다 때문에 반드시 객체 할당이 발생하는 것은 아니다.",
          practice: "RecyclerView 항목 클릭 및 Compose 이벤트를 (Item) -> Unit 타입으로 외부에 전달한다.",
          fill: `fun applyTo(value: Int, op: «(Int) -> Int»): Int = op(value)

fun twice(n: Int) = n * 2

fun main() {
    println(applyTo(3, «::twice»))
    println(applyTo(3) { it + 5 })
    var total = 0
    listOf(1, 2, 3).forEach { total += it }
    println(total)
    val lengths = listOf("a", "bb").map(«String::length»)
    println(lengths)
}`,
          quiz: [
            {
              q: "applyTo(3) { it + 5 } 와 같은 호출은?",
              options: [
                "applyTo(3, { it + 5 })",
                "applyTo({ it + 5 }, 3)",
                "applyTo(3).invoke { it + 5 }"
              ],
              answer: 0,
              explain: "마지막 인자가 람다면 괄호 밖으로 뺄 수 있다. 두 표기는 같은 호출이다."
            },
            {
              q: "Java 람다는 바깥 지역 변수를 수정할 수 없다. Kotlin에서 var total을 람다 안에서 total += it 하면?",
              options: [
                "total의 값이 바뀐다",
                "컴파일 오류가 난다",
                "복사본만 바뀌고 total은 그대로다"
              ],
              answer: 0,
              explain: "Kotlin 람다는 var도 캡처해 수정할 수 있다. 다만 여러 스레드에서 동시에 수정하면 안전하지 않다."
            },
            {
              q: "출력은?",
              options: [
                "2",
                "0",
                "1"
              ],
              answer: 0,
              explain: "람다는 n의 복사본이 아니라 변수 자체를 캡처한다.",
              code: `var n = 0
val inc = { n++ }
inc()
inc()
println(n)`
            }
          ]
        },
        {
          id: "lambda-return",
          title: "람다 안의 return과 익명 함수",
          level: "deep",
          runnable: true,
          key: "람다 안의 맨 return은 람다가 아니라 바깥 함수를 끝낸다(inline 함수에서만 허용). 람다만 끝내려면 return@라벨을 쓴다.",
          syntax: "return (바깥 함수 종료) · return@forEach · return@map 값 · fun(x: Int): Int { return ... }",
          why: "return은 가장 가까운 fun을 종료한다. 람다는 fun이 아니므로 람다 안의 return은 람다를 감싼 함수를 끝내려 한다. 이것을 non-local return이라고 하며, 람다가 호출 지점에 그대로 펼쳐지는 inline 함수(forEach, let, run 등)에서만 허용된다. inline이 아닌 함수에 넘긴 람다에서는 맨 return이 컴파일 오류다. 람다만 끝내려면 return@함수이름 형태의 라벨 반환을 쓰거나, 그 자체가 fun인 익명 함수를 쓴다.",
          detail: [
            { h: "return이 끝내는 대상" },
            {
              table: {
                head: ["코드 위치", "`return`", "`return@label`"],
                rows: [
                  ["일반 함수 본문", "그 함수", "–"],
                  ["inline 함수에 넘긴 람다(forEach, let, run, filter 등)", "람다를 감싼 바깥 함수", "람다만"],
                  ["inline이 아닌 함수에 넘긴 람다", "컴파일 오류", "람다만"],
                  ["crossinline 람다", "컴파일 오류", "람다만"],
                  ["익명 함수 `fun(x) { }`", "그 익명 함수", "–"]
                ]
              }
            },
            { h: "라벨" },
            {
              list: [
                "람다를 받은 함수의 이름이 자동으로 라벨이 된다: `return@forEach`, `return@let`, `return@launch`",
                "직접 붙일 수도 있다: `list.forEach loop@{ if (it < 0) return@loop }`. 같은 함수가 중첩됐을 때 필요하다.",
                "값을 함께 돌려줄 수 있다: `return@map 0`"
              ]
            },
            { h: "람다의 반환값" },
            {
              list: [
                "마지막 식의 값이다.",
                "Unit을 기대하는 자리의 람다는 마지막 식이 무엇이든 버려진다.",
                "중간에서 값을 돌려주려면 `return@라벨 값`을 쓴다."
              ]
            },
            { h: "break와 continue에 해당하는 코드" },
            {
              table: {
                head: ["원하는 동작", "코드"],
                rows: [
                  ["continue", "`return@forEach`"],
                  ["break", "일반 for 문으로 바꾸거나 `firstOrNull { }`, `takeWhile { }`, `any { }`를 쓴다"],
                  ["break를 흉내 내기", "`run loop@{ list.forEach { if (it == 3) return@loop } }`"]
                ]
              }
            },
            { h: "코루틴 빌더에서" },
            { p: "`launch { }`와 `async { }`는 inline이 아니다. 그 안에서 빠져나오려면 `return@launch`를 쓴다." }
          ],
          java: `// Java 람다의 return은 항상 람다 자신만 끝낸다.
numbers.forEach(n -> {
    if (n < 0) return;      // Kotlin의 return@forEach에 해당
    System.out.print(n + " ");
});
// 바깥 메서드를 끝내려면 일반 for 문을 써야 한다.
for (int n : numbers) {
    if (n < 0) return n;
}`,
          kotlin: `fun firstNegative(numbers: List<Int>): Int? {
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
}`,
          output: `-1
1 3 끝
[2, 4]
[10, 0, 30]`,
          steps: [
            "forEach는 inline이라 람다 본문이 firstNegative 안에 펼쳐짐",
            "맨 return이 firstNegative를 -1로 종료",
            "return@forEach는 현재 요소에 대한 람다 호출만 종료",
            "익명 함수 fun(n)의 return은 그 함수만 종료",
            "return@map 0은 해당 요소의 변환 결과를 0으로 지정"
          ],
          pitfall: "forEach 안의 return@forEach는 break가 아니다. 남은 요소는 계속 처리된다. 중간에 멈춰야 하면 일반 for 문이나 firstOrNull, takeWhile을 쓴다.",
          practice: "클릭 리스너에서 조건이 안 맞을 때 빠져나오려면 setOnClickListener { if (!enabled) return@setOnClickListener; submit() } 처럼 라벨 반환을 쓴다.",
          fill: `fun firstNegative(numbers: List<Int>): Int? {
    numbers.forEach {
        if (it < 0) «return it»
    }
    return null
}

fun printPositives(numbers: List<Int>) {
    numbers.forEach {
        if (it < 0) «return@forEach»
        print("$it ")
    }
    println("끝")
}

fun main() {
    println(firstNegative(listOf(3, -1, -5)))
    printPositives(listOf(1, -2, 3))
    val evens = listOf(1, 2, 3, 4).filter(«fun»(n: Int): Boolean {
        return n % 2 == 0
    })
    println(evens)
    val mapped = listOf(1, 2, 3).map { n ->
        if (n == 2) «return@map 0»
        n * 10
    }
    println(mapped)
}`,
          quiz: [
            {
              q: "test()를 호출하면 무엇이 출력되나?",
              options: [
                "1",
                "13끝",
                "1끝"
              ],
              answer: 0,
              explain: "forEach는 inline 함수라서 람다 안의 return이 test 전체를 끝낸다. \"끝\"도 출력되지 않는다.",
              code: `fun test() {
    listOf(1, 2, 3).forEach {
        if (it == 2) return
        print(it)
    }
    print("끝")
}`
            },
            {
              q: "inline이 아닌 함수에 넘긴 람다 안에서 라벨 없는 return을 쓰면?",
              options: [
                "컴파일 오류가 난다",
                "람다만 종료된다",
                "바깥 함수가 종료된다"
              ],
              answer: 0,
              explain: "람다가 나중에 다른 곳에서 실행될 수 있어 바깥 함수를 끝낼 수 없다. return@라벨을 써야 한다."
            },
            {
              q: "출력은?",
              options: [
                "13",
                "1",
                "123"
              ],
              answer: 0,
              explain: "return@forEach는 2에 대한 람다만 끝낸다. break가 아니라 continue처럼 동작한다.",
              code: `listOf(1, 2, 3).forEach {
    if (it == 2) return@forEach
    print(it)
}`
            }
          ]
        }
      ],
      project: {
        task: "정수와 변환 함수 두 개를 받는 고차 함수를 작성하고 함수 참조로 호출하세요.",
        solution: `fun transform(n: Int, first: (Int) -> Int, second: (Int) -> Int): Int =
    second(first(n))
fun twice(n: Int) = n * 2
println(transform(3, ::twice) { it + 1 }) // 7`
      },
      interview: "람다와 일반 함수에서 마지막 표현식, return의 차이를 설명하세요."
    },
    {
      id: "collections",
      title: "컬렉션과 함수형 연산",
      desc: "List, Set, Map의 읽기 전용/가변 구분과 map, filter, groupBy 같은 변환 함수를 실제 데이터에 적용합니다.",
      topics: [
        {
          id: "collection-types",
          title: "List, Set, Map과 가변성",
          level: "core",
          runnable: true,
          key: "new ArrayList<>() 대신 listOf, mutableListOf를 쓴다. List는 읽기 전용이고 MutableList에만 add와 remove가 있다. 밖으로는 읽기 전용 타입을 노출한다.",
          syntax: "listOf · mutableListOf · setOf · mapOf · to · [index]",
          why: "List는 순서와 중복을 허용하며 Set은 유일한 요소를 다룬다. Map은 키에 값을 연결한다. Kotlin의 List와 MutableList는 읽기 전용 인터페이스와 변경 가능한 인터페이스의 차이다. to는 Pair를 만드는 중위 함수다. []는 get/set 규약을 호출하는 문법이다.",
          detail: [
            { h: "컬렉션 타입 지도" },
            {
              table: {
                head: ["읽기 전용", "가변", "만드는 함수", "기본 구현"],
                rows: [
                  ["`List<T>`", "`MutableList<T>`", "`listOf()`, `mutableListOf()`", "ArrayList"],
                  ["`Set<T>`", "`MutableSet<T>`", "`setOf()`, `mutableSetOf()`, `hashSetOf()`, `sortedSetOf()`", "LinkedHashSet(넣은 순서 유지)"],
                  ["`Map<K, V>`", "`MutableMap<K, V>`", "`mapOf()`, `mutableMapOf()`, `hashMapOf()`, `sortedMapOf()`", "LinkedHashMap(넣은 순서 유지)"],
                  ["–", "`ArrayDeque<T>`", "`ArrayDeque()`", "스택, 큐"]
                ]
              }
            },
            {
              list: [
                "그 밖의 생성: `emptyList()`, `listOfNotNull(a, b)`, `List(3) { it * 2 }`, `buildList { add(1); addAll(other) }`, `buildMap { put(k, v) }`"
              ]
            },
            { h: "읽기 전용은 불변이 아니다" },
            {
              list: [
                "`List`에는 변경 메서드가 없을 뿐이다. `val view: List<Int> = mutableList`로 받으면 원본이 바뀔 때 view에도 보인다.",
                "확실히 끊으려면 `toList()`로 복사한다.",
                "JVM에서는 List와 MutableList가 모두 `java.util.List`다. Java 코드는 수정 메서드를 호출할 수 있다. 원본이 바뀌거나 UnsupportedOperationException이 난다."
              ]
            },
            { h: "읽기" },
            {
              table: {
                head: ["하려는 일", "코드"],
                rows: [
                  ["인덱스로", "`list[0]`, `list.getOrNull(5)`, `list.getOrElse(5) { 기본값 }`"],
                  ["처음과 끝", "`first()`, `last()`, `firstOrNull()`, `lastOrNull()`"],
                  ["Map 값", "`map[k]`(없으면 null), `map.getValue(k)`(없으면 예외), `map.getOrDefault(k, d)`, `map.getOrElse(k) { }`"],
                  ["포함 여부", "`x in list`, `k in map`"],
                  ["크기", "`size`, `isEmpty()`, `isNotEmpty()`, `indices`, `lastIndex`"]
                ]
              }
            },
            { h: "쓰기(Mutable 타입만)" },
            {
              list: [
                "`add`, `addAll`, `remove`, `removeAt`, `removeAll { 조건 }`, `clear()`, `list[i] = x`, `map[k] = v`, `sort()`, `sortBy { }`",
                "`+`와 `-`는 새 컬렉션을 만든다: `val b = a + 1`",
                "`+=`는 타입에 따라 다르게 동작한다. `var list: List<Int>`에서는 새 리스트를 만들어 다시 대입하고, `val list: MutableList<Int>`에서는 add다. `var`와 MutableList를 같이 쓰면 예전 컴파일러는 모호하다는 오류를 냈고, Kotlin 2.5.0에서는 add로 동작한다. 읽는 사람이 헷갈리므로 val과 MutableList, var와 List 중 하나로 쓴다."
              ]
            },
            { h: "배열" },
            {
              table: {
                head: ["Kotlin", "Java", "만드는 함수"],
                rows: [
                  ["`Array<String>`", "`String[]`", "`arrayOf(\"a\", \"b\")`"],
                  ["`IntArray`, `LongArray`, `ByteArray` 등", "`int[]`, `long[]`, `byte[]`", "`intArrayOf(1, 2)`, `IntArray(5)`"],
                  ["`Array<Int>`", "`Integer[]`", "`arrayOf(1, 2)`"]
                ]
              }
            },
            {
              list: [
                "리스트와 변환: `list.toTypedArray()`, `list.toIntArray()`, `array.toList()`",
                "배열의 `==`는 참조 비교다. 내용 비교는 `contentEquals`를 쓴다. 특별한 이유가 없으면 배열보다 List를 쓴다."
              ]
            }
          ],
          java: `List<String> names = Arrays.asList("A", "B", "A");
Set<String> unique = new HashSet<>(names);
List<String> mutable = new ArrayList<>(names);
mutable.add("C");
Map<String, Integer> map = Map.of("A", 1, "B", 2);
System.out.println(map.getOrDefault("A", 0));`,
          kotlin: `fun main() {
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
}`,
          output: `[A, B]
[A, B, A, C]
[A, B, A]
1
0`,
          steps: [
            "listOf가 읽기 전용 List를 반환",
            "toSet이 중복을 제거",
            "toMutableList는 새 리스트를 만들므로 원본 names는 변하지 않음",
            "map[key] = 값은 put, map[key]는 키가 없으면 null"
          ],
          pitfall: "읽기 전용 List는 다른 가변 참조에 의해 변경될 수 있으므로 진정한 불변성과 구분해야 한다.",
          practice: "Repository에서 List를 반환하고 내부 변화는 복사본을 만들어 UI에 전달한다.",
          fill: `fun main() {
    val names: List<String> = listOf("A", "B", "A")

    val unique = names.«toSet»()
    val mutable = names.«toMutableList»()
    mutable.add("C")
    val scores = «mutableMapOf»("A" to 1, "B" to 2)
    scores["C"] = 3
    println(unique)
    println(mutable)
    println(names)
    println(scores["A"])
    println(scores["Z"] «?:» 0)
}`,
          quiz: [
            {
              q: "val items: List<String>에서 items.add(\"X\")는?",
              options: [
                "가능",
                "컴파일 오류",
                "실행 중 예외"
              ],
              answer: 1,
              explain: "List 인터페이스에는 변경 메서드가 없다."
            },
            {
              q: "val map = mapOf(\"a\" to 1) 일 때 val v = map[\"b\"] 의 타입은?",
              options: [
                "Int?",
                "Int",
                "예외가 발생해 타입이 없다"
              ],
              answer: 0,
              explain: "키가 없을 수 있으므로 Map의 [] 조회는 nullable 타입을 돌려준다."
            },
            {
              q: "출력은?",
              options: [
                "2 1",
                "1 1",
                "2 2"
              ],
              answer: 0,
              explain: "view는 같은 객체를 읽기 전용으로 볼 뿐이라 변경이 보인다. toList()는 복사본이다.",
              code: `val src = mutableListOf(1)
val view: List<Int> = src
val copy = src.toList()
src.add(2)
println("\${view.size} \${copy.size}")`
            }
          ]
        },
        {
          id: "transform-ops",
          title: "map, filter, flatMap, reduce, fold",
          level: "core",
          runnable: true,
          key: "stream().filter().map().collect()에서 stream()과 collect()가 빠진다. 컬렉션에 바로 filter { }, map { } 을 쓰고 결과는 새 List다.",
          syntax: "list.map { ... }.filter { ... } · flatMap · fold · reduce",
          why: "map은 각 요소를 다른 값으로 변환한다. filter는 Boolean 조건이 참인 요소만 남긴다. flatMap은 요소마다 컬렉션을 만들고 한 단계로 펼친다. fold는 초기값과 누적 연산을 받는다. reduce는 첫 요소를 초기 누적값으로 사용하므로 빈 컬렉션에서 예외가 발생한다.",
          detail: [
            { h: "변환과 선택" },
            {
              table: {
                head: ["함수", "하는 일"],
                rows: [
                  ["`map { }`", "요소마다 변환"],
                  ["`mapIndexed { i, x -> }`", "인덱스와 함께 변환"],
                  ["`mapNotNull { }`", "변환한 뒤 null 제거"],
                  ["`flatMap { }`", "요소마다 리스트를 만들고 하나로 이어 붙임"],
                  ["`flatten()`", "리스트의 리스트를 한 단계 펼침"],
                  ["`filter { }`, `filterNot { }`", "조건에 맞는(맞지 않는) 요소만"],
                  ["`filterNotNull()`", "null 제거. 타입도 `List<T>`로 바뀐다"],
                  ["`filterIsInstance<T>()`", "특정 타입만"],
                  ["`distinct()`, `distinctBy { }`", "중복 제거"],
                  ["`take(n)`, `drop(n)`, `takeLast(n)`, `dropLast(n)`", "앞이나 뒤에서 n개 가져오기/버리기"],
                  ["`takeWhile { }`, `dropWhile { }`", "조건이 맞는 동안"],
                  ["`reversed()`, `shuffled()`", "순서 바꾸기"]
                ]
              }
            },
            { h: "집계" },
            {
              table: {
                head: ["함수", "빈 컬렉션일 때"],
                rows: [
                  ["`sum()`, `sumOf { }`", "0"],
                  ["`count()`, `count { }`", "0"],
                  ["`average()`", "NaN"],
                  ["`max()`, `min()`, `maxBy { }`, `minBy { }`", "예외. `maxOrNull()`, `maxByOrNull { }`는 null"],
                  ["`fold(초기값) { acc, x -> }`", "초기값"],
                  ["`reduce { acc, x -> }`", "예외. `reduceOrNull { }`은 null"],
                  ["`joinToString(\", \")`", "빈 문자열"]
                ]
              }
            },
            {
              list: [
                "`maxBy { it.price }`는 가장 비싼 요소를, `maxOf { it.price }`는 가장 높은 가격을 돌려준다."
              ]
            },
            { h: "Java Stream과 비교" },
            {
              table: {
                head: ["항목", "Java Stream", "Kotlin 컬렉션 함수"],
                rows: [
                  ["시작과 끝", "`stream()` ... `collect()`", "컬렉션에 바로 호출, 결과가 바로 List"],
                  ["실행 방식", "지연", "즉시. 단계마다 새 리스트를 만든다"],
                  ["재사용", "한 번 쓰면 끝", "결과가 컬렉션이라 제한 없음"],
                  ["병렬", "`parallelStream()`", "없다. 코루틴으로 처리"],
                  ["지연 실행이 필요하면", "–", "`asSequence()`"]
                ]
              }
            },
            {
              list: [
                "모든 함수가 새 컬렉션을 돌려주고 원본은 바뀌지 않는다.",
                "결과를 다른 타입으로 받으려면 `toSet()`, `toMap()`, `toMutableList()`를 붙인다."
              ]
            }
          ],
          java: `List<Integer> result = nums.stream()
    .filter(n -> n % 2 == 0)
    .map(n -> n * 10)
    .collect(Collectors.toList());
int sum = nums.stream().reduce(0, Integer::sum);`,
          kotlin: `fun main() {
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
}`,
          output: `[20, 40]
[1, 2, 3]
110
24
20
0`,
          steps: [
            "filter가 2와 4만 남긴 새 리스트를 생성",
            "map이 각 요소를 10배한 새 리스트를 생성",
            "flatMap이 안쪽 리스트를 한 단계 펼침",
            "fold는 초기값 100에서 시작해 110",
            "reduce는 첫 요소 1에서 시작해 모두 곱한 24"
          ],
          pitfall: "map/filter는 일반 Iterable에서 중간 컬렉션을 생성한다. 모든 데이터가 필요하지 않다면 Sequence나 firstOrNull 등을 고려한다.",
          practice: "서버 DTO 목록을 화면 모델로 변환하고 특정 상태의 항목만 표시한다.",
          fill: `fun main() {
    val nums = listOf(1, 2, 3, 4)
    val result = nums.«filter» { it % 2 == 0 }.«map» { it * 10 }
    println(result)
    val nested = listOf(listOf(1, 2), listOf(3))
    println(nested.«flatMap» { it })
    println(nums.«fold»(100) { acc, n -> acc + n })
    println(nums.reduce { acc, n -> acc * n })
    println(nums.«sumOf» { it * 2 })
    println(emptyList<Int>().fold(0) { acc, n -> acc + n })
}`,
          quiz: [
            {
              q: "listOf(1,2,3).filter { it > 1 }.map { it * 2 }는?",
              options: [
                "[2,3]",
                "[4,6]",
                "[2,4,6]"
              ],
              answer: 1,
              explain: "filter가 2,3을 남기고 map이 각 요소를 두 배로 만든다."
            },
            {
              q: "emptyList<Int>().reduce { a, b -> a + b } 의 결과는?",
              options: [
                "예외 발생",
                "0",
                "null"
              ],
              answer: 0,
              explain: "reduce는 첫 요소를 초기값으로 쓰므로 빈 컬렉션에서는 실패한다. fold(0)이나 reduceOrNull을 쓴다."
            },
            {
              q: "출력은?",
              options: [
                "4",
                "16",
                "-4"
              ],
              answer: 0,
              explain: "10에서 시작해 1, 2, 3을 차례로 뺀다.",
              code: "println(listOf(1, 2, 3).fold(10) { acc, n -> acc - n })"
            }
          ]
        },
        {
          id: "search-sort-sequence",
          title: "탐색, 정렬, 그룹화와 Sequence",
          level: "core",
          runnable: true,
          key: "찾기는 find와 firstOrNull, 검사는 any, all, none, 묶기는 groupBy다. 데이터가 크고 단계가 많을 때만 asSequence()로 지연 평가한다.",
          syntax: "firstOrNull · find · any · all · sortedBy · groupBy · asSequence · toList",
          why: "firstOrNull은 첫 일치 값을 찾고 없으면 null이다. any는 하나라도, all은 모두 조건을 만족하는지 검사한다. sortedBy는 키로 정렬한 새로운 리스트를 반환한다. groupBy는 키별 리스트의 Map을 만든다. Sequence의 중간 연산은 지연 실행되고 toList, first 같은 종단 연산에서 계산된다.",
          detail: [
            { h: "찾기와 검사" },
            {
              table: {
                head: ["함수", "결과"],
                rows: [
                  ["`find { }`, `firstOrNull { }`", "조건에 맞는 첫 요소. 없으면 null"],
                  ["`first { }`", "조건에 맞는 첫 요소. 없으면 NoSuchElementException"],
                  ["`lastOrNull { }`", "조건에 맞는 마지막 요소"],
                  ["`single { }`, `singleOrNull { }`", "정확히 하나일 때만"],
                  ["`indexOf(x)`, `indexOfFirst { }`", "인덱스. 없으면 -1"],
                  ["`any { }`", "하나라도 맞으면 true. 빈 컬렉션은 false"],
                  ["`all { }`", "모두 맞으면 true. 빈 컬렉션은 true"],
                  ["`none { }`", "하나도 없으면 true. 빈 컬렉션은 true"]
                ]
              }
            },
            { h: "정렬" },
            {
              table: {
                head: ["함수", "설명"],
                rows: [
                  ["`sorted()`, `sortedDescending()`", "요소 자체의 순서로. 새 리스트"],
                  ["`sortedBy { }`, `sortedByDescending { }`", "키 하나로"],
                  ["`sortedWith(compareBy({ it.age }, { it.name }))`", "키 여러 개로"],
                  ["`sortedWith(compareByDescending<User> { it.age }.thenBy { it.name })`", "키마다 방향이 다를 때"],
                  ["`sort()`, `sortBy { }`", "MutableList를 제자리에서 정렬"]
                ]
              }
            },
            {
              list: [
                "안정 정렬이다. 키가 같은 요소는 원래 순서를 유지한다."
              ]
            },
            { h: "묶기와 나누기" },
            { p: "`groupBy { }`, `partition { }`, `chunked(n)`, `windowed(n)`, `associateBy { }`, `groupingBy { }.eachCount()`." },
            { h: "컬렉션과 Sequence" },
            {
              table: {
                head: ["항목", "컬렉션(즉시)", "Sequence(지연)"],
                rows: [
                  ["실행 방식", "단계마다 전체 요소를 처리", "요소 하나가 모든 단계를 거친 뒤 다음 요소"],
                  ["중간 결과", "단계마다 새 리스트", "없다"],
                  ["first, take로 일찍 끝날 때", "앞 단계는 전부 실행", "필요한 만큼만 실행"],
                  ["유리한 경우", "작은 컬렉션, 단계 한두 개", "큰 데이터, 단계가 여럿, 일찍 끝나는 경우"]
                ]
              }
            },
            {
              list: [
                "만드는 방법: `asSequence()`, `sequenceOf()`, `generateSequence(1) { it * 2 }`, `sequence { yield(1) }`",
                "`toList()`, `first()`, `count()`, `sum()` 같은 종단 연산이 있어야 실행된다.",
                "`sorted()`는 Sequence에서도 전체를 모아야 한다.",
                "Sequence의 람다는 inline되지 않는다. 요소가 적으면 일반 컬렉션 함수가 더 빠르다."
              ]
            }
          ],
          java: `Map<Integer, List<String>> grouped = names.stream()
    .collect(Collectors.groupingBy(String::length));
Optional<String> first = names.stream()
    .filter(n -> n.length() > 3).findFirst();`,
          kotlin: `fun main() {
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
}`,
          output: `Park
true
false
[Park, Choi, Kim, Lee]
{3=[Kim, Lee], 4=[Park, Choi]}
[Kim][Lee][Park] → Park`,
          steps: [
            "find는 조건에 맞는 첫 요소, 없으면 null",
            "any와 all은 결과가 정해지는 순간 멈춤",
            "sortedByDescending과 groupBy는 새 컬렉션을 생성",
            "Sequence는 요소 하나를 끝 단계까지 보낸 뒤 다음 요소로 진행",
            "first가 Park을 찾자 Choi는 보지 않고 종료"
          ],
          pitfall: "Sequence가 항상 빠른 것은 아니다. 작은 데이터에서는 호출 비용이 더 클 수 있다. all은 빈 컬렉션에서 true다.",
          practice: "검색 화면에서 일치하는 항목을 탐색하고 카테고리별로 묶어 표시한다.",
          fill: `fun main() {
    val names = listOf("Kim", "Lee", "Park", "Choi")
    println(names.«find|firstOrNull» { it.length > 3 })
    println(names.«any» { it.startsWith("L") })
    println(names.all { it.length == 3 })
    println(names.sortedByDescending { it.length })
    println(names.«groupBy» { it.length })
    val first = names.«asSequence»()
        .onEach { print("[$it]") }
        .filter { it.length > 3 }
        .first()
    println(" → $first")
}`,
          quiz: [
            {
              q: "Sequence의 filter가 모든 계산을 즉시 실행하는가?",
              options: [
                "예",
                "아니오",
                "map 뒤에 올 때만 즉시 실행한다"
              ],
              answer: 1,
              explain: "중간 연산은 지연되고 종단 연산에 의해 필요한 만큼 실행된다."
            },
            {
              q: "위 예제에서 asSequence()를 빼면 onEach가 출력하는 요소는 몇 개인가?",
              options: [
                "4개 전부",
                "3개",
                "1개"
              ],
              answer: 0,
              explain: "일반 컬렉션 연산은 단계마다 전체 요소를 처리해 중간 리스트를 만든다. Sequence만 필요한 만큼 처리한다."
            },
            {
              q: "출력은?",
              options: [
                "아무것도 출력되지 않는다",
                "123",
                "246"
              ],
              answer: 0,
              explain: "Sequence의 중간 연산은 toList나 first 같은 종단 연산이 있어야 실행된다.",
              code: `listOf(1, 2, 3).asSequence().map {
    print(it)
    it * 2
}`
            }
          ]
        },
        {
          id: "map-ops",
          title: "Map 만들기와 자주 쓰는 변환",
          level: "core",
          runnable: true,
          key: "반복문으로 Map을 채우던 코드는 associateBy나 groupBy 한 줄이 된다. 조건으로 둘로 나누려면 partition, 묶음 단위로 처리하려면 chunked를 쓴다.",
          syntax: "associateBy { 키 } · associate { 키 to 값 } · partition { 조건 } · zip · chunked(n) · getOrPut(키) { 기본값 }",
          why: "associateBy는 각 요소에서 키를 뽑아 Map<키, 요소>를 만든다. 키가 겹치면 뒤 요소가 앞 요소를 덮어쓴다. 겹칠 수 있으면 groupBy로 Map<키, List>를 만든다. partition은 조건이 참인 리스트와 거짓인 리스트를 Pair로 돌려주므로 구조 분해로 받는다. getOrPut은 키가 없을 때만 람다를 실행해 값을 넣고 돌려준다. getOrPut을 뺀 나머지는 모두 새 컬렉션을 반환하며 원본을 바꾸지 않는다.",
          detail: [
            { h: "Map을 만드는 방법" },
            {
              table: {
                head: ["방법", "결과"],
                rows: [
                  ["`mapOf(\"a\" to 1)`", "직접 나열"],
                  ["`list.associateBy { it.id }`", "키 → 요소"],
                  ["`list.associateWith { it.length }`", "요소 → 값"],
                  ["`list.associate { it.id to it.name }`", "키 → 값"],
                  ["`list.groupBy { it.type }`", "키 → 요소 리스트"],
                  ["`list.groupingBy { it.type }.eachCount()`", "키 → 개수"],
                  ["`pairs.toMap()`, `keys.zip(values).toMap()`", "Pair 리스트에서"],
                  ["`buildMap { put(k, v) }`", "코드로 채우기"]
                ]
              }
            },
            { h: "Map 다루기" },
            {
              table: {
                head: ["하려는 일", "코드"],
                rows: [
                  ["순회", "`for ((k, v) in map)`, `map.forEach { (k, v) -> }`"],
                  ["값만 변환", "`mapValues { (k, v) -> }`"],
                  ["키만 변환", "`mapKeys { (k, v) -> }`"],
                  ["리스트로 변환", "`map { (k, v) -> }`"],
                  ["거르기", "`filter { (k, v) -> }`, `filterKeys { }`, `filterValues { }`"],
                  ["키, 값, 항목", "`keys`, `values`, `entries`"],
                  ["합치기", "`map1 + map2`(같은 키는 뒤쪽 값)"],
                  ["없으면 넣기", "`mutableMap.getOrPut(k) { 값 }`"],
                  ["정렬", "`toSortedMap()`, `entries.sortedBy { it.value }`"]
                ]
              }
            },
            { h: "Pair와 to" },
            {
              list: [
                "`a to b`는 `Pair(a, b)`를 만든다. `first`, `second`로 읽거나 `val (x, y) = pair`로 분해한다.",
                "세 개는 `Triple`이다.",
                "의미가 있는 데이터를 Pair로 넘기기 시작하면 `it.first.second` 같은 코드가 된다. data class를 만든다."
              ]
            },
            { h: "그 밖의 묶기 함수" },
            {
              table: {
                head: ["함수", "결과"],
                rows: [
                  ["`partition { }`", "조건이 참인 리스트와 거짓인 리스트의 Pair"],
                  ["`zip(other)`", "같은 위치끼리 묶은 Pair 리스트. 짧은 쪽 길이에 맞춘다"],
                  ["`unzip()`", "Pair 리스트를 두 리스트로"],
                  ["`chunked(n)`", "n개씩 끊기"],
                  ["`windowed(n)`", "한 칸씩 밀면서 n개씩"],
                  ["`zipWithNext()`", "이웃한 요소끼리 Pair"]
                ]
              }
            }
          ],
          java: `Map<Integer, Product> byId = new HashMap<>();
for (Product p : products) byId.put(p.getId(), p);
// 또는
Map<Integer, Product> byId2 = products.stream()
    .collect(Collectors.toMap(Product::getId, p -> p));
Map<Boolean, List<Product>> parts = products.stream()
    .collect(Collectors.partitioningBy(p -> p.getPrice() < 5000));
String v = cache.computeIfAbsent(1, k -> "계산됨");`,
          kotlin: `data class Product(val id: Int, val name: String, val price: Int)

fun main() {
    val products = listOf(
        Product(1, "펜", 1000), Product(2, "노트", 3000), Product(3, "가방", 30000)
    )
    val byId = products.associateBy { it.id }             // Map<Int, Product>
    println(byId[2]?.name)
    val priceByName = products.associate { it.name to it.price }
    println(priceByName)
    val (cheap, expensive) = products.partition { it.price < 5000 }
    println("\${cheap.size} \${expensive.size}")
    println(products.map { it.name }.chunked(2))
    println(listOf("a", "b").zip(listOf(1, 2)))
    val cache = mutableMapOf<Int, String>()
    println(cache.getOrPut(1) { "계산됨" })     // 없으면 넣고 반환
    println(cache.getOrPut(1) { "다시 계산" })  // 있으면 그대로
}`,
          output: `노트
{펜=1000, 노트=3000, 가방=30000}
2 1
[[펜, 노트], [가방]]
[(a, 1), (b, 2)]
계산됨
계산됨`,
          steps: [
            "associateBy가 id를 키로 하는 Map을 생성",
            "associate는 람다가 돌려준 Pair를 키와 값으로 사용",
            "partition의 결과 Pair를 (cheap, expensive)로 구조 분해",
            "chunked(2)가 2개씩 끊은 리스트의 리스트를 생성",
            "getOrPut은 첫 호출에서만 람다를 실행"
          ],
          pitfall: "associateBy는 키가 중복되면 조용히 마지막 값만 남긴다. Java의 Collectors.toMap이 중복 키에서 예외를 던지는 것과 다르다. 중복이 있을 수 있으면 groupBy를 쓴다.",
          practice: "서버에서 받은 목록을 associateBy { it.id } 로 바꿔 두면 항목 갱신이나 선택 상태 조회를 키로 바로 처리할 수 있다.",
          fill: `data class Product(val id: Int, val name: String, val price: Int)

fun main() {
    val products = listOf(
        Product(1, "펜", 1000), Product(2, "노트", 3000), Product(3, "가방", 30000)
    )
    val byId = products.«associateBy» { it.id }
    println(byId[2]?.name)
    val priceByName = products.«associate» { it.name to it.price }
    println(priceByName)
    val (cheap, expensive) = products.«partition» { it.price < 5000 }
    println("\${cheap.size} \${expensive.size}")
    println(products.map { it.name }.chunked(2))
    println(listOf("a", "b").zip(listOf(1, 2)))
    val cache = mutableMapOf<Int, String>()
    println(cache.«getOrPut»(1) { "계산됨" })
    println(cache.getOrPut(1) { "다시 계산" })
}`,
          quiz: [
            {
              q: "listOf(\"aa\", \"b\", \"cc\").associateBy { it.length } 의 결과는?",
              options: [
                "{2=cc, 1=b}",
                "{2=[aa, cc], 1=[b]}",
                "중복 키 예외가 발생한다"
              ],
              answer: 0,
              explain: "같은 키가 다시 나오면 값을 덮어쓴다. 리스트로 모으려면 groupBy를 쓴다."
            },
            {
              q: "val (a, b) = listOf(1, 2, 3, 4).partition { it > 2 } 에서 a는?",
              options: [
                "[3, 4]",
                "[1, 2]",
                "[1, 2, 3, 4]"
              ],
              answer: 0,
              explain: "partition은 (조건이 참인 요소들, 거짓인 요소들) 순서의 Pair를 돌려준다."
            }
          ]
        }
      ],
      project: {
        task: "상품 이름 그룹화, 가격 필터링, UI 모델 변환을 컬렉션 함수로 구현하세요.",
        solution: `data class Product(val name: String, val category: String, val price: Int)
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
            items.map { ProductUi(it.name, "\${it.price}원") }
        }
    println(result)
}`
      },
      interview: "List와 Sequence의 중간 평가, 메모리 사용 차이를 설명하세요."
    },
    {
      id: "extensions",
      title: "확장 함수와 수신 객체",
      desc: "기존 클래스를 고치지 않고 함수와 프로퍼티를 덧붙이는 방법과 DSL의 기반 문법을 익힙니다.",
      topics: [
        {
          id: "extension-function",
          title: "extension function과 receiver",
          level: "core",
          runnable: true,
          key: "StringUtils.shout(text) 같은 유틸 호출을 text.shout()으로 바꾼다. 실제로는 수신 객체를 첫 인자로 받는 static 함수다.",
          syntax: "fun String.shout(): String = this.uppercase() · this",
          why: "함수 이름 앞에 타입과 점을 붙이면 확장 함수를 선언한다. 앞의 타입은 수신 객체(receiver) 타입이다. 확장 함수 안의 this는 수신 객체를 가리킨다. 실제 클래스에 멤버를 추가하거나 상속하는 것은 아니며 Kotlin/JVM은 일반적으로 receiver를 첫 인자로 받는 static 메서드로 컴파일한다.",
          detail: [
            { h: "선언 문법" },
            {
              list: [
                "`fun 수신타입.이름(인자): 반환타입`. 본문에서 `this`는 호출 대상이고 생략할 수 있다.",
                "제네릭 타입에 붙일 수 있다: `fun <T> List<T>.second(): T = this[1]`",
                "nullable 타입에 붙일 수 있다: `fun String?.orDash(): String = this ?: \"-\"`",
                "companion에도 붙일 수 있다: `fun User.Companion.guest() = User(\"guest\")`"
              ]
            },
            { h: "호출이 정해지는 규칙" },
            {
              table: {
                head: ["상황", "결과"],
                rows: [
                  ["같은 시그니처의 멤버 함수가 있다", "멤버가 호출된다. 확장은 무시된다"],
                  ["상위 타입과 하위 타입에 같은 확장이 있다", "변수의 선언 타입으로 정한다(컴파일 시점)"],
                  ["여러 패키지에 같은 이름의 확장이 있다", "import한 것. 겹치면 `import a.f as g`로 이름을 바꾼다"],
                  ["클래스의 private, protected 멤버", "접근할 수 없다. 확장은 클래스 밖의 함수다"]
                ]
              }
            },
            { h: "두는 위치" },
            {
              list: [
                "보통 파일 최상위에 둔다. 관례적으로 `StringExt.kt`, `ViewExt.kt`처럼 수신 타입별로 모은다.",
                "한 파일에서만 쓰면 `private fun`으로 선언한다.",
                "클래스 안에 선언하면 그 클래스 안에서만 쓸 수 있는 확장이 된다."
              ]
            },
            { h: "Java에서" },
            { p: "`fun String.shout()`이 StringExt.kt에 있으면 Java에서는 `StringExtKt.shout(\"hello\")`다. 수신 객체를 첫 인자로 받는 static 메서드다." },
            { h: "이미 쓰고 있는 확장" },
            {
              list: [
                "표준 라이브러리 대부분이 확장이다: `String.isBlank()`, `Iterable<T>.map { }`, `File.readText()`",
                "Android KTX: `view.isVisible`, `bundleOf(\"id\" to 1)`, `prefs.edit { putString(k, v) }`, `context.getSystemService<T>()`, `\"https://...\".toUri()`"
              ]
            },
            { h: "만드는 기준" },
            {
              list: [
                "수신 타입의 일반적인 동작일 때 만든다. `String.toUser()`처럼 도메인 로직을 범용 타입에 붙이면 String을 쓰는 모든 곳의 자동완성에 나온다.",
                "Java의 static 유틸 클래스(`StringUtils`, `ViewUtils`)가 확장 함수의 후보다."
              ]
            }
          ],
          java: `static String shout(String receiver) {
    return receiver.toUpperCase(Locale.ROOT) + "!";
}
String text = "hello";
System.out.println(shout(text));`,
          kotlin: `fun String.shout(): String = this.uppercase() + "!"

fun List<Int>.secondOrNull(): Int? = if (size >= 2) this[1] else null

open class Shape
class Circle : Shape()
fun Shape.name() = "Shape"
fun Circle.name() = "Circle"

fun main() {
    println("hello".shout())
    println(listOf(1, 2, 3).secondOrNull())
    println(emptyList<Int>().secondOrNull())
    val shape: Shape = Circle()
    println(shape.name())      // 변수의 선언 타입 기준으로 결정
}`,
          output: `HELLO!
2
null
Shape`,
          steps: [
            "String.shout에서 String이 수신 객체 타입, this가 호출 대상",
            "List<Int>처럼 타입 인자가 정해진 타입에도 확장 가능",
            "확장 함수는 변수의 선언 타입으로 컴파일할 때 결정됨",
            "shape는 Shape로 선언됐으므로 Shape.name()이 호출됨"
          ],
          pitfall: "확장 함수는 기본적으로 선언된 타입 기준으로 정적으로 해결되며 동일한 시그니처의 실제 멤버 함수가 우선한다.",
          practice: "fun View.hide() { visibility = View.GONE }처럼 UI 보조 함수를 만들되 지나친 확장 남용은 피한다.",
          fill: `fun «String».shout(): String = «this».uppercase() + "!"

fun «List<Int>».secondOrNull(): Int? = if (size >= 2) this[1] else null

open class Shape
class Circle : Shape()
fun Shape.name() = "Shape"
fun Circle.name() = "Circle"

fun main() {
    println("hello".shout())
    println(listOf(1, 2, 3).secondOrNull())
    println(emptyList<Int>().secondOrNull())
    val shape: Shape = Circle()
    println(shape.name())
}`,
          quiz: [
            {
              q: "확장 함수는 원본 클래스의 private 필드에 접근할 수 있는가?",
              options: [
                "예",
                "일반적으로 아니오",
                "같은 패키지에 있으면 접근할 수 있다"
              ],
              answer: 1,
              explain: "외부에서 선언한 확장 함수는 원본 클래스에 실제 멤버를 추가하지 않는다."
            },
            {
              q: "위 코드에서 val shape: Shape = Circle() 일 때 shape.name()의 결과는?",
              options: [
                "Shape",
                "Circle",
                "컴파일 오류"
              ],
              answer: 0,
              explain: "확장 함수는 재정의(동적 디스패치) 대상이 아니다. 실제 객체가 아니라 변수의 선언 타입으로 고른다."
            },
            {
              q: "출력은?",
              options: [
                "멤버",
                "확장",
                "컴파일 오류"
              ],
              answer: 0,
              explain: "시그니처가 같으면 항상 멤버 함수가 이긴다. 확장은 경고와 함께 무시된다.",
              code: `class C { fun hi() = "멤버" }
fun C.hi() = "확장"

fun main() { println(C().hi()) }`
            }
          ]
        },
        {
          id: "extension-property",
          title: "확장 프로퍼티와 nullable receiver",
          level: "core",
          runnable: true,
          key: "확장은 프로퍼티로도 만들 수 있지만 값을 저장할 수는 없다(getter 계산만 가능). 수신 타입을 String?로 하면 null에도 호출할 수 있다.",
          syntax: "val String.lastChar: Char get() = this[lastIndex] · fun String?.orUnknown()",
          why: "확장 프로퍼티는 수신 객체에 대한 계산형 프로퍼티를 제공한다. 원본 인스턴스에 backing field를 추가할 수 없으므로 값을 저장하지 않는다. 수신 타입에 ?를 붙이면 null receiver에서도 확장 함수 호출이 가능하다.",
          detail: [
            { h: "규칙" },
            {
              list: [
                "확장 프로퍼티는 저장소가 없다. 초기화식을 쓸 수 없고 getter(var면 setter까지)로만 정의한다."
              ]
            },
            {
              lang: "kotlin",
              code: `val String.lastChar: Char
    get() = this[lastIndex]

var View.visible: Boolean          // View에 이미 있는 isShown 같은 이름은 멤버가 우선해 가려진다
    get() = visibility == View.VISIBLE
    set(value) { visibility = if (value) View.VISIBLE else View.GONE }`
            },
            {
              list: [
                "값을 객체에 붙여 저장해야 한다면 확장으로는 할 수 없다.",
                "제네릭도 된다: `val <T> List<T>.penultimate: T get() = this[size - 2]`"
              ]
            },
            { h: "nullable 수신 타입" },
            {
              table: {
                head: ["선언", "null 값에 호출", "함수 안의 this"],
                rows: [
                  ["`fun String.f()`", "`s?.f()`로 써야 한다", "`String`"],
                  ["`fun String?.f()`", "`s.f()`로 쓸 수 있다", "`String?`. null 처리를 직접 해야 한다"]
                ]
              }
            },
            {
              list: [
                "표준 라이브러리의 예: `isNullOrEmpty()`, `isNullOrBlank()`, `orEmpty()`(String, List, Map), `toString()`(Any?)",
                "그래서 `s?.orEmpty()`가 아니라 `s.orEmpty()`로 쓴다."
              ]
            },
            { h: "프로퍼티와 함수 중에서" },
            {
              list: [
                "값을 계산만 하고 가벼우면 프로퍼티(`view.isVisible`, `list.lastIndex`).",
                "인자가 필요하거나 무거운 작업이면 함수(`file.readText()`)."
              ]
            },
            { h: "자주 만드는 것" },
            {
              list: [
                "단위 변환: `val Int.dp: Int get() = (this * Resources.getSystem().displayMetrics.density).toInt()`",
                "표시용 값: `val User.displayName: String get() = nickname ?: name`"
              ]
            },
            { h: "시간 단위에서 보는 확장 프로퍼티" },
            {
              table: {
                head: ["코드", "의미"],
                rows: [
                  ["`5.seconds`, `300.milliseconds`", "`Duration` 값. `delay(300.milliseconds)`처럼 쓴다"],
                  ["`duration.inWholeMinutes`", "정수 분으로 변환"],
                  ["`measureTime { }`", "블록이 걸린 시간"],
                  ["`java.time.Instant`, `LocalDate`", "시각과 날짜. Java와 같은 클래스를 그대로 쓴다"]
                ]
              }
            },
            {
              list: [
                "`5.seconds`는 `import kotlin.time.Duration.Companion.seconds`가 있어야 보인다. 숫자만 쓰는 것보다 단위가 드러나 실수가 적다."
              ]
            }
          ],
          java: `static char lastChar(String s) {
    return s.charAt(s.length() - 1);
}
static String orUnknown(String s) {
    return s == null ? "Unknown" : s;
}`,
          kotlin: `val String.lastChar: Char
    get() = this[lastIndex]

val Int.dpLabel: String
    get() = "\${this}dp"

fun String?.orUnknown(): String = this ?: "Unknown"

fun main() {
    println("Kotlin".lastChar)
    println(16.dpLabel)
    val name: String? = null
    println(name.orUnknown())      // ?. 없이 호출 가능
    println("Kim".orUnknown())
}`,
          output: `n
16dp
Unknown
Kim`,
          steps: [
            "getter가 호출될 때 수신 문자열 읽기",
            "인덱스로 마지막 문자 반환",
            "nullable receiver는 null을 그대로 받음",
            "Elvis로 대체값 제공"
          ],
          pitfall: "빈 문자열의 lastIndex는 -1이므로 lastChar 접근은 예외가 될 수 있다. 안전한 lastOrNull()을 고려한다.",
          practice: "String?의 표시 값을 일관되게 처리하는 UI 포맷 함수에 활용한다.",
          fill: `val «String».lastChar: Char
    «get()» = this[lastIndex]

val Int.dpLabel: String
    get() = "\${this}dp"

fun «String?».orUnknown(): String = this ?: "Unknown"

fun main() {
    println("Kotlin".lastChar)
    println(16.dpLabel)
    val name: String? = null
    println(name.orUnknown())
    println("Kim".orUnknown())
}`,
          quiz: [
            {
              q: "확장 프로퍼티에 자체 backing field를 만들 수 있나?",
              options: [
                "가능",
                "불가능",
                "val일 때만 가능하다"
              ],
              answer: 1,
              explain: "원본 클래스 내부 저장 공간을 추가하는 기능이 아니다."
            },
            {
              q: "fun String?.orUnknown() 을 null 값에 name.orUnknown() 으로 호출하면?",
              options: [
                "함수가 실행되고 그 안에서 this가 null이다",
                "NullPointerException이 발생한다",
                "컴파일 오류가 난다"
              ],
              answer: 0,
              explain: "수신 타입이 nullable인 확장 함수는 null에 대해서도 호출된다. isNullOrEmpty()가 같은 방식이다."
            }
          ]
        },
        {
          id: "receiver-lambda-dsl",
          title: "수신 객체 지정 람다와 DSL",
          level: "deep",
          runnable: true,
          key: "T.() -> Unit 타입의 람다 안에서는 this가 T다. apply, buildString, Compose와 Gradle의 중괄호 블록이 모두 이 문법으로 만들어져 있다.",
          syntax: "block: StringBuilder.() -> Unit · buildString { append(...) } · fun request(block: Request.() -> Unit)",
          why: "함수 타입 앞에 수신 타입을 붙인 T.() -> R을 수신 객체 지정 함수 타입이라고 한다. 이 타입의 람다 본문에서는 T의 멤버를 this 없이 호출할 수 있다. 확장 함수가 이름 있는 함수에 수신 객체를 붙인 것이라면, 이것은 람다에 수신 객체를 붙인 것이다. 호출하는 쪽은 객체를 만들고 그 객체 위에서 람다를 실행한다(obj.block()). 중괄호 안에 설정 함수를 나열하는 선언형 코드(DSL)가 이 방식으로 동작한다.",
          detail: [
            { h: "두 함수 타입 비교" },
            {
              table: {
                head: ["타입", "람다 안에서 객체", "호출하는 쪽", "쓰는 함수"],
                rows: [
                  ["`(T) -> R`", "`it`", "`block(obj)`", "let, also, map, filter"],
                  ["`T.() -> R`", "`this`(생략 가능)", "`obj.block()`", "apply, run, with, buildString"]
                ]
              }
            },
            { h: "표준 라이브러리와 라이브러리의 수신 객체 람다" },
            {
              table: {
                head: ["함수", "블록 안의 this"],
                rows: [
                  ["`apply { }`, `run { }`, `with(x) { }`", "대상 객체"],
                  ["`buildString { }`", "StringBuilder"],
                  ["`buildList { }`, `buildMap { }`", "MutableList, MutableMap"],
                  ["`sequence { }`", "SequenceScope. `yield()`를 쓸 수 있다"],
                  ["`flow { }`", "FlowCollector. `emit()`을 쓸 수 있다"],
                  ["`launch { }`, `coroutineScope { }`", "CoroutineScope. `launch`, `async`를 쓸 수 있다"],
                  ["`LazyColumn { }`", "LazyListScope. `item`, `items`를 쓸 수 있다"]
                ]
              }
            },
            {
              list: [
                "블록 안에서만 쓸 수 있는 함수가 있는 이유가 이것이다. 그 함수들은 수신 객체의 멤버이거나 수신 타입의 확장이다."
              ]
            },
            { h: "DSL을 만드는 재료" },
            {
              list: [
                "수신 객체 지정 람다, 확장 함수, 마지막 람다를 괄호 밖에 쓰는 문법, infix 함수, 연산자 오버로딩(`invoke`, `unaryPlus`)",
                "`@DslMarker` 어노테이션은 중첩된 블록에서 바깥 수신 객체의 멤버가 실수로 호출되는 것을 막는다."
              ]
            },
            { h: "Gradle Kotlin DSL 읽기" },
            {
              lang: "kotlin",
              code: `android {                      // Project.android(block: ApplicationExtension.() -> Unit)
    defaultConfig {            // this = ApplicationExtension
        minSdk = 24            // this = DefaultConfig, 프로퍼티 대입
    }
}
dependencies {
    implementation("androidx.core:core-ktx:1.13.1")   // DependencyHandlerScope의 확장 함수
}`
            }
          ],
          java: `// 메서드 체이닝 빌더 패턴으로 구현하던 것
Request req = new Request.Builder()
    .url("https://example.com/photos")
    .header("Accept", "application/json")
    .build();

StringBuilder sb = new StringBuilder();
sb.append("a");
sb.append(1 + 1);
String text = sb.toString();`,
          kotlin: `class Request {
    var url = ""
    private val headers = mutableMapOf<String, String>()
    fun header(name: String, value: String) { headers[name] = value }
    override fun toString() = "GET $url $headers"
}

// 수신 객체 지정 람다를 받는 빌더 함수
fun request(block: Request.() -> Unit): Request {
    val req = Request()
    req.block()               // 람다 안의 this = req
    return req
}

fun main() {
    val req = request {
        url = "https://example.com/photos"     // this.url
        header("Accept", "application/json")   // this.header(...)
    }
    println(req)

    val text = buildString {                   // StringBuilder.() -> Unit
        append("a")
        append(1 + 1)
    }
    println(text)
}`,
          output: `GET https://example.com/photos {Accept=application/json}
a2`,
          steps: [
            "request 함수가 Request 인스턴스를 생성",
            "req.block()으로 req를 수신 객체로 삼아 람다를 실행",
            "람다 안의 url, header는 this.url, this.header",
            "buildString은 StringBuilder를 만들어 람다를 실행한 뒤 toString을 반환"
          ],
          pitfall: "수신 객체 람다를 중첩하면 this가 여러 개 겹쳐 어느 객체의 멤버인지 헷갈린다. 바깥 것을 쓸 때는 this@request처럼 라벨을 붙인다. 단순 콜백에는 일반 (T) -> Unit과 it이 더 읽기 쉽다.",
          practice: "LazyColumn { items(list) { ... } }, NavHost { composable(...) { ... } }, build.gradle.kts의 android { defaultConfig { ... } } 가 모두 수신 객체 지정 람다다. 블록 안에서 쓸 수 있는 함수가 블록 밖과 다른 이유가 이것이다.",
          fill: `class Request {
    var url = ""
    private val headers = mutableMapOf<String, String>()
    fun header(name: String, value: String) { headers[name] = value }
    override fun toString() = "GET $url $headers"
}

fun request(block: «Request.() -> Unit»): Request {
    val req = Request()
    «req.block()»
    return req
}

fun main() {
    val req = request {
        url = "https://example.com/photos"
        header("Accept", "application/json")
    }
    println(req)

    val text = «buildString» {
        append("a")
        append(1 + 1)
    }
    println(text)
}`,
          quiz: [
            {
              q: "block: StringBuilder.() -> Unit 타입의 람다 안에서 append(\"x\")를 this 없이 호출할 수 있는 이유는?",
              options: [
                "람다의 this가 StringBuilder라서",
                "append가 최상위에 선언된 함수라서",
                "it이 자동으로 생략돼서"
              ],
              answer: 0,
              explain: "수신 객체 지정 람다 안에서는 수신 타입의 멤버를 this 없이 쓸 수 있다."
            },
            {
              q: "(Request) -> Unit 과 Request.() -> Unit 의 차이는?",
              options: [
                "앞은 it으로, 뒤는 this로 Request에 접근한다",
                "앞은 값을 반환할 수 있고 뒤는 못 한다",
                "표기만 다르고 완전히 같은 타입이다"
              ],
              answer: 0,
              explain: "인자로 받으면 it(또는 이름 붙인 매개변수), 수신 객체로 받으면 this다."
            }
          ]
        }
      ],
      project: {
        task: "View 표시/숨김 확장과 nullable 문자열 표시용 확장 함수를 작성하세요.",
        solution: `fun String?.displayName(): String = this ?: "Unknown"
// Android View 확장
fun View.hide() { visibility = View.GONE }`
      },
      interview: "확장 함수가 동적 디스패치되는 멤버 함수와 어떻게 다른가?"
    },
    {
      id: "scope-functions",
      title: "Scope Function: let, run, with, apply, also",
      desc: "무엇으로 객체를 가리키는지(it/this)와 무엇을 돌려주는지(객체/결과) 두 기준으로 다섯 함수를 구분합니다.",
      topics: [
        {
          id: "let-also",
          title: "let과 also: it",
          level: "core",
          runnable: true,
          key: "if (x != null) { x를 사용 } 은 x?.let { ... } 이다. let은 람다 결과를, also는 원래 객체를 돌려준다.",
          syntax: "obj.let { it.property } · obj.also { println(it) }",
          why: "let은 객체를 람다 인자로 전달하며 기본 이름은 it이다. 반환값은 람다 마지막 표현식이다. also도 it을 사용하지만 람다 결과를 버리고 원래 객체를 반환한다. ?.let은 null 아닐 때만 람다를 실행한다.",
          detail: [
            { h: "다섯 스코프 함수의 실제 선언" },
            {
              lang: "kotlin",
              code: `inline fun <T, R> T.let(block: (T) -> R): R
inline fun <T> T.also(block: (T) -> Unit): T
inline fun <T, R> T.run(block: T.() -> R): R
inline fun <T> T.apply(block: T.() -> Unit): T
inline fun <T, R> with(receiver: T, block: T.() -> R): R`
            },
            {
              list: [
                "선언만 봐도 차이가 드러난다. `(T) ->`이면 it, `T.() ->`이면 this다. 반환 타입이 `R`이면 람다 결과, `T`이면 객체 자신이다.",
                "모두 inline이라 람다 객체가 만들어지지 않는다."
              ]
            },
            { h: "let을 쓰는 자리" },
            {
              table: {
                head: ["패턴", "코드"],
                rows: [
                  ["null이 아닐 때만 실행", "`x?.let { use(it) }`"],
                  ["null이면 기본값", "`x?.let { f(it) } ?: 기본값`"],
                  ["식의 결과를 변수 없이 이어서 쓰기", "`compute().let { save(it); log(it) }`"],
                  ["체인 끝에서 감싸기", "`list.filter { }.let { Page(it) }`"]
                ]
              }
            },
            {
              list: [
                "블록이 길어지면 이름을 붙인다: `x?.let { user -> ... }`",
                "`x?.let { A } ?: run { B }`를 if-else처럼 쓰지 않는다. A의 결과가 null이면 B도 실행된다."
              ]
            },
            { h: "also를 쓰는 자리" },
            {
              list: [
                "값은 그대로 두고 옆에서 하는 일: 로그, 검증, 캐시에 넣기",
                "`return result.also { cache[key] = it }`",
                "두 변수의 값 바꾸기: `a = b.also { b = a }`"
              ]
            },
            { h: "it과 this 중에서" },
            {
              list: [
                "객체를 다른 함수의 인자로 넘기거나 바깥 클래스의 this와 헷갈릴 수 있으면 it(let, also).",
                "객체의 멤버를 여러 번 부르면 this(run, apply, with)."
              ]
            }
          ],
          java: `String name = "Kim";
Integer length = name == null ? null : name.length();
String text = "hello";
System.out.println("log: " + text);`,
          kotlin: `fun main() {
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
}`,
          output: `이름: Kim
3
null
생성: [1, 2]
[1, 2, 3]`,
          steps: [
            "?.가 name이 null인지 확인",
            "null이 아니면 let의 it에 값이 전달됨",
            "람다의 마지막 식 it.length가 let의 결과",
            "none은 null이라 람다가 실행되지 않고 결과도 null",
            "also는 로그를 남긴 뒤 원래 리스트를 그대로 반환"
          ],
          pitfall: "also에 변환 결과를 넣어도 반환값은 원래 객체다. 복잡한 중첩 it은 명시적 인자 이름을 쓰는 것이 읽기 쉽다.",
          practice: "Nullable API 응답 값을 UI에 반영하거나 also로 진단 메시지를 남긴다.",
          fill: `fun main() {
    val name: String? = "Kim"
    val length = name«?.let» {
        println("이름: $it")
        it.length
    }
    println(length)

    val none: String? = null
    println(none?.let { «it».length })

    val list = mutableListOf(1, 2)
        .«also» { println("생성: $it") }
    list.add(3)
    println(list)
}`,
          quiz: [
            {
              q: "\"abc\".let { it.length }의 결과 타입은?",
              options: [
                "String",
                "Int",
                "Unit"
              ],
              answer: 1,
              explain: "let은 람다의 결과인 길이 Int를 반환한다."
            },
            {
              q: "val r = \"abc\".also { it.length } 에서 r의 값은?",
              options: [
                "\"abc\"",
                "3",
                "Unit"
              ],
              answer: 0,
              explain: "also는 람다의 결과를 버리고 원래 객체를 돌려준다. 길이를 받으려면 let을 쓴다."
            },
            {
              q: "출력은?",
              options: [
                "abc",
                "ABC",
                "kotlin.Unit"
              ],
              answer: 0,
              explain: "also는 람다의 결과를 버리고 원래 객체를 돌려준다. 변환 결과가 필요하면 let이다.",
              code: `val r = "abc".also { it.uppercase() }
println(r)`
            }
          ]
        },
        {
          id: "apply-run-with",
          title: "apply, run, with: this",
          level: "core",
          runnable: true,
          key: "객체를 만들고 setter를 줄줄이 부르던 코드는 apply { } 로 묶는다. apply는 객체 자신을, run과 with는 람다 결과를 돌려준다.",
          syntax: "obj.apply { ... } · obj.run { ... } · with(obj) { ... }",
          why: "apply는 객체를 receiver this로 제공하고 원래 객체를 반환한다. run은 this를 제공하고 람다 결과를 반환한다. with는 객체를 첫 인자로 받으며 this를 제공하고 람다 결과를 반환한다. receiver를 통해 멤버에 this를 생략하고 접근할 수 있다.",
          detail: [
            { h: "다섯 함수 비교표" },
            {
              table: {
                head: ["함수", "객체를 가리키는 이름", "반환", "대표 용도"],
                rows: [
                  ["`let`", "it", "람다 결과", "null 검사 뒤 변환"],
                  ["`run`", "this", "람다 결과", "객체로 값을 계산"],
                  ["`with(x)`", "this", "람다 결과", "한 객체에 여러 번 호출"],
                  ["`apply`", "this", "객체 자신", "객체 설정"],
                  ["`also`", "it", "객체 자신", "로그 같은 부수 작업"]
                ]
              }
            },
            {
              list: [
                "수신 객체 없이 쓰는 `run { }`도 있다. 여러 문장을 식 하나로 묶을 때 쓴다."
              ]
            },
            { h: "apply" },
            {
              list: [
                "Java의 빌더나 setter 나열을 대신한다.",
                "`Intent(context, DetailActivity::class.java).apply { putExtra(\"id\", id); flags = Intent.FLAG_ACTIVITY_NEW_TASK }`",
                "`Paint().apply { color = Color.RED; isAntiAlias = true }`",
                "`Bundle().apply { putString(\"key\", value) }`"
              ]
            },
            { h: "run과 with" },
            {
              list: [
                "`val rows = db.run { open(); query(sql) }`: 객체를 써서 결과를 얻는다.",
                "`with(binding) { title.text = item.title; subtitle.text = item.subtitle }`: 한 객체에 여러 번 접근한다.",
                "nullable 객체에는 with가 맞지 않는다. `obj?.run { }`이나 `obj?.apply { }`를 쓴다."
              ]
            },
            { h: "실수하기 쉬운 곳" },
            {
              list: [
                "반환값 착각: `val x = obj.apply { compute() }`에서 x는 compute의 결과가 아니라 obj다.",
                "이름 가림: apply 블록 안에서 바깥 클래스와 같은 이름의 프로퍼티를 쓰면 수신 객체의 것이 선택된다. 바깥 것은 `this@Outer.name`으로 쓴다.",
                "두 단계 이상 중첩하면 this와 it이 누구인지 추적하기 어렵다. 중첩하지 않는다."
              ]
            }
          ],
          java: `Options options = new Options();
options.setWidth(320);
options.setHeight(240);
options.setTitle("preview");
int area = options.getWidth() * options.getHeight();
String summary = options.getTitle() + ": " + area;`,
          kotlin: `class Options {
    var width = 0
    var height = 0
    var title = ""
    override fun toString() = "$title \${width}x$height"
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
}`,
          output: `preview 320x240
76800
preview: 76800`,
          steps: [
            "Options()로 만든 객체가 apply 람다의 this",
            "람다 안의 width = 320은 this.width에 대입",
            "apply는 설정이 끝난 같은 객체를 반환",
            "run과 with는 람다의 마지막 식을 반환"
          ],
          pitfall: "apply에서 마지막 표현식이 Int라도 반환값은 원본 객체다. this가 여러 개 겹치는 DSL에서는 this@라벨로 명시할 수 있다.",
          practice: "Intent().apply { putExtra(\"id\", id) }처럼 설정 코드를 모은다.",
          fill: `class Options {
    var width = 0
    var height = 0
    var title = ""
    override fun toString() = "$title \${width}x$height"
}

fun main() {
    val options = Options().«apply» {
        width = 320
        height = 240
        title = "preview"
    }
    println(options)
    val area = options.«run» { width * height }
    println(area)
    val summary = «with»(options) { "$title: $area" }
    println(summary)
}`,
          quiz: [
            {
              q: "객체를 설정하고 같은 객체를 반환하고 싶다면?",
              options: [
                "let",
                "run",
                "apply"
              ],
              answer: 2,
              explain: "apply는 this로 설정하고 수신 객체를 반환한다."
            },
            {
              q: "val n = StringBuilder().apply { append(\"ab\") }.length 에서 n은?",
              options: [
                "2",
                "0",
                "Unit"
              ],
              answer: 0,
              explain: "apply는 설정한 StringBuilder 자신을 돌려주므로 이어서 length를 읽을 수 있다."
            }
          ]
        },
        {
          id: "scope-choice",
          title: "스코프 함수 고르기와 takeIf",
          level: "core",
          runnable: true,
          key: "기준은 둘이다. 람다 안에서 객체를 it으로 받는가 this로 받는가, 객체를 돌려주는가 람다 결과를 돌려주는가. 헷갈리면 쓰지 않는 편이 낫다.",
          syntax: "let(it → 결과) · also(it → 객체) · run(this → 결과) · apply(this → 객체) · with(obj)(this → 결과) · takeIf { 조건 }",
          why: "다섯 함수는 모두 객체를 람다에 넘겨 실행하고, 두 가지만 다르다. 객체를 가리키는 이름이 it(let, also)인지 this(run, apply, with)인지, 반환값이 객체 자신(apply, also)인지 람다 결과(let, run, with)인지다. 용도로 기억하면 쉽다. null 검사 후 변환은 ?.let, 객체 설정은 apply, 로그 같은 부수 작업은 also, 객체로 값을 계산할 때는 run이나 with다. takeIf는 조건이 참이면 객체를, 거짓이면 null을 돌려줘서 ?: 나 ?.let과 이어 쓰기 좋다.",
          detail: [
            { h: "고르는 순서" },
            {
              list: [
                "null일 수 있는 값을 null이 아닐 때만 쓰는가 → `?.let`",
                "객체를 만들면서 설정하고 그 객체가 필요한가 → `apply`",
                "값은 그대로 두고 로그나 등록 같은 일을 곁들이는가 → `also`",
                "객체를 써서 다른 값을 계산하는가 → `run` 또는 `with`",
                "어느 것도 아니면 스코프 함수 없이 쓴다."
              ]
            },
            { h: "같은 일을 하는 세 가지 코드" },
            {
              lang: "kotlin",
              code: `// 1) if: 지역 val이면 가장 단순하다
if (user != null) show(user.name)

// 2) let: var 프로퍼티이거나 식의 결과를 바로 쓸 때
repository.currentUser?.let { show(it.name) }

// 3) safe call 체인
user?.name?.let(::show)`
            },
            { h: "함께 쓰는 함수" },
            {
              table: {
                head: ["함수", "동작"],
                rows: [
                  ["`takeIf { 조건 }`", "조건이 참이면 객체, 거짓이면 null"],
                  ["`takeUnless { 조건 }`", "조건이 거짓이면 객체, 참이면 null"],
                  ["`x ?: 기본값`", "null일 때 대체"],
                  ["`repeat(n) { }`", "n번 실행"],
                  ["`use { }`", "끝나면 close"],
                  ["`runCatching { }`", "예외를 Result로"]
                ]
              }
            },
            {
              list: [
                "`takeIf`는 `?.let`이나 `?:`와 이어 쓴다: `file.takeIf { it.exists() }?.readText() ?: \"\"`"
              ]
            },
            { h: "쓰지 않는 편이 나은 경우" },
            {
              list: [
                "블록이 한 줄이고 일반 호출로 충분할 때: `x.let { foo(it) }`보다 `foo(x)`",
                "블록이 길어 this나 it이 무엇인지 위로 올라가 확인해야 할 때",
                "스코프 함수가 중첩될 때"
              ]
            }
          ],
          java: `User user = find(1);
String label = user != null
    ? user.getName() + "(" + user.getAge() + ")"
    : "없음";
User adult = (user != null && user.getAge() >= 19) ? user : null;
String value = input.isBlank() ? "기본값" : input;`,
          kotlin: `data class User(val name: String, val age: Int)

fun find(id: Int): User? = if (id == 1) User("Kim", 20) else null

fun main() {
    // null이 아닐 때만 변환: ?.let
    val label = find(1)?.let { "\${it.name}(\${it.age})" } ?: "없음"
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
}`,
          output: `Kim(20)
없음
Kim
기본값
xy`,
          steps: [
            "find(1)이 User를 반환하므로 let 람다가 실행됨",
            "find(2)는 null이라 let을 건너뛰고 Elvis의 오른쪽을 선택",
            "takeIf는 조건이 참이면 객체, 거짓이면 null",
            "공백 문자열은 takeIf에서 null이 되어 기본값을 선택",
            "두 값이 모두 non-null인지 볼 때는 if가 더 단순함"
          ],
          pitfall: "지역 val의 단순 null 검사는 if (x != null)로 충분하다(스마트 캐스트된다). ?.let은 var 프로퍼티처럼 스마트 캐스트가 안 되는 값이나 식의 결과를 바로 이어 쓸 때 쓴다. apply 안에서 바깥 클래스 멤버와 이름이 겹치면 어느 쪽인지 눈으로 구분되지 않는다.",
          practice: "binding.apply { title.text = name; button.setOnClickListener { ... } } 와 savedInstanceState?.getString(KEY)?.let { restore(it) } 가 흔한 형태다.",
          fill: `data class User(val name: String, val age: Int)

fun find(id: Int): User? = if (id == 1) User("Kim", 20) else null

fun main() {
    val label = find(1)?.«let» { "\${it.name}(\${it.age})" } ?: "없음"
    println(label)
    println(find(2)?.let { it.name } ?: "없음")

    val adult = find(1)?.«takeIf» { it.age >= 19 }
    println(adult?.name)
    val input = "  "
    println(input.takeIf { it.«isNotBlank»() } ?: "기본값")

    val a: String? = "x"
    val b: String? = "y"
    if (a != null && b != null) println(a + b)
}`,
          quiz: [
            {
              q: "객체를 설정한 뒤 그 객체 자신을 돌려받고, 람다 안에서는 this로 접근하려면?",
              options: [
                "apply",
                "let",
                "run"
              ],
              answer: 0,
              explain: "apply는 this로 접근하고 수신 객체를 반환한다. run은 this로 접근하지만 람다 결과를 반환한다."
            },
            {
              q: "\"\".takeIf { it.isNotEmpty() } ?: \"none\" 의 결과는?",
              options: [
                "\"none\"",
                "\"\"",
                "null"
              ],
              answer: 0,
              explain: "조건이 거짓이라 takeIf가 null을 돌려주고 Elvis 연산자가 \"none\"을 선택한다."
            },
            {
              q: "출력은?",
              options: [
                "Kim과 없음이 모두 출력된다",
                "Kim만 출력된다",
                "없음만 출력된다"
              ],
              answer: 0,
              explain: "let의 결과가 null이면 ?: 오른쪽도 실행된다. ?.let { } ?: 를 if-else처럼 쓰면 안 되는 이유다.",
              code: `val name: String? = "Kim"
name?.let {
    println(it)
    null
} ?: println("없음")`
            }
          ]
        },
        {
          id: "reading-patterns",
          title: "실무 코드 읽기: 자주 나오는 모양",
          level: "core",
          runnable: true,
          key: "실제 코드는 return when, ?: return, private val _x, internal, 함수 끝의 람다처럼 정해진 모양이 되풀이된다. 모양과 뜻을 묶어 두면 처음 보는 파일도 위에서 아래로 읽힌다.",
          syntax: "return when { } · return if (a) b else c · val x = y ?: return · private val _x / val x get() · fun f() = apply { } · internal class",
          why: "문법을 하나씩 알아도 실제 파일에서 막히는 것은 여러 문법이 한 줄에 겹치기 때문이다. Kotlin 코드에는 관용적인 모양이 많고 대부분 Java의 여러 줄을 줄인 것이다. 읽을 때는 세 가지를 먼저 찾는다. 무엇을 돌려주는지(return이나 =), null이면 어디로 가는지(?:), 람다가 누구의 것인지(it, this, 이름)이다.",
          detail: [
            { h: "값을 돌려주는 모양" },
            {
              table: {
                head: ["코드", "읽는 법"],
                rows: [
                  ["`return when (x) { A -> 1; else -> 2 }`", "고른 분기의 값을 반환"],
                  ["`return if (ok) a else b`", "둘 중 하나를 반환"],
                  ["`return try { f() } catch (e: IOException) { null }`", "성공하면 f()의 값, 실패하면 null을 반환"],
                  ["`fun f() = when (x) { }`", "위와 같다. return을 줄인 형태"],
                  ["`return items.map { }.also { log(it) }`", "also는 거쳐 갈 뿐, map의 결과를 반환"],
                  ["`return when (val r = load()) { is Ok -> r.data; ... }`", "결과를 r에 담고 그 종류로 분기한 값을 반환"],
                  ["`return with(x) { a + b }`", "x의 멤버로 계산한 마지막 값을 반환"]
                ]
              }
            },
            { h: "null을 다루는 모양" },
            {
              table: {
                head: ["코드", "읽는 법"],
                rows: [
                  ["`val x = y ?: return`", "y가 null이면 함수를 끝낸다"],
                  ["`val x = y ?: throw E()`", "null이면 예외"],
                  ["`val x = y ?: run { log(); 0 }`", "null이면 블록을 실행하고 그 값을 쓴다"],
                  ["`x?.let { f(it) }`", "null이 아닐 때만 f 실행"],
                  ["`x?.takeIf { it > 0 } ?: 1`", "조건에 안 맞거나 null이면 1"],
                  ["`list.orEmpty()`, `s.isNullOrBlank()`", "null을 빈 값처럼 취급"],
                  ["`if (x == true)`", "`Boolean?`에서 null을 false처럼 취급"]
                ]
              }
            },
            { h: "클래스에서 보이는 모양" },
            {
              table: {
                head: ["코드", "읽는 법"],
                rows: [
                  ["`private val _ui = MutableStateFlow(...)` / `val ui = _ui.asStateFlow()`", "안에서만 바꾸고 밖에는 읽기 전용"],
                  ["`var count = 0; private set`", "읽기는 공개, 바꾸기는 비공개"],
                  ["`val isEmpty get() = size == 0`", "저장하지 않고 읽을 때마다 계산"],
                  ["`class A(private val repo: Repo) : B()`", "repo를 필드로 갖고 B를 상속"],
                  ["`class A @Inject constructor(...)`", "어노테이션을 붙이려고 constructor를 드러낸 주 생성자"],
                  ["`private val x by lazy { }`", "처음 쓸 때 한 번 계산"],
                  ["`val vm: MyViewModel by viewModels()`", "생성을 viewModels에 위임"],
                  ["`internal class`, `internal fun`", "같은 모듈에서만 쓰는 구현"],
                  ["`internal object`, `internal val`", "모듈 안에서 함께 쓰는 싱글턴과 값"],
                  ["`abstract val id: String`", "하위 클래스가 반드시 정해야 하는 프로퍼티"],
                  ["`@VisibleForTesting internal fun`", "테스트 때문에 열어 둔 함수. 앱 코드에서는 부르지 않는다"],
                  ["`private object Keys { }`", "상수를 묶어 둔 파일 안의 싱글턴"],
                  ["`object : Listener { override ... }`", "익명 클래스"]
                ]
              }
            },
            { h: "람다가 보이는 모양" },
            {
              table: {
                head: ["코드", "읽는 법"],
                rows: [
                  ["`f(a) { ... }`", "마지막 인자가 람다. 괄호 밖으로 뺀 것"],
                  ["`f { ... }`", "인자가 람다 하나뿐"],
                  ["`f(onOk = { }, onFail = { })`", "이름을 붙여 넘긴 람다 두 개"],
                  ["`{ _, value -> }`", "첫 인자는 쓰지 않음"],
                  ["`{ (key, value) -> }`", "인자 하나를 둘로 분해"],
                  ["`list.map(User::name)`", "`{ it.name }`과 같다"],
                  ["`viewModel::save`", "save 함수를 값으로 넘김"],
                  ["`block: Builder.() -> Unit`", "블록 안에서 this가 Builder"],
                  ["`return@launch`", "launch의 람다만 끝낸다"]
                ]
              }
            },
            { h: "그 밖의 관용구" },
            {
              table: {
                head: ["코드", "읽는 법"],
                rows: [
                  ["`_state.update { it.copy(loading = true) }`", "지금 값에서 loading만 바꾼 새 값으로 교체"],
                  ["`a = b.also { b = a }`", "두 변수의 값 교환"],
                  ["`TODO(\"이유\")`", "아직 구현 안 함. 실행하면 예외"],
                  ["`@Suppress(\"DEPRECATION\")`", "그 경고를 알고도 숨김"],
                  ["`10_000`", "10000. 밑줄은 읽기 쉽게 끊은 것"],
                  ["`check(x)`, `require(x)`", "거짓이면 예외. require는 인자, check는 상태 검사"],
                  ["`flags and MASK`, `a or b`, `x shl 2`", "비트 연산. Java의 `&`, `|`, `<<`"]
                ]
              }
            },
            { h: "한 줄이 길 때 읽는 순서" },
            {
              list: [
                "맨 앞의 `val x =`나 `return`으로 결과가 어디로 가는지 본다.",
                "점으로 이어진 호출은 줄마다 타입이 어떻게 바뀌는지 따라간다. IDE의 인레이 힌트가 보여 준다.",
                "맨 끝의 `?:`는 앞 전체가 null일 때의 값이다."
              ]
            }
          ],
          java: `class OrderRepository {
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
}`,
          kotlin: `internal data class Order(val id: Int, val price: Int, val coupon: String? = null)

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
    else with(order) { "#$id \${price - discount(this)}원" }
}

fun main() {
    val repo = OrderRepository()
        .add(Order(1, 10_000, "P10"))
        .add(Order(2, 5_000))
    println(label(repo.find(1)))
    println(label(repo.find(9)))
    repo.orders
        .filterNot { it.coupon.isNullOrEmpty() }
        .also { println("쿠폰 사용 \${it.size}건") }      // 중간 확인
        .forEach { (id) -> println("주문 $id") }
}`,
          output: `#1 9000원
주문 없음
쿠폰 사용 1건
주문 1`,
          steps: [
            "_orders는 안에서만 바꾸고 orders는 읽기 전용 타입으로 공개",
            "add는 apply로 자신을 돌려줘 점으로 이어 부를 수 있음",
            "?: return 0이 쿠폰이 없는 경우를 먼저 끝냄",
            "return when은 처음 맞는 조건의 값을 반환",
            "with(order) 안에서는 id와 price를 바로 읽고 this가 order를 가리킴",
            "also로 중간 결과를 출력한 뒤 같은 목록을 계속 처리"
          ],
          pitfall: "읽을 때 가장 자주 틀리는 것은 돌려주는 값이다. apply와 also가 끝에 있으면 원래 객체, let과 run과 with가 끝에 있으면 람다의 마지막 식이 결과다. 값이 이상하면 IDE의 타입 힌트로 중간 타입부터 확인한다.",
          practice: "처음 보는 파일은 공개된 함수의 이름과 반환 타입만 먼저 훑고, 그다음 private 함수를 본다. ViewModel이라면 uiState의 타입, Repository라면 반환 타입이 Flow인지 suspend인지를 먼저 본다.",
          fill: `internal data class Order(val id: Int, val price: Int, val coupon: String? = null)

«internal» class OrderRepository {
    private val _orders = mutableListOf<Order>()
    val orders: List<Order> get() = _orders

    fun add(order: Order) = apply { _orders += order }

    fun find(id: Int): Order? = _orders.firstOrNull { it.id == id }
}

private fun discount(order: Order): Int {
    val coupon = order.coupon «?: return» 0
    «return when» {
        coupon.startsWith("P") -> order.price * 10 / 100
        coupon == "FREE" -> order.price
        else -> 0
    }
}

internal fun label(order: Order?): String {
    return if (order == null) "주문 없음"
    else «with»(order) { "#$id \${price - discount(this)}원" }
}

fun main() {
    val repo = OrderRepository()
        .add(Order(1, 10_000, "P10"))
        .add(Order(2, 5_000))
    println(label(repo.find(1)))
    println(label(repo.find(9)))
    repo.orders
        .filterNot { it.coupon.isNullOrEmpty() }
        «.also» { println("쿠폰 사용 \${it.size}건") }
        .forEach { (id) -> println("주문 $id") }
}`,
          quiz: [
            {
              q: "return when { ... } 에서 when 뒤에 괄호가 없다. 분기는 어떻게 고르나?",
              options: [
                "위에서부터 처음 true인 조건",
                "마지막으로 true인 조건",
                "true인 조건을 모두 실행한 뒤 마지막 값"
              ],
              answer: 0,
              explain: "대상이 없는 when은 if-else if 체인과 같다. 처음 맞는 분기 하나만 실행하고 그 값이 반환된다."
            },
            {
              q: "출력은?",
              options: [
                "-1 길이 3",
                "길이 -1 길이 3",
                "-1 길이 kotlin.Unit"
              ],
              answer: 0,
              explain: "null이면 ?: return -1에서 함수가 끝나 also까지 가지 않는다. also는 원래 값 3을 그대로 돌려준다.",
              code: `fun size(s: String?): Int {
    val text = s ?: return -1
    return text.length.also { print("길이 ") }
}

fun main() {
    print(size(null))
    print(" ")
    print(size("abc"))
}`
            },
            {
              q: "private val _state = MutableStateFlow(0) 옆에 val state = _state.asStateFlow()가 있다. 이유는?",
              options: [
                "밖에서 값을 바꾸지 못하게 하려고",
                "두 곳에 나눠 저장해 안전하게 백업하려고",
                "이름이 밑줄로 시작하면 더 빨라서"
              ],
              answer: 0,
              explain: "바꿀 수 있는 쪽은 private으로 숨기고 읽기 전용 타입만 공개한다. 밑줄은 짝이 되는 비공개 프로퍼티라는 이름 규칙이다."
            }
          ]
        }
      ],
      project: {
        task: "Intent를 apply로 구성하고 let으로 nullable 데이터를 변환해 보세요.",
        solution: `// Activity 내부 예시
val intent = Intent(this, DetailActivity::class.java).apply {
    putExtra("id", "1")
}
val title: String? = "Hello"
val length = title?.let { it.length }`
      },
      interview: "let/run/with는 람다 결과, apply/also는 수신 객체를 반환한다. 객체 참조 방식은 it 또는 this다."
    }
  ]
});
