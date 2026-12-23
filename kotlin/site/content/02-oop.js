// 객체지향 Kotlin — 강의·주제·퀴즈 데이터. 이 파일을 직접 고친 뒤 scripts/export-lessons.mjs 를 실행하세요.
// 주제 id는 진도 저장 키입니다. 한 번 정한 id는 바꾸지 마세요(순서 변경·추가는 자유).
KA.addPart({
  id: "oop",
  title: "객체지향 Kotlin",
  lessons: [
    {
      id: "classes",
      title: "클래스, 생성자, 프로퍼티",
      desc: "Java POJO와 비교하며 생성자, 프로퍼티, 초기화, 중첩 클래스를 이해합니다.",
      topics: [
        {
          id: "primary-constructor",
          title: "클래스와 주 생성자",
          level: "core",
          runnable: true,
          key: "필드 선언, 생성자 대입, getter를 class User(val name: String) 한 줄로 쓴다. new 키워드는 없다.",
          syntax: "class User(val name: String, var age: Int) · init · constructor",
          why: "class는 타입 선언이다. 클래스 이름 뒤 괄호는 주 생성자의 매개변수 목록이다. 매개변수에 val/var를 붙이면 인스턴스 프로퍼티가 된다. init 블록은 객체 생성 과정에서 실행되며 프로퍼티 초기화와 소스 순서대로 진행된다. 부 생성자는 constructor로 선언하고 주 생성자가 있으면 this(...)로 연결해야 한다.",
          detail: [
            { h: "생성자와 초기화를 이루는 요소" },
            {
              table: {
                head: ["요소", "문법", "설명"],
                rows: [
                  ["주 생성자", "`class A(val x: Int, y: Int)`", "클래스 이름 옆에 쓴다. val이나 var를 붙인 매개변수는 프로퍼티가 된다"],
                  ["init 블록", "`init { }`", "주 생성자의 본문 역할. 여러 개 둘 수 있다"],
                  ["프로퍼티 초기화식", "`val z = y * 2`", "생성자 매개변수를 쓸 수 있다"],
                  ["부 생성자", "`constructor(x: Int) : this(x, 0)`", "반드시 주 생성자로 이어져야 한다"],
                  ["기본값", "`class A(val x: Int = 0)`", "부 생성자가 필요한 경우 대부분을 대신한다"],
                  ["생성자 가시성", "`class A private constructor(val x: Int)`", "수식어를 붙일 때는 constructor 키워드를 쓴다"]
                ]
              }
            },
            { h: "초기화 순서" },
            {
              list: [
                "상위 클래스의 생성자 → 이 클래스의 프로퍼티 초기화식과 init 블록(소스에 적힌 순서대로) → 부 생성자의 본문.",
                "선언 순서가 실행 순서다. init 블록에서 자기보다 아래에 선언된 프로퍼티를 직접 읽으면 컴파일 오류다. 함수를 거쳐 간접으로 읽으면 컴파일은 되지만 초기화 전 값(0이나 null)이 나온다."
              ]
            },
            { h: "Java와 다른 점" },
            {
              list: [
                "`new`가 없다. `User(\"Kim\")`이 생성자 호출이다.",
                "클래스는 기본이 public이고 final이다.",
                "한 파일에 클래스와 함수를 여러 개 둘 수 있고 파일 이름과 클래스 이름이 같을 필요가 없다.",
                "본문이 없으면 중괄호를 생략한다: `class Empty`",
                "생성자 호출에도 이름 붙인 인자와 기본값을 쓴다: `User(name = \"Kim\", age = 30)`"
              ]
            },
            { h: "클래스 종류 한눈에 보기" },
            {
              table: {
                head: ["선언", "용도"],
                rows: [
                  ["`class`", "일반 클래스"],
                  ["`data class`", "값을 담는 객체. equals, toString, copy 자동 생성"],
                  ["`enum class`", "정해진 상수 집합"],
                  ["`sealed class` / `sealed interface`", "하위 타입이 정해진 계층"],
                  ["`object`", "싱글턴"],
                  ["`abstract class` / `interface`", "추상 타입"],
                  ["`value class`", "값 하나를 감싸는 타입"],
                  ["`annotation class`", "어노테이션"]
                ]
              }
            }
          ],
          java: `class User {
    private final String name;
    private int age;
    User(String name, int age) {
        if (age < 0) throw new IllegalArgumentException();
        this.name = name;
        this.age = age;
    }
    User(String name) { this(name, 0); }
    String getName() { return name; }
}`,
          kotlin: `class User(val name: String, var age: Int) {
    init {
        require(age >= 0) { "age는 0 이상" }
    }
    constructor(name: String) : this(name, 0)   // 부 생성자
}

fun main() {
    val user = User("Kim", 40)   // new 없음
    user.age += 1                // setter 호출
    println("\${user.name} \${user.age}")
    println(User("Lee").age)
}`,
          output: `Kim 41
0`,
          steps: [
            "User(...) 호출 시 생성자 실행",
            "val name은 읽기 전용 프로퍼티",
            "var age는 읽고 쓸 수 있는 프로퍼티",
            "init의 require는 조건 실패 시 예외",
            "부 생성자는 주 생성자를 호출"
          ],
          pitfall: "Kotlin에서는 new 키워드를 사용하지 않는다. 생성자에 val/var가 없으면 자동으로 프로퍼티가 생성되지 않는다.",
          practice: "사용자 설정과 DTO 클래스를 간결하게 선언한다.",
          fill: `class User(«val» name: String, «var» age: Int) {
    «init» {
        require(age >= 0) { "age는 0 이상" }
    }
    «constructor»(name: String) : «this»(name, 0)
}

fun main() {
    val user = User("Kim", 40)
    user.age += 1
    println("\${user.name} \${user.age}")
    println(User("Lee").age)
}`,
          quiz: [
            {
              q: "class User(name: String)에서 name은 자동 프로퍼티인가?",
              options: [
                "예",
                "아니오",
                "private 프로퍼티가 된다"
              ],
              answer: 1,
              explain: "val 또는 var를 생성자 매개변수에 붙여야 프로퍼티가 된다."
            },
            {
              q: "class Point(val x: Int, y: Int) 에서 Point(1, 2).y 는?",
              options: [
                "컴파일 오류",
                "2",
                "0"
              ],
              answer: 0,
              explain: "val이나 var가 없는 생성자 매개변수는 초기화에만 쓰이고 프로퍼티가 되지 않는다."
            }
          ]
        },
        {
          id: "accessors",
          title: "getter / setter와 field",
          level: "core",
          runnable: true,
          key: "Kotlin 클래스에는 필드가 아니라 프로퍼티가 있다. user.name은 필드 접근처럼 보여도 getter/setter 호출이다.",
          syntax: `var age = 0
    private set · get() · set(value) · field`,
          why: "프로퍼티 접근은 개념적으로 접근자 호출이다. field는 커스텀 접근자 내부에서 backing field(실제 저장소)에 접근할 때 쓴다. val에는 setter가 없다. private set으로 외부 변경을 제한할 수 있다. 계산 프로퍼티는 getter가 값을 계산하므로 저장 공간이 필요 없을 수 있다.",
          detail: [
            { h: "선언별로 만들어지는 것" },
            {
              table: {
                head: ["선언", "JVM에 만들어지는 것"],
                rows: [
                  ["`val x = 1`", "private 필드 + getter"],
                  ["`var x = 1`", "private 필드 + getter + setter"],
                  ["`val x get() = 계산식`", "getter만. 필드 없음"],
                  ["`private val x = 1`", "필드만. 접근자 없이 직접 접근"],
                  ["`const val X = 1`", "static final 상수"],
                  ["`@JvmField val x = 1`", "public 필드. 접근자 없음"]
                ]
              }
            },
            { h: "커스텀 접근자" },
            {
              lang: "kotlin",
              code: `var name: String = ""
    get() = field.uppercase()
    set(value) { field = value.trim() }`
            },
            {
              list: [
                "`field`는 실제 값을 담는 저장소(backing field)다. 접근자 안에서만 쓸 수 있다.",
                "접근자에서 `field`를 한 번도 쓰지 않으면 저장소 자체가 만들어지지 않는다.",
                "setter의 가시성만 따로 줄일 수 있다: `private set`, `protected set`. getter의 가시성은 프로퍼티와 같아야 한다."
              ]
            },
            { h: "프로퍼티로 할지 함수로 할지" },
            {
              table: {
                head: ["프로퍼티(`val isEmpty`)", "함수(`fun load()`)"],
                rows: [
                  ["상태처럼 읽힌다", "동작처럼 읽힌다"],
                  ["계산이 가볍다", "비용이 크거나 I/O가 있다"],
                  ["객체 상태가 같으면 결과도 같다", "부작용이 있거나 매번 결과가 다르다"],
                  ["예외를 던지지 않는다", "실패할 수 있다"]
                ]
              }
            },
            { h: "자주 쓰는 패턴" },
            {
              list: [
                "읽기는 공개, 변경은 내부에서만: `var count = 0` 아래 줄에 `private set`",
                "내부는 가변, 밖으로는 읽기 전용: `private val _items = mutableListOf<Item>()` 와 `val items: List<Item> get() = _items`",
                "위 패턴을 프로퍼티 하나로 쓰는 문법(명시적 backing field)이 Kotlin 2.4에서 정식이 됐다. 클래스 안에서는 MutableList로, 밖에서는 List로 보인다."
              ]
            },
            {
              lang: "kotlin",
              code: `val items: List<Item>
    field = mutableListOf()`
            },
            {
              list: [
                "인터페이스에 프로퍼티 선언: `interface Named { val name: String }` 을 `class User(override val name: String) : Named`로 구현"
              ]
            },
            { h: "Java에서 보이는 이름" },
            {
              table: {
                head: ["Kotlin", "Java"],
                rows: [
                  ["`val name`", "`getName()`"],
                  ["`var age`", "`getAge()`, `setAge(int)`"],
                  ["`var isActive: Boolean`", "`isActive()`, `setActive(boolean)`"]
                ]
              }
            }
          ],
          java: `class Counter {
    private int count = 0;
    public int getCount() { return count; }
    public int getDoubled() { return count * 2; }
    public void increment() { count++; }
}`,
          kotlin: `class Counter {
    var count: Int = 0
        private set                // 밖에서는 읽기만 가능
    val doubled: Int
        get() = count * 2          // 저장 없이 매번 계산
    fun increment() { count++ }
}

class User {
    var name = ""
        set(value) {
            field = value.trim()   // field = 실제 저장소
        }
}

fun main() {
    val counter = Counter()
    counter.increment()
    counter.increment()
    println("\${counter.count} \${counter.doubled}")
    // counter.count = 10          // 컴파일 오류: setter가 private
    val user = User()
    user.name = "  Kim  "
    println("[\${user.name}]")
}`,
          output: `2 4
[Kim]`,
          steps: [
            "count에 기본 getter와 제한된 setter 생성",
            "doubled는 읽을 때마다 계산",
            "set(value)는 대입된 값 전달",
            "field에 저장하면 setter 재호출을 피함"
          ],
          pitfall: "setter 내부에서 name = value를 쓰면 setter가 다시 호출되어 재귀 문제가 생길 수 있다. field를 사용한다.",
          practice: "ViewModel 내부의 상태를 외부에서 직접 수정하지 못하도록 캡슐화한다.",
          fill: `class Counter {
    var count: Int = 0
        «private set»
    val doubled: Int
        «get()» = count * 2
    fun increment() { count++ }
}

class User {
    var name = ""
        set(value) {
            «field» = value.trim()
        }
}

fun main() {
    val counter = Counter()
    counter.increment()
    counter.increment()
    println("\${counter.count} \${counter.doubled}")

    val user = User()
    user.name = "  Kim  "
    println("[\${user.name}]")
}`,
          quiz: [
            {
              q: "set(value) 안에서 field를 사용하는 이유는?",
              options: [
                "실제 저장값에 접근",
                "클래스 생성",
                "null 검사"
              ],
              answer: 0,
              explain: "field는 backing field에 접근하며 접근자 재귀를 방지한다."
            },
            {
              q: "val doubled: Int get() = count * 2 는 읽을 때마다 어떻게 되나?",
              options: [
                "매번 다시 계산한다",
                "처음 한 번만 계산해 저장한다",
                "컴파일할 때 계산한다"
              ],
              answer: 0,
              explain: "커스텀 getter만 있는 프로퍼티는 저장 공간이 없고 접근할 때마다 getter가 실행된다."
            }
          ]
        },
        {
          id: "visibility-lateinit-lazy",
          title: "가시성, lateinit, lazy",
          level: "core",
          runnable: true,
          key: "기본 가시성은 public이고 package-private은 없다(대신 모듈 단위 internal). 늦은 초기화는 lateinit(직접 대입)과 by lazy(첫 접근 때 계산) 중에서 고른다.",
          syntax: "public / private / protected / internal · lateinit var · by lazy",
          why: "기본 가시성은 public이다. private은 선언 위치에 따른 제한, protected는 클래스와 하위 클래스, internal은 같은 모듈 범위다. lateinit은 non-null var의 초기화를 뒤로 미루며 초기화 전에 읽으면 예외가 발생한다. by lazy는 첫 접근 때 계산하고 결과를 캐시하는 프로퍼티 위임이다.",
          detail: [
            { h: "가시성 수식어" },
            {
              table: {
                head: ["수식어", "클래스 멤버에 붙였을 때", "최상위 선언에 붙였을 때"],
                rows: [
                  ["`public`(기본)", "어디서나", "어디서나"],
                  ["`internal`", "같은 모듈", "같은 모듈"],
                  ["`protected`", "그 클래스와 하위 클래스", "쓸 수 없다"],
                  ["`private`", "그 클래스 안", "그 파일 안"]
                ]
              }
            },
            {
              list: [
                "모듈은 함께 컴파일되는 단위다(Gradle 모듈). Java의 package-private에 해당하는 것은 없다.",
                "`protected`는 Java와 달리 같은 패키지라고 해서 접근할 수 없다.",
                "바깥 클래스는 중첩 클래스의 private 멤버를 볼 수 없다(Java와 반대).",
                "`internal`은 Java 코드에서는 public으로 보인다."
              ]
            },
            { h: "늦은 초기화 방법 비교" },
            {
              table: {
                head: ["항목", "`lateinit var`", "`by lazy { }`", "nullable `var x: T? = null`"],
                rows: [
                  ["val / var", "var만", "val만", "var"],
                  ["초기화 방식", "코드에서 직접 대입", "처음 읽을 때 람다 실행", "직접 대입"],
                  ["타입 제한", "non-null 참조 타입만. Int, Boolean 등은 안 된다", "없음", "없음"],
                  ["초기화 전에 읽으면", "UninitializedPropertyAccessException", "해당 없음(읽는 순간 초기화)", "null"],
                  ["스레드 안전", "없음", "기본으로 동기화", "없음"],
                  ["초기화 여부 확인", "`::x.isInitialized`", "–", "`x != null`"],
                  ["전형적인 용도", "주입받는 필드, onCreate에서 초기화하는 값", "만드는 비용이 큰 객체", "정말로 없을 수 있는 값"]
                ]
              }
            },
            { h: "lazy 세부" },
            {
              list: [
                "모드: `lazy(LazyThreadSafetyMode.SYNCHRONIZED)`가 기본이다. 한 스레드에서만 쓰면 `NONE`으로 동기화 비용을 없앨 수 있다.",
                "초기화 람다가 예외를 던지면 값이 저장되지 않고 다음에 읽을 때 다시 실행된다.",
                "람다가 잡고 있는 객체(Context 등)는 lazy 객체가 살아 있는 동안 해제되지 않는다."
              ]
            }
          ],
          java: `class Screen {
    private String title;
    private String label;
    void setup() {
        title = "Hello";
        if (label == null) label = "화면 제목";
        System.out.println(label);
    }
}`,
          kotlin: `class Screen {
    lateinit var title: String              // 나중에 대입, 타입은 non-null
    val label: String by lazy {             // 첫 접근 때 한 번만 계산
        println("label 계산")
        "화면: $title"
    }
    internal var debug = false              // 같은 모듈에서만 보임
    fun isReady() = ::title.isInitialized
}

fun main() {
    val screen = Screen()
    println(screen.isReady())
    screen.title = "Home"
    println(screen.label)     // 이때 lazy 블록 실행
    println(screen.label)     // 저장된 값 재사용
}`,
          output: `false
label 계산
화면: Home
화면: Home`,
          steps: [
            "title은 선언만 된 상태라 isInitialized가 false",
            "title에 값을 대입",
            "label에 처음 접근하면 lazy 블록이 실행되고 결과가 저장됨",
            "두 번째 접근은 저장된 값을 그대로 반환"
          ],
          pitfall: "lateinit은 nullable 타입과 기본형에 사용할 수 없고 접근 전 초기화를 보장해야 한다. lazy는 Activity보다 View 수명이 짧은 Fragment 바인딩에는 수명을 고려해야 한다.",
          practice: "Activity에서 onCreate 이후 초기화되는 필드는 lateinit을 고려하되 Fragment View 참조는 onDestroyView에서 해제한다.",
          fill: `class Screen {
    «lateinit var» title: String
    val label: String «by lazy» {
        println("label 계산")
        "화면: $title"
    }
    internal var debug = false
    fun isReady() = ::title.«isInitialized»
}

fun main() {
    val screen = Screen()
    println(screen.isReady())
    screen.title = "Home"
    println(screen.label)
    println(screen.label)
}`,
          quiz: [
            {
              q: "by lazy의 계산 시점은?",
              options: [
                "클래스 선언 시",
                "첫 접근 시",
                "매 접근 시"
              ],
              answer: 1,
              explain: "기본 lazy는 첫 접근 시 계산하고 값을 보관한다."
            },
            {
              q: "lateinit var를 초기화하기 전에 읽으면?",
              options: [
                "실행 중 예외가 발생한다",
                "타입의 기본값이 반환된다",
                "컴파일 오류가 난다"
              ],
              answer: 0,
              explain: "lateinit은 컴파일러의 초기화 검사를 끄는 것이다. 초기화 전 접근은 실행 중 예외가 된다."
            }
          ]
        },
        {
          id: "nested-inner",
          title: "중첩 클래스, inner, 객체 식",
          level: "core",
          runnable: true,
          key: "Java와 기본값이 반대다. Kotlin의 중첩 클래스는 기본이 static(바깥 참조 없음)이고, 바깥 인스턴스가 필요할 때만 inner를 붙인다.",
          syntax: "class Outer { class Nested · inner class Inner · this@Outer } · object : Type { ... }",
          why: "Java에서 static을 빼먹은 내부 클래스는 바깥 인스턴스를 붙잡아 Activity 누수의 단골 원인이었다. Kotlin의 중첩 클래스는 기본적으로 바깥 인스턴스를 참조하지 않는다. 바깥 멤버에 접근해야 하면 inner를 명시하고, 바깥 this는 this@Outer로 가리킨다. 익명 클래스는 object : 타입 { } 형태의 객체 식으로 쓰며, Java와 달리 바깥의 var 지역 변수도 수정할 수 있다.",
          detail: [
            { h: "클래스 안에 선언할 수 있는 것" },
            {
              table: {
                head: ["선언", "바깥 인스턴스 참조", "Java 대응"],
                rows: [
                  ["`class Nested`", "없음", "static 중첩 클래스"],
                  ["`inner class Inner`", "있음. `this@Outer`로 접근", "내부 클래스"],
                  ["`object`, `companion object`", "없음", "static 싱글턴"],
                  ["`interface`, `enum class`, `data class`", "없음", "static 중첩 타입"],
                  ["함수 안의 지역 클래스", "바깥 변수 캡처", "지역 클래스"],
                  ["객체 식 `object : T { }`", "바깥 변수와 this 캡처", "익명 클래스"]
                ]
              }
            },
            { h: "객체 식" },
            {
              list: [
                "여러 타입을 한 번에 구현할 수 있다: `object : Base(), Clickable, Closeable { }`",
                "Java 익명 클래스와 달리 바깥의 var 지역 변수를 읽고 바꿀 수 있다.",
                "객체 식은 실행될 때마다 새 객체를 만든다. `object` 선언은 싱글턴이다.",
                "메서드가 하나뿐인 인터페이스라면 람다가 더 짧다. 메서드가 둘 이상이거나 객체가 자기 상태를 가져야 할 때 객체 식을 쓴다.",
                "람다 안의 `this`는 바깥 클래스이고, 객체 식 안의 `this`는 그 객체 자신이다. 리스너 안에서 자기 자신을 해제해야 하면 객체 식을 쓴다."
              ]
            },
            { h: "this 표기" },
            {
              table: {
                head: ["표기", "가리키는 것"],
                rows: [
                  ["`this`", "가장 안쪽의 수신 객체"],
                  ["`this@Outer`", "바깥 클래스 Outer의 인스턴스"],
                  ["`this@apply`", "apply 블록의 수신 객체(함수 이름이 라벨)"],
                  ["`super@Outer.f()`", "바깥 클래스의 상위 구현"]
                ]
              }
            },
            { h: "누수와의 관계" },
            {
              list: [
                "inner class, 그리고 바깥 멤버를 쓰는 객체 식과 람다는 바깥 인스턴스를 붙잡는다.",
                "이런 객체를 싱글턴, static 필드, 오래 도는 스레드에 넘기면 Activity가 해제되지 않는다.",
                "Kotlin의 중첩 클래스는 기본이 바깥 참조가 없는 쪽이라 Java보다 실수할 여지가 적다."
              ]
            }
          ],
          java: `class Outer {
    private final String name;
    Outer(String name) { this.name = name; }
    static class Nested {            // static을 붙여야 바깥 참조가 없음
        String hello() { return "Nested"; }
    }
    class Inner {                    // 바깥 인스턴스를 암묵적으로 참조
        String hello() { return "Inner of " + Outer.this.name; }
    }
}
// 익명 클래스에서는 effectively final 지역 변수만 읽을 수 있다.`,
          kotlin: `class Outer(private val name: String) {
    class Nested {                         // Java의 static class
        fun hello() = "Nested"             // name에 접근할 수 없음
    }
    inner class Inner {                    // Java의 (non-static) 내부 클래스
        fun hello() = "Inner of \${this@Outer.name}"
    }
}

interface ClickListener { fun onClick(id: Int) }

fun main() {
    println(Outer.Nested().hello())
    println(Outer("A").Inner().hello())

    var clicks = 0
    val listener = object : ClickListener {   // 익명 클래스
        override fun onClick(id: Int) {
            clicks++                          // 바깥 var 수정 가능
        }
    }
    listener.onClick(1)
    listener.onClick(2)
    println(clicks)
}`,
          output: `Nested
Inner of A
2`,
          steps: [
            "Nested는 Outer 인스턴스 없이 생성",
            "Inner는 Outer(\"A\") 인스턴스를 통해 생성하고 this@Outer로 바깥에 접근",
            "object : ClickListener가 인터페이스를 구현한 일회용 객체를 생성",
            "객체 식이 바깥 지역 변수 clicks를 캡처해 수정"
          ],
          pitfall: "inner class와 객체 식은 바깥 인스턴스를 붙잡는다. Activity 안의 inner 콜백을 오래 사는 객체에 등록하면 누수된다. 메서드가 하나뿐인 인터페이스라면 객체 식보다 람다가 짧다.",
          practice: "RecyclerView의 ViewHolder는 중첩 클래스(바깥 참조 없음)로 두고, Adapter의 상태가 필요하면 생성자로 넘긴다.",
          fill: `class Outer(private val name: String) {
    class Nested {
        fun hello() = "Nested"
    }
    «inner class» Inner {
        fun hello() = "Inner of \${«this@Outer».name}"
    }
}

interface ClickListener { fun onClick(id: Int) }

fun main() {
    println(Outer.Nested().hello())
    println(Outer("A").Inner().hello())

    var clicks = 0
    val listener = «object :» ClickListener {
        override fun onClick(id: Int) {
            clicks++
        }
    }
    listener.onClick(1)
    listener.onClick(2)
    println(clicks)
}`,
          quiz: [
            {
              q: "Kotlin의 class A { class B } 에서 B는 A 인스턴스를 참조하는가?",
              options: [
                "아니다. Java의 static 중첩과 같다",
                "그렇다. Java의 내부 클래스와 같다",
                "inner를 붙여도 참조하지 않는다"
              ],
              answer: 0,
              explain: "Kotlin은 기본이 바깥 참조 없는 중첩 클래스다. 참조가 필요할 때만 inner를 붙인다."
            },
            {
              q: "inner class 안에서 바깥 클래스의 인스턴스를 가리키는 표현은?",
              options: [
                "this@Outer",
                "Outer.this",
                "super"
              ],
              answer: 0,
              explain: "Kotlin은 라벨 문법을 쓴다. Java의 Outer.this가 this@Outer다."
            }
          ]
        }
      ],
      project: {
        task: "읽기 전용 공개 count와 내부 increment()를 가진 Counter를 작성하세요.",
        solution: `class Counter {
    var count = 0
        private set
    fun increment() { count++ }
}`
      },
      interview: "프로퍼티가 필드와 동일한가? 아니다. 접근자를 통해 노출되는 개념이며 backing field가 없을 수도 있다."
    },
    {
      id: "data-sealed",
      title: "Data Class, enum, object, sealed, value class",
      desc: "데이터 모델, 고정 상수, 싱글턴, 닫힌 상태 계층을 표현하는 선언을 익힙니다.",
      topics: [
        {
          id: "data-class",
          title: "data class와 구조 분해",
          level: "core",
          runnable: true,
          key: "equals, hashCode, toString, getter를 직접 쓰던 DTO는 data class 한 줄이다. 값을 바꿀 때는 setter 대신 copy로 새 객체를 만든다.",
          syntax: "data class User(val id: Int, val name: String) · copy · componentN · == · ===",
          why: "data class는 주 생성자의 프로퍼티를 기반으로 equals, hashCode, toString, componentN, copy 등을 자동 생성한다. ==는 구조적 동등성을 검사하고 ===는 참조 동일성을 검사한다. 구조 분해의 괄호는 component1, component2 등을 순서대로 호출한다.",
          detail: [
            { h: "자동으로 만들어지는 멤버" },
            {
              table: {
                head: ["멤버", "내용"],
                rows: [
                  ["`equals()` / `hashCode()`", "주 생성자 프로퍼티의 값으로 비교"],
                  ["`toString()`", "`User(id=1, name=Kim)` 형태"],
                  ["`copy(...)`", "일부 프로퍼티만 바꾼 새 객체"],
                  ["`component1()`, `component2()` ...", "구조 분해 `val (id, name) = user`"]
                ]
              }
            },
            {
              list: [
                "본문에 선언한 프로퍼티는 위 멤버들에 포함되지 않는다."
              ]
            },
            { h: "조건과 제약" },
            {
              list: [
                "주 생성자에 매개변수가 하나 이상 있어야 하고 모두 val이나 var여야 한다.",
                "data class 자신은 final이다. open, abstract, sealed, inner를 붙일 수 없다.",
                "인터페이스를 구현하거나 sealed 타입의 하위 타입이 되는 것은 된다.",
                "equals나 toString을 직접 쓰면 그것이 쓰인다."
              ]
            },
            { h: "Java record와 비교" },
            {
              table: {
                head: ["항목", "Kotlin data class", "Java record"],
                rows: [
                  ["프로퍼티 변경", "val 권장, var도 가능", "항상 final"],
                  ["일부만 바꾼 복사", "`copy(name = \"Lee\")`", "없다. 생성자를 다시 호출"],
                  ["구조 분해", "`val (a, b) = x`", "Java 21 패턴 매칭"],
                  ["다른 클래스 상속", "가능", "불가"]
                ]
              }
            },
            { h: "주의할 점" },
            {
              list: [
                "`copy`는 얕은 복사다. 안에 든 MutableList는 원본과 복사본이 함께 쓴다.",
                "var 프로퍼티를 가진 data class를 HashSet이나 HashMap의 키로 넣은 뒤 값을 바꾸면 찾을 수 없게 된다. 프로퍼티는 val로 둔다.",
                "배열 프로퍼티는 equals가 참조로 비교된다. List를 쓴다.",
                "프로퍼티가 많으면 구조 분해보다 이름으로 접근하는 편이 안전하다.",
                "의미가 있는 두 값은 Pair보다 이름 있는 data class로 만든다."
              ]
            },
            { h: "쓰이는 곳" },
            { p: "서버 응답 DTO, Room의 Entity, 화면 상태(UiState), Navigation 인자, 테스트의 기대값 비교(`assertEquals(expected, actual)`)." }
          ],
          java: `// Java record (지원되는 Java 환경)
record User(int id, String name) {}
User a = new User(1, "Kim");
User b = new User(a.id(), "Lee");
System.out.println(a.equals(b));`,
          kotlin: `data class User(val id: Int, val name: String)

fun main() {
    val a = User(1, "Kim")
    val b = a.copy(name = "Lee")   // id는 그대로
    val c = User(1, "Kim")
    println(a)                     // toString 자동 생성
    println(a == c)                // equals: 값 비교
    println(a === c)               // 참조 비교
    val (id, name) = b             // 구조 분해
    println("$id $name")
}`,
          output: `User(id=1, name=Kim)
true
false
1 Lee`,
          steps: [
            "주 생성자의 val을 데이터 필드로 정의",
            "copy가 새 User를 생성",
            "구조 분해로 두 프로퍼티 꺼냄",
            "equals는 주 생성자 프로퍼티 기준 비교"
          ],
          pitfall: "copy는 깊은 복사가 아니라 얕은 복사다. 내부 mutable 객체 참조도 공유될 수 있다.",
          practice: "Compose UI State에 data class와 copy를 적용해 변경 상태를 새 객체로 만든다.",
          fill: `«data class» User(val id: Int, val name: String)

fun main() {
    val a = User(1, "Kim")
    val b = a.«copy»(name = "Lee")
    val c = User(1, "Kim")
    println(a)
    println(a == c)
    println(a «===» c)
    val «(id, name)» = b
    println("$id $name")
}`,
          quiz: [
            {
              q: "data class의 copy는 기본적으로 깊은 복사인가?",
              options: [
                "예",
                "아니오",
                "컬렉션 프로퍼티만 깊은 복사한다"
              ],
              answer: 1,
              explain: "참조 타입 필드는 같은 객체를 가리킬 수 있다."
            },
            {
              q: "data class P(val a: Int) { var memo = \"\" } 에서 memo만 다른 두 객체를 ==로 비교하면?",
              options: [
                "true: 주 생성자의 프로퍼티만 비교한다",
                "false: 모든 프로퍼티를 비교한다",
                "컴파일 오류가 난다"
              ],
              answer: 0,
              explain: "data class가 만드는 equals, hashCode, toString, copy는 주 생성자에 선언된 프로퍼티만 사용한다."
            },
            {
              q: "출력은?",
              options: [
                "[1, 9]",
                "[1]",
                "[9]"
              ],
              answer: 0,
              explain: "copy는 얕은 복사다. x와 y가 같은 MutableList를 가리킨다.",
              code: `data class P(val a: Int, val tags: MutableList<Int>)

fun main() {
    val x = P(1, mutableListOf(1))
    val y = x.copy(a = 2)
    y.tags.add(9)
    println(x.tags)
}`
            }
          ]
        },
        {
          id: "enum-class",
          title: "enum class",
          level: "core",
          runnable: true,
          key: "Java enum과 거의 같다. 선언이 enum class이고, 목록은 values() 대신 entries, switch 대신 else 없는 when으로 쓴다.",
          syntax: `enum class Level(val label: String) { LOW("낮음"), HIGH("높음"); fun ... } · entries · valueOf · name · ordinal`,
          why: "enum class는 정해진 개수의 인스턴스만 갖는 타입이다. 생성자 프로퍼티와 메서드를 가질 수 있고, 상수 목록 뒤에 멤버를 선언하려면 세미콜론으로 구분한다(Kotlin에서 세미콜론이 꼭 필요한 드문 자리다). 모든 상수를 처리한 when은 else 없이 값으로 쓸 수 있고, 상수를 추가하면 처리하지 않은 when이 컴파일 오류가 된다. entries는 Kotlin 1.9부터 values()를 대신하는 불변 리스트다.",
          detail: [
            { h: "enum이 제공하는 멤버" },
            {
              table: {
                head: ["멤버", "설명"],
                rows: [
                  ["`name`", "상수 이름(String)"],
                  ["`ordinal`", "선언 순서. 0부터"],
                  ["`entries`", "전체 상수 목록. Kotlin 1.9부터 `values()`를 대신한다"],
                  ["`valueOf(\"X\")`", "이름으로 상수 찾기. 없으면 IllegalArgumentException"],
                  ["`a < b`, `compareTo`", "선언 순서로 비교"],
                  ["`enumValueOf<T>(\"X\")`, `enumEntries<T>()`", "타입 인자로 받는 버전"]
                ]
              }
            },
            { h: "enum 안에 둘 수 있는 것" },
            {
              list: [
                "생성자 프로퍼티, 메서드, 인터페이스 구현, companion object",
                "상수마다 다른 구현(추상 메서드):"
              ]
            },
            {
              lang: "kotlin",
              code: `enum class Op(val symbol: String) {
    PLUS("+") { override fun apply(a: Int, b: Int) = a + b },
    MINUS("-") { override fun apply(a: Int, b: Int) = a - b };

    abstract fun apply(a: Int, b: Int): Int

    companion object {
        fun from(symbol: String): Op? = entries.find { it.symbol == symbol }
    }
}`
            },
            {
              list: [
                "다른 클래스를 상속할 수는 없다."
              ]
            },
            { h: "enum과 sealed 타입의 선택" },
            {
              table: {
                head: ["항목", "enum class", "sealed class / interface"],
                rows: [
                  ["인스턴스", "상수마다 하나", "하위 타입마다 여러 개 만들 수 있다"],
                  ["상태별 데이터", "모든 상수가 같은 프로퍼티 구성", "타입마다 다른 프로퍼티"],
                  ["전체 목록", "`entries`", "없다"],
                  ["저장·전송", "이름 문자열로 간단", "직접 변환해야 한다"]
                ]
              }
            },
            { h: "when과 함께" },
            {
              list: [
                "모든 상수를 분기하면 else가 필요 없다.",
                "else를 넣어 두면 상수를 추가했을 때 컴파일러가 알려 주지 않는다.",
                "서버에서 모르는 값이 올 수 있으면 `UNKNOWN` 상수를 두고 변환 함수에서 처리한다."
              ]
            }
          ],
          java: `enum Level {
    LOW("낮음"), MID("보통"), HIGH("높음");
    private final String label;
    Level(String label) { this.label = label; }
    String getLabel() { return label; }
}
String color(Level level) {
    switch (level) {
        case LOW: return "green";
        case MID: return "yellow";
        default: return "red";   // default가 누락 검사를 가린다
    }
}`,
          kotlin: `enum class Level(val label: String) {
    LOW("낮음"), MID("보통"), HIGH("높음");   // 멤버가 뒤따르면 ; 필요

    fun isAtLeast(other: Level) = ordinal >= other.ordinal
}

fun color(level: Level): String = when (level) {   // else 없음
    Level.LOW -> "green"
    Level.MID -> "yellow"
    Level.HIGH -> "red"
}

fun main() {
    println(Level.entries)
    println(Level.valueOf("MID").label)
    println(Level.HIGH.isAtLeast(Level.MID))
    println(color(Level.LOW))
    println(Level.entries.map { it.name.lowercase() })
}`,
          output: `[LOW, MID, HIGH]
보통
true
green
[low, mid, high]`,
          steps: [
            "각 상수는 생성자 인자를 받은 단일 인스턴스",
            "entries가 선언 순서대로 담긴 리스트를 반환",
            "valueOf는 이름이 일치하는 상수를 찾고 없으면 예외",
            "when이 세 상수를 모두 처리했으므로 else가 필요 없음"
          ],
          pitfall: "valueOf는 없는 이름에 IllegalArgumentException을 던진다. 서버 문자열을 바꿀 때는 entries.find { it.name == value } 로 null을 받는다. ordinal을 DB에 저장하면 상수 순서를 바꾸는 순간 데이터가 깨진다. 이름이나 별도 코드 값을 저장한다.",
          practice: "정렬 기준이나 필터 탭처럼 딸린 데이터가 없는 고정 선택지는 enum, 상태마다 다른 데이터를 가지면 sealed 타입을 쓴다.",
          fill: `«enum class» Level(val label: String) {
    LOW("낮음"), MID("보통"), HIGH("높음")«;»

    fun isAtLeast(other: Level) = ordinal >= other.ordinal
}

fun color(level: Level): String = when (level) {
    Level.LOW -> "green"
    Level.MID -> "yellow"
    Level.HIGH -> "red"
}

fun main() {
    println(Level.«entries»)
    println(Level.«valueOf»("MID").label)
    println(Level.HIGH.isAtLeast(Level.MID))
    println(color(Level.LOW))
    println(Level.entries.map { it.name.lowercase() })
}`,
          quiz: [
            {
              q: "enum 상수 목록 뒤에 함수를 선언할 때 필요한 것은?",
              options: [
                "마지막 상수 뒤의 세미콜론",
                "companion object",
                "open 키워드"
              ],
              answer: 0,
              explain: "상수 목록과 멤버 선언을 세미콜론으로 구분한다."
            },
            {
              q: "enum에 상수 ARCHIVED를 추가했다. else 없이 값으로 쓰던 when은 어떻게 되나?",
              options: [
                "컴파일 오류로 누락을 알려 준다",
                "실행 중 조용히 null을 반환한다",
                "자동으로 첫 번째 분기를 선택한다"
              ],
              answer: 0,
              explain: "값으로 쓰는 when은 모든 경우를 처리해야 한다. else를 넣지 않았기 때문에 컴파일러가 누락을 잡아 준다."
            }
          ]
        },
        {
          id: "object-companion",
          title: "object와 companion object",
          level: "core",
          runnable: true,
          key: "static 키워드가 없다. 싱글턴은 object, 클래스에 딸린 static 멤버와 팩토리는 companion object에 둔다.",
          syntax: "object Session · companion object · object : Interface",
          why: "object 선언은 이름을 가진 싱글턴 객체를 정의한다. JVM에서 필요 시 초기화되며 싱글턴 인스턴스를 사용한다. companion object는 클래스 인스턴스 없이 접근하는 객체로 팩토리나 상수를 담기 적합하다. object : Interface는 익명 객체를 생성하는 객체 표현식이다.",
          detail: [
            { h: "object 키워드의 쓰임" },
            {
              table: {
                head: ["형태", "의미", "만들어지는 시점"],
                rows: [
                  ["`object Name { }`", "싱글턴 선언", "처음 접근할 때. 스레드에 안전하다"],
                  ["`companion object { }`", "클래스에 딸린 객체. 클래스당 하나", "바깥 클래스가 로딩될 때"],
                  ["`object : T { }`", "익명 객체 식", "그 코드가 실행될 때마다"],
                  ["`data object Name`", "toString이 이름으로 나오는 싱글턴(Kotlin 1.9부터)", "처음 접근할 때"]
                ]
              }
            },
            { h: "Java static을 옮기는 곳" },
            {
              table: {
                head: ["Java", "Kotlin"],
                rows: [
                  ["static 유틸 메서드", "최상위 함수"],
                  ["static 팩토리 메서드", "companion object의 함수"],
                  ["`static final` 상수", "`const val`(최상위 또는 companion)"],
                  ["static 필드", "object나 companion의 프로퍼티"],
                  ["static 초기화 블록", "companion의 `init { }`"],
                  ["싱글턴 클래스", "`object`"]
                ]
              }
            },
            { h: "companion object 세부" },
            {
              list: [
                "바깥 클래스의 private 생성자와 멤버에 접근할 수 있다. 그래서 팩토리 함수를 두기에 맞다.",
                "이름을 붙이거나(`companion object Factory`) 인터페이스를 구현할 수 있다.",
                "확장할 수 있다: `fun User.Companion.fromJson(json: String): User`",
                "JVM의 진짜 static이 아니라 `Companion`이라는 객체의 멤버다. Java에서는 `User.Companion.create()`로 보인다.",
                "`@JvmStatic`, `@JvmField`, `const`를 붙이면 Java에서 static처럼 접근된다."
              ]
            },
            { h: "const val의 조건" },
            {
              list: [
                "최상위, object, companion object 안에서만 선언한다.",
                "기본 타입과 String만 된다. 함수 호출 결과는 넣을 수 없다.",
                "컴파일할 때 사용하는 쪽에 값이 그대로 박힌다. 프로퍼티 중에서 어노테이션 인자로 쓸 수 있는 것은 const val뿐이다."
              ]
            },
            { h: "싱글턴을 쓸 때" },
            {
              list: [
                "object는 생성자 매개변수를 가질 수 없다. Context처럼 인자가 필요한 싱글턴은 DI(Hilt의 `@Singleton`)로 만든다.",
                "object 안의 var는 전역 가변 상태다. 테스트끼리 서로 영향을 주고 동시 접근에도 보호되지 않는다."
              ]
            }
          ],
          java: `class Session {
    static final Session INSTANCE = new Session();
    String token;
    private Session() {}
}
class User {
    private User(String name) {}
    static User create(String name) { return new User(name); }
}
Runnable listener = new Runnable() {
    public void run() { System.out.println("Run"); }
};`,
          kotlin: `object Session {                          // 싱글턴
    var token: String? = null
}

class User private constructor(val name: String) {
    companion object {
        const val MAX_NAME = 10
        fun create(name: String) = User(name.take(MAX_NAME))
    }
}

fun main() {
    Session.token = "abc"
    println(Session.token)
    val user = User.create("KotlinDeveloper")   // 클래스 이름으로 호출
    println(user.name)
    val task = object : Runnable {              // 익명 객체
        override fun run() = println("Run")
    }
    task.run()
}`,
          output: `abc
KotlinDeve
Run`,
          steps: [
            "object는 단일 인스턴스 제공",
            "companion은 클래스와 연결된 객체",
            "create로 private 생성자 접근",
            "익명 object는 인터페이스 구현 객체 생성"
          ],
          pitfall: "object의 초기화 안전성이 내부 mutable 상태의 동시성까지 보장하지는 않는다. companion 멤버는 JVM static과 동일하지 않을 수 있다.",
          practice: "상수나 팩토리에는 companion을, 의존성은 가능하면 DI로 관리한다.",
          fill: `«object» Session {
    var token: String? = null
}

class User «private constructor»(val name: String) {
    «companion object» {
        «const val» MAX_NAME = 10
        fun create(name: String) = User(name.take(MAX_NAME))
    }
}

fun main() {
    Session.token = "abc"
    println(Session.token)
    val user = User.create("KotlinDeveloper")
    println(user.name)
    val task = object : Runnable {
        override fun run() = println("Run")
    }
    task.run()
}`,
          quiz: [
            {
              q: "companion object의 일반 함수가 항상 Java static 메서드인가?",
              options: [
                "예",
                "아니오",
                "private 함수만 static이 된다"
              ],
              answer: 1,
              explain: "companion 객체의 멤버이며 @JvmStatic으로 Java static 브리지를 만들 수 있다."
            },
            {
              q: "Kotlin의 object Session { var token: String? = null } 을 Java에서 읽는 코드는?",
              options: [
                "Session.INSTANCE.getToken()",
                "Session.getToken()",
                "new Session().getToken()"
              ],
              answer: 0,
              explain: "object는 INSTANCE라는 static 필드에 담긴 싱글턴으로 컴파일된다. @JvmStatic이나 @JvmField를 붙이면 더 짧게 접근할 수 있다."
            }
          ]
        },
        {
          id: "sealed",
          title: "sealed 타입과 빠짐없는 when",
          level: "core",
          runnable: true,
          key: "상태마다 들고 있는 데이터가 다르면 enum 대신 sealed 타입을 쓴다. 하위 타입이 컴파일 시점에 닫혀 있어 when에서 빠뜨린 경우를 컴파일러가 잡는다.",
          syntax: "sealed interface · data object · data class · when (else 없음)",
          why: "sealed 타입은 직접 하위 타입을 같은 모듈의 같은 패키지 안에서만 선언할 수 있게 닫아 둔 타입이다. 하위 타입마다 다른 프로퍼티를 가질 수 있어 로딩, 성공, 실패처럼 모양이 다른 상태를 표현하기 좋다. 데이터가 없는 상태는 data object로 선언하면 toString이 이름으로 나온다(Kotlin 1.9+). 컴파일러가 하위 타입 전체를 알고 있으므로 when이 모든 경우를 처리했는지 검사한다.",
          detail: [
            { h: "sealed class와 sealed interface" },
            {
              table: {
                head: ["항목", "sealed class", "sealed interface"],
                rows: [
                  ["생성자와 공통 프로퍼티", "가질 수 있다", "없다"],
                  ["하위 타입이 여러 개를 구현", "불가(클래스는 하나만 상속)", "가능"],
                  ["고르는 기준", "공통 상태가 필요할 때", "그 밖의 경우(기본)"]
                ]
              }
            },
            {
              list: [
                "하위 타입은 같은 모듈의 같은 패키지 안에서만 선언할 수 있다. 보통 sealed 타입 안에 중첩해서 `UiState.Loading`처럼 쓴다."
              ]
            },
            { h: "하위 타입으로 쓸 수 있는 것" },
            {
              table: {
                head: ["선언", "쓰는 경우"],
                rows: [
                  ["`data object Loading`", "데이터가 없는 상태"],
                  ["`data class Success(val items: List<Item>)`", "데이터가 있는 상태"],
                  ["일반 `class`", "값 비교가 필요 없을 때"],
                  ["또 다른 sealed 타입", "계층을 나눌 때"]
                ]
              }
            },
            { h: "빠짐없는 when이 되는 조건" },
            {
              list: [
                "when의 대상이 sealed 타입이고 모든 하위 타입을 분기했다.",
                "object 하위 타입은 이름만으로(`UiState.Loading ->`), class 하위 타입은 `is`로 분기한다.",
                "값으로 쓰는 when은 항상 검사하고, 문으로 쓰는 when도 Kotlin 1.7부터 누락이 오류다."
              ]
            },
            { h: "자주 쓰는 모양" },
            {
              lang: "kotlin",
              code: `sealed interface LoadResult<out T> {
    data class Success<T>(val data: T) : LoadResult<T>
    data class Failure(val error: Throwable) : LoadResult<Nothing>
}`
            },
            {
              list: [
                "화면 상태(UiState), 작업 결과, 사용자 동작(Action), 오류 종류, 내비게이션 목적지를 이렇게 표현한다."
              ]
            },
            { h: "Java와 비교" },
            {
              list: [
                "Java 17의 `sealed ... permits A, B`와 같다. Kotlin은 permits 목록 없이 선언 위치로 정한다.",
                "라이브러리의 공개 API로 내보낸 sealed 타입에 하위 타입을 추가하면 사용하는 쪽의 when이 컴파일되지 않게 된다."
              ]
            }
          ],
          java: `// Java 17+: sealed interface + record
sealed interface UiState permits Loading, Success, Error {}
record Loading() implements UiState {}
record Success(List<String> names) implements UiState {}
record Error(String message) implements UiState {}
// Java 21의 switch 패턴 매칭 전에는 instanceof 체인으로 분기했다.`,
          kotlin: `sealed interface UiState {
    data object Loading : UiState
    data class Success(val names: List<String>) : UiState
    data class Error(val message: String) : UiState
}

fun label(state: UiState): String = when (state) {     // else 없음
    UiState.Loading -> "로딩"
    is UiState.Success -> "성공 \${state.names.size}건"   // 스마트 캐스트
    is UiState.Error -> "실패: \${state.message}"
}

fun main() {
    println(label(UiState.Loading))
    println(label(UiState.Success(listOf("A", "B"))))
    println(label(UiState.Error("timeout")))
    println(UiState.Loading)     // data object라 이름이 출력됨
}`,
          output: `로딩
성공 2건
실패: timeout
Loading`,
          steps: [
            "sealed interface가 하위 타입을 이 파일의 세 가지로 제한",
            "Loading은 데이터 없는 단일 객체, Success와 Error는 각자 다른 데이터를 보유",
            "when의 is 분기 안에서 state가 해당 타입으로 스마트 캐스트",
            "세 경우를 모두 처리했으므로 else 없이 값으로 사용"
          ],
          pitfall: "when에 else를 넣으면 새 상태를 추가해도 컴파일러가 알려 주지 않는다. sealed 타입 분기에는 else를 쓰지 않는다. 공통 프로퍼티나 생성자가 필요 없으면 sealed class보다 sealed interface를 쓴다.",
          practice: "로딩, 성공, 실패 상태 각각에 필요한 데이터만 갖게 한다.",
          fill: `«sealed interface» UiState {
    «data object» Loading : UiState
    data class Success(val names: List<String>) : UiState
    data class Error(val message: String) : UiState
}

fun label(state: UiState): String = when (state) {
    UiState.Loading -> "로딩"
    «is» UiState.Success -> "성공 \${state.names.size}건"
    is UiState.Error -> "실패: \${state.message}"
}

fun main() {
    println(label(UiState.Loading))
    println(label(UiState.Success(listOf("A", "B"))))
    println(label(UiState.Error("timeout")))
    println(UiState.Loading)
}`,
          quiz: [
            {
              q: "sealed UiState에 새 상태를 추가하고 exhaustive when에서 빠뜨리면?",
              options: [
                "새 상태는 조용히 무시된다",
                "컴파일 오류가 난다",
                "실행 중 NPE가 난다"
              ],
              answer: 1,
              explain: "모든 경우를 처리해야 하는 when 표현식에서는 누락된 분기를 추가해야 한다."
            },
            {
              q: "sealed 타입을 when으로 분기하면서 else를 넣으면 생기는 문제는?",
              options: [
                "새 타입을 빠뜨려도 알려 주지 않는다",
                "스마트 캐스트가 되지 않아 오류가 난다",
                "실행 속도가 크게 느려진다"
              ],
              answer: 0,
              explain: "else가 나머지 전부를 받아 버려서 새 타입이 조용히 else로 처리된다."
            }
          ]
        },
        {
          id: "value-class-typealias",
          title: "value class와 typealias",
          level: "deep",
          runnable: true,
          key: "String userId, String orderId처럼 같은 타입이 섞이는 실수를 value class로 막는다. 실행 중에는 대부분 감싼 값 그대로라 객체 할당 비용이 거의 없다.",
          syntax: "@JvmInline value class UserId(val value: String) · typealias Handler = (Int) -> Unit",
          why: "value class는 프로퍼티 하나를 감싸는 타입이다. 컴파일러는 UserId와 OrderId를 서로 다른 타입으로 검사하지만, 바이트코드에서는 가능한 한 내부 값(String)으로 바꿔 넣어 래퍼 객체를 만들지 않는다. JVM에서는 @JvmInline을 붙여야 한다. typealias는 새 타입을 만들지 않고 긴 타입에 별명만 붙인다. 그래서 typealias로는 두 String을 구분할 수 없다.",
          detail: [
            { h: "세 가지 비교" },
            {
              table: {
                head: ["항목", "value class", "typealias", "프로퍼티 1개인 data class"],
                rows: [
                  ["새 타입인가", "그렇다", "아니다. 같은 타입의 다른 이름", "그렇다"],
                  ["실행 중 비용", "대부분 없다", "없다", "객체 할당"],
                  ["equals", "감싼 값으로 비교", "–", "값으로 비교"],
                  ["Java에서 사용", "어렵다", "원래 타입 그대로", "쉽다"]
                ]
              }
            },
            { h: "value class 규칙" },
            {
              list: [
                "JVM에서는 선언 위에 `@JvmInline`을 붙여야 한다.",
                "주 생성자에 val 프로퍼티 하나만 둔다.",
                "init 블록, 메서드, 계산 프로퍼티, 인터페이스 구현은 된다. 저장소가 있는 프로퍼티를 더 두거나 상속하는 것은 안 된다.",
                "`===`(참조 비교)는 쓸 수 없다.",
                "감싼 객체가 실제로 만들어지는(박싱되는) 경우: 제네릭 인자로 쓸 때(`List<UserId>`), 인터페이스 타입으로 다룰 때, 기본 타입을 감싼 것을 nullable로 쓸 때.",
                "표준 라이브러리의 예: `kotlin.time.Duration`, `UInt`, `Result`."
              ]
            },
            { h: "typealias를 쓰는 곳" },
            {
              list: [
                "긴 함수 타입에 이름 붙이기: `typealias OnResult = (Result<User>) -> Unit`",
                "긴 제네릭 타입 줄이기: `typealias UserMap = Map<String, List<User>>`",
                "최상위에 선언한다. Kotlin 2.3부터는 클래스, 인터페이스, object 안에도 선언할 수 있다. 함수 안에는 선언할 수 없다.",
                "이름이 겹치는 두 클래스를 함께 쓸 때는 typealias 대신 import 별칭도 된다: `import com.a.User as RemoteUser`"
              ]
            }
          ],
          java: `// 대응 문법이 없어 래퍼 클래스를 만든다(객체 할당 발생).
final class UserId {
    final String value;
    UserId(String value) { this.value = value; }
}
// 그래서 실무에서는 String을 그대로 넘기다 순서를 바꿔 넣는 버그가 생긴다.
String cancel(String userId, String orderId) { ... }`,
          kotlin: `@JvmInline
value class UserId(val value: String)

@JvmInline
value class OrderId(val value: String) {
    init { require(value.startsWith("O-")) { "주문 ID 형식 오류" } }
}

typealias ClickHandler = (UserId) -> Unit   // 별명일 뿐 새 타입이 아님

fun cancel(user: UserId, order: OrderId) =
    "\${user.value}가 \${order.value} 취소"

fun main() {
    val user = UserId("U-1")
    val order = OrderId("O-9")
    println(cancel(user, order))
    // cancel(order, user)   // 컴파일 오류: 순서를 바꿔 넣을 수 없음
    val onClick: ClickHandler = { println("clicked \${it.value}") }
    onClick(user)
    println(user)
}`,
          output: `U-1가 O-9 취소
clicked U-1
UserId(value=U-1)`,
          steps: [
            "UserId와 OrderId는 컴파일할 때 서로 다른 타입으로 검사",
            "init 블록이 생성 시 형식을 검증",
            "바이트코드에서는 대부분 String으로 치환되어 전달",
            "ClickHandler는 (UserId) -> Unit의 다른 이름일 뿐"
          ],
          pitfall: "value class를 제네릭 인자, nullable 타입, 인터페이스 타입으로 쓰면 박싱되어 객체가 생긴다. Java에서는 value class를 받는 함수의 이름이 바뀌어(맹글링) 호출하기 어렵다. Java와 공유하는 API에는 쓰지 않는다.",
          practice: "Compose의 Color, Dp와 kotlin.time.Duration이 value class다. 직접 쓸 때는 ID, 금액, 단위처럼 원시 타입이 섞이기 쉬운 값에 적용한다.",
          fill: `@JvmInline
«value class» UserId(val value: String)

@JvmInline
value class OrderId(val value: String) {
    «init» { require(value.startsWith("O-")) { "주문 ID 형식 오류" } }
}

«typealias» ClickHandler = (UserId) -> Unit

fun cancel(user: UserId, order: OrderId) =
    "\${user.value}가 \${order.value} 취소"

fun main() {
    val user = UserId("U-1")
    val order = OrderId("O-9")
    println(cancel(user, order))

    val onClick: ClickHandler = { println("clicked \${it.value}") }
    onClick(user)
    println(user)
}`,
          quiz: [
            {
              q: "typealias Name = String 으로 선언한 Name과 String의 관계는?",
              options: [
                "완전히 같은 타입이라 서로 그대로 대입된다",
                "서로 다른 타입이라 변환이 필요하다",
                "Name이 String의 하위 타입이다"
              ],
              answer: 0,
              explain: "typealias는 별명만 만든다. 타입을 구분하려면 value class를 써야 한다."
            },
            {
              q: "value class를 쓰는 주된 이유는?",
              options: [
                "할당 비용 없이 타입을 구분한다",
                "여러 프로퍼티를 묶어 equals를 생성한다",
                "값을 여러 스레드에서 공유한다"
              ],
              answer: 0,
              explain: "프로퍼티는 하나만 가질 수 있고, 컴파일러가 가능한 곳에서 내부 값으로 대체한다."
            }
          ]
        }
      ],
      project: {
        task: "로딩, 성공(data), 실패(message) 3가지 상태를 sealed interface로 모델링하고 when으로 UI 메시지를 반환하세요.",
        solution: `sealed interface UiState {
    data object Loading : UiState
    data class Success(val data: String) : UiState
    data class Error(val message: String) : UiState
}
fun label(state: UiState) = when (state) {
    UiState.Loading -> "로딩"
    is UiState.Success -> state.data
    is UiState.Error -> state.message
}`
      },
      interview: "data class의 equals/hashCode/copy는 어떤 프로퍼티를 기준으로 생성되는가?"
    },
    {
      id: "inheritance",
      title: "상속, 인터페이스, SAM",
      desc: "기본이 final인 Kotlin의 상속 규칙과 인터페이스, 람다로 구현하는 인터페이스를 Java와 비교합니다.",
      topics: [
        {
          id: "open-override",
          title: "open, override, super",
          level: "core",
          runnable: true,
          key: "Java와 반대로 클래스와 메서드가 기본 final이다. 상속과 재정의를 허용하려면 open을 붙이고, 재정의할 때는 override가 필수다.",
          syntax: "open class Parent · class Child : Parent() · override fun · super",
          why: "Kotlin의 일반 클래스와 멤버는 기본적으로 final이다. 상속이나 오버라이드를 허용할 때 open을 붙인다. 콜론 뒤는 상위 타입, Parent()는 상위 생성자 호출이다. override는 상위 멤버 재정의를 명시하고 super는 상위 구현에 접근한다.",
          detail: [
            { h: "상속에 관한 수식어" },
            {
              table: {
                head: ["수식어", "붙는 곳", "의미"],
                rows: [
                  ["(없음)", "클래스, 멤버", "final. 상속과 재정의 불가"],
                  ["`open`", "클래스, 멤버", "상속과 재정의 허용"],
                  ["`abstract`", "클래스, 멤버", "구현이 없다. 자동으로 open"],
                  ["`override`", "멤버", "재정의. 그 자체가 다시 open이다"],
                  ["`final override`", "멤버", "재정의하되 더 아래에서는 금지"],
                  ["`sealed`", "클래스", "정해진 하위 타입만"]
                ]
              }
            },
            {
              list: [
                "인터페이스의 멤버는 기본이 open이다.",
                "프로퍼티도 재정의한다. `open val x`를 `override val x`로. val을 var로 재정의할 수 있고 반대는 안 된다."
              ]
            },
            { h: "상위 생성자 호출" },
            {
              lang: "kotlin",
              code: `class A(x: Int) : Base(x)                 // 주 생성자에서 바로 호출

class B : Base {                          // 부 생성자만 있을 때
    constructor(x: Int) : super(x)
}`
            },
            { h: "초기화 순서의 함정" },
            {
              list: [
                "상위 클래스의 생성자가 실행되는 동안 하위 클래스의 프로퍼티는 아직 초기화되지 않았다.",
                "상위 생성자나 init에서 open 멤버를 부르면 하위의 재정의가 초기화 전 값(null, 0)을 보고 실행된다.",
                "생성자와 init에서는 open 멤버를 호출하지 않는다."
              ]
            },
            { h: "기본이 final인 이유와 영향" },
            {
              list: [
                "상속을 염두에 두고 설계하지 않은 클래스를 재정의하면 내부 동작이 깨지기 쉽다. Kotlin은 상속을 허용할 곳만 표시하게 했다.",
                "final 클래스를 상속해야 동작하는 도구와 부딪힌다. Mockito 4까지는 기본 설정으로 final 클래스를 mock하지 못했다. 인터페이스와 Fake를 쓰거나 MockK를 쓴다.",
                "구현을 재사용하려는 목적이라면 상속보다 인터페이스와 위임(`by`)을 먼저 본다."
              ]
            },
            { h: "Any의 멤버" },
            { p: "모든 클래스는 `Any`를 상속하고 `equals`, `hashCode`, `toString`을 재정의할 수 있다. equals를 재정의하면 hashCode도 함께 재정의한다." }
          ],
          java: `class Animal {
    final String name;
    Animal(String name) { this.name = name; }
    String speak() { return "..."; }             // 기본이 재정의 가능
    final String intro() { return name + ": " + speak(); }
}
class Dog extends Animal {
    Dog(String name) { super(name); }
    @Override String speak() { return "멍멍"; }    // @Override는 선택
}`,
          kotlin: `open class Animal(val name: String) {
    open fun speak() = "..."
    fun intro() = "$name: \${speak()}"    // open이 없어 재정의 불가
}

class Dog(name: String) : Animal(name) {
    override fun speak() = "멍멍"
}

class Puppy : Animal("강아지") {
    override fun speak() = super.speak() + " 낑"
}

fun main() {
    val animal: Animal = Dog("바둑이")
    println(animal.intro())       // 실제 타입 Dog의 speak 호출
    println(Puppy().intro())
}`,
          output: `바둑이: 멍멍
강아지: ... 낑`,
          steps: [
            "Animal과 speak에 open을 붙여 상속과 재정의를 허용",
            "Dog(name)이 상위 생성자 Animal(name)을 호출",
            "변수 타입은 Animal이지만 실행 시 Dog.speak가 선택됨",
            "Puppy는 super.speak()로 상위 구현을 재사용"
          ],
          pitfall: "override 멤버는 기본적으로 다시 override 가능하다. 막으려면 final override를 사용한다. 생성 시 open 멤버 호출은 초기화 순서 때문에 위험하다.",
          practice: "공통 Base 클래스보다는 기능 인터페이스와 조합을 먼저 고려한다.",
          fill: `«open class» Animal(val name: String) {
    «open fun» speak() = "..."
    fun intro() = "$name: \${speak()}"
}

class Dog(name: String) : «Animal(name)» {
    override fun speak() = "멍멍"
}

class Puppy : Animal("강아지") {
    override fun speak() = «super».speak() + " 낑"
}

fun main() {
    val animal: Animal = Dog("바둑이")
    println(animal.intro())
    println(Puppy().intro())
}`,
          quiz: [
            {
              q: "Kotlin class에 open이 없으면 일반적으로 상속 가능한가?",
              options: [
                "가능",
                "불가능",
                "같은 파일 안에서만 가능하다"
              ],
              answer: 1,
              explain: "Kotlin 클래스는 기본 final이다."
            },
            {
              q: "상위 클래스의 open 함수와 같은 시그니처의 함수를 override 없이 선언하면?",
              options: [
                "컴파일 오류가 난다",
                "경고만 나오고 동작한다",
                "Java의 @Override 생략처럼 정상 동작한다"
              ],
              answer: 0,
              explain: "Kotlin은 override를 반드시 쓰게 해서 의도하지 않은 재정의와 오타를 막는다."
            },
            {
              q: "출력은?",
              options: [
                "null",
                "b",
                "컴파일 오류"
              ],
              answer: 0,
              explain: "상위 생성자가 실행될 때 B의 name은 아직 초기화 전이다. 생성자와 init에서 open 멤버를 부르지 않는다.",
              code: `open class A {
    init { show() }
    open fun show() {}
}
class B : A() {
    val name = "b"
    override fun show() = println(name)
}

fun main() { B() }`
            }
          ]
        },
        {
          id: "interface-abstract",
          title: "interface, abstract, 다중 구현",
          level: "core",
          runnable: true,
          key: "extends와 implements의 구분 없이 콜론 뒤에 나열한다. 인터페이스도 구현을 가질 수 있고, 같은 이름의 기본 구현이 겹치면 super<타입>으로 고른다.",
          syntax: "interface · abstract class · abstract fun · super<A>.foo()",
          why: "인터페이스는 계약과 기본 구현을 정의할 수 있지만 일반적인 backing field는 갖지 않는다. 추상 클래스는 생성자와 상태 및 구현을 가질 수 있고 직접 인스턴스화할 수 없다. 한 클래스는 한 클래스만 상속하지만 여러 인터페이스를 구현할 수 있다.",
          detail: [
            { h: "interface와 abstract class 비교" },
            {
              table: {
                head: ["항목", "interface", "abstract class"],
                rows: [
                  ["직접 인스턴스 생성", "불가", "불가"],
                  ["생성자", "없다", "있다"],
                  ["값을 저장하는 프로퍼티", "없다", "있다"],
                  ["구현이 있는 메서드", "가능", "가능"],
                  ["한 클래스가 여러 개", "여러 개 구현 가능", "하나만 상속"],
                  ["protected 멤버", "없다", "가능"]
                ]
              }
            },
            {
              list: [
                "기본은 interface다. 공통 상태나 생성자 로직, protected 메서드가 필요할 때만 abstract class를 쓴다."
              ]
            },
            { h: "인터페이스의 프로퍼티" },
            {
              lang: "kotlin",
              code: `interface Named {
    val name: String                          // 추상: 구현하는 쪽이 제공
    val display: String get() = "[$name]"     // getter로 구현 제공
}
class User(override val name: String) : Named`
            },
            {
              list: [
                "인터페이스에는 저장소가 없으므로 `val x = 1`처럼 초기화식을 쓸 수 없다."
              ]
            },
            { h: "구현 충돌 규칙" },
            {
              list: [
                "두 인터페이스에 같은 시그니처의 멤버가 있으면 구현하는 클래스가 반드시 override해야 한다. 한쪽에만 구현이 있어도 마찬가지다.",
                "override 안에서 `super<A>.f()`로 어느 쪽 구현을 쓸지 고른다."
              ]
            },
            { h: "선언 문법" },
            {
              list: [
                "`class C : Base(), A, B`: 괄호가 있는 것이 상위 클래스(생성자 호출), 나머지가 인터페이스다. 순서는 상관없다.",
                "인터페이스가 다른 인터페이스를 상속할 수 있다: `interface B : A`",
                "Java의 default 메서드가 Kotlin 인터페이스의 구현 있는 메서드에 해당한다."
              ]
            },
            { h: "인터페이스의 변형" },
            {
              table: {
                head: ["선언", "용도"],
                rows: [
                  ["`interface`", "일반"],
                  ["`fun interface`", "추상 메서드 하나. 람다로 구현할 수 있다"],
                  ["`sealed interface`", "구현체가 정해진 계층"]
                ]
              }
            }
          ],
          java: `interface Logger {
    default void log(String text) { System.out.println("LOG " + text); }
}
interface Tracker {
    String getTag();
    default void log(String text) { System.out.println("TRACK " + text); }
}
abstract class Repository {
    abstract String load();
}
class LocalRepository extends Repository implements Logger, Tracker {
    @Override String load() { return "local data"; }
    @Override public String getTag() { return "local"; }
    @Override public void log(String text) {
        Logger.super.log(text);
        Tracker.super.log(text);
    }
}`,
          kotlin: `interface Logger {
    fun log(text: String) = println("LOG $text")        // 기본 구현
}
interface Tracker {
    val tag: String                                     // 추상 프로퍼티
    fun log(text: String) = println("TRACK[$tag] $text")
}

abstract class Repository {
    abstract fun load(): String
    fun describe() = "repo=\${load()}"
}

class LocalRepository : Repository(), Logger, Tracker {
    override val tag = "local"
    override fun load() = "local data"
    override fun log(text: String) {     // 구현이 겹치므로 직접 골라야 함
        super<Logger>.log(text)
        super<Tracker>.log(text)
    }
}

fun main() {
    val repo = LocalRepository()
    println(repo.describe())
    repo.log("hi")
}`,
          output: `repo=local data
LOG hi
TRACK[local] hi`,
          steps: [
            "Repository()는 괄호가 있으니 클래스(생성자 호출), Logger와 Tracker는 인터페이스",
            "abstract fun load를 구현하지 않으면 컴파일 오류",
            "두 인터페이스의 log 기본 구현이 겹쳐 override가 필수",
            "super<Logger>, super<Tracker>로 각 구현을 지정해 호출"
          ],
          pitfall: "인터페이스에는 프로퍼티 선언과 getter 구현이 가능하지만 일반 backing field는 없다.",
          practice: "Repository 인터페이스를 데이터 계층 구현과 분리해 테스트에서 Fake를 주입한다.",
          fill: `interface Logger {
    fun log(text: String) = println("LOG $text")
}
interface Tracker {
    val tag: String
    fun log(text: String) = println("TRACK[$tag] $text")
}

«abstract class» Repository {
    abstract fun load(): String
    fun describe() = "repo=\${load()}"
}

class LocalRepository : «Repository()», Logger, Tracker {
    override val tag = "local"
    override fun load() = "local data"
    override fun log(text: String) {
        «super<Logger>».log(text)
        super<Tracker>.log(text)
    }
}

fun main() {
    val repo = LocalRepository()
    println(repo.describe())
    repo.log("hi")
}`,
          quiz: [
            {
              q: "여러 인터페이스의 기본 메서드가 충돌하면?",
              options: [
                "자동 무작위 선택",
                "명시적 override 필요",
                "불가능하게 JVM 종료"
              ],
              answer: 1,
              explain: "구현 클래스에서 충돌을 해결하고 필요한 상위 구현을 호출한다."
            },
            {
              q: "class A : B(), C 에서 B와 C는 각각 무엇인가?",
              options: [
                "B는 클래스, C는 인터페이스",
                "B는 인터페이스, C는 클래스",
                "B와 C 모두 인터페이스"
              ],
              answer: 0,
              explain: "상위 클래스는 생성자를 호출해야 하므로 괄호가 붙는다. 인터페이스에는 생성자가 없다."
            }
          ]
        },
        {
          id: "fun-interface-sam",
          title: "fun interface와 SAM 변환",
          level: "core",
          runnable: true,
          key: "new OnClickListener() { ... } 익명 클래스는 람다 한 줄이 된다. Java 인터페이스는 자동으로, Kotlin 인터페이스는 fun interface로 선언해야 람다로 쓸 수 있다.",
          syntax: "fun interface Validator { fun check(s: String): Boolean } · Validator { it.isNotEmpty() } · view.setOnClickListener { ... }",
          why: "추상 메서드가 하나뿐인 인터페이스를 SAM(Single Abstract Method) 인터페이스라고 한다. Java로 선언된 SAM 인터페이스(Runnable, View.OnClickListener 등)를 받는 자리에는 Kotlin 람다를 그대로 넘길 수 있다. Kotlin으로 선언한 인터페이스는 fun interface로 선언해야 같은 변환이 된다. 이름과 문서가 필요 없는 단순 콜백이라면 인터페이스 대신 함수 타입 (String) -> Boolean을 쓰는 것이 Kotlin다운 방식이다.",
          detail: [
            { h: "콜백을 표현하는 방법" },
            {
              table: {
                head: ["방법", "선언", "넘기는 쪽", "맞는 경우"],
                rows: [
                  ["함수 타입", "`onClick: (Item) -> Unit`", "람다", "Kotlin에서만 쓰는 단순 콜백"],
                  ["fun interface", "`fun interface Validator { fun check(s: String): Boolean }`", "람다 또는 객체", "이름과 문서가 필요하거나 Java에서도 구현할 때"],
                  ["일반 interface", "메서드 여러 개", "`object : Listener { }`", "콜백이 둘 이상(onSuccess, onError)"]
                ]
              }
            },
            { h: "SAM 변환 규칙" },
            {
              list: [
                "Java 인터페이스는 추상 메서드가 하나면 자동으로 람다를 받는다.",
                "Kotlin 인터페이스는 `fun interface`로 선언한 것만 된다. 추상 메서드가 정확히 하나여야 하고(구현이 있는 메서드는 더 있어도 된다) 추상 프로퍼티는 둘 수 없다.",
                "타입 이름을 앞에 써서 객체를 만들 수 있다: `Runnable { work() }`, `Comparator<Int> { a, b -> b - a }`",
                "함수 참조도 된다: `executor.execute(::work)`"
              ]
            },
            { h: "리스너 등록과 해제" },
            {
              list: [
                "람다를 넘길 때마다 새 객체가 만들어질 수 있다. `addListener { }`로 등록하고 `removeListener { }`에 같은 모양의 람다를 넘겨도 해제되지 않는다.",
                "해제가 필요한 리스너는 변수에 담아 같은 객체를 넘긴다."
              ]
            },
            { h: "Java에서 Kotlin 콜백을 부를 때" },
            {
              list: [
                "함수 타입 `(String) -> Unit`은 Java에서 `Function1<String, Unit>`으로 보이고 람다 끝에 `return Unit.INSTANCE;`를 써야 한다.",
                "Java 코드가 자주 구현하는 콜백이라면 fun interface로 선언하는 편이 낫다."
              ]
            },
            { h: "Android에서 보는 SAM 변환" },
            { p: "`view.setOnClickListener { }`, `handler.post { }`, `Comparator { a, b -> }`, `liveData.observe(owner) { }`, `Runnable { }`." }
          ],
          java: `@FunctionalInterface
interface Validator { boolean check(String input); }

String validate(String input, Validator validator) {
    return validator.check(input) ? "OK" : "거부";
}
// 익명 클래스
validate("kotlin", new Validator() {
    @Override public boolean check(String input) { return !input.isEmpty(); }
});
// Java 8+ 람다
validate("kotlin", s -> !s.isEmpty());`,
          kotlin: `fun interface Validator {
    fun check(input: String): Boolean
}

fun validate(input: String, validator: Validator) =
    if (validator.check(input)) "OK" else "거부"

fun main() {
    val notEmpty = Validator { it.isNotEmpty() }      // 람다로 구현 객체 생성
    println(validate("kotlin", notEmpty))
    println(validate("", notEmpty))
    println(validate("12345") { it.length > 8 })      // 람다를 바로 전달

    val task = Runnable { println("Java 인터페이스도 람다로") }
    task.run()
}`,
          output: `OK
거부
거부
Java 인터페이스도 람다로`,
          steps: [
            "fun interface 선언이 람다 변환을 허용",
            "Validator { ... } 가 check를 구현한 객체를 생성",
            "마지막 인자가 SAM 타입이면 괄호 밖 람다로 전달 가능",
            "Java의 Runnable은 선언을 바꾸지 않아도 람다로 대체"
          ],
          pitfall: "fun 없이 선언한 Kotlin interface에는 람다를 넘길 수 없고 object : Validator { ... } 를 써야 한다. 리스너를 람다로 등록한 뒤 removeListener에 같은 모양의 람다를 다시 넘기면 다른 객체라서 해제되지 않는다. 해제가 필요하면 변수에 담아 둔다.",
          practice: "button.setOnClickListener { viewModel.submit() } 이 대표적인 SAM 변환이다. 새로 만드는 Kotlin 콜백은 onClick: (Item) -> Unit 같은 함수 타입 매개변수로 선언한다.",
          fill: `«fun interface» Validator {
    fun check(input: String): Boolean
}

fun validate(input: String, validator: Validator) =
    if (validator.check(input)) "OK" else "거부"

fun main() {
    val notEmpty = «Validator» { it.isNotEmpty() }
    println(validate("kotlin", notEmpty))
    println(validate("", notEmpty))
    println(validate("12345") { «it».length > 8 })

    val task = Runnable { println("Java 인터페이스도 람다로") }
    task.run()
}`,
          quiz: [
            {
              q: "Kotlin으로 선언한 interface Callback { fun done() } 을 받는 함수에 람다를 바로 넘기려면?",
              options: [
                "fun interface로 선언한다",
                "아무것도 바꾸지 않아도 된다",
                "open 키워드를 붙인다"
              ],
              answer: 0,
              explain: "Kotlin 인터페이스는 fun interface로 선언해야 SAM 변환 대상이 된다."
            },
            {
              q: "view.setOnClickListener { } 를 익명 클래스 없이 쓸 수 있는 이유는?",
              options: [
                "추상 메서드가 하나뿐인 Java 인터페이스라서",
                "View가 Kotlin 전용 확장 함수를 제공해서",
                "람다가 View를 상속해서"
              ],
              answer: 0,
              explain: "Java의 단일 추상 메서드 인터페이스 자리에는 Kotlin 람다를 그대로 쓸 수 있다."
            }
          ]
        }
      ],
      project: {
        task: "Repository 계약과 실제 LocalRepository, FakeRepository를 만들어 같은 방식으로 호출하세요.",
        solution: `interface Repository { fun load(): String }
class LocalRepository : Repository {
    override fun load() = "local"
}
class FakeRepository : Repository {
    override fun load() = "fake"
}
fun show(repo: Repository) = println(repo.load())`
      },
      interview: "추상 클래스와 인터페이스의 차이를 상태, 생성자, 다중 구현 관점에서 설명하세요."
    }
  ]
});
