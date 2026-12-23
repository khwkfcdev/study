// Kotlin 심화와 Java 상호운용 — 강의·주제·퀴즈 데이터. 이 파일을 직접 고친 뒤 scripts/export-lessons.mjs 를 실행하세요.
// 주제 id는 진도 저장 키입니다. 한 번 정한 id는 바꾸지 마세요(순서 변경·추가는 자유).
KA.addPart({
  id: "advanced",
  title: "Kotlin 심화와 Java 상호운용",
  lessons: [
    {
      id: "generics",
      title: "제네릭, variance, reified",
      desc: "타입 매개변수와 제약, 공변성과 반공변성, 런타임에 지워지는 타입 정보를 다룹니다.",
      topics: [
        {
          id: "type-params",
          title: "타입 매개변수와 제약",
          level: "core",
          runnable: true,
          key: "선언 방식은 Java와 같지만 T는 기본적으로 nullable 타입(Any?)까지 받는다. null을 막으려면 <T : Any>로 제약한다.",
          syntax: "class Box<T>(val value: T) · fun <T> · <T : Any> · where",
          why: "T는 실제 타입을 호출/생성 시 정하도록 하는 타입 매개변수다. 꺾쇠 괄호는 타입 인자 또는 매개변수를 나타낸다. T : Any는 null이 아닌 타입만 허용하는 상한 제약이다. 여러 제약은 where로 표현할 수 있다. 일반 제네릭 타입 정보는 JVM에서 대부분 소거된다.",
          detail: [
            { h: "제네릭을 선언하는 위치" },
            {
              table: {
                head: ["대상", "문법"],
                rows: [
                  ["클래스", "`class Box<T>(val value: T)`"],
                  ["인터페이스", "`interface Repository<T, ID>`"],
                  ["함수", "`fun <T> first(items: List<T>): T` (이름 앞에 쓴다)"],
                  ["확장 함수", "`fun <T> List<T>.second(): T`"],
                  ["확장 프로퍼티", "`val <T> List<T>.head: T`"]
                ]
              }
            },
            { h: "타입 제약" },
            {
              table: {
                head: ["문법", "의미", "Java"],
                rows: [
                  ["`<T>`", "상한이 `Any?`. null을 허용하는 타입도 들어온다", "`<T>`"],
                  ["`<T : Any>`", "non-null 타입만", "없음"],
                  ["`<T : Number>`", "Number와 그 하위 타입", "`<T extends Number>`"],
                  ["`<T : Comparable<T>>`", "자기 자신과 비교할 수 있는 타입", "`<T extends Comparable<T>>`"],
                  ["`where T : A, T : B`", "상한이 둘 이상", "`<T extends A & B>`"]
                ]
              }
            },
            {
              list: [
                "`T?`는 T가 무엇이든 null을 더한 타입이다. `T & Any`는 null을 뺀 타입이다(Kotlin 1.7부터)."
              ]
            },
            { h: "타입 인자의 추론과 명시" },
            {
              list: [
                "대부분 추론된다. `listOf(1, 2)`는 `List<Int>`다.",
                "추론할 근거가 없으면 적는다: `emptyList<String>()`, `mutableListOf<User>()`",
                "Java의 다이아몬드(`<>`)와 raw 타입은 없다. 타입 인자를 모를 때는 `List<*>`를 쓴다."
              ]
            },
            { h: "타입 소거로 할 수 없는 것" },
            {
              list: [
                "실행 중에는 `List<String>`과 `List<Int>`가 같은 클래스다.",
                "`x is List<String>`, `T::class`, `x is T`는 컴파일 오류다.",
                "`fun f(x: List<String>)`과 `fun f(x: List<Int>)`는 JVM 시그니처가 같아 함께 둘 수 없다. `@JvmName`으로 이름을 달리한다."
              ]
            }
          ],
          java: `class Box<T> {
    final T value;
    Box(T value) { this.value = value; }
}
static <T> T first(List<T> items) {
    return items.isEmpty() ? null : items.get(0);
}`,
          kotlin: `class Box<T>(val value: T)

fun <T> firstOrDefault(items: List<T>, default: T): T =
    items.firstOrNull() ?: default

fun <T : Any> notNull(value: T?): T = value ?: error("값 없음")

fun <T : Comparable<T>> bigger(a: T, b: T): T = if (a > b) a else b

// 제약이 둘 이상이면 where
fun <T> describe(item: T): String where T : CharSequence, T : Comparable<T> =
    "\${item.length}글자"

fun main() {
    val box = Box("hello")              // Box<String>으로 추론
    println(box.value.length)
    println(firstOrDefault(emptyList(), 0))
    println(notNull(3))
    println(bigger("apple", "banana"))
    println(describe("kotlin"))
    val nullable = Box<String?>(null)   // 제약 없는 T에는 nullable 타입도 가능
    println(nullable.value)
}`,
          output: `5
0
3
banana
6글자
null`,
          steps: [
            "Box(\"hello\")에서 T가 String으로 추론됨",
            "T : Any 제약이 있으면 T 자리에 nullable 타입을 넣을 수 없음",
            "T : Comparable<T> 제약 덕분에 a > b 비교가 가능",
            "where로 두 상한을 동시에 요구",
            "제약이 없는 T의 상한은 Any?라서 null도 허용"
          ],
          pitfall: "런타임에 value is List<String>으로 검사할 수 없다. List<*>와 요소 검사 또는 reified의 한계를 이해해야 한다.",
          practice: "ApiResponse<T>나 Repository<T> 같이 모델 타입을 재사용한다.",
          fill: `class Box«<T>»(val value: T)

fun <T> firstOrDefault(items: List<T>, default: T): T =
    items.firstOrNull() ?: default

fun «<T : Any>» notNull(value: T?): T = value ?: error("값 없음")

fun «<T : Comparable<T>>» bigger(a: T, b: T): T = if (a > b) a else b

fun <T> describe(item: T): String «where» T : CharSequence, T : Comparable<T> =
    "\${item.length}글자"

fun main() {
    val box = Box("hello")
    println(box.value.length)
    println(firstOrDefault(emptyList(), 0))
    println(notNull(3))
    println(bigger("apple", "banana"))
    println(describe("kotlin"))
    val nullable = Box<String?>(null)
    println(nullable.value)
}`,
          quiz: [
            {
              q: "fun <T : Any>에서 null을 T 값으로 전달할 수 있는가?",
              options: [
                "가능",
                "불가능",
                "T가 String일 때만 가능하다"
              ],
              answer: 1,
              explain: "Any 상한은 non-null 타입을 요구한다."
            },
            {
              q: "class Box<T>(val value: T) 에서 Box<String?>(null) 은 가능한가?",
              options: [
                "가능하다. 제약 없는 T의 상한은 Any?다",
                "컴파일 오류가 난다",
                "컴파일은 되지만 실행 중 NPE가 난다"
              ],
              answer: 0,
              explain: "Java의 T가 항상 null을 허용하는 것과 달리, Kotlin은 <T : Any>로 null을 배제할 수 있다."
            }
          ]
        },
        {
          id: "variance",
          title: "out, in, star projection",
          level: "deep",
          runnable: true,
          key: "Java의 ? extends T는 out T, ? super T는 in T다. Kotlin은 이것을 사용할 때마다가 아니라 선언에 한 번만 쓴다. 그래서 List<String>을 List<Any> 자리에 그냥 넘길 수 있다.",
          syntax: "interface Source<out T> · interface Sink<in T> · List<*>",
          why: "out은 공변성: 값을 생산하는 방향으로 T를 안전하게 사용할 수 있다. String은 Any의 하위 타입이므로 Source<String>은 Source<Any>로 취급 가능하다. in은 반공변성: T를 소비하는 방향으로 사용할 수 있다. *는 타입 인자를 알 수 없는 상황의 안전한 projection이다.",
          detail: [
            { h: "세 가지 변성" },
            {
              table: {
                head: ["종류", "선언", "하위 타입 관계", "T를 쓸 수 있는 자리", "예"],
                rows: [
                  ["무공변", "`class Box<T>`", "`Box<String>`과 `Box<Any>`는 관계가 없다", "매개변수와 반환 모두", "`MutableList<T>`, `Array<T>`"],
                  ["공변", "`class Box<out T>`", "`Box<String>`은 `Box<Any>`의 하위 타입", "반환만", "`List<out E>`, `Flow<out T>`"],
                  ["반공변", "`class Box<in T>`", "`Box<Any>`가 `Box<String>`의 하위 타입", "매개변수만", "`Comparable<in T>`, `Comparator<in T>`"]
                ]
              }
            },
            {
              list: [
                "out은 꺼내는 쪽(생산자), in은 받는 쪽(소비자)이다. Java의 PECS(Producer Extends, Consumer Super)와 같은 규칙이다."
              ]
            },
            { h: "선언 지점과 사용 지점" },
            {
              table: {
                head: ["방식", "Kotlin", "Java"],
                rows: [
                  ["선언할 때 한 번", "`interface List<out E>`", "없다"],
                  ["쓸 때마다", "`fun copy(from: Array<out Any>, to: Array<in String>)`", "`List<? extends T>`, `List<? super T>`"]
                ]
              }
            },
            {
              list: [
                "Kotlin의 읽기 전용 컬렉션은 선언에 out이 붙어 있어 와일드카드 없이 `List<String>`을 `List<Any>` 자리에 넘길 수 있다.",
                "무공변인 타입(MutableList, Array)을 한 방향으로만 쓸 때는 사용 지점에 `out`이나 `in`을 붙인다."
              ]
            },
            { h: "스타 프로젝션" },
            { p: "`List<*>`는 타입 인자를 모른다는 뜻이다. 꺼내면 `Any?`로 나오고, `MutableList<*>`에는 값을 넣을 수 없다. Java의 `List<?>`다." },
            { h: "MutableList가 무공변이어야 하는 이유" },
            {
              lang: "kotlin",
              code: `val strings: MutableList<String> = mutableListOf("a")
val anys: MutableList<Any> = strings    // 이것이 허용된다면
anys.add(1)                             // String 리스트에 Int가 들어간다`
            },
            {
              list: [
                "Java 배열은 공변이라 같은 코드가 컴파일되고 실행 중에 ArrayStoreException이 난다. Kotlin의 `Array<T>`는 무공변이라 컴파일 단계에서 막힌다."
              ]
            }
          ],
          java: `interface Source<T> { T get(); }
interface Sink<T> { void put(T value); }
Object read(Source<? extends Object> source) {
    return source.get();
}
void inspect(List<?> items) { /* ... */ }`,
          kotlin: `interface Source<out T> { fun get(): T }         // 꺼내기만 → 공변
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
}`,
          output: `text
받음: hello
[a]
a`,
          steps: [
            "out T는 T를 반환 위치에만 쓰겠다는 선언",
            "그래서 Source<String>을 Source<Any> 자리에 안전하게 전달",
            "in T는 T를 매개변수 위치에만 쓰겠다는 선언",
            "Sink<Any>는 String도 받을 수 있으므로 Sink<String> 자리에 전달",
            "읽기와 쓰기가 모두 되는 MutableList<T>는 무공변(invariant)이라 대입할 수 없음"
          ],
          pitfall: "MutableList<String>을 MutableList<Any>에 바로 대입할 수 없다. Any 값을 넣으면 String 타입 안전성이 깨진다.",
          practice: "UI 이벤트 소비자와 데이터 생산자 인터페이스의 타입 안전성을 설계한다.",
          fill: `interface Source<«out» T> { fun get(): T }
interface Sink<«in» T> { fun put(value: T) }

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

    val unknown: List<«*»> = names
    println(unknown.first())
}`,
          quiz: [
            {
              q: "out T는 주로 T를 생산하는가, 소비하는가?",
              options: [
                "생산",
                "소비",
                "둘 다 제한 없이 할 수 있다"
              ],
              answer: 0,
              explain: "out은 반환 위치처럼 생산자 역할에 적합하다."
            },
            {
              q: "Kotlin의 List<String>을 List<Any> 타입 변수에 대입할 수 있는 이유는?",
              options: [
                "List의 선언에 out이 붙어 있어서",
                "런타임에 타입 인자가 지워져서",
                "컴파일러가 자동으로 형변환해서"
              ],
              answer: 0,
              explain: "읽기 전용 List는 요소를 꺼내기만 하므로 선언에 out이 붙어 있다. MutableList는 넣기도 하므로 무공변이다."
            }
          ]
        },
        {
          id: "reified-erasure",
          title: "타입 소거와 reified",
          level: "deep",
          runnable: true,
          key: "제네릭 타입 인자는 실행 중에 지워진다(Java와 같다). Class<T>를 인자로 넘기던 코드는 inline fun <reified T>로 대체할 수 있다.",
          syntax: "inline fun <reified T> · value is T · T::class · List<*> · filterIsInstance<T>()",
          why: "JVM은 List<String>과 List<Int>를 실행 중에 구분하지 못한다. 그래서 일반 제네릭 함수 안에서는 value is T나 T::class를 쓸 수 없다. inline 함수는 호출 지점에 본문이 복사되므로, 타입 매개변수에 reified를 붙이면 컴파일러가 호출 지점의 실제 타입(String 등)을 본문에 직접 써 넣는다. 그 결과 T를 실제 클래스처럼 검사하고 참조할 수 있다. reified는 inline 함수에서만 쓸 수 있다.",
          detail: [
            { h: "타입 소거로 안 되는 것과 방법" },
            {
              table: {
                head: ["하고 싶은 것", "일반 제네릭 함수", "방법"],
                rows: [
                  ["`value is T`", "컴파일 오류", "reified"],
                  ["`T::class`, `T::class.java`", "컴파일 오류", "reified, 또는 `Class<T>`를 인자로 받기"],
                  ["`x is List<String>`", "컴파일 오류", "`x is List<*>` 후 요소를 검사"],
                  ["`value as T`", "경고만 나오고 실제 검사는 없다", "reified"]
                ]
              }
            },
            { h: "reified의 조건과 한계" },
            {
              list: [
                "inline 함수의 타입 매개변수에만 붙일 수 있다. 클래스의 타입 매개변수에는 못 붙인다.",
                "Java에서는 호출할 수 없다.",
                "호출하는 곳에서 타입이 구체적으로 정해져 있어야 한다. 일반 제네릭 함수 안에서 자기 T를 그대로 넘길 수는 없다.",
                "알 수 있는 것은 가장 바깥 클래스까지다. `typeName<List<String>>()`은 List만 안다. 타입 인자까지 필요하면 `typeOf<List<String>>()`을 쓴다."
              ]
            },
            { h: "이미 쓰고 있는 reified 함수" },
            {
              table: {
                head: ["함수", "대신하는 Java 코드"],
                rows: [
                  ["`list.filterIsInstance<String>()`", "instanceof 검사와 캐스트 반복"],
                  ["`context.getSystemService<ClipboardManager>()`", "`getSystemService(ClipboardManager.class)`"],
                  ["`by viewModels<MainViewModel>()`", "`new ViewModelProvider(this).get(MainViewModel.class)`"],
                  ["`Json.decodeFromString<User>(text)`", "`gson.fromJson(text, User.class)`"],
                  ["`enumValueOf<Level>(\"LOW\")`", "`Level.valueOf(\"LOW\")`"],
                  ["`assertIs<Success>(result)`", "`assertTrue(result instanceof Success)`"]
                ]
              }
            },
            { h: "직접 만드는 헬퍼" },
            {
              lang: "kotlin",
              code: `inline fun <reified T : Activity> Context.start(configure: Intent.() -> Unit = {}) {
    startActivity(Intent(this, T::class.java).apply(configure))
}
// 호출: start<DetailActivity> { putExtra("id", 1L) }`
            }
          ],
          java: `// 타입 정보를 인자로 직접 넘겨야 한다.
static <T> boolean isType(Object value, Class<T> type) {
    return type.isInstance(value);
}
isType("hello", String.class);

// Gson: new TypeToken<List<User>>() {}.getType()
// Intent: new Intent(context, DetailActivity.class)`,
          kotlin: `inline fun <reified T> isType(value: Any?): Boolean = value is T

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
}`,
          output: `true
false
Long
[two, four]
true`,
          steps: [
            "isType<String>(\"hello\") 호출 지점에 함수 본문이 복사됨",
            "T 자리에 String이 직접 들어가 value is String으로 컴파일",
            "T::class도 Long::class로 치환됨",
            "List<*> 검사는 리스트인지까지만 확인"
          ],
          pitfall: "reified가 알려 주는 것은 T 자체뿐이다. T가 List<String>이어도 안쪽 String은 지워져 있다. reified 함수는 Java에서 호출할 수 없고, 본문이 길면 호출 지점마다 복사되어 코드가 커진다.",
          practice: "inline fun <reified T : Activity> Context.start() = startActivity(Intent(this, T::class.java)) 처럼 Class 인자를 없애는 헬퍼에 쓴다. viewModel<T>(), filterIsInstance<T>()가 같은 문법이다.",
          fill: `«inline» fun <«reified» T> isType(value: Any?): Boolean = value is T

inline fun <reified T> typeName(): String = T::class.simpleName ?: "?"

fun main() {
    println(isType<String>("hello"))
    println(isType<Int>("hello"))
    println(typeName<Long>())
    val mixed: List<Any> = listOf(1, "two", 3.0, "four")
    println(mixed.«filterIsInstance»<String>())

    val strings: Any = listOf("a")
    println(strings is List<«*»>)
}`,
          quiz: [
            {
              q: "fun <T> check(v: Any) = v is T 가 컴파일되지 않는 이유는?",
              options: [
                "타입 인자 T가 실행 중에는 지워져 있어서",
                "T가 nullable일 수 있어서",
                "Any 타입은 is 검사를 지원하지 않아서"
              ],
              answer: 0,
              explain: "타입 소거 때문에 일반 제네릭 함수는 T가 무엇인지 실행 중에 알 수 없다."
            },
            {
              q: "reified 타입 매개변수를 쓸 수 있는 함수는?",
              options: [
                "inline 함수",
                "suspend 함수",
                "모든 제네릭 함수"
              ],
              answer: 0,
              explain: "본문이 호출 지점에 복사되어야 실제 타입을 써 넣을 수 있으므로 inline이 조건이다."
            }
          ]
        }
      ],
      project: {
        task: "Box<T>, Source<out T>, Sink<in T>를 각각 만들고 하위 타입 대입 가능성을 확인하세요.",
        solution: `class Box<T>(val value: T)
interface Source<out T> { fun get(): T }
interface Sink<in T> { fun put(value: T) }
fun read(source: Source<Any>) = source.get()`
      },
      interview: "PECS와 Kotlin의 선언 위치 variance를 비교해 보세요."
    },
    {
      id: "inline-delegation",
      title: "inline과 위임",
      desc: "람다 비용을 없애는 inline과, 반복되는 프로퍼티 로직을 다른 객체에 맡기는 by를 이해합니다.",
      topics: [
        {
          id: "inline-functions",
          title: "inline, noinline, crossinline",
          level: "deep",
          runnable: true,
          key: "람다를 받는 함수에 inline을 붙이면 호출 지점에 본문이 복사되어 람다 객체가 생기지 않는다. 표준 라이브러리의 forEach, let, filter가 inline이다.",
          syntax: "inline fun · noinline · crossinline · non-local return",
          why: "고차 함수를 호출하면 보통 람다가 객체로 만들어진다. inline 함수는 컴파일러가 호출 지점에 함수 본문과 람다 본문을 그대로 펼쳐 넣어 이 할당과 호출 비용을 없앤다. 람다가 펼쳐지므로 그 안의 return이 바깥 함수를 끝낼 수 있다(non-local return). noinline은 특정 람다 매개변수만 펼치지 않게 해서 변수에 저장하거나 다른 함수에 넘길 수 있게 한다. crossinline은 람다를 다른 람다나 객체 안에서 호출해야 할 때 붙이며, 그 람다에서는 non-local return이 금지된다.",
          detail: [
            { h: "수식어 정리" },
            {
              table: {
                head: ["수식어", "붙는 곳", "효과"],
                rows: [
                  ["`inline`", "함수", "함수 본문과 람다 본문을 호출하는 곳에 복사한다"],
                  ["`noinline`", "람다 매개변수", "이 람다는 복사하지 않는다. 변수에 담거나 넘길 수 있다"],
                  ["`crossinline`", "람다 매개변수", "복사하되 그 안에서 바깥 함수를 끝내는 return을 금지한다"],
                  ["`reified`", "타입 매개변수", "호출하는 곳의 실제 타입을 본문에 써 넣는다"]
                ]
              }
            },
            { h: "얻는 것과 치르는 것" },
            {
              table: {
                head: ["얻는 것", "치르는 것"],
                rows: [
                  ["람다 객체가 만들어지지 않는다", "호출하는 곳마다 코드가 복사되어 바이트코드가 커진다"],
                  ["람다 안에서 바깥 함수를 return으로 끝낼 수 있다", "public inline 함수는 private 멤버를 쓸 수 없다"],
                  ["reified 타입 매개변수를 쓸 수 있다", "라이브러리의 inline 함수를 고치면 쓰는 쪽도 다시 컴파일해야 한다"],
                  ["기본 타입 인자가 박싱되지 않는다", "스택 트레이스의 줄 번호가 덜 직관적이다"]
                ]
              }
            },
            { h: "써야 할 때와 쓰지 말아야 할 때" },
            {
              list: [
                "쓴다: 람다를 받는 작고 자주 불리는 함수, reified가 필요한 함수.",
                "쓰지 않는다: 람다를 받지 않는 일반 함수(컴파일러가 경고한다), 본문이 긴 함수.",
                "표준 라이브러리의 `forEach`, `map`, `filter`, `let`, `apply`, `use`, `repeat`, `measureTimeMillis`가 모두 inline이다. 그래서 이 함수들 안에서 suspend 함수를 부르거나 바깥 함수를 return으로 끝낼 수 있다. `synchronized`도 inline이지만 그 안에서 suspend 함수를 부르면 컴파일 오류다."
              ]
            },
            { h: "왜 forEach 안에서는 suspend 호출이 되나" },
            {
              lang: "kotlin",
              code: `suspend fun loadAll(ids: List<Int>) {
    ids.forEach { load(it) }     // forEach가 inline이라 for 문과 같은 코드가 된다
}`
            },
            {
              list: [
                "inline이 아닌 함수에 넘긴 람다는 별도 객체라서 suspend 함수를 부를 수 없다."
              ]
            }
          ],
          java: `// Java에는 inline이 없다. 람다는 항상 값으로 전달된다.
static void logged(String label, Runnable block) {
    System.out.println(label + " 시작");
    block.run();
    System.out.println(label + " 끝");
}
// 람다 안의 return은 람다만 끝내므로 바깥 메서드를 끝낼 수 없다.`,
          kotlin: `inline fun logged(label: String, block: () -> Unit) {
    println("$label 시작")
    block()                         // 호출 지점에 그대로 펼쳐짐
    println("$label 끝")
}

inline fun later(crossinline task: () -> Unit): Runnable =
    Runnable { task() }             // 다른 람다 안에서 호출 → crossinline

inline fun keep(noinline callback: () -> Unit): () -> Unit =
    callback                        // 값으로 돌려줌 → noinline

fun find(items: List<Int>): String {
    logged("검색") {
        for (n in items) if (n > 2) return "찾음: $n"   // find 자체를 종료
    }
    return "없음"
}

fun main() {
    println(find(listOf(1, 2, 3)))  // "검색 끝"은 출력되지 않음
    logged("작업") { println("실행") }
    later { println("나중에 실행") }.run()
    val saved = keep { println("보관된 람다") }
    saved()
}`,
          output: `검색 시작
찾음: 3
작업 시작
실행
작업 끝
나중에 실행
보관된 람다`,
          steps: [
            "logged는 inline이라 호출 지점에 println과 람다 본문이 복사됨",
            "find 안의 return은 펼쳐진 코드에서 find 자체를 종료",
            "그래서 \"검색 끝\"은 출력되지 않음",
            "crossinline task는 Runnable 안에서 호출되므로 non-local return이 금지됨",
            "noinline callback은 펼쳐지지 않고 함수 값으로 전달됨"
          ],
          pitfall: "inline은 람다를 받는 작은 함수에만 의미가 있다. 큰 함수를 inline하면 호출 지점마다 복사되어 바이트코드가 커진다. non-local return으로 빠져나가면 람다 호출 뒤의 정리 코드가 실행되지 않으므로, 반드시 실행돼야 하는 코드는 try-finally에 둔다.",
          practice: "직접 inline을 쓸 일은 측정, 로깅, 트랜잭션 래퍼나 reified 헬퍼 정도다. 표준 컬렉션 함수가 inline이라 for 문과 비용이 비슷하다는 점을 아는 것이 더 중요하다.",
          fill: `«inline» fun logged(label: String, block: () -> Unit) {
    println("$label 시작")
    block()
    println("$label 끝")
}

inline fun later(«crossinline» task: () -> Unit): Runnable =
    Runnable { task() }

inline fun keep(«noinline» callback: () -> Unit): () -> Unit =
    callback

fun find(items: List<Int>): String {
    logged("검색") {
        for (n in items) if (n > 2) «return» "찾음: $n"
    }
    return "없음"
}

fun main() {
    println(find(listOf(1, 2, 3)))
    logged("작업") { println("실행") }
    later { println("나중에 실행") }.run()
    val saved = keep { println("보관된 람다") }
    saved()
}`,
          quiz: [
            {
              q: "inline 함수에 넘긴 람다 안에서 라벨 없는 return을 쓰면?",
              options: [
                "바깥 함수가 종료된다",
                "람다만 종료된다",
                "항상 컴파일 오류가 난다"
              ],
              answer: 0,
              explain: "람다 본문이 바깥 함수 안에 펼쳐지므로 return이 바깥 함수를 끝낸다."
            },
            {
              q: "inline 함수에서 람다 매개변수를 변수에 저장하거나 다른 함수로 넘기려면 무엇을 붙이나?",
              options: [
                "noinline",
                "crossinline",
                "reified"
              ],
              answer: 0,
              explain: "펼쳐진 람다는 값으로 존재하지 않는다. noinline을 붙인 매개변수만 함수 객체로 남는다."
            },
            {
              q: "inline을 붙여도 이득이 거의 없는 함수는?",
              options: [
                "람다를 받지 않는 일반 함수",
                "람다를 받는 작은 유틸 함수",
                "reified 타입 매개변수가 필요한 함수"
              ],
              answer: 0,
              explain: "inline의 이득은 람다 객체를 없애는 데서 나온다. 일반 함수 호출은 JVM이 알아서 최적화한다."
            }
          ]
        },
        {
          id: "delegation",
          title: "by: 클래스 위임과 lazy, observable",
          level: "core",
          runnable: true,
          key: "by는 이 일을 저 객체가 대신한다는 뜻이다. 프로퍼티의 읽기와 쓰기를 맡기면 by lazy, 인터페이스 구현을 통째로 맡기면 클래스 위임이다.",
          syntax: "val value by lazy { ... } · Delegates.observable · class Impl(delegate: I) : I by delegate",
          why: "by는 구현이나 프로퍼티 접근을 다른 객체에 위임한다. lazy는 최초 접근 시 값을 계산한다. observable은 프로퍼티 변경 뒤 콜백을 호출한다. 클래스 위임은 인터페이스 메서드 구현을 지정한 객체로 전달하도록 컴파일러가 코드를 생성한다.",
          detail: [
            { h: "by의 두 가지 쓰임" },
            {
              table: {
                head: ["종류", "문법", "컴파일러가 하는 일"],
                rows: [
                  ["클래스 위임", "`class A(b: B) : I by b`", "I의 모든 메서드를 b로 넘기는 코드를 만든다"],
                  ["프로퍼티 위임", "`val x by delegate`", "x의 읽기와 쓰기를 delegate의 getValue, setValue 호출로 바꾼다"]
                ]
              }
            },
            { h: "표준 라이브러리의 프로퍼티 위임" },
            {
              table: {
                head: ["위임", "동작"],
                rows: [
                  ["`lazy { }`", "처음 읽을 때 계산하고 이후에는 저장된 값. val에만"],
                  ["`Delegates.observable(초기값) { prop, old, new -> }`", "값이 바뀐 뒤 콜백"],
                  ["`Delegates.vetoable(초기값) { prop, old, new -> 허용여부 }`", "false를 돌려주면 변경을 거부"],
                  ["`Delegates.notNull<Int>()`", "기본 타입에 쓰는 lateinit 대용"],
                  ["`by map`", "프로퍼티 이름을 키로 Map에서 읽기"],
                  ["`by this::other`", "다른 프로퍼티에 그대로 넘기기(이름을 바꿀 때 호환용)"]
                ]
              }
            },
            { h: "Android에서 보는 위임" },
            { p: "`by viewModels()`, `by activityViewModels()`, `by navArgs()`, `by remember { mutableStateOf(0) }`, `by preferencesDataStore(\"settings\")`, `by lazy { }`." },
            { h: "클래스 위임" },
            {
              lang: "kotlin",
              code: `class CountingSet<T>(
    private val inner: MutableSet<T> = mutableSetOf()
) : MutableSet<T> by inner {
    var addCount = 0
    override fun add(element: T): Boolean {     // 필요한 것만 재정의
        addCount++
        return inner.add(element)
    }
}`
            },
            {
              list: [
                "상속 없이 기존 구현을 재사용하는 방법이다. final 클래스에도 쓸 수 있다.",
                "인터페이스에만 쓸 수 있다. 클래스에는 `by`를 쓸 수 없다.",
                "상속과 다른 점: 위임받은 객체가 내부에서 자기 메서드를 부를 때는 재정의한 메서드가 불리지 않는다. 위 예에서 `addAll`은 `inner.addAll`로 넘어가므로 addCount가 늘지 않는다."
              ]
            }
          ],
          java: `class Service implements Logger {
    private final Logger logger;
    Service(Logger logger) { this.logger = logger; }
    public void log(String s) { logger.log(s); }
}`,
          kotlin: `import kotlin.properties.Delegates

interface Logger { fun log(s: String) }
class ConsoleLogger : Logger {
    override fun log(s: String) = println("LOG: $s")
}
// Logger의 모든 메서드를 logger에게 넘기는 코드를 컴파일러가 생성
class Service(logger: Logger) : Logger by logger {
    fun work() = log("작업 완료")
}

class Profile {
    val config: String by lazy {
        println("config 계산")
        "설정값"
    }
    var name: String by Delegates.observable("없음") { _, old, new ->
        println("$old -> $new")
    }
}

fun main() {
    Service(ConsoleLogger()).work()
    val profile = Profile()
    println(profile.config)
    println(profile.config)
    profile.name = "Kim"
    profile.name = "Lee"
}`,
          output: `LOG: 작업 완료
config 계산
설정값
설정값
없음 -> Kim
Kim -> Lee`,
          steps: [
            "Service는 log를 직접 구현하지 않고 logger에 위임",
            "config에 처음 접근하면 lazy 블록이 실행되고 결과가 저장됨",
            "두 번째 접근은 저장된 값을 반환",
            "name에 대입할 때마다 observable 콜백이 이전 값과 새 값을 받음"
          ],
          pitfall: "lazy 기본 모드는 JVM에서 동기화되지만 내부 값의 스레드 안전까지 보장하지 않는다. observable은 상태 스트림과 다르다.",
          practice: "ViewModel의 지연 생성과 간단한 인터페이스 구현 위임에 활용한다.",
          fill: `import kotlin.properties.Delegates

interface Logger { fun log(s: String) }
class ConsoleLogger : Logger {
    override fun log(s: String) = println("LOG: $s")
}

class Service(logger: Logger) : «Logger by logger» {
    fun work() = log("작업 완료")
}

class Profile {
    val config: String by «lazy» {
        println("config 계산")
        "설정값"
    }
    var name: String by Delegates.«observable»("없음") { _, old, new ->
        println("$old -> $new")
    }
}

fun main() {
    Service(ConsoleLogger()).work()
    val profile = Profile()
    println(profile.config)
    println(profile.config)
    profile.name = "Kim"
    profile.name = "Lee"
}`,
          quiz: [
            {
              q: "by lazy는 매 접근마다 값을 다시 계산하는가?",
              options: [
                "예",
                "아니오",
                "val이면 한 번, var이면 매번 계산한다"
              ],
              answer: 1,
              explain: "성공적으로 초기화된 결과를 저장하고 이후 재사용한다."
            },
            {
              q: "class Service(logger: Logger) : Logger by logger 는 Java의 무엇을 대체하는가?",
              options: [
                "메서드를 필드에 전달하는 래퍼",
                "구현체를 그대로 상속하는 클래스",
                "리플렉션으로 만든 프록시 객체"
              ],
              answer: 0,
              explain: "컴파일러가 인터페이스의 각 메서드를 logger에 전달하는 코드를 만들어 준다. 필요한 메서드만 override하면 데코레이터가 된다."
            },
            {
              q: "출력은?",
              options: [
                "시작 계산 2",
                "계산 시작 2",
                "시작 계산 계산 2"
              ],
              answer: 0,
              explain: "처음 읽을 때 한 번만 계산하고 두 번째부터는 저장된 값을 쓴다.",
              code: `val x by lazy {
    print("계산 ")
    1
}
print("시작 ")
println(x + x)`
            }
          ]
        },
        {
          id: "custom-delegate",
          title: "위임 프로퍼티 직접 만들기",
          level: "deep",
          runnable: true,
          key: "by 오른쪽 객체는 getValue(필요하면 setValue) 함수만 있으면 된다. by viewModels(), by remember, by preferencesDataStore가 전부 이 규약이다.",
          syntax: "operator fun getValue(thisRef: Any?, property: KProperty<*>): T · operator fun setValue(...) · val x by map",
          why: "val x by d 라고 쓰면 컴파일러는 x를 읽을 때 d.getValue(this, ::x)를, 쓸 때 d.setValue(this, ::x, 값)을 호출하도록 바꾼다. thisRef는 프로퍼티를 가진 객체, property는 프로퍼티의 이름 같은 메타데이터다. 따라서 이 두 연산자 함수를 가진 객체는 무엇이든 위임 대상이 될 수 있다. 표준 라이브러리가 Map에 대한 getValue를 제공하므로 by map으로 프로퍼티 이름을 키로 삼아 값을 읽을 수 있다.",
          detail: [
            { h: "규약" },
            {
              lang: "kotlin",
              code: `operator fun getValue(thisRef: Owner?, property: KProperty<*>): T
operator fun setValue(thisRef: Owner?, property: KProperty<*>, value: T)`
            },
            {
              table: {
                head: ["매개변수", "내용"],
                rows: [
                  ["`thisRef`", "프로퍼티를 가진 객체. 타입을 좁혀 쓸 수 있는 곳을 제한할 수 있다(`thisRef: Fragment`)"],
                  ["`property`", "프로퍼티의 메타데이터. `property.name`으로 이름을 얻는다"],
                  ["`value`", "대입하려는 값"]
                ]
              }
            },
            {
              list: [
                "인터페이스로 구현해도 된다: `ReadOnlyProperty<Owner, T>`, `ReadWriteProperty<Owner, T>`",
                "함수 안의 지역 변수에도 쓸 수 있다: `val config by lazy { load() }`"
              ]
            },
            { h: "컴파일 결과로 이해하기" },
            {
              lang: "kotlin",
              code: `class Form {
    var email: String by Trimmed()
}
// 위 코드는 대략 아래처럼 바뀐다
class Form {
    private val email$delegate = Trimmed()
    var email: String
        get() = email$delegate.getValue(this, ::email)
        set(value) = email$delegate.setValue(this, ::email, value)
}`
            },
            { h: "직접 만들 만한 것" },
            {
              table: {
                head: ["위임", "사용 모습"],
                rows: [
                  ["SharedPreferences 값", "`var token: String by prefs.string(\"token\")`"],
                  ["Fragment 인자", "`val photoId: Long by argument(\"photoId\")`"],
                  ["값 검증·정리", "`var email: String by Trimmed()`"],
                  ["변경 기록", "`var state by logged(initial)`"]
                ]
              }
            },
            {
              list: [
                "같은 getter/setter 코드가 여러 프로퍼티에 반복될 때 위임으로 뽑는다. 한두 군데면 커스텀 접근자로 충분하다."
              ]
            }
          ],
          java: `// 대응 문법이 없어 getter/setter마다 같은 코드를 반복한다.
class Form {
    private String email = "";
    public String getEmail() { return email; }
    public void setEmail(String v) {
        System.out.println("email 변경");
        this.email = v.trim();
    }
    // nickname에도 같은 코드를 다시 작성
}`,
          kotlin: `import kotlin.reflect.KProperty

class Trimmed(private var value: String = "") {
    operator fun getValue(thisRef: Any?, property: KProperty<*>): String = value
    operator fun setValue(thisRef: Any?, property: KProperty<*>, newValue: String) {
        println("\${property.name} 변경")
        value = newValue.trim()
    }
}

class Form {
    var email: String by Trimmed()
    var nickname: String by Trimmed("guest")
}

class Config(map: Map<String, Any?>) {
    val host: String by map       // 키 "host"의 값을 읽음
    val port: Int by map
}

fun main() {
    val form = Form()
    form.email = "  a@b.c  "
    println("[\${form.email}] \${form.nickname}")
    val config = Config(mapOf("host" to "localhost", "port" to 8080))
    println("\${config.host}:\${config.port}")
}`,
          output: `email 변경
[a@b.c] guest
localhost:8080`,
          steps: [
            "form.email = \"...\" 대입이 Trimmed.setValue 호출로 바뀜",
            "property.name으로 프로퍼티 이름 \"email\"이 전달됨",
            "form.email 읽기는 getValue 호출",
            "by map은 프로퍼티 이름을 키로 Map에서 값을 꺼냄"
          ],
          pitfall: "by map은 키가 없으면 NoSuchElementException, 타입이 다르면 ClassCastException이 접근하는 순간에 난다. 위임 객체는 프로퍼티마다 하나씩 만들어지므로 프로퍼티가 아주 많은 클래스에서는 메모리 비용을 따져 본다.",
          practice: "private val viewModel: MainViewModel by viewModels(), private val args: DetailFragmentArgs by navArgs(), var count by remember { mutableStateOf(0) } 를 읽을 때 오른쪽 객체의 getValue와 setValue가 호출된다고 이해하면 된다.",
          fill: `import kotlin.reflect.KProperty

class Trimmed(private var value: String = "") {
    «operator fun getValue»(thisRef: Any?, property: KProperty<*>): String = value
    «operator fun setValue»(thisRef: Any?, property: KProperty<*>, newValue: String) {
        println("\${property.name} 변경")
        value = newValue.trim()
    }
}

class Form {
    var email: String «by» Trimmed()
    var nickname: String by Trimmed("guest")
}

class Config(map: Map<String, Any?>) {
    val host: String «by map»
    val port: Int by map
}

fun main() {
    val form = Form()
    form.email = "  a@b.c  "
    println("[\${form.email}] \${form.nickname}")
    val config = Config(mapOf("host" to "localhost", "port" to 8080))
    println("\${config.host}:\${config.port}")
}`,
          quiz: [
            {
              q: "val x by d 에서 x를 읽을 때 실제로 호출되는 것은?",
              options: [
                "d.getValue(...)",
                "d.get()",
                "d.invoke()"
              ],
              answer: 0,
              explain: "컴파일러가 프로퍼티 접근을 위임 객체의 getValue 호출로 바꾼다."
            },
            {
              q: "var 프로퍼티를 위임하려면 위임 객체에 무엇이 있어야 하나?",
              options: [
                "getValue와 setValue",
                "getValue만",
                "equals와 hashCode"
              ],
              answer: 0,
              explain: "val은 읽기만 하므로 getValue만, var는 쓰기도 하므로 setValue까지 필요하다."
            }
          ]
        }
      ],
      project: {
        task: "Logger 구현을 다른 Logger에 위임하는 클래스를 만들고 lazy 초기화 시점을 확인하세요.",
        solution: `interface Logger { fun log(s: String) }
class RealLogger : Logger {
    override fun log(s: String) = println(s)
}
class Service(logger: Logger) : Logger by logger
val config by lazy { println("init"); "value" }`
      },
      interview: "inline의 장점과 코드 크기 증가 가능성, reified의 제약을 설명하세요."
    },
    {
      id: "exceptions-jvm",
      title: "예외, 연산자, Java 상호운용",
      desc: "예외를 값으로 다루는 방법, 연산자 규약, 그리고 Java와 Kotlin을 한 프로젝트에서 섞어 쓸 때의 규칙을 다룹니다.",
      topics: [
        {
          id: "try-expression",
          title: "try Expression, catch, finally, throw",
          level: "core",
          runnable: true,
          key: "try도 값을 내는 식이다. checked exception이 없어서 throws 선언과 강제 catch가 사라진다. 대신 어떤 예외가 나는지는 문서로 확인해야 한다.",
          syntax: "val n = try { ... } catch (e: Exception) { ... } finally { ... }",
          why: "try도 표현식으로 사용할 수 있다. 정상 실행된 try 또는 예외 처리된 catch 블록의 마지막 표현식이 결과다. finally는 정리 작업을 수행하며 결과값을 결정하지 않는다. Kotlin은 Java처럼 checked exception의 선언과 처리를 강제하지 않는다.",
          detail: [
            { h: "예외 문법과 Java 대응" },
            {
              table: {
                head: ["Java", "Kotlin"],
                rows: [
                  ["`throw new E()`", "`throw E()`"],
                  ["`try { } catch (E e) { } finally { }`", "`try { } catch (e: E) { } finally { }`. 값을 내는 식이다"],
                  ["`catch (A | B e)`", "없다. 공통 상위 타입으로 잡고 `when (e) { is A, is B -> }`"],
                  ["`try (resource) { }`", "없다. `resource.use { }`"],
                  ["`throws IOException`", "없다. Java에서 부르는 함수에는 `@Throws(IOException::class)`"]
                ]
              }
            },
            {
              list: [
                "예외 클래스는 Java의 것을 그대로 쓴다. `IllegalArgumentException`, `IllegalStateException`, `IOException` 등.",
                "`throw`는 식이고 타입은 Nothing이다. 그래서 `val x = a ?: throw E()`가 된다."
              ]
            },
            { h: "checked exception이 없다" },
            {
              list: [
                "Java에서 반드시 catch해야 했던 IOException, SQLException도 강제되지 않는다.",
                "어떤 예외가 나는지는 함수의 문서(KDoc, Javadoc)로 확인해야 한다.",
                "원칙: 복구할 수 있는 곳에서만 잡는다. 화면 계층(ViewModel)에서 한 번 잡아 오류 상태로 바꾸는 것이 보통이다."
              ]
            },
            { h: "실패를 표현하는 세 가지 방법" },
            {
              table: {
                head: ["상황", "방법", "예"],
                rows: [
                  ["프로그래밍 오류(잘못된 인자, 있을 수 없는 상태)", "예외", "`require`, `check`"],
                  ["실패가 흔한 조회와 변환", "null 반환", "`toIntOrNull()`, `firstOrNull()`, `find { }`"],
                  ["실패한 이유가 필요한 작업", "결과 타입", "`Result<T>`, sealed 타입"]
                ]
              }
            },
            {
              list: [
                "표준 라이브러리는 짝을 제공한다: `toInt()`와 `toIntOrNull()`, `first()`와 `firstOrNull()`, `single()`과 `singleOrNull()`, `getValue(k)`와 `get(k)`."
              ]
            },
            { h: "주의할 점" },
            {
              list: [
                "`catch (e: Exception)`으로 전부 잡아 무시하지 않는다. 최소한 로그를 남긴다.",
                "코루틴 안에서 Exception을 잡으면 취소 신호(CancellationException)도 잡힌다. 다시 던져야 한다.",
                "`catch (e: Throwable)`은 OutOfMemoryError 같은 Error까지 잡는다.",
                "finally 안에서 return하면 원래 결과나 예외가 사라진다."
              ]
            }
          ],
          java: `int number;
try {
    number = Integer.parseInt("abc");
} catch (NumberFormatException e) {
    number = 0;
} finally {
    System.out.println("완료");
}`,
          kotlin: `import java.io.IOException

fun parse(text: String): Int = try {
    text.toInt()
} catch (e: NumberFormatException) {
    -1
} finally {
    println("parse($text) 종료")     // 결과값에는 영향 없음
}

fun download(): String = throw IOException("네트워크 오류")   // throws 선언 불필요

fun main() {
    println(parse("42"))
    println(parse("abc"))
    val text = try { download() } catch (e: IOException) { "실패: \${e.message}" }
    println(text)
}`,
          output: `parse(42) 종료
42
parse(abc) 종료
-1
실패: 네트워크 오류`,
          steps: [
            "try 블록이 성공하면 그 마지막 식이 결과",
            "예외가 나면 일치하는 catch 블록의 마지막 식이 결과",
            "finally는 항상 실행되지만 결과값을 바꾸지 않음",
            "IOException을 던지는 함수도 throws 선언이나 강제 catch가 없음"
          ],
          pitfall: "finally에서 return 또는 새 예외를 발생시키면 기존 결과나 예외를 가릴 수 있다. 무조건 Exception 전체를 삼키지 않는다.",
          practice: "API 파싱이나 파일 읽기 실패 시 명확한 오류 상태로 변환한다.",
          fill: `import java.io.IOException

fun parse(text: String): Int = «try» {
    text.toInt()
} «catch (e: NumberFormatException)» {
    -1
} «finally» {
    println("parse($text) 종료")
}

fun download(): String = throw IOException("네트워크 오류")

fun main() {
    println(parse("42"))
    println(parse("abc"))
    val text = try { download() } catch (e: IOException) { "실패: \${e.message}" }
    println(text)
}`,
          quiz: [
            {
              q: "try-catch 표현식에서 일반 finally의 마지막 값은 결과값인가?",
              options: [
                "예",
                "아니오",
                "catch가 없을 때만 결과값이 된다"
              ],
              answer: 1,
              explain: "결과는 try 또는 catch 블록에서 결정된다."
            },
            {
              q: "IOException을 던질 수 있는 함수를 try-catch 없이 호출하면?",
              options: [
                "그대로 컴파일된다",
                "throws를 선언해야 컴파일된다",
                "컴파일러가 자동으로 catch를 추가한다"
              ],
              answer: 0,
              explain: "예외 처리는 선택이다. 그래서 어디서 잡을지를 직접 설계해야 한다."
            },
            {
              q: "출력 순서는?",
              options: [
                "끝, 1",
                "1, 끝",
                "1"
              ],
              answer: 0,
              explain: "return의 값이 정해진 뒤 finally가 실행되고, 그다음에 호출한 곳으로 돌아간다.",
              code: `fun f(): Int {
    try {
        return 1
    } finally {
        println("끝")
    }
}

fun main() { println(f()) }`
            }
          ]
        },
        {
          id: "result-use",
          title: "runCatching, Result, use",
          level: "core",
          runnable: true,
          key: "try-with-resources는 use { } 다. 성공과 실패를 값으로 다루려면 runCatching과 Result를 쓴다.",
          syntax: "resource.use { ... } · runCatching { ... } · getOrNull() · getOrDefault(값) · onSuccess { } · onFailure { } · fold",
          why: "use는 Closeable과 AutoCloseable의 확장 함수로, 블록이 정상 종료하든 예외로 끝나든 close()를 호출한다. Kotlin에는 try-with-resources 문법이 따로 없다. runCatching은 블록을 실행해 성공하면 Result.success(값), 예외가 나면 Result.failure(예외)를 돌려준다. Result는 getOrNull, getOrDefault, getOrElse, map, fold, onSuccess, onFailure로 처리한다. 예외를 호출 스택으로 던지는 대신 값으로 전달할 수 있어 계층 경계에서 쓰기 좋다.",
          detail: [
            { h: "Result의 함수" },
            {
              table: {
                head: ["함수", "성공일 때", "실패일 때"],
                rows: [
                  ["`getOrNull()`", "값", "null"],
                  ["`getOrDefault(d)`", "값", "d"],
                  ["`getOrElse { e -> }`", "값", "람다의 결과"],
                  ["`getOrThrow()`", "값", "예외를 던진다"],
                  ["`exceptionOrNull()`", "null", "예외"],
                  ["`map { }`", "값을 변환", "그대로"],
                  ["`recover { e -> }`", "그대로", "값으로 바꿔 성공으로"],
                  ["`onSuccess { }`, `onFailure { }`", "블록 실행 후 Result를 그대로 반환", "같음"],
                  ["`fold(onSuccess, onFailure)`", "두 경우를 하나의 값으로", "같음"]
                ]
              }
            },
            {
              list: [
                "직접 만들 때: `Result.success(value)`, `Result.failure(exception)`",
                "상태 확인: `isSuccess`, `isFailure`"
              ]
            },
            { h: "Result와 직접 만든 sealed 타입" },
            {
              table: {
                head: ["항목", "`Result<T>`", "sealed 결과 타입"],
                rows: [
                  ["실패의 표현", "항상 Throwable", "원하는 종류와 데이터"],
                  ["처리", "`fold`, `getOrElse`", "`when`으로 빠짐없이"],
                  ["맞는 곳", "계층 사이의 단순한 성공/실패", "실패 종류에 따라 화면이 달라질 때"]
                ]
              }
            },
            { h: "use" },
            {
              list: [
                "`Closeable`과 `AutoCloseable`의 확장 함수다. 블록의 결과를 돌려준다.",
                "블록이 예외로 끝나도 close를 호출한다. close에서 난 예외는 원래 예외에 덧붙는다.",
                "자원이 둘이면 중첩한다: `input.use { i -> output.use { o -> i.copyTo(o) } }`",
                "대상: InputStream, OutputStream, Reader, Writer, Cursor, Socket, ZipFile, OkHttp의 Response"
              ]
            },
            { h: "파일을 읽는 짧은 방법" },
            {
              table: {
                head: ["코드", "동작"],
                rows: [
                  ["`file.readText()`", "전체를 문자열로. 작은 파일만"],
                  ["`file.readLines()`", "줄 리스트로"],
                  ["`file.forEachLine { }`", "한 줄씩 처리"],
                  ["`file.useLines { lines -> }`", "줄 Sequence. 끝나면 닫는다"],
                  ["`file.bufferedReader().use { }`", "직접 제어"],
                  ["`file.writeText(text)`, `file.appendText(text)`", "쓰기"]
                ]
              }
            }
          ],
          java: `try (Connection conn = new Connection("db")) {
    String data = conn.query();
}   // 자동으로 close()

// 결과를 값으로 다루려면 Optional이나 직접 만든 Result 클래스가 필요하다.
Integer port;
try {
    port = Integer.parseInt(text);
} catch (NumberFormatException e) {
    port = null;
}`,
          kotlin: `class Connection(private val name: String) : AutoCloseable {
    fun query() = "$name 결과"
    override fun close() = println("$name 닫힘")
}

fun parsePort(text: String): Result<Int> = runCatching {
    val port = text.toInt()
    require(port in 1..65535) { "범위 밖: $port" }
    port
}

fun main() {
    val data = Connection("db").use { it.query() }   // 블록이 끝나면 close
    println(data)

    println(parsePort("8080").getOrNull())
    println(parsePort("abc").getOrDefault(80))
    parsePort("99999")
        .onSuccess { println("포트 $it") }
        .onFailure { println("실패: \${it.message}") }
    val message = parsePort("443").fold(
        onSuccess = { "OK $it" },
        onFailure = { "ERR" }
    )
    println(message)
}`,
          output: `db 닫힘
db 결과
8080
80
실패: 범위 밖: 99999
OK 443`,
          steps: [
            "use가 블록을 실행한 뒤 finally에서 close를 호출",
            "runCatching이 블록의 예외를 잡아 Result.failure로 포장",
            "getOrNull과 getOrDefault로 실패를 기본값으로 대체",
            "onFailure는 실패일 때만 실행되고 Result를 그대로 반환",
            "fold는 두 경우를 하나의 값으로 합침"
          ],
          pitfall: "runCatching은 Throwable 전부를 잡는다. 코루틴 안에서 쓰면 CancellationException까지 삼켜 취소가 전파되지 않는다. suspend 코드에서는 try-catch로 필요한 예외만 잡거나, 잡은 뒤 CancellationException은 다시 던진다.",
          practice: "contentResolver.openInputStream(uri)?.use { it.readBytes() } 나 cursor.use { ... } 처럼 스트림과 Cursor는 항상 use로 감싼다. Repository가 Result<T>를 반환하고 ViewModel이 fold로 UiState를 만드는 구조가 흔하다.",
          fill: `class Connection(private val name: String) : AutoCloseable {
    fun query() = "$name 결과"
    override fun close() = println("$name 닫힘")
}

fun parsePort(text: String): Result<Int> = «runCatching» {
    val port = text.toInt()
    require(port in 1..65535) { "범위 밖: $port" }
    port
}

fun main() {
    val data = Connection("db").«use» { it.query() }
    println(data)

    println(parsePort("8080").getOrNull())
    println(parsePort("abc").«getOrDefault»(80))
    parsePort("99999")
        .onSuccess { println("포트 $it") }
        .onFailure { println("실패: \${it.message}") }
    val message = parsePort("443").«fold»(
        onSuccess = { "OK $it" },
        onFailure = { "ERR" }
    )
    println(message)
}`,
          quiz: [
            {
              q: "Java의 try-with-resources에 해당하는 Kotlin 코드는?",
              options: [
                "resource.use { ... }",
                "try (resource) { ... }",
                "resource.apply { close() }"
              ],
              answer: 0,
              explain: "use는 블록 실행 후 예외 여부와 상관없이 close()를 호출한다."
            },
            {
              q: "runCatching { \"x\".toInt() }.getOrDefault(0) 의 결과는?",
              options: [
                "0",
                "NumberFormatException이 발생한다",
                "null"
              ],
              answer: 0,
              explain: "예외가 Result.failure에 담기고 getOrDefault가 기본값 0을 돌려준다."
            },
            {
              q: "코루틴 안에서 runCatching을 조심해야 하는 이유는?",
              options: [
                "취소 신호까지 잡아 버려서",
                "suspend 함수를 호출할 수 없어서",
                "실행하는 동안 메인 스레드를 막아서"
              ],
              answer: 0,
              explain: "취소는 예외로 전달된다. 모든 Throwable을 잡으면 코루틴이 취소된 줄 모르고 계속 실행된다."
            }
          ]
        },
        {
          id: "operators",
          title: "연산자 오버로딩과 비교",
          level: "core",
          runnable: true,
          key: "Kotlin의 연산자는 정해진 이름의 함수 호출이다. a + b는 a.plus(b), a[i]는 a.get(i), a < b는 a.compareTo(b) < 0, a == b는 a.equals(b)다.",
          syntax: "operator fun plus · get · contains · invoke · compareTo · == (equals) · === · compareBy · sortedWith",
          why: "Kotlin은 연산자 기호마다 대응하는 함수 이름을 정해 두었다. 그 이름의 함수에 operator를 붙이면 기호로 호출할 수 있다. 새로운 기호를 만들 수는 없다. Comparable<T>를 구현하면 <, >, <=, >=를 쓸 수 있다. ==는 null을 안전하게 처리한 equals 호출이고, ===는 참조가 같은지 비교한다. Java에서 문자열을 ==로 비교하면 버그였지만 Kotlin에서는 ==가 올바른 내용 비교다.",
          detail: [
            { h: "연산자와 함수 대응표" },
            {
              table: {
                head: ["식", "호출되는 함수"],
                rows: [
                  ["`a + b`, `a - b`, `a * b`, `a / b`, `a % b`", "`plus`, `minus`, `times`, `div`, `rem`"],
                  ["`a += b`", "`plusAssign`. 없으면 `a = a.plus(b)`"],
                  ["`-a`, `+a`, `!a`", "`unaryMinus`, `unaryPlus`, `not`"],
                  ["`a++`, `a--`", "`inc`, `dec`"],
                  ["`a == b`, `a != b`", "`equals`"],
                  ["`a > b`, `a < b`, `a >= b`, `a <= b`", "`compareTo`"],
                  ["`a[i]`, `a[i] = v`", "`get`, `set`"],
                  ["`a in b`, `a !in b`", "`b.contains(a)`"],
                  ["`a..b`, `a..<b`", "`rangeTo`, `rangeUntil`"],
                  ["`a()`", "`invoke`"],
                  ["`for (x in a)`", "`iterator()`"],
                  ["`val (x, y) = a`", "`component1()`, `component2()`"],
                  ["`val p by d`", "`getValue`, `setValue`"]
                ]
              }
            },
            {
              list: [
                "오버로딩할 수 없는 것: `===`, `&&`, `||`, `?:`, `?.`, `!!`, `=`",
                "`and`, `or`, `shl` 등은 연산자가 아니라 infix 함수다."
              ]
            },
            { h: "같음과 순서" },
            {
              table: {
                head: ["연산", "의미", "Java"],
                rows: [
                  ["`a == b`", "값이 같은가. null이어도 안전하다", "`Objects.equals(a, b)`"],
                  ["`a === b`", "같은 객체인가", "`a == b`"],
                  ["`a < b`", "순서. `Comparable`을 구현하거나 `operator fun compareTo`가 있어야 한다", "`a.compareTo(b) < 0`"]
                ]
              }
            },
            {
              list: [
                "equals를 재정의하면 hashCode도 재정의해야 한다. data class는 둘 다 만들어 준다.",
                "일반 class는 equals를 재정의하지 않으면 `==`도 같은 객체인지를 본다."
              ]
            },
            { h: "Comparator를 만드는 함수" },
            {
              table: {
                head: ["함수", "용도"],
                rows: [
                  ["`compareBy { it.age }`", "키 하나"],
                  ["`compareBy({ it.age }, { it.name })`", "키 여러 개"],
                  ["`compareByDescending { it.age }`", "내림차순"],
                  ["`.thenBy { }`, `.thenByDescending { }`", "다음 기준 덧붙이기"],
                  ["`.reversed()`", "뒤집기"],
                  ["`nullsFirst()`, `nullsLast()`", "null 위치 지정"]
                ]
              }
            },
            { h: "표준 라이브러리가 제공하는 연산자 사용" },
            {
              list: [
                "컬렉션: `list + item`, `list - item`, `map + (k to v)`, `x in set`, `map[k] = v`",
                "Java 타입: `BigDecimal`과 `BigInteger`에 `+`, `-`, `*`, `/`를, `Comparable`을 구현한 날짜 타입에 `<`, `>`를 쓸 수 있다.",
                "문자열: `\"a\" + \"b\"`, `'a' in \"abc\"`, `\"abc\"[0]`"
              ]
            }
          ],
          java: `// 연산자 오버로딩이 없어 메서드로 호출한다.
Money sum = a.plus(b.times(2));
boolean bigger = a.compareTo(b) > 0;
boolean same = a.equals(new Money(1000));   // == 는 참조 비교
BigDecimal total = price.add(tax);          // Kotlin: price + tax
users.sort(Comparator.comparing(User::getAge).thenComparing(User::getName));`,
          kotlin: `data class Money(val amount: Int) : Comparable<Money> {
    operator fun plus(other: Money) = Money(amount + other.amount)
    operator fun times(n: Int) = Money(amount * n)
    override fun compareTo(other: Money) = amount.compareTo(other.amount)
}

class Grid(private val cells: List<List<Int>>) {
    operator fun get(row: Int, col: Int) = cells[row][col]
    operator fun contains(value: Int) = cells.any { value in it }
}

fun main() {
    val a = Money(1000)
    val b = Money(500)
    println(a + b * 2)              // plus, times
    println(a > b)                  // compareTo
    println(a == Money(1000))       // equals
    println(a === Money(1000))      // 참조 비교
    val grid = Grid(listOf(listOf(1, 2), listOf(3, 4)))
    println(grid[1, 0])             // get(1, 0)
    println(4 in grid)              // contains(4)
    val part = "tlin"
    println("ko" + part == "kotlin")   // 문자열도 ==로 내용 비교
    val users = listOf("Lee" to 30, "Kim" to 30, "Park" to 20)
    println(users.sortedWith(compareBy({ it.second }, { it.first })))
}`,
          output: `Money(amount=2000)
true
true
false
3
true
true
[(Park, 20), (Kim, 30), (Lee, 30)]`,
          steps: [
            "a + b * 2는 a.plus(b.times(2))로 컴파일",
            "a > b는 a.compareTo(b) > 0",
            "==는 data class가 만든 equals로 값을 비교",
            "grid[1, 0]은 get(1, 0), 4 in grid는 contains(4)",
            "compareBy는 여러 기준을 순서대로 적용하는 Comparator를 생성"
          ],
          pitfall: "의미가 분명하지 않은 연산자 오버로딩은 코드를 읽기 어렵게 만든다. 금액, 벡터, 기간처럼 수학적 의미가 있는 타입에만 쓴다. data class가 아닌 일반 클래스는 equals를 재정의하지 않으면 ==도 참조 비교가 된다.",
          practice: "Java의 BigDecimal과 Duration, Compose의 Dp와 Offset은 Kotlin에서 +, -, *, 비교 연산자로 쓸 수 있다. map[key], key in map, list[0] 도 같은 규약이다.",
          fill: `data class Money(val amount: Int) : Comparable<Money> {
    «operator fun plus»(other: Money) = Money(amount + other.amount)
    operator fun times(n: Int) = Money(amount * n)
    override fun «compareTo»(other: Money) = amount.compareTo(other.amount)
}

class Grid(private val cells: List<List<Int>>) {
    operator fun get(row: Int, col: Int) = cells[row][col]
    «operator fun contains»(value: Int) = cells.any { value in it }
}

fun main() {
    val a = Money(1000)
    val b = Money(500)
    println(a + b * 2)
    println(a > b)
    println(a == Money(1000))
    println(a «===» Money(1000))
    val grid = Grid(listOf(listOf(1, 2), listOf(3, 4)))
    println(grid[1, 0])
    println(4 in grid)
    val part = "tlin"
    println("ko" + part == "kotlin")
    val users = listOf("Lee" to 30, "Kim" to 30, "Park" to 20)
    println(users.sortedWith(«compareBy»({ it.second }, { it.first })))
}`,
          quiz: [
            {
              q: "Kotlin에서 두 String의 내용이 같은지 비교하는 방법은?",
              options: [
                "a == b",
                "a === b",
                "a.equals(b)로만 가능하다"
              ],
              answer: 0,
              explain: "==는 equals 호출로 컴파일된다. ===가 Java의 ==(참조 비교)에 해당한다."
            },
            {
              q: "a[i] = v 가 호출하는 함수는?",
              options: [
                "a.set(i, v)",
                "a.get(i)",
                "a.put(v)"
              ],
              answer: 0,
              explain: "인덱스 읽기는 get, 인덱스 대입은 set 규약이다."
            },
            {
              q: "operator fun invoke()를 가진 객체 f를 호출하는 방법은?",
              options: [
                "f()",
                "f.call()",
                "invoke f"
              ],
              answer: 0,
              explain: "invoke 규약이 있으면 객체를 함수처럼 괄호로 호출할 수 있다. UseCase 클래스에서 자주 쓴다."
            },
            {
              q: "출력은?",
              options: [
                "true false",
                "true true",
                "false false"
              ],
              answer: 0,
              explain: "==는 equals로 내용을, ===는 같은 객체인지를 비교한다. Pair는 data class다.",
              code: `val a = 1 to 2
val b = 1 to 2
println("\${a == b} \${a === b}")`
            }
          ]
        },
        {
          id: "jvm-annotations",
          title: "Java에서 호출하기 좋게: @Jvm 어노테이션",
          level: "deep",
          runnable: true,
          key: "Java 코드가 Kotlin을 부를 때 어색한 부분(Companion, 기본 인자, getter, 예외)을 @Jvm 어노테이션으로 Java 관례에 맞춘다.",
          syntax: "@JvmStatic · @JvmOverloads · @JvmField · @Throws · @file:JvmName · const val",
          why: "@는 어노테이션으로 컴파일러나 도구에 메타데이터를 전달한다. @JvmStatic은 companion/object 멤버의 static 브리지를, @JvmOverloads는 기본 인자에 대한 Java 호출용 오버로드를 생성한다. @JvmField는 프로퍼티를 JVM 필드로 노출할 수 있게 한다. @Throws는 Java 호출 시 checked exception 선언 정보를 제공한다. package는 이름 공간, import는 다른 이름 공간의 선언에 접근하는 문법이다.",
          detail: [
            { h: "Java에 보이는 모습을 바꾸는 어노테이션" },
            {
              table: {
                head: ["어노테이션", "붙는 곳", "효과"],
                rows: [
                  ["`@JvmStatic`", "object나 companion의 멤버", "`Obj.INSTANCE.f()` 대신 `Obj.f()`"],
                  ["`@JvmField`", "프로퍼티", "getter 대신 public 필드"],
                  ["`@JvmOverloads`", "기본 인자가 있는 함수와 생성자", "뒤쪽 인자부터 생략한 오버로드 생성"],
                  ["`@JvmName(\"x\")`", "함수, 접근자", "JVM 메서드 이름 변경"],
                  ["`@file:JvmName(\"Utils\")`", "파일 첫 줄", "최상위 함수의 클래스 이름을 `UtilsKt`에서 `Utils`로"],
                  ["`@Throws(E::class)`", "함수", "메서드에 `throws E` 선언 추가"],
                  ["`@JvmSuppressWildcards`", "제네릭 타입", "`List<? extends T>` 대신 `List<T>`로 생성(Dagger에서 자주 필요)"],
                  ["`@JvmInline`", "value class", "value class 선언에 필수"],
                  ["`@Volatile`, `@Synchronized`, `@Transient`", "프로퍼티, 함수", "Java의 volatile, synchronized, transient"]
                ]
              }
            },
            { h: "어노테이션을 붙일 대상 지정" },
            { p: "Kotlin 프로퍼티 하나는 JVM에서 필드, getter, setter, 생성자 매개변수로 나뉜다. 어노테이션이 어디에 붙을지 접두사로 정한다." },
            {
              table: {
                head: ["접두사", "붙는 곳", "예"],
                rows: [
                  ["`@field:`", "필드", "`@field:SerializedName(\"user_id\") val userId: Long`"],
                  ["`@get:`", "getter", "`@get:Rule val rule = MainDispatcherRule()`"],
                  ["`@set:`", "setter", "`@set:Inject var repo: Repo`"],
                  ["`@param:`", "생성자 매개변수", "`@param:Json(name = \"id\") val id: Long`"],
                  ["`@file:`", "파일", "`@file:JvmName(\"Strings\")`"],
                  ["`@all:`", "매개변수, 프로퍼티, 필드, getter, setter 중 해당하는 곳 전부(Kotlin 2.4부터)", "`@all:Email val email: String`"]
                ]
              }
            },
            {
              list: [
                "접두사를 쓰지 않으면 생성자 매개변수와, 프로퍼티(불가능하면 필드)에 붙는다. Kotlin 2.4 전에는 매개변수에만 붙었으므로 필드에 필요한 어노테이션은 `@field:`로 적어 두는 편이 안전하다."
              ]
            },
            { h: "Kotlin 선언이 Java에서 보이는 모습" },
            {
              table: {
                head: ["Kotlin", "Java"],
                rows: [
                  ["Foo.kt의 최상위 `fun f()`", "`FooKt.f()`"],
                  ["`val x` / `var x`", "`getX()` / `getX()`, `setX()`"],
                  ["`val isOk: Boolean`", "`isOk()`"],
                  ["`object A`", "`A.INSTANCE`"],
                  ["companion object의 멤버", "`A.Companion.f()`"],
                  ["`fun f(a: Int = 0)`", "`f(int)` 하나뿐. 기본값을 쓸 수 없다"],
                  ["`fun String.f()`", "`FooKt.f(String)`"],
                  ["`internal fun f()`", "public이고 이름이 바뀐다"],
                  ["`suspend fun f(): T`", "`f(Continuation<T>)`"],
                  ["`(A) -> B` 타입", "`Function1<A, B>`"],
                  ["`Unit` 반환", "`void`"]
                ]
              }
            }
          ],
          java: `// Java에서 호출
Config c1 = Config.create();          // @JvmStatic + @JvmOverloads
Config c2 = Config.create("prod");
String name = c2.name;                // @JvmField
int v = Config.VERSION;               // const val
try {
    FileKt.load("");                  // 최상위 함수는 '파일명Kt' 클래스에
} catch (IOException e) { }           // @Throws가 없으면 이 catch가 컴파일 오류

// 어노테이션이 없다면
// Config.Companion.create("default");  c2.getName();`,
          kotlin: `import java.io.IOException

class Config(@JvmField val name: String) {        // Java: config.name (getter 없이)
    companion object {
        const val VERSION = 1                      // Java: Config.VERSION
        @JvmStatic                                 // Java: Config.create()
        @JvmOverloads                              // Java용 오버로드 생성
        fun create(name: String = "default") = Config(name)
    }
}

@Throws(IOException::class)                        // Java가 catch할 수 있게 선언
fun load(path: String): String {
    if (path.isEmpty()) throw IOException("경로 없음")
    return "data"
}

fun main() {
    println(Config.create().name)
    println(Config.create("prod").name)
    println(load("a.txt"))
}`,
          output: `default
prod
data`,
          steps: [
            "@JvmStatic이 Config 클래스에 static create 메서드를 추가",
            "@JvmOverloads가 create()와 create(String) 두 메서드를 생성",
            "@JvmField는 getter 없이 public 필드로 노출",
            "@Throws가 메서드 시그니처에 throws IOException을 기록"
          ],
          pitfall: "Kotlin의 모든 프로퍼티가 Java public field가 되는 것은 아니다. const는 허용 타입의 최상위/object/companion 프로퍼티 등에 제한된다.",
          practice: "Java Android 레거시 모듈에서 새 Kotlin 함수 호출 인터페이스를 설계한다.",
          fill: `import java.io.IOException

class Config(«@JvmField» val name: String) {
    companion object {
        const val VERSION = 1
        «@JvmStatic»
        «@JvmOverloads»
        fun create(name: String = "default") = Config(name)
    }
}

«@Throws»(IOException::class)
fun load(path: String): String {
    if (path.isEmpty()) throw IOException("경로 없음")
    return "data"
}

fun main() {
    println(Config.create().name)
    println(Config.create("prod").name)
    println(load("a.txt"))
}`,
          quiz: [
            {
              q: "Java가 Kotlin 기본 인자 함수의 생략 호출을 자연스럽게 하려면?",
              options: [
                "@JvmOverloads를 붙인다",
                "아무것도 하지 않아도 된다",
                "@JvmStatic을 붙인다"
              ],
              answer: 0,
              explain: "@JvmOverloads로 기본 인자에 따라 추가 JVM 오버로드를 만들 수 있다."
            },
            {
              q: "@JvmStatic 없이 Java에서 companion object의 create()를 호출하는 코드는?",
              options: [
                "Config.Companion.create()",
                "Config.create()",
                "new Config.create()"
              ],
              answer: 0,
              explain: "companion object는 Companion이라는 이름의 static 필드에 담긴 객체다. @JvmStatic이 클래스에 static 메서드를 추가해 준다."
            }
          ]
        },
        {
          id: "java-interop",
          title: "Java와 Kotlin을 섞어 쓸 때 달라지는 것",
          level: "core",
          runnable: true,
          key: "같은 프로젝트에서 서로 자유롭게 호출된다. 조심할 것은 셋이다. Java에서 온 값의 null 여부, getter/setter가 프로퍼티로 보이는 것, 읽기 전용 List가 Java에서는 그냥 List라는 것.",
          syntax: "String! (플랫폼 타입) · @Nullable / @NonNull · obj.time ↔ getTime() · isLenient ↔ isLenient() · List ↔ java.util.List",
          why: "Kotlin 컴파일러는 Java 선언에 붙은 @Nullable, @NonNull(androidx.annotation, JSpecify 등)을 읽어 String?와 String으로 구분한다. 어노테이션이 없으면 플랫폼 타입(String!)이 되어 null 검사를 강제하지 않는다. Java의 getX(), setX(), isX()는 Kotlin에서 프로퍼티 x로 접근한다. 반대로 Kotlin 프로퍼티는 Java에서 getter와 setter로 보인다. Kotlin의 List와 MutableList는 둘 다 java.util.List로 컴파일되므로 Java 코드는 읽기 전용 List에도 add를 호출할 수 있다.",
          detail: [
            { h: "Kotlin에서 Java를 쓸 때 보이는 모습" },
            {
              table: {
                head: ["Java", "Kotlin에서"],
                rows: [
                  ["`getX()`, `setX(v)`", "`obj.x`, `obj.x = v`"],
                  ["`isX()`", "`obj.isX`"],
                  ["`void f()`", "Unit을 반환하는 함수"],
                  ["`Object`", "`Any!`"],
                  ["`int` / `Integer`", "`Int` / `Int!`"],
                  ["`int[]` / `String[]`", "`IntArray` / `Array<String>`"],
                  ["`List<T>`", "`(Mutable)List<T!>!`"],
                  ["static 멤버", "`ClassName.member`"],
                  ["`Foo.class`", "`Foo::class.java`"],
                  ["SAM 인터페이스", "람다"],
                  ["가변 인자 `String...`", "`f(\"a\", \"b\")` 또는 `f(*array)`"],
                  ["checked exception", "catch가 강제되지 않는다"]
                ]
              }
            },
            {
              list: [
                "Java 멤버의 이름이 Kotlin 키워드(`in`, `is`, `object`, `when`, `fun`)와 같으면 백틱으로 감싸서 부른다. System의 in, Mockito의 when이 그렇다."
              ]
            },
            { h: "같은 타입의 두 이름" },
            {
              table: {
                head: ["Java", "Kotlin"],
                rows: [
                  ["`java.lang.Object`", "`kotlin.Any`"],
                  ["`java.lang.String`", "`kotlin.String`"],
                  ["`int`, `java.lang.Integer`", "`kotlin.Int`"],
                  ["`java.util.List`", "`kotlin.collections.List`, `MutableList`"],
                  ["`java.util.Map`", "`Map`, `MutableMap`"],
                  ["`java.lang.Iterable`", "`Iterable`, `MutableIterable`"]
                ]
              }
            },
            {
              list: [
                "변환 비용은 없다. 같은 객체를 다른 타입 이름으로 볼 뿐이다.",
                "Java 컬렉션을 Kotlin에서 받을 때 읽기 전용(`List`)으로 볼지 가변(`MutableList`)으로 볼지는 받는 쪽이 정한다."
              ]
            },
            { h: "한 프로젝트에 섞을 때의 사실들" },
            {
              list: [
                "같은 모듈에 .java와 .kt 파일이 함께 있을 수 있고 서로 참조한다.",
                "Kotlin 소스에서 동작하는 어노테이션 프로세서는 KSP(또는 kapt)로 설정한다. Room, Hilt, Moshi가 해당한다.",
                "Lombok이 만든 getter는 Kotlin 컴파일러에 보이지 않을 수 있다. Lombok 클래스부터 Kotlin으로 옮긴다.",
                "Kotlin 클래스는 기본이 final이다. Java 쪽에서 상속하던 클래스를 변환하면 `open`을 붙여야 한다."
              ]
            }
          ],
          java: `// Java에서 Kotlin 호출
// data class User(val name: String, var age: Int)
User user = new User("Kim", 30);
user.getName();                      // val → getter
user.setAge(31);                     // var → getter + setter
List<String> names = repo.names();   // Kotlin의 List<String>
names.add("x");                      // 컴파일됨. 예외가 나거나 원본이 바뀔 수 있다

// Kotlin이 null 여부를 알 수 있게 Java 쪽에 어노테이션을 붙인다
@Nullable String findName(@NonNull String id) { ... }`,
          kotlin: `import java.util.ArrayDeque
import java.util.Date
import java.util.GregorianCalendar
import java.util.concurrent.Callable

fun main() {
    // 1) Java getter/setter → 프로퍼티 문법
    val date = Date(0)
    date.time = 1000L                   // setTime(1000)
    println(date.time)                  // getTime()
    val calendar = GregorianCalendar()
    calendar.isLenient = false          // setLenient(false)
    println(calendar.isLenient)         // isLenient()

    // 2) 플랫폼 타입: Java가 null을 줄 수 있는지 컴파일러는 모른다
    val queue = ArrayDeque<String>()
    val head = queue.peek()             // 타입 String! (비어 있으면 null)
    println(head?.length ?: "null이 옴")
    val safe: String? = queue.peek()    // 권장: nullable로 받기
    println(safe)
    // val bad: String = queue.peek()   // 컴파일되지만 실행 중 예외

    // 3) Java 인터페이스 자리에 람다(SAM 변환)
    val call = Callable { 21 * 2 }
    println(call.call())

    // 4) 읽기 전용 List는 같은 객체를 보는 창일 뿐
    val javaList = java.util.ArrayList<String>()
    javaList.add("a")
    val readOnly: List<String> = javaList
    javaList.add("b")
    println(readOnly)
}`,
          output: `1000
false
null이 옴
null
42
[a, b]`,
          steps: [
            "date.time 대입은 setTime, 읽기는 getTime 호출로 컴파일",
            "boolean getter isLenient()는 프로퍼티 isLenient로 보임",
            "peek()의 반환은 플랫폼 타입이라 null 검사가 선택 사항",
            "nullable 타입으로 받아 두면 이후 사용에서 컴파일러가 검사",
            "readOnly는 같은 ArrayList를 읽기 전용 인터페이스로 볼 뿐이라 변경이 그대로 보임"
          ],
          pitfall: "플랫폼 타입을 non-null 타입 변수에 받으면 컴파일은 되지만 null이 오는 순간 예외가 난다. 오래된 Java 라이브러리의 반환값은 일단 nullable로 받는다. Kotlin의 읽기 전용 List를 Java에 넘기면 Java가 수정할 수 있으므로, 지켜야 하면 toList()로 복사본을 넘긴다.",
          practice: "레거시 Java 모델 클래스에 @Nullable과 @NonNull을 먼저 붙여 두면 Kotlin에서 호출하는 코드가 훨씬 안전해진다. Android SDK는 대부분 어노테이션이 붙어 있어 intent.getStringExtra()가 String?로 보인다.",
          fill: `import java.util.ArrayDeque
import java.util.Date
import java.util.GregorianCalendar
import java.util.concurrent.Callable

fun main() {
    val date = Date(0)
    date.«time» = 1000L
    println(date.time)
    val calendar = GregorianCalendar()
    calendar.«isLenient» = false
    println(calendar.isLenient)

    val queue = ArrayDeque<String>()
    val head = queue.peek()
    println(head?.length ?: "null이 옴")
    val safe: «String?» = queue.peek()
    println(safe)

    val call = «Callable» { 21 * 2 }
    println(call.call())

    val javaList = java.util.ArrayList<String>()
    javaList.add("a")
    val readOnly: List<String> = javaList
    javaList.add("b")
    println(readOnly)
}`,
          quiz: [
            {
              q: "Java 메서드 String getTitle()을 Kotlin에서 읽는 자연스러운 코드는?",
              options: [
                "obj.title",
                "obj.getTitle 프로퍼티",
                "obj::title()"
              ],
              answer: 0,
              explain: "Java의 getter와 setter는 Kotlin에서 프로퍼티 문법으로 접근한다. obj.getTitle()도 동작하지만 IDE가 프로퍼티 문법을 권한다."
            },
            {
              q: "null 어노테이션이 없는 Java 메서드의 반환값을 가장 안전하게 받는 방법은?",
              options: [
                "nullable 타입(String?) 변수로 받는다",
                "!!를 붙여 받는다",
                "non-null 타입(String) 변수로 받는다"
              ],
              answer: 0,
              explain: "nullable로 받으면 이후 사용할 때마다 컴파일러가 null 처리를 요구한다."
            },
            {
              q: "Kotlin의 fun names(): List<String> 결과에 Java 코드가 add()를 호출하면?",
              options: [
                "오류 없이 컴파일된다",
                "add가 없다는 컴파일 오류가 난다",
                "Kotlin 컴파일러가 막아 준다"
              ],
              answer: 0,
              explain: "읽기 전용은 Kotlin 컴파일러만 지키는 규칙이다. Java 쪽에서는 보통의 List다."
            }
          ]
        }
      ],
      project: {
        task: "Kotlin Utils를 만들고 Java에서 호출 가능한 기본 인자 오버로드를 설계하세요.",
        solution: `class Utils {
    companion object {
        @JvmStatic
        @JvmOverloads
        fun greet(name: String = "Guest") = "Hello $name"
    }
}
// Java: Utils.greet()`
      },
      interview: "Kotlin/JVM의 기본형 boxing, 최상위 함수, null 어노테이션이 상호운용성에 미치는 영향은?"
    },
    {
      id: "modern-kotlin",
      title: "어노테이션과 최신 문법",
      desc: "어노테이션을 만들고 정확한 위치에 붙이는 방법, Kotlin 2.4와 2.5에서 정식이 된 이름 기반 구조 분해, 반환값 검사, 컨텍스트 매개변수를 다룹니다.",
      topics: [
        {
          id: "annotations",
          title: "어노테이션 만들기, 붙이는 위치, @OptIn",
          level: "core",
          runnable: true,
          key: "annotation class로 어노테이션을 만든다. 프로퍼티는 필드, getter, 매개변수로 나뉘므로 @field:, @get:으로 붙일 곳을 정한다. 실험 API는 @OptIn으로 동의하고 쓴다.",
          syntax: "annotation class Name(val x: String) · @Target · @Retention · @field: / @get: / @param: / @all: / @file: · @OptIn(Api::class)",
          why: "어노테이션은 코드에 붙이는 표식이고, 스스로 하는 일은 없다. KSP나 컴파일러 플러그인이 빌드 중에 읽거나, 라이브러리가 실행 중에 리플렉션으로 읽어야 효과가 생긴다. Java와 가장 다른 점은 붙는 위치다. Kotlin의 val 하나는 생성자 매개변수, 필드, getter로 컴파일되기 때문에 Java 라이브러리가 보는 자리에 정확히 붙여야 한다. @OptIn은 앞으로 바뀔 수 있는 API를 알고 쓴다고 표시하는 장치다.",
          detail: [
            { h: "붙이는 위치 지정" },
            {
              table: {
                head: ["표기", "붙는 곳", "쓰는 예"],
                rows: [
                  ["`@field:`", "Java에서 보이는 필드", "필드를 읽는 라이브러리"],
                  ["`@get:`", "getter", "`@get:Rule`(JUnit4)"],
                  ["`@set:`", "setter", "setter 주입"],
                  ["`@param:`", "생성자 매개변수", "`@param:ApplicationContext`(Hilt)"],
                  ["`@all:`", "해당하는 모든 자리(Kotlin 2.4)", "검증용 어노테이션"],
                  ["`@file:`", "파일 전체", "`@file:OptIn(...)`, `@file:JvmName(\"Utils\")`"]
                ]
              }
            },
            {
              list: [
                "위치를 쓰지 않으면 어노테이션의 `@Target`이 허용하는 자리에 따라 정해진다. Kotlin 2.4부터는 생성자의 val에 붙이면 매개변수와 함께 프로퍼티나 필드에도 적용된다."
              ]
            },
            { h: "어노테이션 선언에 쓰는 것" },
            {
              table: {
                head: ["어노테이션", "역할", "기본값"],
                rows: [
                  ["`@Target`", "붙일 수 있는 자리 제한", "대부분의 선언에 가능"],
                  ["`@Retention`", "언제까지 남는지", "RUNTIME(Java의 기본은 CLASS)"],
                  ["`@Repeatable`", "같은 자리에 여러 번 허용", "한 번만"],
                  ["`@MustBeDocumented`", "문서에 표시", "표시 안 함"]
                ]
              }
            },
            {
              list: [
                "매개변수로 쓸 수 있는 타입은 기본형, String, enum, `KClass`, 다른 어노테이션, 그리고 이들의 배열뿐이다.",
                "클래스를 넘길 때는 `Foo::class`, 배열은 `[A::class, B::class]`로 쓴다."
              ]
            },
            { h: "읽는 쪽에 따른 분류" },
            {
              table: {
                head: ["읽는 시점", "예"],
                rows: [
                  ["컴파일러", "`@Deprecated`, `@Suppress`, `@JvmStatic`, `@OptIn`"],
                  ["컴파일러 플러그인", "`@Composable`, `@Serializable`, `@Parcelize`"],
                  ["KSP(코드 생성)", "`@Entity`, `@Dao`, `@HiltViewModel`"],
                  ["실행 중 리플렉션", "Retrofit의 `@GET`, JUnit의 `@Test`"]
                ]
              }
            },
            { h: "자주 보는 표준 어노테이션" },
            {
              table: {
                head: ["어노테이션", "의미"],
                rows: [
                  ["`@Deprecated(\"이유\", ReplaceWith(\"newFun()\"))`", "사용 중단 표시. IDE가 바꿀 코드를 제안"],
                  ["`@Suppress(\"UNCHECKED_CAST\")`", "특정 경고 숨기기"],
                  ["`@OptIn(X::class)`", "실험 API를 알고 쓴다는 동의"],
                  ["`@RequiresOptIn`", "내가 만든 API에 동의를 요구"]
                ]
              }
            }
          ],
          java: `@Target(ElementType.METHOD)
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
// @OptIn에 해당하는 표준 장치는 없다.`,
          kotlin: `@Target(AnnotationTarget.FUNCTION)             // 함수에만 붙일 수 있다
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
        println("\${m.name}: \${route.path} auth=\${route.auth}")
    }
    println(useIt())
}`,
          output: `me: /me auth=true
users: /users auth=false
새 기능`,
          steps: [
            "@Target이 Route를 붙일 수 있는 자리를 함수로 제한",
            "어노테이션의 값은 생성자 매개변수로 선언하고 기본값도 둘 수 있음",
            "getAnnotation이 null이면 continue로 건너뛰어 helper는 출력되지 않음",
            "@RequiresOptIn이 붙은 어노테이션은 사용하는 쪽에 동의를 요구",
            "@OptIn이 그 동의를 표시해 newFeature를 호출할 수 있게 함"
          ],
          pitfall: "Kotlin 프로퍼티에 Java용 어노테이션을 그대로 붙였는데 동작하지 않으면 위치를 의심한다. 필드를 읽는 라이브러리에는 @field:, getter를 읽는 라이브러리에는 @get:을 쓴다. JUnit4의 규칙은 @get:Rule이어야 한다.",
          practice: "Compose와 코루틴 코드에서 @OptIn(ExperimentalMaterial3Api::class), @OptIn(ExperimentalCoroutinesApi::class)를 자주 본다. 파일 전체에 적용할 때는 첫 줄에 @file:OptIn(...)을 쓴다. 실험 API는 라이브러리를 올릴 때 깨질 수 있으므로 쓰는 범위를 좁게 둔다.",
          fill: `@«Target»(AnnotationTarget.FUNCTION)
@«Retention»(AnnotationRetention.RUNTIME)
«annotation class» Route(val path: String, val auth: Boolean = false)

@RequiresOptIn("바뀔 수 있는 API입니다")
annotation class UnstableApi

class Api {
    @Route("/users") fun users() = "users"
    @Route("/me", auth = true) fun me() = "me"
    fun helper() = "helper"
}

@UnstableApi
fun newFeature() = "새 기능"

«@OptIn»(UnstableApi::class)
fun useIt() = newFeature()

fun main() {
    for (m in Api::class.java.declaredMethods.sortedBy { it.name }) {
        val route = m.getAnnotation(Route::class.java) ?: continue
        println("\${m.name}: \${route.path} auth=\${route.auth}")
    }
    println(useIt())
}`,
          quiz: [
            {
              q: "JUnit4 규칙에 @Rule이 아니라 @get:Rule을 붙이는 이유는?",
              options: [
                "JUnit이 public getter에 붙은 것을 읽기 때문에",
                "Kotlin에서는 모든 어노테이션에 get:이 필요하기 때문에",
                "규칙을 테스트마다 새로 만들어야 하기 때문에"
              ],
              answer: 0,
              explain: "val의 필드는 private이라 JUnit이 쓸 수 없다. 어노테이션을 public getter에 붙여야 규칙으로 인식한다."
            },
            {
              q: "annotation class를 선언하고 함수에 붙이기만 했다. 어떤 효과가 있나?",
              options: [
                "읽는 코드가 없으면 아무 효과도 없다",
                "함수가 호출될 때마다 자동으로 실행된다",
                "컴파일러가 구현 코드를 만들어 준다"
              ],
              answer: 0,
              explain: "어노테이션은 표식일 뿐이다. KSP, 컴파일러 플러그인, 리플렉션처럼 읽고 처리하는 쪽이 있어야 한다."
            },
            {
              q: "@RequiresOptIn이 붙은 API를 @OptIn 없이 호출하면?",
              options: [
                "기본 설정에서 컴파일 오류가 난다",
                "실행 중에 예외가 발생한다",
                "아무 표시 없이 그대로 실행된다"
              ],
              answer: 0,
              explain: "RequiresOptIn의 level 기본값은 ERROR다. WARNING으로 선언한 API는 경고만 낸다."
            }
          ]
        },
        {
          id: "name-destructuring",
          title: "이름 기반 구조 분해와 반환값 검사 (Kotlin 2.5)",
          level: "core",
          runnable: true,
          key: "(val email, val name) = user는 순서가 아니라 프로퍼티 이름으로 꺼낸다. val (a, b) = user는 여전히 위치 기준이다. 쓰지 않은 반환값은 경고가 나고, 일부러 버릴 때는 val _ = 를 쓴다.",
          syntax: "(val a, val b) = obj · (val x = prop) = obj · [val a, val b] = list · val _ = f()",
          why: "위치 기반 구조 분해는 data class의 프로퍼티 순서에 의존한다. 순서를 바꾸거나 중간에 하나를 끼워 넣으면 타입이 같은 경우 오류 없이 값만 뒤바뀐다. Kotlin 2.5는 이름으로 꺼내는 문법을 정식으로 넣어 이 문제를 막는다. 함께 정식이 된 반환값 검사는 계산만 하고 결과를 쓰지 않은 코드를 찾아낸다. 문자열이나 리스트처럼 원본을 바꾸지 않고 새 값을 돌려주는 함수에서 특히 도움이 된다.",
          detail: [
            { h: "표기에 따른 기준" },
            {
              table: {
                head: ["표기", "기준", "쓰기 좋은 대상"],
                rows: [
                  ["`val (a, b) = x`", "위치(기본 설정)", "Pair, Map 항목"],
                  ["`(val a, val b) = x`", "이름", "data class"],
                  ["`(val a = prop) = x`", "이름. 다른 변수명으로 받음", "이름이 겹칠 때"],
                  ["`[val a, val b] = x`", "위치", "List, 배열"],
                  ["`[a, b] ->` (람다)", "위치", "`map.map { [key, value] -> }`"]
                ]
              }
            },
            {
              list: [
                "이름 기준은 일부 프로퍼티만 골라 꺼낼 수 있다. 필요 없는 자리를 `_`로 채우지 않아도 된다.",
                "for문에서도 된다: `for ((val name, val age) in people) { }`",
                "람다의 매개변수에는 위치 기준만 쓸 수 있다.",
                "data class가 아닌 일반 클래스에서도 이름 기준은 된다. 위치 기준에는 componentN이 필요하지만 이름 기준은 프로퍼티만 있으면 된다."
              ]
            },
            { h: "앞으로의 방향" },
            {
              table: {
                head: ["`-Xname-based-destructuring` 값", "동작"],
                rows: [
                  ["`only-syntax`", "기본값. `val (a, b)`는 위치 기준"],
                  ["`name-mismatch`", "위치 기준이지만 변수명이 프로퍼티명과 다르면 경고(실험)"],
                  ["`complete`", "`val (a, b)`도 이름 기준(실험)"]
                ]
              }
            },
            {
              list: [
                "data class를 `val (a, b)`로 분해할 때 변수명을 프로퍼티명과 같게 써 두면 나중에 설정이 바뀌어도 안전하다."
              ]
            },
            { h: "반환값 검사" },
            {
              table: {
                head: ["상황", "기본(check) 동작"],
                rows: [
                  ["표준 라이브러리 함수의 결과를 버림(`list.map { }`, `s.trim()`)", "경고"],
                  ["`list.add(x)`처럼 무시해도 되는 함수", "경고 없음"],
                  ["내가 만든 함수의 결과를 버림", "표시한 것만 경고"],
                  ["`val _ = f()`", "경고 없음"]
                ]
              }
            },
            {
              list: [
                "내 함수도 검사하려면 클래스나 파일에 `@MustUseReturnValues`를 붙이거나, 검사 모드를 `full`로 바꾼다.",
                "무시해도 되는 함수에는 `@IgnorableReturnValue`를 붙인다."
              ]
            }
          ],
          java: `record User(String name, String email, int age) {}

User user = new User("Kim", "kim@a.com", 20);

// 이름으로 하나씩 꺼낸다
String email = user.email();
String name = user.name();

// Java 21의 레코드 패턴은 위치 기준이다
if (user instanceof User(String n, String e, int age)) {
    System.out.println(n + " " + e);
}`,
          kotlin: `data class User(val name: String, val email: String, val age: Int)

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
}`,
          output: `Kim kim@a.com
Kim kim@a.com
kim@a.com 20
30`,
          steps: [
            "val (a, b)는 component1과 component2를 순서대로 호출",
            "괄호 안에 val을 쓰면 email과 name 프로퍼티를 이름으로 찾음",
            "val mail = email은 email 프로퍼티를 mail이라는 변수로 받음",
            "대괄호는 리스트처럼 순서가 의미인 값에 사용",
            "val _ 는 결과를 알고도 쓰지 않는다는 표시"
          ],
          pitfall: "val (email, name) = user는 이름 기준이 아니다. val이 괄호 밖에 있으면 위치 기준이라 email에 이름이 들어간다. 두 표기의 차이는 val의 위치뿐이다.",
          practice: "2.4 이하 버전을 쓰는 프로젝트에서는 이 문법이 정식이 아니다. 먼저 프로젝트의 Kotlin 버전을 확인한다. 버전을 올린 뒤 반환값 경고가 나오면 대부분 결과를 받지 않은 진짜 실수이므로 val _ 로 덮기 전에 한 번 읽어 본다.",
          fill: `data class User(val name: String, val email: String, val age: Int)

fun save(user: User): Boolean = user.age >= 0

fun main() {
    val user = User("Kim", "kim@a.com", 20)

    val (a, b) = user
    println("$a $b")

    «(val email, val name)» = user
    println("$name $email")

    (val mail = «email», val years = «age») = user
    println("$mail $years")

    «[val first, val second]» = listOf(10, 20)
    println(first + second)

    val «_» = save(user)
}`,
          quiz: [
            {
              q: "출력은?",
              options: [
                "Kim",
                "a@a.com",
                "컴파일 오류"
              ],
              answer: 0,
              explain: "val이 괄호 밖에 있으면 위치 기준이다. 변수 이름이 email이어도 첫 번째 프로퍼티인 name의 값을 받는다.",
              code: `data class User(val name: String, val email: String)

fun main() {
    val (email, name) = User("Kim", "a@a.com")
    println(email)
}`
            },
            {
              q: "출력은?",
              options: [
                "a@a.com",
                "Kim",
                "컴파일 오류"
              ],
              answer: 0,
              explain: "val이 괄호 안에 있으면 프로퍼티 이름으로 찾는다. 순서는 상관없다.",
              code: `data class User(val name: String, val email: String)

fun main() {
    (val email, val name) = User("Kim", "a@a.com")
    println(email)
}`
            },
            {
              q: "text.trim() 한 줄만 쓰고 결과를 받지 않았다. Kotlin 2.5의 기본 설정에서는?",
              options: [
                "쓰지 않은 반환값이라는 경고가 나온다",
                "text의 앞뒤 공백이 사라진다",
                "컴파일 오류가 나서 빌드가 멈춘다"
              ],
              answer: 0,
              explain: "String은 바뀌지 않으므로 결과를 받지 않으면 아무 일도 하지 않은 것과 같다. 2.5의 반환값 검사가 이런 줄을 경고로 알려 준다."
            }
          ]
        },
        {
          id: "context-parameters",
          title: "컨텍스트 매개변수: context(...)",
          level: "deep",
          runnable: true,
          key: "context(logger: Logger)를 함수 앞에 쓰면 호출할 때 인자로 넘기지 않아도 문맥에 있는 logger를 컴파일러가 넣어 준다. 문맥에 없으면 컴파일되지 않는다.",
          syntax: "context(name: Type) fun f() · context(value) { f() } · contextOf<T>() · context(_: Type)",
          why: "로거, 트랜잭션, 권한처럼 여러 함수가 줄줄이 넘겨받는 값이 있다. 전역 싱글턴으로 두면 테스트에서 바꾸기 어렵고, 모든 함수에 인자로 넘기면 중간 함수는 쓰지도 않는 값을 전달만 한다. 컨텍스트 매개변수는 필요한 값을 함수 선언에 드러내면서 전달은 컴파일러에게 맡긴다. Kotlin 2.4에서 정식이 됐다.",
          detail: [
            { h: "비슷한 방법과 비교" },
            {
              table: {
                head: ["방법", "호출하는 쪽", "알맞은 경우"],
                rows: [
                  ["일반 매개변수", "매번 직접 넘긴다", "호출마다 값이 다를 때"],
                  ["생성자 주입", "객체를 만들 때 한 번", "클래스가 계속 쓰는 의존성"],
                  ["확장 함수 `T.f()`", "`t.f()`", "대상 객체가 하나이고 주어일 때"],
                  ["수신 객체 람다 `T.() -> R`", "블록 안에서 this로", "DSL"],
                  ["컨텍스트 매개변수", "문맥에서 자동", "여러 함수를 관통하는 값"]
                ]
              }
            },
            { h: "규칙" },
            {
              list: [
                "이름이 필요 없으면 `context(_: Logger)`로 쓰고 `contextOf<Logger>()`로 꺼낸다.",
                "문맥 값은 `context(value) { }` 블록, 바깥 함수의 컨텍스트 매개변수, 둘러싼 this에서 찾는다.",
                "확장 함수의 수신 객체와 함께 쓸 수 있다: `context(log: Logger) fun User.save()`",
                "프로퍼티에도 붙일 수 있지만 초기값과 `by` 위임은 쓸 수 없다.",
                "생성자에는 붙일 수 없다."
              ]
            },
            { h: "함수 타입" },
            { p: "`context(Logger) (Long) -> String`처럼 함수 타입에도 쓴다. 이때는 이름을 적지 않고 타입만 쓴다." },
            { h: "읽을 때 확인할 것" },
            {
              list: [
                "함수 위에 `context(...)`가 있으면 호출하는 곳 주변에 같은 타입의 값이 있는지 찾아본다.",
                "이름 없이 타입만 쓴 `context(Logger) fun f()`는 예전 실험 문법이다. 지금 버전에서는 `context(logger: Logger)`로 바꾼다."
              ]
            }
          ],
          java: `class UserService {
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
service.rename(console, tx, 7, "Kim");`,
          kotlin: `interface Logger { fun log(msg: String) }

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
}`,
          output: `[log] load 7
[log] rename user-7
[user-7 -> Kim]`,
          steps: [
            "context(logger: Logger)가 함수에 필요한 문맥 값을 선언",
            "함수 본문에서는 일반 매개변수처럼 logger 이름으로 사용",
            "rename은 Logger와 Transaction 두 개를 요구",
            "rename 안에서 loadUser를 부르면 같은 타입의 logger가 자동으로 전달",
            "main의 context(console, tx) 블록이 두 값을 문맥에 제공"
          ],
          pitfall: "문맥은 타입으로 찾는다. 같은 단계에 Logger 타입의 값이 둘 있으면 어느 것인지 정할 수 없어 컴파일되지 않는다. String이나 Int처럼 흔한 타입을 컨텍스트로 쓰지 말고 의미가 있는 전용 타입을 쓴다.",
          practice: "Android 앱 코드에서는 생성자 주입(Hilt)이 먼저다. 컨텍스트 매개변수는 로깅, 트랜잭션, DSL처럼 여러 단계의 함수를 관통하는 값에 어울린다. 예전 글의 context(Logger)는 이름 없는 옛 문법(context receivers)이고 지금은 쓰지 않는다.",
          fill: `interface Logger { fun log(msg: String) }

class Transaction { val queries = mutableListOf<String>() }

context(logger: Logger)
fun loadUser(id: Long): String {
    logger.log("load $id")
    return "user-$id"
}

«context»(logger: Logger, tx: Transaction)
fun rename(id: Long, name: String) {
    val user = «loadUser»(id)
    tx.queries += "$user -> $name"
    logger.log("rename $user")
}

fun main() {
    val console = object : Logger {
        override fun log(msg: String) = println("[log] $msg")
    }
    val tx = Transaction()
    «context»(console, tx) {
        rename(7, "Kim")
    }
    println(tx.queries)
}`,
          quiz: [
            {
              q: "필요한 문맥 값이 없는 곳에서 context 함수를 호출하면?",
              options: [
                "컴파일 오류가 난다",
                "실행 중에 NullPointerException이 난다",
                "빈 구현이 자동으로 만들어져 들어간다"
              ],
              answer: 0,
              explain: "컴파일러가 호출 위치에서 타입으로 값을 찾는다. 찾지 못하면 빌드가 되지 않으므로 실행 중에 빠질 일이 없다."
            },
            {
              q: "출력은?",
              options: [
                "A: 1, B: 2 순서로 두 줄",
                "A: 1, A: 2 순서로 두 줄",
                "값이 둘이라 컴파일 오류"
              ],
              answer: 0,
              explain: "안쪽 블록에서는 더 가까운 Tag(\"B\")를 쓴다. 모호하다는 오류는 같은 단계에 같은 타입이 둘 있을 때 난다.",
              code: `class Tag(val name: String)

context(tag: Tag)
fun print2(msg: String) = println("\${tag.name}: $msg")

fun main() {
    context(Tag("A")) {
        print2("1")
        context(Tag("B")) { print2("2") }
    }
}`
            }
          ]
        }
      ],
      project: {
        task: "기능 설정 목록에서 이름 기반 구조 분해로 key와 enabled를 꺼내고, 컨텍스트 매개변수로 받은 로거로 켜진 기능만 출력하세요.",
        solution: `data class Feature(val id: Int, val key: String, val enabled: Boolean)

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
    println("\${count}개")   // 켜짐: dark, 켜짐: sync, 2개
}`
      },
      interview: "위치 기반 구조 분해의 위험, 컨텍스트 매개변수와 일반 인자의 차이, @field: 같은 사용 위치 지정이 필요한 이유를 설명하세요."
    }
  ]
});
