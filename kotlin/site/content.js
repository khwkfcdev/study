// Each section has an independent explanation, Java comparison, execution model, pitfall, and check.
const S=(title,syntax,why,kotlin,java,steps,pitfall,practice,question,options,answer,explain)=>({title,syntax,why,kotlin,java,steps:steps.split("|"),pitfall,practice,quiz:{question,options,answer,explain}});
const C=(title,desc,sections,project,interview)=>({title,desc,sections,project,interview});
const curriculum=[
{part:"01 · Kotlin 기초", lessons:[
C("변수, 자료형, 문자열","Java의 변수 선언을 Kotlin으로 바꾸면서 타입과 값의 관계를 정확히 이해합니다.",[
S("val과 var","val name: String = \"Kim\"\nvar count = 0","val은 재할당할 수 없는 변수, var는 재할당 가능한 변수다. 콜론 뒤는 변수의 타입이며 = 오른쪽은 초기값이다. 타입을 생략하면 컴파일러가 초기값을 바탕으로 추론한다. val은 객체 내부까지 불변으로 보장하지 않는다.",
`val name: String = "Kim"
var count = 0
count += 1
val items = mutableListOf("A")
items.add("B") // 객체 내부 변경 가능
// name = "Lee" // 컴파일 오류`,`final String name = "Kim";
int count = 0;
count += 1;
final List<String> items = new ArrayList<>();
items.add("B");`,"name은 String 타입의 재할당 불가 변수로 선언|count는 Int로 추론되어 증가 가능|items 참조는 고정되지만 리스트는 변경 가능","val과 immutable 객체는 다르다. MutableList를 val로 잡아도 요소를 추가할 수 있다.","ViewModel에서 변경할 필요가 없는 Repository 참조에는 val을 사용한다.","val list = mutableListOf(1) 이후 list.add(2)는?",["가능하다","컴파일 오류","실행 중 예외"],0,"val은 변수 재할당을 막지 객체의 변경을 막지는 않는다."),
S("숫자 타입과 변환","Int · Long · Double · Float · Boolean · Char","Kotlin은 정적 타입 언어다. Int, Long 등은 객체처럼 메서드를 호출할 수 있지만 JVM에서는 가능한 경우 기본형으로 표현된다. L은 Long 리터럴, f는 Float 리터럴, 작은따옴표는 Char, 큰따옴표는 String이다. 숫자 변수끼리의 변환은 명시적인 함수 호출이 원칙이다.",
`val count: Int = 10
val total = 10L
val ratio = 0.5f
val character = 'A'
val result: Long = count.toLong()
val parsed: Int? = "123".toIntOrNull()`,`int count = 10;
long total = 10L;
float ratio = 0.5f;
char character = 'A';
long result = count;
int parsed = Integer.parseInt("123");`,"10은 Int로 추론|toLong()으로 Long 변환|toIntOrNull()은 파싱 실패 시 null 반환|Int? 또는 제네릭에서 boxing 가능","toInt()는 유효하지 않은 문자열에서 NumberFormatException을 던진다. 큰 숫자의 축소 변환에도 주의한다.","EditText 입력을 숫자로 바꿀 때 toIntOrNull()을 사용한다.","val n = 100; val l: Long = n 은?",["정상 컴파일","컴파일 오류","l은 자동으로 Double"],1,"Int 변수는 Long으로 암시적으로 대입할 수 없다. n.toLong()을 사용한다."),
S("문자열 템플릿과 Raw String","$name · ${expression} · \"\"\" · trimIndent()","달러 기호 뒤의 변수명은 문자열에 값으로 삽입된다. 중괄호는 연산이나 프로퍼티 접근 같은 복합 표현식을 묶는다. 큰따옴표 세 개는 Raw String의 시작/끝이며, 줄바꿈과 역슬래시를 그대로 보존한다. trimIndent()는 공통 들여쓰기와 양끝 빈 줄을 정리한다.",
`val name = "Kim"
val length = name.length
println("이름: $name, 길이: \${name.length}")
val json = """
    {
        "name": "$name"
    }
""".trimIndent()
val regex = """\\d+""".toRegex()`,`String name = "Kim";
System.out.println("이름: " + name + ", 길이: " + name.length());
String json = "{\\\"name\\\": \\\"" + name + "\\\"}";
Pattern regex = Pattern.compile("\\\\d+");`,"$name을 현재 값으로 치환|중괄호 표현식은 먼저 평가|Raw String은 이스케이프를 처리하지 않음|문자열 템플릿은 Raw String에서도 작동","Raw String에서 \\n은 줄바꿈이 아니라 역슬래시와 n이다. 달러를 실제 문자로 출력할 때 템플릿 문법에 주의한다.","JSON 테스트 데이터와 Room SQL 문자열을 읽기 쉽게 작성한다.", "Raw String의 역슬래시 n은?",["줄바꿈","문자 그대로","컴파일 오류"],1,"Raw String은 역슬래시 이스케이프를 해석하지 않는다.")
],"사용자 이름과 입력한 개수를 문자열로 출력하고, 잘못된 숫자 입력도 안전하게 처리해 보세요.","val과 var의 차이는? val은 재할당 제한이며 깊은 불변성과는 별개다."),
C("Null Safety와 형변환","null 가능 타입을 이해하고 NPE를 컴파일 단계에서 줄입니다.",[
S("Nullable 타입과 Safe Call","String? · ?. · ?: · !!","타입 뒤 ?는 null을 저장할 수 있는 타입이라는 뜻이다. ?.는 왼쪽 값이 null이면 호출하지 않고 null을 반환한다. ?:는 왼쪽이 null이면 오른쪽 값을 평가한다. !!는 null이 아님을 강제하며 실제 null이면 NPE를 던진다.",
`fun length(name: String?): Int {
    val n = name?.length ?: 0
    return n
}
val title: String? = null
// title!!.length // 런타임 NPE
println(length(title)) // 0`,`int length(String name) {
    return name != null ? name.length() : 0;
}`,"String? 타입은 null 가능|name?.length 결과는 Int? |?: 0이 null을 0으로 대체|함수 반환 타입은 Int","빈 문자열은 null이 아니다. !!은 null을 해결하는 것이 아니라 오류를 런타임으로 미룬다.","Fragment의 activity?.finish()나 intent.getStringExtra(\"id\") ?: return에 활용한다.","null인 name에 name?.length ?: 5 를 적용하면?",["null","0","5","NPE"],2,"safe call은 null을 반환하고 Elvis 오른쪽의 5가 선택된다."),
S("Smart Cast와 as?","is · !is · as · as? · Any · Any?","Any는 Kotlin 비널 타입의 최상위 타입이고 Any?는 null도 허용한다. is는 런타임 타입을 확인한다. 조건이 확인되고 참조가 안정적이면 컴파일러가 해당 영역에서 타입을 좁히는 Smart Cast를 수행한다. as는 강제 캐스트, as?는 실패 시 null을 반환하는 안전 캐스트다.",
`fun size(value: Any?): Int {
    if (value is String) {
        return value.length
    }
    val text = value as? String
    return text?.length ?: 0
}`,`int size(Object value) {
    if (value instanceof String) {
        return ((String) value).length();
    }
    return 0;
}`,"is String으로 타입을 검사|조건이 참인 영역에서 String으로 취급|as? 실패 시 null|Elvis로 기본값 선택","변경 가능한 멤버 var나 커스텀 getter는 Smart Cast하기 어려울 수 있다. 지역 val로 복사하거나 ?.를 사용한다.","(view as? TextView)?.text = \"안녕\" 처럼 View 타입이 맞을 때만 업데이트한다.","val x: Any = 42; val s = x as? String의 결과는?",["\"42\"","null","ClassCastException"],1,"as?는 변환 함수가 아니라 캐스트이며 실패하면 null이다."),
S("조기 반환과 Platform Type","?: return · ?: throw · String! · List<String?>?","Elvis 오른쪽은 값뿐 아니라 return 또는 throw도 가능하다. return은 바깥 함수를 종료한다. Java의 null 정보가 불분명한 참조 타입은 Kotlin에서 Platform Type으로 취급되며 IDE가 String! 형태로 보여줄 수 있다. 제네릭에서 ? 위치는 컬렉션 자체 또는 요소의 null 허용을 결정한다.",
`fun show(input: String?) {
    val text = input ?: return
    println(text.length)
}
val items: List<String?>? = listOf("A", null)
val safe: List<String> = items?.filterNotNull() ?: emptyList()`,`void show(String input) {
    if (input == null) return;
    System.out.println(input.length());
}`,"input이 null이면 함수 종료|그 이후 text는 String|List<String?>?는 리스트와 요소 둘 다 null 가능|filterNotNull()이 null 요소 제거","Java에서 오는 Platform Type은 명시적으로 Nullable 타입에 받거나 라이브러리의 null 어노테이션을 확인한다.","Java 레거시 SDK의 getName() 반환값을 String?에 담아 안전하게 사용한다.","List<String?>에서 ?가 의미하는 것은?",["리스트 자체가 null 가능","요소가 null 가능","둘 다 불가"],1,"타입 인자 String?에 붙었으므로 요소가 nullable이다.")
],"Intent에서 필수 id가 null이면 종료하고, 이름은 기본값으로 표시하는 함수를 작성해 보세요.","Kotlin에서도 NPE가 발생할 수 있는 이유? !!, Java 상호운용, 초기화 중 접근 등이 대표적이다."),
C("조건문, 표현식, 반복문","return 없는 if부터 when, Range, 반복 제어까지 상세하게 실습합니다.",[
S("if의 마지막 표현식","val max = if (a > b) { a } else { b }","Java에서 if는 보통 동작을 수행하는 문이다. Kotlin에서는 if 전체가 값으로 평가되는 표현식으로도 사용된다. 선택된 중괄호 블록의 마지막 표현식이 그 블록의 결과가 된다. a는 변수 읽기 표현식이며 그 값이 if 전체의 값으로 전달된다. return은 필요 없다. return은 블록에 값을 전달하는 문법이 아니라 함수 자체를 종료하는 문법이다. 결과를 변수에 대입하는 if는 else가 필요하다.",
`val a = 10
val b = 20
val max = if (a > b) {
    a
} else {
    b
}
println(max) // 20`,`int a = 10;
int b = 20;
int max;
if (a > b) {
    max = a;
} else {
    max = b;
}
// 또는: int max = a > b ? a : b;
System.out.println(max); // 20`,"a > b 조건을 Boolean으로 평가 → false|if 블록은 건너뛰고 else 블록만 실행|마지막 표현식 b를 읽어 20을 얻음|if 전체의 값 20을 max에 대입|이후 println(max) 실행 — 함수는 종료되지 않음","모든 중괄호가 값을 자동 반환하는 것은 아니다. fun sum(): Int { 1 + 2 }는 오류다. 일반 함수 블록에서는 return이 필요하다. 마지막 표현식이 println(...)이면 Unit이 결과가 된다.","progressBar.visibility = if (isLoading) View.VISIBLE else View.GONE 처럼 UI 값을 조건에 따라 대입한다.","val x = if (true) { 10; 20 } else { 30 } 에서 x는?",["10","20","30","컴파일 오류"],1,"선택된 블록의 마지막 표현식 20이 if의 결과가 된다."),
S("when: 값·범위·타입 분기","when (code) { 200 -> \"OK\"; else -> \"Error\" }","when은 위에서부터 분기를 검사해 처음 일치하는 분기만 실행한다. -> 왼쪽은 조건, 오른쪽은 실행할 표현식 또는 블록이다. 쉼표로 여러 값을 묶을 수 있다. in은 포함 관계, is는 타입 검사, else는 나머지 조건이다. 대상 없는 when에서는 각 조건이 Boolean이어야 한다. 결과를 값으로 사용할 때는 모든 가능한 경우를 처리해야 한다.",
`val code = 404
val message = when (code) {
    200, 201 -> "성공"
    in 400..499 -> "요청 오류"
    in 500..599 -> "서버 오류"
    else -> "기타"
}
println(message)`,`int code = 404;
String message;
if (code == 200 || code == 201) {
    message = "성공";
} else if (code >= 400 && code <= 499) {
    message = "요청 오류";
} else if (code >= 500 && code <= 599) {
    message = "서버 오류";
} else {
    message = "기타";
}`,"when의 대상 code를 평가|200, 201 불일치|400..499에 포함되는지 검사|일치한 분기의 문자열을 반환|후속 분기는 실행하지 않음","when은 Java 전통 switch처럼 fall-through하지 않는다. 넓은 조건을 먼저 쓰면 더 구체적인 조건을 가릴 수 있다. enum 전체 분기를 처리하면 else를 생략할 수 있다.","API 상태 코드별 메시지 및 Compose의 UiState 분기에서 사용한다.","when { score >= 60 -> \"D\"; score >= 90 -> \"A\"; else -> \"F\" }에서 score=95면?",["A","D","F"],1,"첫 번째 참 조건이 선택된다. 나중 조건은 검사하지 않는다."),
S("Range, in, for, step","1..5 · 0 until 5 · 0..<5 · downTo · step · !in","..는 양 끝을 포함하는 범위를 만들고 until과 ..<는 끝을 포함하지 않는다. downTo는 감소하는 진행 순서를 만든다. step은 양의 간격을 지정한다. for (i in range)의 i는 매 반복마다 결정되는 읽기 전용 지역 변수다. in은 contains() 규약을 사용하며 범위 검사나 컬렉션 검사에도 쓰인다.",
`for (i in 0 until 5) {
    println(i) // 0,1,2,3,4
}
for (i in 5 downTo 1 step 2) {
    println(i) // 5,3,1
}
val isValid = 3 in 1..5`,`for (int i = 0; i < 5; i++) {
    System.out.println(i);
}
for (int i = 5; i >= 1; i -= 2) {
    System.out.println(i);
}
boolean isValid = 3 >= 1 && 3 <= 5;`,"범위는 시작·끝·간격으로 표현됨|모든 정수의 리스트를 생성하지 않음|for는 순서대로 값을 얻음|정수 범위는 JVM에서 카운터 루프로 최적화 가능","인덱스는 보통 0..size가 아니라 0 until size 또는 indices를 사용한다. ..<는 Kotlin 1.9부터 안정 지원.","리스트의 유효한 인덱스에만 접근하고 반복할 항목 수를 제어한다.","for (i in 10 downTo 1 step 3)의 값은?",["10,7,4,1","10,7,4","1,4,7,10"],0,"10에서 3씩 감소하며 1까지 포함한다."),
S("while, break, continue, Label","while (condition) · do { ... } while (...) · break@outer · continue","while은 조건이 참이면 실행하며 처음부터 거짓이면 실행하지 않는다. do-while은 먼저 실행하므로 최소 1회 실행한다. break는 가장 가까운 반복문을 끝내고 continue는 현재 반복을 건너뛴다. outer@는 반복문에 이름(라벨)을 붙인다. break@outer는 지정한 반복문을 종료한다.",
`var count = 0
while (count < 3) {
    count++
}
outer@ for (i in 1..3) {
    for (j in 1..3) {
        if (j == 2) break@outer
        println("$i,$j")
    }
}`,`int count = 0;
while (count < 3) {
    count++;
}
outer:
for (int i = 1; i <= 3; i++) {
    for (int j = 1; j <= 3; j++) {
        if (j == 2) break outer;
        System.out.println(i + "," + j);
    }
}`,"while 조건을 반복 시작 전에 검사|count++로 반복 조건을 변화시킴|첫 번째 이중 반복의 i=1,j=1 출력|j=2에서 outer라는 바깥 반복문 종료","무한 루프나 큰 작업을 Android 메인 스레드에서 실행하면 UI가 멈출 수 있다. 반복의 종료 조건을 확인한다.","데이터 탐색에서 첫 번째 일치 항목을 찾으면 break 또는 find를 사용한다.","do-while의 조건이 처음부터 false일 때 실행 횟수는?",["0","1","무한"],1,"do 블록을 실행한 다음 조건을 검사한다."),
S("컬렉션 순회와 forEach","indices · withIndex() · (index, item) · forEach { it } · return@forEach","indices는 인덱스 범위다. withIndex()는 인덱스와 값을 함께 제공하며 (index, item)은 component1(), component2()를 이용한 구조 분해 선언이다. forEach는 함수이며 중괄호 안은 전달되는 람다(함수 값)다. 인자가 하나면 이름을 생략해 it으로 접근한다. return@forEach는 현재 람다 호출만 끝낸다.",
`val names = listOf("Kim", "Lee", "Park")
for ((index, name) in names.withIndex()) {
    println("$index: $name")
}
names.forEach {
    if (it == "Lee") return@forEach
    println(it)
}`,`List<String> names = Arrays.asList("Kim", "Lee", "Park");
for (int i = 0; i < names.size(); i++) {
    System.out.println(i + ": " + names.get(i));
}
for (String name : names) {
    if (name.equals("Lee")) continue;
    System.out.println(name);
}`,"일반 Iterable은 iterator(), hasNext(), next()로 순회|withIndex()가 index/value 제공|람다 인자 it에 현재 요소 전달|return@forEach로 현재 호출만 종료","inline forEach에서 라벨 없는 return은 바깥 함수를 종료할 수 있다. break/continue가 필요한 경우 일반 for가 명확하다.","리스트의 항목 개수와 인덱스를 표시하고 특정 항목만 건너뛴다.","names.forEach { if (it == \"Lee\") return@forEach; println(it) }의 출력은?",["Kim, Park","Kim","Lee"],0,"return@forEach는 Lee에 대한 람다만 종료한다.")
],"HTTP 코드에 따라 메시지를 결정하는 when을 작성하고, 0부터 9까지 짝수만 출력하는 for를 만들어 보세요.","if의 반환과 return 차이? 표현식이 값을 만들지만 return은 함수 제어 흐름을 종료한다. when은 조건에 따라 분기 명령 또는 switch 계열로 컴파일될 수 있다."),
C("함수와 인자","함수 선언부터 기본 인자, named argument, vararg, Unit과 Nothing을 배웁니다.",[
S("fun, 반환 타입과 표현식 본문","fun sum(a: Int, b: Int): Int { return a + b }\nfun sum(a: Int, b: Int) = a + b","fun은 함수 선언 키워드, 괄호는 매개변수 목록, 각 콜론 뒤는 타입이다. 괄호 뒤 콜론은 반환 타입이다. 중괄호를 쓰는 일반 함수는 값을 돌려주려면 return을 사용한다. = 뒤에 표현식을 쓰는 단일 표현식 본문에서는 표현식의 값이 반환되고 반환 타입을 추론할 수 있다. 반환할 값이 없는 함수의 타입은 Unit이다.",
`fun sum(a: Int, b: Int): Int {
    return a + b
}
fun multiply(a: Int, b: Int) = a * b
fun log(message: String): Unit {
    println(message)
}`,`static int sum(int a, int b) {
    return a + b;
}
static int multiply(int a, int b) {
    return a * b;
}
static void log(String message) {
    System.out.println(message);
}`,"호출 시 인자와 타입 검사|매개변수는 읽기 전용|블록 본문에서 return 수행 또는 = 표현식 평가|Kotlin/JVM의 최상위 함수는 보통 파일 파사드의 static 메서드로 컴파일","블록 본문에서 반환 타입이 Int라면 마지막 줄만 적는 것으로는 값이 반환되지 않는다. Unit 함수에서 return은 생략 가능하다.","기존 Java 유틸리티 클래스의 static 함수를 Kotlin 최상위 함수로 옮길 수 있다.","fun sum(a: Int,b: Int): Int { a+b }는?",["정상","컴파일 오류"],1,"블록 본문에서 Int 값을 반환하려면 return이 필요하다."),
S("기본 인자, Named Argument, vararg","fun greet(name: String = \"Guest\", count: Int = 1)\ngreet(count = 2) · vararg · *","매개변수 뒤 = 초기값은 인자가 생략될 때 사용할 기본값이다. 호출 시 name = 값으로 인자 이름을 지정하면 의미가 명확해진다. vararg는 가변 개수의 인자를 받아 배열처럼 다룬다. 배열을 가변 인자로 펼칠 때 *가 spread 연산자다. JVM에서는 기본 인자 처리를 위한 보조 메서드 등이 생성될 수 있다.",
`fun greet(name: String = "Guest", count: Int = 1) {
    repeat(count) { println(name) }
}
greet(count = 2)
fun total(vararg numbers: Int): Int = numbers.sum()
val nums = intArrayOf(1, 2, 3)
println(total(*nums)) // 6`,`void greet(String name, int count) {
    for (int i = 0; i < count; i++) {
        System.out.println(name);
    }
}
void greet(int count) { greet("Guest", count); }
int total(int... numbers) {
    int sum = 0;
    for (int n : numbers) sum += n;
    return sum;
}`,"greet 호출에서 count만 2로 지정|name은 기본값 Guest 적용|repeat는 지정된 횟수만큼 람다 호출|spread는 배열을 개별 가변 인자로 전달","Java에서 Kotlin 함수의 named argument를 호출할 수 없다. Java용 오버로드가 필요하면 @JvmOverloads 사용을 검토한다.","Compose의 padding, color, text 등 여러 설정을 named argument로 전달하면 읽기 쉽다.","greet(count = 2)는 무엇을 출력할까?",["Guest 한 번","Guest 두 번","컴파일 오류"],1,"name은 기본값이고 count는 2로 지정된다."),
S("오버로딩, Nothing, 중위 호출","fun parse(s: String) · Nothing · infix","오버로딩은 같은 함수 이름에 다른 매개변수 목록을 사용한다. 반환 타입만 바꿔서는 오버로딩할 수 없다. Nothing은 정상적으로 값을 반환하지 않는 표현식의 타입이다. throw나 정상 반환하지 않는 함수에서 사용된다. infix 함수는 멤버 또는 확장 함수이고 매개변수가 하나인 경우 중위 표기법으로 호출할 수 있다.",
`fun describe(n: Int) = "Int: $n"
fun describe(s: String) = "String: $s"
fun fail(message: String): Nothing =
    throw IllegalStateException(message)
fun requireName(name: String?): String =
    name ?: fail("이름 필요")
val pair = "name" to "Kim"`,`String describe(int n) { return "Int: " + n; }
String describe(String s) { return "String: " + s; }
String requireName(String name) {
    if (name == null) throw new IllegalStateException("이름 필요");
    return name;
}`,"컴파일러가 인자 타입으로 오버로드를 선택|Elvis 오른쪽 fail은 정상 반환하지 않음|따라서 결과는 String|to는 Pair를 만드는 infix 함수","Nothing은 null이나 Unit과 다르다. 정상적으로 반환하는 값이 없음을 타입 체계에서 표현한다.","필수 환경 설정이 없을 때 명확한 예외로 실패하도록 처리한다.","Nothing 반환 함수는 정상적으로 값을 돌려줄 수 있나?",["가능","불가능"],1,"Nothing은 정상 완료하는 값이 없는 타입이다.")
],"기본 timeout 값을 갖는 API 요청 함수와 가변 인자 합계 함수를 만들어 보세요.","블록 본문과 표현식 본문의 반환 타입 추론 차이를 설명해 보세요.")
]},
{part:"02 · 객체지향 Kotlin",lessons:[
C("클래스, 생성자, 프로퍼티","Java POJO와 비교하며 클래스의 초기화, 접근자, 캡슐화를 이해합니다.",[
S("클래스와 주 생성자","class User(val name: String, var age: Int) · init · constructor","class는 타입 선언이다. 클래스 이름 뒤 괄호는 주 생성자의 매개변수 목록이다. 매개변수에 val/var를 붙이면 인스턴스 프로퍼티가 된다. init 블록은 객체 생성 과정에서 실행되며 프로퍼티 초기화와 소스 순서대로 진행된다. 부 생성자는 constructor로 선언하고 주 생성자가 있으면 this(...)로 연결해야 한다.",
`class User(val name: String, var age: Int) {
    init {
        require(age >= 0)
    }
    constructor(name: String) : this(name, 0)
}
val user = User("Kim", 40)
println(user.name)`,`class User {
    private final String name;
    private int age;
    User(String name, int age) {
        if (age < 0) throw new IllegalArgumentException();
        this.name = name;
        this.age = age;
    }
    User(String name) { this(name, 0); }
    String getName() { return name; }
}`,"User(...) 호출 시 생성자 실행|val name은 읽기 전용 프로퍼티|var age는 읽고 쓸 수 있는 프로퍼티|init의 require는 조건 실패 시 예외|부 생성자는 주 생성자를 호출","Kotlin에서는 new 키워드를 사용하지 않는다. 생성자에 val/var가 없으면 자동으로 프로퍼티가 생성되지 않는다.","사용자 설정과 DTO 클래스를 간결하게 선언한다.","class User(name: String)에서 name은 자동 프로퍼티인가?",["예","아니오"],1,"val 또는 var를 생성자 매개변수에 붙여야 프로퍼티가 된다."),
S("getter / setter와 field","var age = 0\n    private set · get() · set(value) · field","프로퍼티 접근은 개념적으로 접근자 호출이다. field는 커스텀 접근자 내부에서 backing field(실제 저장소)에 접근할 때 쓴다. val에는 setter가 없다. private set으로 외부 변경을 제한할 수 있다. 계산 프로퍼티는 getter가 값을 계산하므로 저장 공간이 필요 없을 수 있다.",
`class Counter {
    var count: Int = 0
        private set
    val doubled: Int
        get() = count * 2
    fun increment() {
        count++
    }
}
class User {
    var name = ""
        set(value) {
            field = value.trim()
        }
}`,`class Counter {
    private int count = 0;
    public int getCount() { return count; }
    public int getDoubled() { return count * 2; }
    public void increment() { count++; }
}`,"count에 기본 getter와 제한된 setter 생성|doubled는 읽을 때마다 계산|set(value)는 대입된 값 전달|field에 저장하면 setter 재호출을 피함","setter 내부에서 name = value를 쓰면 setter가 다시 호출되어 재귀 문제가 생길 수 있다. field를 사용한다.","ViewModel 내부의 상태를 외부에서 직접 수정하지 못하도록 캡슐화한다.","set(value) 안에서 field를 사용하는 이유는?",["실제 저장값에 접근","클래스 생성","null 검사"],0,"field는 backing field에 접근하며 접근자 재귀를 방지한다."),
S("가시성, lateinit, lazy","public / private / protected / internal · lateinit var · by lazy","기본 가시성은 public이다. private은 선언 위치에 따른 제한, protected는 클래스와 하위 클래스, internal은 같은 모듈 범위다. lateinit은 non-null var의 초기화를 뒤로 미루며 초기화 전에 읽으면 예외가 발생한다. by lazy는 첫 접근 때 계산하고 결과를 캐시하는 프로퍼티 위임이다.",
`class Screen {
    private lateinit var title: String
    private val label by lazy { "화면 제목" }
    fun setup() {
        title = "Hello"
        println(label)
    }
}`,`class Screen {
    private String title;
    private String label;
    void setup() {
        title = "Hello";
        if (label == null) label = "화면 제목";
        System.out.println(label);
    }
}`,"lateinit은 초기화 책임을 개발자에게 위임|첫 접근 전 setup에서 title 대입|label은 최초 접근 시 lazy 람다 계산|이후 같은 값 반환","lateinit은 nullable 타입과 기본형에 사용할 수 없고 접근 전 초기화를 보장해야 한다. lazy는 Activity보다 View 수명이 짧은 Fragment 바인딩에는 수명을 고려해야 한다.","Activity에서 onCreate 이후 초기화되는 필드는 lateinit을 고려하되 Fragment View 참조는 onDestroyView에서 해제한다.","by lazy의 계산 시점은?",["클래스 선언 시","첫 접근 시","매 접근 시"],1,"기본 lazy는 첫 접근 시 계산하고 값을 보관한다.")
],"읽기 전용 공개 count와 내부 increment()를 가진 Counter를 작성하세요.","프로퍼티가 필드와 동일한가? 아니다. 접근자를 통해 노출되는 개념이며 backing field가 없을 수도 있다."),
C("Data Class, enum, object, sealed","데이터 모델, 싱글턴, 상태 표현의 주요 문법을 이해합니다.",[
S("data class와 구조 분해","data class User(val id: Int, val name: String) · copy · componentN · == · ===","data class는 주 생성자의 프로퍼티를 기반으로 equals, hashCode, toString, componentN, copy 등을 자동 생성한다. ==는 구조적 동등성을 검사하고 ===는 참조 동일성을 검사한다. 구조 분해의 괄호는 component1, component2 등을 순서대로 호출한다.",
`data class User(val id: Int, val name: String)
val a = User(1, "Kim")
val b = a.copy(name = "Lee")
val (id, name) = b
println(a == b) // false
println(id) // 1`,`// Java record (지원되는 Java 환경)
record User(int id, String name) {}
User a = new User(1, "Kim");
User b = new User(a.id(), "Lee");
System.out.println(a.equals(b));`,"주 생성자의 val을 데이터 필드로 정의|copy가 새 User를 생성|구조 분해로 두 프로퍼티 꺼냄|equals는 주 생성자 프로퍼티 기준 비교","copy는 깊은 복사가 아니라 얕은 복사다. 내부 mutable 객체 참조도 공유될 수 있다.","Compose UI State에 data class와 copy를 적용해 변경 상태를 새 객체로 만든다.","data class의 copy는 기본적으로 깊은 복사인가?",["예","아니오"],1,"참조 타입 필드는 같은 객체를 가리킬 수 있다."),
S("object와 companion object","object Session · companion object · object : Interface","object 선언은 이름을 가진 싱글턴 객체를 정의한다. JVM에서 필요 시 초기화되며 싱글턴 인스턴스를 사용한다. companion object는 클래스 인스턴스 없이 접근하는 객체로 팩토리나 상수를 담기 적합하다. object : Interface는 익명 객체를 생성하는 객체 표현식이다.",
`object Session {
    var token: String? = null
}
class User private constructor(val name: String) {
    companion object {
        fun create(name: String) = User(name)
    }
}
val user = User.create("Kim")
val listener = object : Runnable {
    override fun run() { println("Run") }
}`,`class Session {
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
};`,"object는 단일 인스턴스 제공|companion은 클래스와 연결된 객체|create로 private 생성자 접근|익명 object는 인터페이스 구현 객체 생성","object의 초기화 안전성이 내부 mutable 상태의 동시성까지 보장하지는 않는다. companion 멤버는 JVM static과 동일하지 않을 수 있다.","상수나 팩토리에는 companion을, 의존성은 가능하면 DI로 관리한다.","companion object의 일반 함수가 항상 Java static 메서드인가?",["예","아니오"],1,"companion 객체의 멤버이며 @JvmStatic으로 Java static 브리지를 만들 수 있다."),
S("enum과 sealed 타입","enum class · sealed interface · data object · exhaustive when","enum은 미리 정의된 유한한 상수의 집합이다. sealed 타입은 직접 하위 타입이 규정된 범위에서만 선언되도록 제한하여 다양한 상태와 상태별 데이터를 나타낼 수 있다. data object는 싱글턴 데이터 상태 표현에 유용하다. 모든 분기를 처리하는 when을 컴파일러가 검사할 수 있다.",
`sealed interface UiState {
    data object Loading : UiState
    data class Success(val names: List<String>) : UiState
    data class Error(val message: String) : UiState
}
fun label(state: UiState): String = when (state) {
    UiState.Loading -> "로딩"
    is UiState.Success -> "성공"
    is UiState.Error -> state.message
}`,`enum State { LOADING, SUCCESS, ERROR }
// Java sealed interface + record (현대 Java)로
// 상태별 데이터를 분리하는 구조도 가능함.`,"sealed interface가 상태 타입의 경계를 제한|Loading은 단일 객체|Success는 이름 목록을 보유|when이 타입을 좁히고 누락 분기를 검사","enum으로 상태별 데이터가 꼭 필요할 때는 클래스 계층이 더 명확할 수 있다. sealed 타입의 직접 하위 타입은 같은 패키지와 모듈 등 규칙을 따른다.","로딩, 성공, 실패 상태 각각에 필요한 데이터만 갖게 한다.","sealed UiState에 새 상태를 추가하고 exhaustive when에서 빠뜨리면?",["항상 무시","컴파일 오류 가능","무조건 NPE"],1,"모든 경우를 처리해야 하는 when 표현식에서는 누락된 분기를 추가해야 한다.")
],"로딩, 성공(data), 실패(message) 3가지 상태를 sealed interface로 모델링하고 when으로 UI 메시지를 반환하세요.","data class의 equals/hashCode/copy는 어떤 프로퍼티를 기준으로 생성되는가?"),
C("상속, 인터페이스, 추상 클래스","Kotlin의 final-by-default 설계와 다형성을 Java로 비교합니다.",[
S("open, override, super","open class Parent · class Child : Parent() · override fun · super","Kotlin의 일반 클래스와 멤버는 기본적으로 final이다. 상속이나 오버라이드를 허용할 때 open을 붙인다. 콜론 뒤는 상위 타입, Parent()는 상위 생성자 호출이다. override는 상위 멤버 재정의를 명시하고 super는 상위 구현에 접근한다.",
`open class Animal {
    open fun speak() = "..."
}
class Dog : Animal() {
    override fun speak() = "멍멍"
}
val animal: Animal = Dog()
println(animal.speak())`,`class Animal {
    String speak() { return "..."; }
}
class Dog extends Animal {
    @Override String speak() { return "멍멍"; }
}
Animal animal = new Dog();
System.out.println(animal.speak());`,"Animal에 open으로 상속 허용|Dog가 상위 생성자 호출|override로 구현 교체|실행 시 실제 Dog 객체의 메서드 선택","override 멤버는 기본적으로 다시 override 가능하다. 막으려면 final override를 사용한다. 생성 시 open 멤버 호출은 초기화 순서 때문에 위험하다.","공통 Base 클래스보다는 기능 인터페이스와 조합을 먼저 고려한다.","Kotlin class에 open이 없으면 일반적으로 상속 가능한가?",["가능","불가능"],1,"Kotlin 클래스는 기본 final이다."),
S("interface, abstract, 다중 구현","interface · abstract class · abstract fun · super<A>.foo()","인터페이스는 계약과 기본 구현을 정의할 수 있지만 일반적인 backing field는 갖지 않는다. 추상 클래스는 생성자와 상태 및 구현을 가질 수 있고 직접 인스턴스화할 수 없다. 한 클래스는 한 클래스만 상속하지만 여러 인터페이스를 구현할 수 있다.",
`interface Logger {
    fun log(text: String) { println(text) }
}
abstract class Repository {
    abstract fun load(): String
}
class LocalRepository : Repository(), Logger {
    override fun load() = "local"
}`,`interface Logger {
    default void log(String text) { System.out.println(text); }
}
abstract class Repository {
    abstract String load();
}
class LocalRepository extends Repository implements Logger {
    @Override String load() { return "local"; }
}`,"interface가 호출 계약 정의|abstract class가 공통 상태와 규칙 정의|구현 클래스가 abstract 멤버 재정의|중복 기본 구현은 super<타입>으로 명시","인터페이스에는 프로퍼티 선언과 getter 구현이 가능하지만 일반 backing field는 없다.","Repository 인터페이스를 데이터 계층 구현과 분리해 테스트에서 Fake를 주입한다.","여러 인터페이스의 기본 메서드가 충돌하면?",["자동 무작위 선택","명시적 override 필요","불가능하게 JVM 종료"],1,"구현 클래스에서 충돌을 해결하고 필요한 상위 구현을 호출한다.")
],"Repository 계약과 실제 LocalRepository, FakeRepository를 만들어 같은 방식으로 호출하세요.","추상 클래스와 인터페이스의 차이를 상태, 생성자, 다중 구현 관점에서 설명하세요.")
]}
];
curriculum.push({part:"03 · 함수형 프로그래밍",lessons:[
C("람다와 고차 함수","함수를 값처럼 다루는 방법과 콜백을 이해합니다.",[
S("함수 타입과 람다","(Int, Int) -> Int · { a, b -> a + b } · it","람다는 이름 없는 함수 표현식이다. 함수 타입의 괄호는 인자 타입 목록이며 -> 뒤는 반환 타입이다. 람다 중괄호에서 -> 앞은 매개변수, 뒤는 실행 본문이다. 마지막 표현식이 람다의 반환값이다. 인자가 하나라 이름을 생략하면 it으로 접근한다.",
`val sum: (Int, Int) -> Int = { a, b -> a + b }
val double: (Int) -> Int = { it * 2 }
println(sum(3, 4))
println(double(5))`,`IntBinaryOperator sum = (a, b) -> a + b;
IntUnaryOperator twice = n -> n * 2;
System.out.println(sum.applyAsInt(3, 4));`,"함수 타입에 인자·반환 타입 명시|람다를 변수에 저장|호출할 때 값을 전달|마지막 표현식이 호출 결과","람다 블록에서 return이 일반 함수와 다르게 작동한다. 람다의 결과는 마지막 표현식 또는 라벨 반환으로 제공한다.","클릭 리스너, 리스트 변환, 완료 콜백에 활용한다.","val f: (Int) -> Int = { it + 1 }; f(10)은?",["10","11","Unit"],1,"it은 전달받은 10이며 마지막 표현식의 결과는 11이다."),
S("고차 함수, trailing lambda, 함수 참조","fun apply(value: Int, op: (Int) -> Int) · :: · { ... }","고차 함수는 함수를 인자로 받거나 함수 값을 반환하는 함수다. 함수 타입 매개변수가 마지막에 있으면 람다를 호출 괄호 밖에 배치할 수 있다(trailing lambda). ::는 기존 함수나 프로퍼티에 대한 참조를 만든다. 람다가 바깥 지역 변수를 참조하는 것을 캡처라고 한다.",
`fun apply(value: Int, op: (Int) -> Int): Int {
    return op(value)
}
fun twice(n: Int) = n * 2
println(apply(3, ::twice))
println(apply(3) { it + 5 })
var total = 0
listOf(1, 2).forEach { total += it }`,`int apply(int value, IntUnaryOperator op) {
    return op.applyAsInt(value);
}
apply(3, n -> n * 2);`,"op는 함수 값을 받는 매개변수|::twice가 기존 함수 참조 제공|trailing lambda는 마지막 인자 위치에 전달|캡처된 total 변경은 공유 참조 형태로 컴파일될 수 있음","캡처한 값을 여러 스레드에서 수정해도 자동으로 동기화되지 않는다. 람다 때문에 반드시 객체 할당이 발생하는 것은 아니다.","RecyclerView 항목 클릭 및 Compose 이벤트를 (Item) -> Unit 타입으로 외부에 전달한다.","apply(3) { it + 5 }는 apply(3, { it + 5 })와 같은가?",["예","아니오"],0,"마지막 인자가 람다이면 괄호 밖에 작성할 수 있다.")
],"정수와 변환 함수 두 개를 받는 고차 함수를 작성하고 함수 참조로 호출하세요.","람다와 일반 함수에서 마지막 표현식, return의 차이를 설명하세요."),
C("컬렉션과 함수형 연산","List, Set, Map 및 map/filter/flatMap을 실제 데이터에 적용합니다.",[
S("List, Set, Map과 가변성","listOf · mutableListOf · setOf · mapOf · to · [index]","List는 순서와 중복을 허용하며 Set은 유일한 요소를 다룬다. Map은 키에 값을 연결한다. Kotlin의 List와 MutableList는 읽기 전용 인터페이스와 변경 가능한 인터페이스의 차이다. to는 Pair를 만드는 중위 함수다. []는 get/set 규약을 호출하는 문법이다.",
`val names: List<String> = listOf("A", "B", "A")
val unique = names.toSet()
val mutable = names.toMutableList()
mutable.add("C")
val map = mapOf("A" to 1, "B" to 2)
println(map["A"] ?: 0)`,`List<String> names = Arrays.asList("A", "B", "A");
Set<String> unique = new HashSet<>(names);
List<String> mutable = new ArrayList<>(names);
mutable.add("C");
Map<String, Integer> map = Map.of("A", 1, "B", 2);
System.out.println(map.getOrDefault("A", 0));`,"listOf가 읽기 전용 List 타입 제공|toSet이 중복 제거|toMutableList가 새 가변 리스트 생성|map[key]는 키가 없으면 null 가능","읽기 전용 List는 다른 가변 참조에 의해 변경될 수 있으므로 진정한 불변성과 구분해야 한다.","Repository에서 List를 반환하고 내부 변화는 복사본을 만들어 UI에 전달한다.","val items: List<String>에서 items.add(\"X\")는?",["가능","컴파일 오류"],1,"List 인터페이스에는 변경 메서드가 없다."),
S("map, filter, flatMap, reduce, fold","list.map { ... }.filter { ... } · flatMap · fold · reduce","map은 각 요소를 다른 값으로 변환한다. filter는 Boolean 조건이 참인 요소만 남긴다. flatMap은 요소마다 컬렉션을 만들고 한 단계로 펼친다. fold는 초기값과 누적 연산을 받는다. reduce는 첫 요소를 초기 누적값으로 사용하므로 빈 컬렉션에서 예외가 발생한다.",
`val nums = listOf(1, 2, 3, 4)
val result = nums
    .filter { it % 2 == 0 }
    .map { it * 10 }
val nested = listOf(listOf(1, 2), listOf(3))
val flat = nested.flatMap { it }
val sum = nums.fold(0) { acc, n -> acc + n }`,`List<Integer> result = nums.stream()
    .filter(n -> n % 2 == 0)
    .map(n -> n * 10)
    .collect(Collectors.toList());
int sum = nums.stream().reduce(0, Integer::sum);`,"filter로 2,4 선택|map으로 20,40 변환|flatMap으로 [1,2,3] 반환|fold는 누적값 0부터 시작해서 10 도달","map/filter는 일반 Iterable에서 중간 컬렉션을 생성한다. 모든 데이터가 필요하지 않다면 Sequence나 firstOrNull 등을 고려한다.","서버 DTO 목록을 화면 모델로 변환하고 특정 상태의 항목만 표시한다.","listOf(1,2,3).filter { it > 1 }.map { it * 2 }는?",["[2,3]","[4,6]","[2,4,6]"],1,"filter가 2,3을 남기고 map이 각 요소를 두 배로 만든다."),
S("탐색, 정렬, 그룹화와 Sequence","firstOrNull · find · any · all · sortedBy · groupBy · asSequence · toList","firstOrNull은 첫 일치 값을 찾고 없으면 null이다. any는 하나라도, all은 모두 조건을 만족하는지 검사한다. sortedBy는 키로 정렬한 새로운 리스트를 반환한다. groupBy는 키별 리스트의 Map을 만든다. Sequence의 중간 연산은 지연 실행되고 toList, first 같은 종단 연산에서 계산된다.",
`val names = listOf("Kim", "Lee", "Park")
val grouped = names.groupBy { it.length }
val first = names.asSequence()
    .filter { it.length > 3 }
    .firstOrNull()
val sorted = names.sortedBy { it.length }`,`Map<Integer, List<String>> grouped = names.stream()
    .collect(Collectors.groupingBy(String::length));
Optional<String> first = names.stream()
    .filter(n -> n.length() > 3).findFirst();`,"groupBy가 길이별로 그룹을 생성|Sequence는 filter를 즉시 전체 실행하지 않음|firstOrNull이 첫 일치 요소에서 종료|sortedBy는 새 리스트 생성","Sequence가 항상 빠른 것은 아니다. 작은 데이터에서는 호출 비용이 더 클 수 있다. all은 빈 컬렉션에서 true다.","검색 화면에서 일치하는 항목을 탐색하고 카테고리별로 묶어 표시한다.","Sequence의 filter가 모든 계산을 즉시 실행하는가?",["예","아니오"],1,"중간 연산은 지연되고 종단 연산에 의해 필요한 만큼 실행된다.")
],"상품 이름 그룹화, 가격 필터링, UI 모델 변환을 컬렉션 함수로 구현하세요.","List와 Sequence의 중간 평가, 메모리 사용 차이를 설명하세요."),
C("확장 함수와 프로퍼티","기존 클래스 수정 없이 새로운 호출 문법을 제공합니다.",[
S("extension function과 receiver","fun String.shout(): String = this.uppercase() · this","함수 이름 앞에 타입과 점을 붙이면 확장 함수를 선언한다. 앞의 타입은 수신 객체(receiver) 타입이다. 확장 함수 안의 this는 수신 객체를 가리킨다. 실제 클래스에 멤버를 추가하거나 상속하는 것은 아니며 Kotlin/JVM은 일반적으로 receiver를 첫 인자로 받는 static 메서드로 컴파일한다.",
`fun String.shout(): String = this.uppercase() + "!"
val text = "hello"
println(text.shout())`,`static String shout(String receiver) {
    return receiver.toUpperCase(Locale.ROOT) + "!";
}
String text = "hello";
System.out.println(shout(text));`,"String 타입을 수신 객체로 선언|text.shout() 호출의 receiver는 text|this로 receiver 접근|결과 문자열 반환","확장 함수는 기본적으로 선언된 타입 기준으로 정적으로 해결되며 동일한 시그니처의 실제 멤버 함수가 우선한다.","fun View.hide() { visibility = View.GONE }처럼 UI 보조 함수를 만들되 지나친 확장 남용은 피한다.","확장 함수는 원본 클래스의 private 필드에 접근할 수 있는가?",["예","일반적으로 아니오"],1,"외부에서 선언한 확장 함수는 원본 클래스에 실제 멤버를 추가하지 않는다."),
S("확장 프로퍼티와 nullable receiver","val String.lastChar: Char get() = this[lastIndex] · fun String?.orUnknown()","확장 프로퍼티는 수신 객체에 대한 계산형 프로퍼티를 제공한다. 원본 인스턴스에 backing field를 추가할 수 없으므로 값을 저장하지 않는다. 수신 타입에 ?를 붙이면 null receiver에서도 확장 함수 호출이 가능하다.",
`val String.lastChar: Char
    get() = this[lastIndex]
fun String?.orUnknown(): String = this ?: "Unknown"
val name: String? = null
println(name.orUnknown()) // Unknown`,`static char lastChar(String s) {
    return s.charAt(s.length() - 1);
}
static String orUnknown(String s) {
    return s == null ? "Unknown" : s;
}`,"getter가 호출될 때 수신 문자열 읽기|인덱스로 마지막 문자 반환|nullable receiver는 null을 그대로 받음|Elvis로 대체값 제공","빈 문자열의 lastIndex는 -1이므로 lastChar 접근은 예외가 될 수 있다. 안전한 lastOrNull()을 고려한다.","String?의 표시 값을 일관되게 처리하는 UI 포맷 함수에 활용한다.","확장 프로퍼티에 자체 backing field를 만들 수 있나?",["가능","불가능"],1,"원본 클래스 내부 저장 공간을 추가하는 기능이 아니다.")
],"View 표시/숨김 확장과 nullable 문자열 표시용 확장 함수를 작성하세요.","확장 함수가 동적 디스패치되는 멤버 함수와 어떻게 다른가?"),
C("Scope Function: let, run, with, apply, also","수신 객체와 반환값이라는 두 축으로 다섯 함수를 구분합니다.",[
S("let과 also: it","obj.let { it.property } · obj.also { println(it) }","let은 객체를 람다 인자로 전달하며 기본 이름은 it이다. 반환값은 람다 마지막 표현식이다. also도 it을 사용하지만 람다 결과를 버리고 원래 객체를 반환한다. ?.let은 null 아닐 때만 람다를 실행한다.",
`val name: String? = "Kim"
val length = name?.let { it.length }
val text = "hello".also {
    println("log: $it")
}`,`String name = "Kim";
Integer length = name == null ? null : name.length();
String text = "hello";
System.out.println("log: " + text);`,"?.가 name의 null 여부 확인|let에서 it에 이름 전달|length가 Int?로 저장|also는 로그를 남기고 원래 문자열 반환","also에 변환 결과를 넣어도 반환값은 원래 객체다. 복잡한 중첩 it은 명시적 인자 이름을 쓰는 것이 읽기 쉽다.","Nullable API 응답 값을 UI에 반영하거나 also로 진단 메시지를 남긴다.","\"abc\".let { it.length }의 결과 타입은?",["String","Int","Unit"],1,"let은 람다의 결과인 길이 Int를 반환한다."),
S("apply, run, with: this","obj.apply { ... } · obj.run { ... } · with(obj) { ... }","apply는 객체를 receiver this로 제공하고 원래 객체를 반환한다. run은 this를 제공하고 람다 결과를 반환한다. with는 객체를 첫 인자로 받으며 this를 제공하고 람다 결과를 반환한다. receiver를 통해 멤버에 this를 생략하고 접근할 수 있다.",
`val builder = StringBuilder().apply {
    append("Hello")
    append(" Kotlin")
}
val length = builder.run { length }
val text = with(builder) { toString() }`,`StringBuilder builder = new StringBuilder();
builder.append("Hello");
builder.append(" Kotlin");
int length = builder.length();
String text = builder.toString();`,"apply 안 this는 StringBuilder|append로 원본 설정|apply의 결과는 builder|run은 length 결과, with는 String 결과 반환","apply에서 마지막 표현식이 Int라도 반환값은 원본 객체다. this가 여러 개 겹치는 DSL에서는 this@라벨로 명시할 수 있다.","Intent().apply { putExtra(\"id\", id) }처럼 설정 코드를 모은다.","객체를 설정하고 같은 객체를 반환하고 싶다면?",["let","run","apply"],2,"apply는 this로 설정하고 수신 객체를 반환한다.")
],"Intent를 apply로 구성하고 let으로 nullable 데이터를 변환해 보세요.","let/run/with는 람다 결과, apply/also는 수신 객체를 반환한다. 객체 참조 방식은 it 또는 this다.")
]});
curriculum.push({part:"04 · Kotlin 심화와 JVM",lessons:[
C("제네릭, variance, reified","타입 안전성을 유지하면서 유연한 API를 작성합니다.",[
S("타입 매개변수와 제약","class Box<T>(val value: T) · fun <T> · <T : Any> · where","T는 실제 타입을 호출/생성 시 정하도록 하는 타입 매개변수다. 꺾쇠 괄호는 타입 인자 또는 매개변수를 나타낸다. T : Any는 null이 아닌 타입만 허용하는 상한 제약이다. 여러 제약은 where로 표현할 수 있다. 일반 제네릭 타입 정보는 JVM에서 대부분 소거된다.",
`class Box<T>(val value: T)
fun <T> first(items: List<T>): T? = items.firstOrNull()
fun <T : Any> requireValue(value: T): T = value
val box = Box("hello")`,`class Box<T> {
    final T value;
    Box(T value) { this.value = value; }
}
static <T> T first(List<T> items) {
    return items.isEmpty() ? null : items.get(0);
}`,"Box 생성 시 T가 String으로 결정|first는 목록 타입에 맞춰 T 추론|상한 제약으로 허용 타입 제한|JVM에서 대부분 타입 인자 소거","런타임에 value is List<String>으로 검사할 수 없다. List<*>와 요소 검사 또는 reified의 한계를 이해해야 한다.","ApiResponse<T>나 Repository<T> 같이 모델 타입을 재사용한다.","fun <T : Any>에서 null을 T 값으로 전달할 수 있는가?",["가능","불가능"],1,"Any 상한은 non-null 타입을 요구한다."),
S("out, in, star projection","interface Source<out T> · interface Sink<in T> · List<*>","out은 공변성: 값을 생산하는 방향으로 T를 안전하게 사용할 수 있다. String은 Any의 하위 타입이므로 Source<String>은 Source<Any>로 취급 가능하다. in은 반공변성: T를 소비하는 방향으로 사용할 수 있다. *는 타입 인자를 알 수 없는 상황의 안전한 projection이다.",
`interface Source<out T> { fun get(): T }
interface Sink<in T> { fun put(value: T) }
fun read(source: Source<Any>) = source.get()
fun inspect(items: List<*>) {
    println(items.firstOrNull())
}`,`interface Source<T> { T get(); }
interface Sink<T> { void put(T value); }
Object read(Source<? extends Object> source) {
    return source.get();
}
void inspect(List<?> items) { /* ... */ }`,"out T로 생산자 타입 범위를 확장|in T로 소비자 타입 안전성 확보|List<*>에서 읽은 값은 Any? 등 상한으로 취급|변경 가능한 컬렉션은 불변성(invariance)이 필요할 수 있음","MutableList<String>을 MutableList<Any>에 바로 대입할 수 없다. Any 값을 넣으면 String 타입 안전성이 깨진다.","UI 이벤트 소비자와 데이터 생산자 인터페이스의 타입 안전성을 설계한다.","out T는 주로 T를 생산하는가, 소비하는가?",["생산","소비"],0,"out은 반환 위치처럼 생산자 역할에 적합하다.")
],"Box<T>, Source<out T>, Sink<in T>를 각각 만들고 하위 타입 대입 가능성을 확인하세요.","PECS와 Kotlin의 선언 위치 variance를 비교해 보세요."),
C("inline, reified, 위임","고차 함수 최적화와 타입 정보, 위임 프로퍼티를 알아봅니다.",[
S("inline, noinline, crossinline, reified","inline fun · noinline · crossinline · reified T · T::class","inline 함수는 호출 지점에 함수 본문과 가능한 람다 본문을 펼쳐 넣도록 컴파일러에 요청한다. noinline은 특정 람다 인라이닝을 막아 값으로 저장할 수 있게 한다. crossinline은 해당 람다에서 non-local return을 제한한다. inline의 reified 타입 매개변수는 호출 지점 타입을 활용해 제한된 런타임 타입 검사에 사용한다.",
`inline fun <reified T> isType(value: Any): Boolean =
    value is T
println(isType<String>("hello"))
inline fun runNow(block: () -> Unit) = block()
runNow { println("작업") }`,`static <T> boolean isType(Object value, Class<T> clazz) {
    return clazz.isInstance(value);
}
isType("hello", String.class);`,"호출 지점의 T가 String임을 컴파일 시 확인|reified를 통해 검사 코드 생성|inline 람다를 직접 호출 위치에 펼칠 수 있음|코드 크기 증가와 할당 최적화 가능성 존재","reified도 중첩 제네릭 요소 타입을 완벽히 복원하지 못한다. inline은 무조건 성능을 향상시키지 않는다.","타입 기반 JSON 변환 헬퍼와 inline 유틸리티에서 사용한다.","일반 fun <T>에서 value is T를 바로 사용할 수 있나?",["가능","불가능"],1,"일반 제네릭은 런타임 타입 소거가 일어나므로 reified 등 다른 방식이 필요하다."),
S("by, lazy, delegated property","val value by lazy { ... } · Delegates.observable · class Impl(delegate: I) : I by delegate","by는 구현이나 프로퍼티 접근을 다른 객체에 위임한다. lazy는 최초 접근 시 값을 계산한다. observable은 프로퍼티 변경 뒤 콜백을 호출한다. 클래스 위임은 인터페이스 메서드 구현을 지정한 객체로 전달하도록 컴파일러가 코드를 생성한다.",
`interface Logger { fun log(s: String) }
class Service(logger: Logger) : Logger by logger
val config by lazy { "설정" }
// import kotlin.properties.Delegates
var name: String by Delegates.observable("") { _, old, new ->
    println("$old -> $new")
}`,`class Service implements Logger {
    private final Logger logger;
    Service(Logger logger) { this.logger = logger; }
    public void log(String s) { logger.log(s); }
}`,"클래스 위임으로 전달 메서드 생성|lazy가 getValue 규약을 활용해 첫 접근 계산|observable setter에서 변경 콜백 호출|_는 사용하지 않는 람다 인자 이름","lazy 기본 모드는 JVM에서 동기화되지만 내부 값의 스레드 안전까지 보장하지 않는다. observable은 상태 스트림과 다르다.","ViewModel의 지연 생성과 간단한 인터페이스 구현 위임에 활용한다.","by lazy는 매 접근마다 값을 다시 계산하는가?",["예","아니오"],1,"성공적으로 초기화된 결과를 저장하고 이후 재사용한다.")
],"Logger 구현을 다른 Logger에 위임하는 클래스를 만들고 lazy 초기화 시점을 확인하세요.","inline의 장점과 코드 크기 증가 가능성, reified의 제약을 설명하세요."),
C("예외, 비교, 연산자와 JVM 상호운용","기존 Java 프로젝트에서 Kotlin 코드를 안전하게 섞어 사용합니다.",[
S("try Expression, catch, finally, throw","val n = try { ... } catch (e: Exception) { ... } finally { ... }","try도 표현식으로 사용할 수 있다. 정상 실행된 try 또는 예외 처리된 catch 블록의 마지막 표현식이 결과다. finally는 정리 작업을 수행하며 결과값을 결정하지 않는다. Kotlin은 Java처럼 checked exception의 선언과 처리를 강제하지 않는다.",
`val number = try {
    "abc".toInt()
} catch (e: NumberFormatException) {
    0
} finally {
    println("완료")
}
println(number)`,`int number;
try {
    number = Integer.parseInt("abc");
} catch (NumberFormatException e) {
    number = 0;
} finally {
    System.out.println("완료");
}`,"try의 숫자 변환 실패|catch에서 일치하는 예외 처리|마지막 표현식 0이 결과|finally 정리 코드 실행","finally에서 return 또는 새 예외를 발생시키면 기존 결과나 예외를 가릴 수 있다. 무조건 Exception 전체를 삼키지 않는다.","API 파싱이나 파일 읽기 실패 시 명확한 오류 상태로 변환한다.","try-catch 표현식에서 일반 finally의 마지막 값은 결과값인가?",["예","아니오"],1,"결과는 try 또는 catch 블록에서 결정된다."),
S("JVM 표현과 어노테이션","@JvmStatic · @JvmOverloads · @JvmField · @Throws · package · import","@는 어노테이션으로 컴파일러나 도구에 메타데이터를 전달한다. @JvmStatic은 companion/object 멤버의 static 브리지를, @JvmOverloads는 기본 인자에 대한 Java 호출용 오버로드를 생성한다. @JvmField는 프로퍼티를 JVM 필드로 노출할 수 있게 한다. @Throws는 Java 호출 시 checked exception 선언 정보를 제공한다. package는 이름 공간, import는 다른 이름 공간의 선언에 접근하는 문법이다.",
`package example
class Utils {
    companion object {
        @JvmStatic
        @JvmOverloads
        fun greet(name: String = "Guest") = "Hello $name"
        const val VERSION = 1
    }
}`,`// Java 호출
String text = Utils.greet();
String text2 = Utils.greet("Kim");
int version = Utils.VERSION;`,"Kotlin 파일이 JVM 클래스와 메서드로 컴파일|기본 인자에 대한 overload 생성|static 브리지로 Java의 클래스명 호출 지원|const val은 컴파일 타임 상수로 사용 가능","Kotlin의 모든 프로퍼티가 Java public field가 되는 것은 아니다. const는 허용 타입의 최상위/object/companion 프로퍼티 등에 제한된다.","Java Android 레거시 모듈에서 새 Kotlin 함수 호출 인터페이스를 설계한다.","Java가 Kotlin 기본 인자 함수의 생략 호출을 자연스럽게 하려면?",["@JvmOverloads 고려","무조건 자동 생성","!! 사용"],0,"@JvmOverloads로 기본 인자에 따라 추가 JVM 오버로드를 만들 수 있다.")
],"Kotlin Utils를 만들고 Java에서 호출 가능한 기본 인자 오버로드를 설계하세요.","Kotlin/JVM의 기본형 boxing, 최상위 함수, null 어노테이션이 상호운용성에 미치는 영향은?")
]});
curriculum.push({part:"05 · Coroutine과 Flow",lessons:[
C("Coroutine과 suspend","비동기 작업과 Android 생명주기의 연결을 이해합니다.",[
S("suspend와 CoroutineScope","suspend fun · launch · delay · CoroutineScope","suspend 함수는 실행을 일시 중단할 수 있는 함수다. suspend 자체는 새 스레드를 만들거나 자동으로 백그라운드에서 실행하지 않는다. launch는 CoroutineScope 안에서 코루틴을 시작하고 Job을 반환한다. delay는 스레드를 점유하며 기다리는 대신 코루틴을 일시 중단한다. 컴파일러는 suspend 함수를 상태 머신과 Continuation을 이용해 재개할 수 있게 변환한다.",
`// kotlinx.coroutines 라이브러리 필요
suspend fun fetchName(): String {
    delay(1000)
    return "Kim"
}
viewModelScope.launch {
    val name = fetchName()
    println(name)
}`,`// 개념적으로 Executor / callback으로 구현
executor.execute(() -> {
    String name = fetchNameBlocking();
    mainHandler.post(() -> showName(name));
});`,"launch가 Scope의 자식 Job 생성|fetchName 호출|delay에서 코루틴 상태를 보관하고 스레드를 양보|이후 재개되어 name 획득|ViewModel cleared 시 viewModelScope 자식 취소","suspend 함수 안에서 Thread.sleep이나 블로킹 I/O를 수행하면 스레드를 막을 수 있다. 제목만 suspend라고 안전해지는 것은 아니다.","viewModelScope.launch에서 Repository의 suspend 데이터 요청을 실행한다.","suspend 함수는 자동으로 IO 스레드에서 실행되는가?",["예","아니오"],1,"실행 스레드는 코루틴 컨텍스트/Dispatcher와 내부 구현에 따라 달라진다."),
S("Dispatcher, withContext, async/await","Dispatchers.Main · IO · Default · withContext · async · await","Dispatcher는 코루틴이 작업을 실행할 스레드 또는 실행 정책을 결정한다. Main은 UI, IO는 블로킹 I/O, Default는 CPU 작업에 주로 쓴다. withContext는 컨텍스트를 바꿔 블록을 실행하고 결과를 기다린다. async는 Deferred<T>를 반환하며 await로 결과를 기다린다.",
`suspend fun loadFile(): String =
    withContext(Dispatchers.IO) {
        readFileBlocking()
    }
viewModelScope.launch {
    val a = async { loadUser() }
    val b = async { loadPosts() }
    render(a.await(), b.await())
}`,`CompletableFuture<User> a =
    CompletableFuture.supplyAsync(() -> loadUser());
CompletableFuture<List<Post>> b =
    CompletableFuture.supplyAsync(() -> loadPosts());
a.thenCombine(b, (user, posts) -> combine(user, posts));`,"withContext가 IO에서 블로킹 작업 수행|완료 후 기존 호출 컨텍스트로 복귀|두 async가 자식 코루틴 시작|await가 각각 결과를 얻을 때까지 suspend|동시성은 병렬 실행과 동일하지 않음","이미 메인 안전하게 구현된 Retrofit suspend 호출을 무조건 IO로 감싸야 하는 것은 아니다. CPU 작업의 dispatcher를 고려한다.","독립인 사용자 정보와 게시글 요청을 동시에 수행하고 결과를 합친다.","async의 반환 타입은?",["Job만","Deferred<T>","항상 T"],1,"Deferred는 결과를 가진 Job이며 await로 값을 얻을 수 있다."),
S("취소, 예외, 구조적 동시성","Job · cancel() · coroutineScope · supervisorScope · CancellationException","구조적 동시성은 작업을 Scope의 생명주기와 부모-자식 관계에 연결하는 원칙이다. coroutineScope는 자식 완료를 기다리고 자식 실패가 범위에 전파될 수 있다. supervisorScope는 자식 하나의 실패가 다른 자식으로 자동 전파되지 않게 하지만 오류 처리는 여전히 필요하다. 취소는 협력적으로 이루어진다.",
`suspend fun refresh() = coroutineScope {
    launch { loadUser() }
    launch { loadPosts() }
}
viewModelScope.launch {
    try {
        refresh()
    } catch (e: CancellationException) {
        throw e
    } catch (e: Exception) {
        showError(e)
    }
}`,`// Java에서 유사한 생명주기 관리는
// Future 취소, executor 종료, 콜백 해제 등을
// 직접 조합해야 함.`,"부모 Scope에 자식 작업 연결|자식 실행 및 완료 대기|취소 시 취소 가능한 중단 지점에서 예외 발생|CancellationException은 다시 던져 취소 전파","GlobalScope로 화면 작업을 시작하면 수명 관리가 어려워진다. CancellationException을 일반 오류처럼 삼키지 않는다.","검색어가 바뀌면 이전 요청을 취소하고 화면이 닫히면 관련 작업을 정리한다.","cancel()의 의미는 모든 CPU 명령을 즉시 강제 종료하는가?",["예","아니오"],1,"코루틴 취소는 협력적이다. 긴 CPU 루프는 취소 확인이 필요하다.")
],"viewModelScope에서 독립된 두 suspend 함수를 async로 호출하고 실패와 취소를 구분해 처리하세요.","suspend와 Thread blocking의 차이, 구조적 동시성, launch와 async 차이를 설명하세요."),
C("Flow, StateFlow, SharedFlow","시간에 따라 전달되는 데이터를 UI 상태로 안전하게 연결합니다.",[
S("Flow와 collect","flow { emit(value) } · collect · map · filter · flowOn","Flow는 여러 값을 순차적으로 비동기 전달하는 스트림 타입이다. flow 빌더로 만든 일반 Flow는 cold하다: collector가 collect할 때 블록이 실행된다. emit은 값을 보내고 collect는 값을 받는 suspend 함수다. map, filter는 스트림 중간 연산이고 flowOn은 앞쪽 upstream 실행 컨텍스트를 바꾼다.",
`fun numbers(): Flow<Int> = flow {
    emit(1)
    delay(100)
    emit(2)
}
viewModelScope.launch {
    numbers().map { it * 10 }.collect {
        println(it)
    }
}`,`// Java에서는 RxJava Observable 같은 라이브러리로
// 유사한 스트림 처리 가능 (동일 API는 아님).
Observable.just(1, 2).map(n -> n * 10)
    .subscribe(System.out::println);`,"flow 객체 선언만으로는 emit 실행하지 않음|collect가 upstream 시작|emit 1을 map에서 10으로 변환|delay 후 2를 발행해 20 처리|collector 취소에 따라 수집 중단","flow 빌더에서 다른 컨텍스트로 임의 전환해 emit하면 컨텍스트 규약을 위반할 수 있다. flowOn을 사용한다.","Room에서 제공하는 Flow<List<Entity>>를 화면 모델로 변환한다.","cold Flow 빌더가 일반적으로 실행되는 시점은?",["선언하는 순간","collect할 때","항상 애플리케이션 시작 시"],1,"collector가 수집을 시작할 때 upstream이 실행된다."),
S("StateFlow, SharedFlow, 생명주기","MutableStateFlow · asStateFlow() · value · update · SharedFlow","StateFlow는 초기값을 갖는 hot 상태 스트림이며 새로운 구독자에게 최신 상태를 전달한다. MutableStateFlow는 값을 변경할 수 있다. asStateFlow()로 읽기 전용 계약을 노출한다. SharedFlow는 여러 구독자에게 이벤트를 공유하며 replay와 buffer 설정에 따라 전달 동작이 달라진다.",
`private val _count = MutableStateFlow(0)
val count = _count.asStateFlow()
fun increment() {
    _count.update { current -> current + 1 }
}
// Compose 화면 내부
val value by vm.count.collectAsStateWithLifecycle()`,`// 개념적으로 LiveData를 사용하는 Java ViewModel
MutableLiveData<Integer> count = new MutableLiveData<>(0);
LiveData<Integer> getCount() { return count; }`,"초기값 0 저장|UI는 읽기 전용 Flow 구독|update가 현재 값에서 새 값 원자적으로 계산|같은 값은 StateFlow 동등성 비교에 의해 합쳐질 수 있음|lifecycle-aware 수집은 화면 생명주기와 연결","SharedFlow를 무조건 일회성 이벤트로 쓰면 구독자가 없을 때 유실될 수 있다. 이벤트 전달 정책을 정의한다. StateFlow는 모든 중간 상태를 보장하는 큐가 아니다.","ViewModel의 UiState를 노출하고 화면이 활성 상태일 때 수집한다.","StateFlow를 새로 구독하면 기본적으로 무엇을 받나?",["최신 상태","모든 과거 상태","값이 없음"],0,"StateFlow는 현재 값이 있는 상태 스트림이다.")
],"MutableStateFlow<UiState>를 비공개로 만들고 외부에 StateFlow만 노출하세요.","cold Flow, StateFlow, SharedFlow의 시작 시점, replay와 최신 상태 차이를 설명하세요.")
]});
curriculum.push({part:"06 · Android 실무",lessons:[
C("Compose와 상태 관리","선언형 UI의 핵심 문법부터 상태 호이스팅까지.",[
S("@Composable, remember, mutableStateOf","@Composable · remember { mutableStateOf(...) } · by · recomposition","@Composable은 Compose 컴파일러가 특별하게 처리하는 함수 어노테이션이다. 선언형 UI는 현재 상태에 맞는 UI를 기술한다. remember는 Composition 안에서 값을 기억하고 mutableStateOf는 Compose가 관찰 가능한 상태를 만든다. by는 프로퍼티 위임으로 .value 접근을 간소화한다. 관찰된 값이 바뀌면 영향받는 Composable의 재구성이 예약된다.",
`@Composable
fun Counter() {
    var count by remember { mutableStateOf(0) }
    Button(onClick = { count++ }) {
        Text("Count: $count")
    }
}`,`// 기존 View 기반 Java
int count = 0;
button.setOnClickListener(v -> {
    count++;
    label.setText("Count: " + count);
});`,"Composable이 상태를 읽음|remember가 Composition에 값 보존|클릭 람다가 상태를 수정|Compose가 변경을 관찰하고 UI 재구성|필요한 Group을 갱신","일반 var만 변경하면 Compose가 자동 관찰하지 않는다. remember는 프로세스 종료 또는 Composition 제거를 버티는 저장소가 아니다. import getValue/setValue 필요.","카운터, 입력폼, 접힘 여부 등 화면 내부 일시적 상태를 다룬다.","remember만 사용한 값이 프로세스 종료 뒤 반드시 보존되나?",["예","아니오"],1,"remember는 Composition 수명 내에서 값을 기억한다."),
S("상태 호이스팅, Modifier, LazyColumn","state · onEvent · Modifier · LazyColumn · items","상태 호이스팅은 상태와 이벤트를 상위로 올려 하위 UI를 제어 가능한 함수로 만드는 방식이다. Modifier는 레이아웃, 그리기, 터치 동작 등을 연결하는 객체이며 호출 순서가 의미를 가진다. LazyColumn은 필요한 항목을 지연 구성하는 목록 컴포넌트다.",
`@Composable
fun NameList(names: List<String>, onSelect: (String) -> Unit) {
    LazyColumn(modifier = Modifier.fillMaxSize()) {
        items(names) { name ->
            Text(
                text = name,
                modifier = Modifier
                    .clickable { onSelect(name) }
                    .padding(16.dp)
            )
        }
    }
}`,`// View 시스템: RecyclerView + Adapter
// onBindViewHolder에서 값 바인딩과 클릭 리스너 설정
holder.label.setText(name);
holder.itemView.setOnClickListener(v -> onSelect(name));`,"부모가 이름 목록과 선택 콜백 전달|LazyColumn이 필요한 항목 구성|items 람다에 각 name 전달|Modifier 순서대로 클릭 영역과 여백 적용|클릭하면 상위 콜백 실행","상태를 무조건 모든 Composable에 저장하지 않는다. 변경 가능한 목록을 직접 수정하면 관찰되지 않을 수 있다. 안정적 key와 상태 소유권을 고려한다.","사진 가이드 목록에서 항목 선택 이벤트만 ViewModel에 전달한다.","상태 호이스팅의 장점은?",["재사용 및 테스트 용이","항상 객체 생성 증가","UI가 상태를 가질 수 없게 됨"],0,"데이터와 이벤트를 분리해 하위 UI를 제어하고 재사용하기 쉽다.")
],"상태 없는 NameList를 작성하고 선택 이벤트를 부모에 전달하도록 구성하세요.","Compose 재구성은 전체 Activity를 새로 생성한다는 뜻인가? 아니다. 관찰 상태의 변경에 따른 구성 갱신이다."),
C("MVVM, UDF, Clean Architecture","ViewModel과 데이터 계층을 연결하는 실전 설계를 이해합니다.",[
S("ViewModel과 단방향 데이터 흐름","UiState · ViewModel · StateFlow · Event","UI는 상태를 읽고 사용자의 이벤트를 보낸다. ViewModel은 이벤트를 처리하고 상태를 갱신한다. Repository는 데이터 획득의 계약을 추상화한다. UDF는 단방향 흐름인 상태 아래로, 이벤트 위로의 구조다. 화면 책임을 분리하면 테스트와 수명 관리가 쉬워진다.",
`class ProfileViewModel(
    private val repository: UserRepository
) : ViewModel() {
    private val _state = MutableStateFlow<UiState>(UiState.Loading)
    val state = _state.asStateFlow()
    fun load() = viewModelScope.launch {
        _state.value = UiState.Loading
        _state.value = repository.loadState()
    }
}`,`// View 기반 Java MVVM
class ProfileViewModel extends ViewModel {
    private final MutableLiveData<UiState> state =
        new MutableLiveData<>();
    LiveData<UiState> getState() { return state; }
}`,"UI가 load 이벤트 전달|ViewModel이 로딩 상태를 저장|Repository가 데이터/오류 상태 제공|읽기 전용 StateFlow로 UI 렌더링|ViewModel의 수명에 따라 작업 취소","ViewModel에 Activity/Fragment View 참조를 보관하지 않는다. ViewModel도 프로세스 종료 후 자동으로 모든 데이터를 복원하지 않는다.","카메라 사진 목록 앱에서 항목 loading/success/error 상태를 ViewModel로 관리한다.","UI에서 MutableStateFlow를 직접 바꾸도록 노출하는 것이 좋은가?",["예","일반적으로 아니오"],1,"이벤트를 ViewModel로 전달하고 상태 변경을 한 곳에서 관리한다."),
S("Repository, UseCase, 의존성 주입","interface · constructor injection · DTO · Entity · Domain Model","Repository는 데이터 소스의 상세 구현을 호출자와 분리한다. UseCase는 독립적인 비즈니스 로직이 필요할 때 정의한다. DTO는 전송 구조, Entity는 저장 구조, Domain Model은 도메인 표현이다. 생성자 주입은 필요한 의존성을 생성자 매개변수로 받아 준비된 객체를 사용하는 방식이다.",
`interface PhotoRepository {
    suspend fun list(): List<Photo>
}
class GetPhotos(
    private val repository: PhotoRepository
) {
    suspend operator fun invoke() = repository.list()
}
class FakePhotoRepository : PhotoRepository {
    override suspend fun list(): List<Photo> = emptyList()
}`,`interface PhotoRepository {
    List<Photo> list(); // 여기서는 동기식 예시
}
class GetPhotos {
    private final PhotoRepository repository;
    GetPhotos(PhotoRepository repo) { repository = repo; }
    List<Photo> execute() { return repository.list(); }
}`,"계약이 실제 데이터 소스를 감춤|생성자에서 Repository를 전달|operator fun invoke는 객체를 함수처럼 호출하는 규약|테스트에서 Fake를 대신 주입","모든 프로젝트에 UseCase와 멀티모듈이 필요한 것은 아니다. 복잡성과 테스트 필요성에 맞게 분리한다.","네트워크에서 받은 사진 DTO를 Domain Photo로 변환해 UI에서 사용한다.","생성자 주입의 장점은?",["객체가 의존성을 직접 생성","테스트용 구현 교체 가능","모든 API가 정적 메서드가 됨"],1,"의존 객체를 외부에서 전달하므로 구현을 바꾸기 쉽다.")
],"사진 목록의 UiState, Repository 계약, Fake Repository, ViewModel 간 데이터 흐름을 설계하세요.","MVVM과 UDF는 동일한 개념이 아니다. 역할 분리와 데이터 흐름의 원칙을 각각 설명하세요."),
C("Hilt, Room, Retrofit, DataStore","Android에서 의존성, 저장소, 네트워크의 연결을 학습합니다.",[
S("Hilt 의존성 주입","@HiltViewModel · @Inject constructor · @Module · @Provides · @Binds","Hilt는 Android 생명주기와 통합된 DI 프레임워크다. @Inject constructor는 해당 클래스 생성 방법을 Dagger/Hilt에 알린다. @HiltViewModel은 Hilt가 관리하는 ViewModel임을 나타낸다. Module의 @Provides는 생성 함수, @Binds는 인터페이스와 구현의 바인딩을 정의한다.",
`@HiltViewModel
class PhotoViewModel @Inject constructor(
    private val repository: PhotoRepository
) : ViewModel()
@Module
@InstallIn(SingletonComponent::class)
abstract class RepositoryModule {
    @Binds
    abstract fun bind(impl: PhotoRepositoryImpl): PhotoRepository
}`,`// DI를 사용하지 않을 때 의존성을 수동 연결
PhotoRepository repo = new PhotoRepositoryImpl(api);
PhotoViewModel vm = new PhotoViewModel(repo);`,"Hilt가 생성자 의존성 그래프를 분석|인터페이스 바인딩으로 구현 결정|필요한 범위에서 객체 생성|ViewModel에 생성자 주입","생명주기 범위 어노테이션은 객체 수명에 영향을 준다. 위 예제는 Hilt 플러그인, Application 설정 및 구현 클래스의 생성자 주입 등이 필요하다.","Repository 구현, API, DB를 ViewModel에 생성자 주입한다.","@Binds의 대표 용도는?",["인터페이스와 구현 연결","SQL 실행","HTTP 전송"],0,"추상 메서드 매개변수의 구현체를 반환 인터페이스 타입에 연결한다."),
S("Room과 Retrofit","@Entity · @Dao · @Query · @Insert · @GET · @Path · suspend","Room은 SQLite 저장소의 타입 안전한 접근 계층을 생성한다. Entity는 테이블 행 모델, DAO는 쿼리 계약이다. Retrofit은 HTTP 호출 인터페이스 구현을 제공한다. @GET은 HTTP 메서드와 경로를, @Path는 경로 매개변수 대체를 의미한다. suspend는 라이브러리의 실제 비동기 구현과 연결된다.",
`@Entity
data class PhotoEntity(
    @PrimaryKey val id: Int,
    val name: String
)
@Dao
interface PhotoDao {
    @Query("SELECT * FROM PhotoEntity")
    fun observe(): Flow<List<PhotoEntity>>
    @Insert
    suspend fun insert(photo: PhotoEntity)
}
interface PhotoApi {
    @GET("photos/{id}")
    suspend fun getPhoto(@Path("id") id: Int): PhotoDto
}`,`// Java Room DAO / Retrofit 인터페이스
@Query("SELECT * FROM PhotoEntity")
LiveData<List<PhotoEntity>> observe();
@GET("photos/{id}")
Call<PhotoDto> getPhoto(@Path("id") int id);`,"Room이 DAO 구현과 쿼리 코드를 생성|변경된 테이블 데이터를 Flow로 관찰|Retrofit이 annotated interface 기반 요청 생성|Repository에서 DTO/Entity를 Domain Model로 변환","실제 실행에는 Database, Retrofit 인스턴스, 올바른 converter, Gradle 의존성 등이 필요하다. 네트워크 오류, DB migration을 처리한다.","서버 사진 정보를 로컬 DB에 저장하고 Room Flow를 UI로 전달해 오프라인에서도 보여준다.","Room DAO에서 Flow를 반환하면 어떤 용도에 적합한가?",["변경 데이터 관찰","컴파일 소거 방지","네트워크 설정"],0,"Room은 관련 테이블 변경에 따른 쿼리 결과를 관찰 가능하게 제공한다."),
S("DataStore, Navigation, WorkManager","preferencesDataStore · edit · NavController · Worker","DataStore는 설정 등의 작은 데이터를 안전하게 비동기 저장/조회하는 API다. Navigation은 화면 전환과 백스택을 관리한다. WorkManager는 지연 가능하고 지속성이 요구되는 백그라운드 작업을 등록하기에 적합하다. 각 API는 상태, 화면, 작업이라는 서로 다른 책임을 갖는다.",
`// Context 확장 프로퍼티
val Context.dataStore by preferencesDataStore("settings")
val DARK = booleanPreferencesKey("dark")
suspend fun saveDark(context: Context, enabled: Boolean) {
    context.dataStore.edit { prefs ->
        prefs[DARK] = enabled
    }
}
val darkFlow = context.dataStore.data.map { it[DARK] ?: false }`,`// 예전 설정 저장 방식
SharedPreferences prefs = context.getSharedPreferences(
    "settings", Context.MODE_PRIVATE);
prefs.edit().putBoolean("dark", true).apply();`,"확장 위임 프로퍼티로 DataStore 제공|키의 타입 Boolean 지정|edit가 트랜잭션 형태의 변경 처리|data Flow에서 값이나 기본값 읽기","DataStore는 대량 관계형 데이터 대신 Room을 고려한다. WorkManager는 정확한 시각 실행을 보장하는 용도가 아니다. 실제 앱에서는 Context·Navigation 그래프·Worker 구성 필요.","테마 설정은 DataStore, 상세 화면 전환은 Navigation, 사진 업로드 재시도는 WorkManager로 분리한다.","DataStore 설정 값을 읽는 대표 API는?",["data Flow","GET annotation","remember"],0,"DataStore의 data Flow를 통해 현재 데이터를 관찰한다.")
],"설정 저장, 사진 DB, 서버 API의 역할을 구분하고 Repository에 필요한 의존성을 설계하세요.","Room vs DataStore, Retrofit의 역할, Hilt 생성자 주입 방법을 비교하세요."),
C("테스트, 실전 앱, 면접 대비","학습 내용을 Android 포트폴리오와 기술 면접으로 연결합니다.",[
S("단위 테스트와 Fake","@Test · assertEquals · runTest · Fake","단위 테스트는 격리된 함수나 클래스의 행동을 확인한다. @Test는 테스트 러너에게 테스트 메서드를 표시한다. assertEquals는 기대값과 실제 값을 비교한다. runTest는 코루틴 테스트를 위해 테스트 스코프와 가상 시간 지원을 제공한다. Fake는 테스트 목적의 단순한 구현체다.",
`@Test
fun loadPhotos() = runTest {
    val fake = FakePhotoRepository()
    val getPhotos = GetPhotos(fake)
    val result = getPhotos()
    assertEquals(emptyList<Photo>(), result)
}`,`@Test
public void loadPhotos() {
    PhotoRepository fake = new FakePhotoRepository();
    assertEquals(Collections.emptyList(), new GetPhotos(fake).execute());
}`,"테스트용 의존성을 준비|테스트 대상 호출|기대 결과와 실제 비교|실패가 회귀를 감지","runTest는 실제 Dispatcher.IO의 블로킹 작업까지 자동 가상화하지 않는다. 테스트 dispatcher를 주입하고 실행 환경을 맞춘다.","Repository/UseCase/ViewModel 상태 변화, 실패, 취소 케이스를 검증한다.","Fake를 생성자 주입하는 주된 이점은?",["실제 네트워크 없이 테스트","실제 기기 필수","항상 프로덕션 데이터"],0,"의존성을 격리하여 예측 가능한 테스트를 작성할 수 있다."),
S("실전 포트폴리오와 면접","CameraX · 상태 모델 · 권한 · Persistence · CI","사진 가이드 앱을 만들며 기술을 증명한다. CameraX는 카메라 수명과 촬영 흐름에 맞춰 연결하고 권한 상태를 분리한다. 화면 상태는 sealed interface, 데이터는 data class, 비동기는 Coroutine/Flow, 저장은 Room 또는 DataStore로 관리한다. 작은 기능부터 테스트와 배포 흐름까지 구축한다.",
`data class Photo(val id: Long, val path: String)
sealed interface CameraUiState {
    data object NeedPermission : CameraUiState
    data object Ready : CameraUiState
    data class Captured(val photo: Photo) : CameraUiState
}
fun message(state: CameraUiState) = when (state) {
    CameraUiState.NeedPermission -> "권한 필요"
    CameraUiState.Ready -> "촬영 준비"
    is CameraUiState.Captured -> state.photo.path
}`,`// Java에서는 상태별 클래스/enum과
// ViewModel + LiveData 등을 조합하여 설계할 수 있다.`,"권한 필요/준비/촬영 완료 상태를 정의|필요한 상태에만 Photo 데이터 포함|when으로 모든 상태 렌더링|Repository에서 저장/동기화 관리|테스트로 각 상태 전환 검증","예제는 완성된 CameraX 앱이 아니라 상태 모델 샘플이다. 실제 카메라에는 권한 처리, use case 바인딩, 파일 처리, lifecycle, 보안과 예외 처리가 필요하다.","포즈 가이드 + 타임캡슐 사진 앱: 먼저 촬영/갤러리/저장, 이후 Room/지도/알림 및 CI를 단계적으로 추가한다.","상태를 sealed 타입으로 표현하는 장점은?",["상태별 데이터와 분기 누락 확인","권한 자동 부여","모든 UI가 무조건 빠름"],0,"상태별로 필요한 데이터가 달라질 수 있으며 exhaustive when으로 누락을 확인한다.")
],"카메라 가이드 앱의 최소 기능을 하나의 세로 흐름(권한→촬영→저장→목록 표시)으로 구현하고 테스트 계획을 작성하세요.","경력직 면접: Java→Kotlin 전환 시 Null Safety, 불변성, Coroutine 취소, UI 상태 관리의 선택 근거를 실제 사례와 연결해 설명하세요.")
]});
// 기호 단위의 참조 사전: 처음 보는 문법을 코드 바로 아래에서 펼쳐 설명한다.
const symbols=[
["val","읽기 전용 변수 선언. 초기화한 참조를 재대입할 수 없다.","val n = 10",/\bval\b/],
["var","재대입 가능한 변수 또는 프로퍼티 선언. 값이 바뀔 수 있다.","var n = 10",/\bvar\b/],
[":","변수·매개변수·반환 타입을 명시하거나 상위 타입과 타입 상한을 지정한다.","val n: Int = 10",/:\s*[A-Za-z]/],
["=","초기화·대입 또는 표현식 본문에 쓰인다. == 비교 연산자와 다르다.","fun sum() = 1 + 2",/(?<![=!:<>])=(?![=>])/],
["()","함수 호출 인자 목록·매개변수 목록 또는 연산 그룹을 표현한다.","println(10)",/\w+\(/],
["{}","블록, 람다, 클래스 본문 등의 범위를 표시한다. 모든 블록이 마지막 표현식을 반환하는 것은 아니다.","if (ok) { 1 } else { 0 }",/\{/],
[";","같은 줄에 여러 문을 구분할 때 사용할 수 있다. 보통 줄바꿈으로 생략 가능하다.","val a = 1; val b = 2",/;/],
[".","객체의 멤버나 확장 함수 접근, 패키지 경로 구분 등에 사용한다.","name.length",/\w\.\w/],
["?","타입 바로 뒤의 ?는 null이 허용됨을 의미한다.","String?",/\w\?(?![.:])/],
["?.","Safe Call. 수신 값이 null이면 멤버 접근 대신 null을 반환한다.","name?.length",/\?\./],
["?:","Elvis. 왼쪽이 null일 때만 오른쪽 표현식을 평가한다.","name ?: \"Unknown\"",/\?:/],
["!!","Non-null Assertion. 실제 값이 null이면 NullPointerException이 발생한다.","name!!.length",/!!/],
["is / !is","런타임 타입을 검사한다. !is는 해당 타입이 아님을 확인한다.","value is String",/\bis\b|!is\b/],
["as / as?","as는 타입 캐스트, as?는 실패했을 때 null을 반환하는 안전 캐스트다.","obj as? String",/\bas\??\s/],
["== / !=","구조적 동등성 비교 또는 그 부정이다. 참조의 equals() 호출에 해당하는 의미다.","a == b",/==|!=/],
["===","참조 동일성 비교. ==는 값의 동등성을 비교한다.","a === b",/===/],
["&& / || / !","논리 AND, OR, NOT. &&와 ||는 필요한 경우에만 오른쪽을 평가한다.","age > 0 && active",/&&|\|\||![\w(]/],
[">, <, >=, <=","값의 크기 관계를 평가해 Boolean을 생성한다.","a > b",/\s(?:>=|<=|>|<)\s/],
["+, -, *, /, %","덧셈·뺄셈·곱셈·나눗셈·나머지. Int끼리 나누면 정수 몫을 얻는다.","n % 2 == 0",/\s[+*/%\-]\s/],
["+= / ++","복합 대입 및 1 증가 연산. var 값에 다시 대입하며 값의 타입에 따라 operator 규약을 사용한다. 증가 연산은 원자성을 보장하지 않는다.","count++",/\+\+|\+=/],
[".. / ..< / until","정수 범위 생성. ..은 끝 포함, ..<와 until은 끝 제외다.","0 until 10",/\.\.<|\.\.|\buntil\b/],
["in / !in","범위·컬렉션 포함 검사 또는 for의 순회 구문. !in은 포함되지 않음을 검사한다.","3 in 1..5",/\bin\b|!in\b/],
["downTo / step","내림차순 진행과 양의 증감 간격을 지정한다.","5 downTo 1 step 2",/\bdownTo\b|\bstep\b/],
["->","when 분기에서 조건과 실행을 구분하고 람다에서 매개변수와 본문 또는 함수 타입의 반환 타입을 구분한다.","{ n -> n * 2 }",/->/],
["return / return@label","함수를 종료하여 값을 반환하거나 지정한 라벨의 람다 실행을 종료한다.","return@forEach",/\breturn\b/],
["@label / break@label","@는 라벨 문법에도 사용된다. 라벨이 붙은 반복문 또는 람다로 제어 흐름의 대상을 명확히 한다.","outer@ for (...) { break@outer }",/\w+@|\bbreak@/],
["fun","함수를 선언한다. 매개변수 이름과 타입, 반환 타입을 지정할 수 있다.","fun sum(a: Int): Int = a + 1",/\bfun\b/],
["it","람다 인자가 하나이고 이름이 생략되면 자동 제공되는 인자 이름이다.","list.map { it * 2 }",/\bit\b/],
["this / super","this는 현재 수신 객체, super는 상위 타입의 구현을 가리킨다.","this.name",/\bthis\b|\bsuper\b/],
["::","함수·프로퍼티·클래스 참조 문법이다. 클래스 리터럴 T::class는 KClass를 제공한다.","list.map(::twice)",/::/],
["<>","제네릭 타입 매개변수 또는 실제 타입 인자를 표시한다.","List<String>",/<[A-Za-z*][^>]*>/],
["* (spread / projection)","가변 인자 호출의 *array는 배열을 펼치고 타입 인자 List<*>의 *는 모르는 타입을 안전하게 투영한다.","sum(*nums)",/\(\*\w|<\*>/],
["[]","인덱스 접근·대입. operator get/set 규약이 구현된 객체에 사용할 수 있다.","names[0]",/\w\[/],
["(a, b)","구조 분해 선언은 component1(), component2() 등을 호출해 여러 값을 별도 변수로 꺼낸다.","val (index, item) = pair",/(?:val|for)\s*\(\s*\w+\s*,/],
["$ / ${...}","문자열 템플릿. 변수 또는 표현식의 값을 문자열에 삽입한다.","\"이름: $name\"",/\$[\w{]/],
["\"\"\"","Raw String의 경계. 줄바꿈·역슬래시를 그대로 보존하며 템플릿은 동작한다.","\"\"\"\\d+\"\"\"",/"""/],
["// / /* */","한 줄 주석과 블록 주석. 설명 텍스트는 실행되지 않는다.","// 설명",/\/\/|\/\*/],
["@Annotation","컴파일러 또는 프레임워크가 이용하는 메타데이터. 어노테이션마다 효과가 다르다.","@Composable",/@[A-Z][\w]+/],
["by","프로퍼티 접근이나 인터페이스 구현을 다른 객체에 위임한다.","val x by lazy { 10 }",/\bby\b/],
["_","구조 분해 또는 람다에서 사용하지 않는 값의 이름을 생략하는 표기다.","{ _, old, new -> ... }",/\b_\b/],
["object","싱글턴 선언 또는 익명 객체 표현식을 만드는 키워드다.","object Session",/\bobject\b/],
["open / override","상속·재정의를 허용하거나 상위 멤버를 재정의함을 명시한다.","override fun load()",/\bopen\b|\boverride\b/],
["data / sealed / enum","데이터 클래스, 제한된 타입 계층, 고정 상수 집합을 정의하는 키워드다.","sealed interface UiState",/\bdata\b|\bsealed\b|\benum\b/],
["suspend","일시 중단 가능한 함수. 스레드의 자동 변경이나 새 코루틴 생성을 의미하지 않는다.","suspend fun load()",/\bsuspend\b/],
["operator","정해진 연산자 규약의 이름을 가진 함수를 연산자 문법으로 호출할 수 있게 한다.","operator fun invoke()",/\boperator\b/],
["const","컴파일 시간 상수에 붙이며 기본 타입이나 문자열 값 등 조건을 만족해야 한다.","const val VERSION = 1",/\bconst\b/],
["vararg","0개 이상의 가변 개수 인자를 받는 매개변수를 선언한다.","fun total(vararg nums: Int)",/\bvararg\b/],
["Unit","의미 있는 반환값이 없는 함수의 결과 타입. 유일한 Unit 객체가 존재한다.","fun log(): Unit",/\bUnit\b/],
["Nothing","정상 반환이 가능한 값이 없는 타입. throw 및 종료되는 흐름의 타입으로 사용된다.","fun fail(): Nothing",/\bNothing\b/]
];
