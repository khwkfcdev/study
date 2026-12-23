// Kotlin 기초 — 강의·주제·퀴즈 데이터. 이 파일을 직접 고친 뒤 scripts/export-lessons.mjs 를 실행하세요.
// 주제 id는 진도 저장 키입니다. 한 번 정한 id는 바꾸지 마세요(순서 변경·추가는 자유).
KA.addPart({
  id: "basics",
  title: "Kotlin 기초",
  lessons: [
    {
      id: "variables",
      title: "변수, 자료형, 문자열",
      desc: "Java의 변수 선언을 Kotlin으로 옮기면서 val/var, 타입 추론, 문자열 템플릿을 익힙니다.",
      topics: [
        {
          id: "val-var",
          title: "val과 var",
          level: "core",
          runnable: true,
          key: "val은 Java의 final 변수, var는 일반 변수다. 기본은 val로 두고 값을 바꿔야 할 때만 var를 쓴다.",
          syntax: `val name: String = "Kim"
var count = 0`,
          why: "val은 재할당할 수 없는 변수, var는 재할당 가능한 변수다. 콜론 뒤는 변수의 타입이며 = 오른쪽은 초기값이다. 타입을 생략하면 컴파일러가 초기값을 바탕으로 추론한다. val은 객체 내부까지 불변으로 보장하지 않는다.",
          detail: [
            { h: "변수 선언 형태" },
            {
              table: {
                head: ["선언", "의미", "Java 대응"],
                rows: [
                  ["`val x = 1`", "한 번만 대입(읽기 전용)", "`final int x = 1;`"],
                  ["`var x = 1`", "재대입 가능", "`int x = 1;`"],
                  ["`val x: Int` 선언 후 `x = 1`", "선언과 초기화 분리(한 번만 대입)", "`final int x; x = 1;`"],
                  ["`const val MAX = 10`", "컴파일 시점 상수. 최상위나 object 안에서만, 기본 타입과 String만", "`static final int MAX = 10;`"],
                  ["`lateinit var x: Foo`", "나중에 초기화하는 non-null 프로퍼티", "초기화하지 않은 필드"]
                ]
              }
            },
            { h: "타입 추론 규칙" },
            {
              list: [
                "초기값이 있으면 타입을 생략할 수 있다. `1`은 Int, `1L`은 Long, `1.0`은 Double, `1.0f`는 Float, `\"a\"`는 String, `'a'`는 Char, `true`는 Boolean으로 추론된다.",
                "추론된 타입은 고정이다. `var n = 1` 뒤에 `n = \"a\"`는 컴파일 오류다. Kotlin은 정적 타입 언어다.",
                "초기값 없이 선언하려면 타입을 써야 한다(`val n: Int`). 지역 변수는 읽기 전에 반드시 대입돼 있어야 컴파일된다.",
                "공개 함수의 반환 타입과 공개 프로퍼티는 추론에 맡기지 않고 타입을 적는 것이 관례다."
              ]
            },
            { h: "val은 불변이 아니라 재대입 금지다" },
            {
              list: [
                "`val list = mutableListOf(1)`에서 `list.add(2)`는 되고 `list = ...`만 안 된다.",
                "내용까지 못 바꾸게 하려면 타입을 읽기 전용(`List<Int>`)으로 두거나 data class와 `copy`로 새 객체를 만든다.",
                "커스텀 getter가 있는 val은 읽을 때마다 값이 달라질 수 있다."
              ]
            },
            { h: "고르는 기준" },
            {
              list: [
                "기본은 val이다. var는 누적값, 카운터, 화면 상태처럼 실제로 바뀌는 값에만 쓴다.",
                "IDE가 한 번도 재대입하지 않은 var에 \"val로 바꿀 수 있음\" 경고를 준다. 그대로 따르면 된다."
              ]
            }
          ],
          java: `final String name = "Kim";
int count = 0;
count += 1;
final List<String> items = new ArrayList<>();
items.add("B");`,
          kotlin: `fun main() {
    val name: String = "Kim"
    var count = 0            // 타입 생략 → Int로 추론
    count += 1
    val items = mutableListOf("A")
    items.add("B")           // 참조는 그대로, 내용만 변경
    // name = "Lee"          // 컴파일 오류: val은 재대입 불가
    println("$name $count $items")
}`,
          output: "Kim 1 [A, B]",
          steps: [
            "name은 String 타입의 재할당 불가 변수로 선언",
            "count는 Int로 추론되어 증가 가능",
            "items 참조는 고정되지만 리스트는 변경 가능"
          ],
          pitfall: "val과 immutable 객체는 다르다. MutableList를 val로 잡아도 요소를 추가할 수 있다.",
          practice: "ViewModel에서 변경할 필요가 없는 Repository 참조에는 val을 사용한다.",
          fill: `fun main() {
    «val» name: String = "Kim"
    «var» count = 0
    count += 1
    val items = «mutableListOf»("A")
    items.add("B")

    println("$name $count $items")
}`,
          quiz: [
            {
              q: "val list = mutableListOf(1) 이후 list.add(2)는?",
              options: [
                "가능하다",
                "컴파일 오류",
                "실행 중 예외"
              ],
              answer: 0,
              explain: "val은 변수 재할당을 막지 객체의 변경을 막지는 않는다."
            },
            {
              q: "다음 중 컴파일되지 않는 코드는?",
              options: [
                "val a = 1; a = 2",
                "var b = 1; b = 2",
                "val c = mutableListOf(1); c.add(2)"
              ],
              answer: 0,
              explain: "val은 재대입을 막는다. var는 재대입할 수 있고, val로 잡은 가변 리스트는 내용을 바꿀 수 있다."
            },
            {
              q: "출력은?",
              options: [
                "[1, 2]",
                "[1]",
                "컴파일 오류"
              ],
              answer: 0,
              explain: "a와 b는 같은 리스트를 가리킨다. val은 참조를 고정할 뿐 복사하지 않는다.",
              code: `val a = mutableListOf(1)
val b = a
b.add(2)
println(a)`
            }
          ]
        },
        {
          id: "number-types",
          title: "숫자 타입과 변환",
          level: "core",
          runnable: true,
          key: "정수는 Byte, Short, Int, Long, 실수는 Float, Double이다. int와 Integer의 구분 없이 Int 하나이고, 자동 확장(int → long)이 없어서 toLong()처럼 직접 변환한다.",
          syntax: "Byte · Short · Int · Long · Float · Double · UInt · Boolean · Char · toLong()",
          why: "Kotlin은 정적 타입 언어다. Int, Long 등은 객체처럼 메서드를 호출할 수 있지만 JVM에서는 가능한 경우 기본형으로 표현된다. L은 Long 리터럴, f는 Float 리터럴, 작은따옴표는 Char, 큰따옴표는 String이다. 숫자 변수끼리의 변환은 명시적인 함수 호출이 원칙이다.",
          detail: [
            { h: "기본 타입 전체" },
            {
              table: {
                head: ["타입", "크기", "범위·정밀도", "리터럴", "Java"],
                rows: [
                  ["`Byte`", "8비트", "-128 ~ 127", "전용 리터럴 없음. `val b: Byte = 1`", "byte"],
                  ["`Short`", "16비트", "-32,768 ~ 32,767", "전용 리터럴 없음", "short"],
                  ["`Int`", "32비트", "약 ±21억", "`10`, `1_000_000`, `0xFF`, `0b1010`", "int"],
                  ["`Long`", "64비트", "약 ±922경", "`10L`", "long"],
                  ["`Float`", "32비트", "유효 숫자 6~7자리", "`1.5f`", "float"],
                  ["`Double`", "64비트", "유효 숫자 15~16자리", "`1.5`, `1e3`", "double"],
                  ["`Boolean`", "–", "true / false", "`true`", "boolean"],
                  ["`Char`", "16비트", "문자 하나", "`'A'`, `'\\n'`", "char"],
                  ["`String`", "–", "문자열(불변)", "`\"abc\"`", "String"],
                  ["`UByte`, `UShort`, `UInt`, `ULong`", "8~64비트", "부호 없는 정수", "`10u`, `10uL`", "없음"]
                ]
              }
            },
            {
              list: [
                "정수 리터럴은 Int로, Int 범위를 넘으면 Long으로 추론된다. 소수 리터럴은 Double이다. Byte, Short, Float는 타입을 적거나 접미사를 붙여야 한다.",
                "8진수 리터럴은 없다. 밑줄(`1_000_000`)로 자릿수를 구분할 수 있다.",
                "Java와 달리 `Char`는 숫자가 아니다. `'a' + 1`은 `'b'`(Char)이고, 코드 값은 `'a'.code`로 얻는다."
              ]
            },
            { h: "타입 변환" },
            {
              list: [
                "변수끼리는 자동 확장이 없다. `val l: Long = intValue`는 오류이고 `intValue.toLong()`으로 쓴다.",
                "정수 타입에는 `toByte()`, `toShort()`, `toInt()`, `toLong()`, `toFloat()`, `toDouble()`이 모두 있다. Float와 Double에서 Byte나 Short로는 바로 갈 수 없어 `d.toInt().toByte()`처럼 Int를 거친다.",
                "리터럴은 받는 쪽 타입에 맞춰진다. `val l: Long = 1`과 `val b: Byte = 1`은 된다. 단 `val d: Double = 1`은 오류라서 `1.0`으로 써야 한다.",
                "연산에서는 큰 쪽으로 맞춰진다. `1 + 2L`은 Long, `1 + 1.5`는 Double이다.",
                "축소 변환은 값이 잘린다. `300.toByte()`는 44, `3.9.toInt()`는 3(버림)이다. 반올림은 `roundToInt()`를 쓴다.",
                "문자열 변환: `\"12\".toInt()`(실패하면 NumberFormatException), `\"12\".toIntOrNull()`, `\"1.5\".toDouble()`, `12.toString()`."
              ]
            },
            { h: "연산 규칙" },
            {
              table: {
                head: ["항목", "Kotlin"],
                rows: [
                  ["정수 나눗셈", "`7 / 2`는 3. Java와 같다"],
                  ["오버플로", "예외 없이 순환한다. `Int.MAX_VALUE + 1`은 `Int.MIN_VALUE`"],
                  ["비트 연산", "기호가 아니라 이름: `shl`, `shr`, `ushr`, `and`, `or`, `xor`, `inv()`"],
                  ["다른 타입 비교", "`1 == 1L`은 컴파일 오류. 한쪽을 변환해야 한다"],
                  ["상수", "`Int.MAX_VALUE`, `Long.MIN_VALUE`, `Double.NaN`"]
                ]
              }
            },
            { h: "박싱" },
            {
              list: [
                "`Int`는 JVM에서 `int`로 컴파일된다. `Int?`와 제네릭 인자(`List<Int>`)는 `Integer`로 박싱된다.",
                "박싱된 값을 `===`로 비교하면 같은 숫자라도 false가 나올 수 있다. 숫자는 항상 `==`로 비교한다.",
                "배열도 구분된다. `IntArray`는 `int[]`, `Array<Int>`는 `Integer[]`다."
              ]
            },
            { h: "난수" },
            {
              list: [
                "`(1..6).random()`은 범위에서, `list.random()`은 목록에서 하나를 고른다. `Random.nextInt(10)`은 0 이상 10 미만이다.",
                "테스트에서는 `Random(42)`처럼 시드를 고정하면 매번 같은 값이 나온다."
              ]
            }
          ],
          java: `int count = 10;
long total = 10L;
float ratio = 0.5f;
long big = count;                    // 자동 확장
Integer parsed;
try {
    parsed = Integer.parseInt("12a");
} catch (NumberFormatException e) {
    parsed = null;
}`,
          kotlin: `fun main() {
    val count: Int = 10
    val total = 10L                  // Long
    val ratio = 0.5f                 // Float
    val big: Long = count.toLong()   // 자동 확장 없음
    val parsed: Int? = "12a".toIntOrNull()
    println(big + total)
    println(parsed)
    println(7 / 2)                   // 정수 나눗셈
    println(7 / 2.0)
    println(ratio)
    val small: Byte = 127            // 받는 쪽 타입에 맞춰짐
    val port: Short = 8080
    println(small + port)            // Byte + Short는 Int
    val unsigned: UInt = 4_000_000_000u   // Int로는 담을 수 없는 값
    println(unsigned)
    val letter: Char = 'A'
    val isUpper: Boolean = letter in 'A'..'Z'
    println("$letter \${letter.code} $isUpper")
    println(Int.MAX_VALUE + 1)       // 넘치면 음수로 순환
}`,
          output: `20
null
3
3.5
0.5
8207
4000000000
A 65 true
-2147483648`,
          steps: [
            "10은 Int, 10L은 Long, 0.5f는 Float로 추론",
            "Int를 Long 변수에 넣으려면 toLong()을 호출",
            "toIntOrNull()은 숫자가 아니면 예외 대신 null 반환",
            "Int끼리 나누면 소수점 아래를 버림"
          ],
          pitfall: "toInt()는 유효하지 않은 문자열에서 NumberFormatException을 던진다. 큰 숫자의 축소 변환에도 주의한다.",
          practice: "EditText 입력을 숫자로 바꿀 때 toIntOrNull()을 사용한다.",
          fill: `fun main() {
    val count: Int = 10
    val total = «10L»
    val ratio = «0.5f»
    val big: Long = count.«toLong()»
    val parsed: Int? = "12a".«toIntOrNull()»
    println(big + total)
    println(parsed)
    println(7 / 2)
    println(7 / 2.0)
    println(ratio)
    val small: Byte = 127
    val port: Short = 8080
    println(small + port)
    val unsigned: «UInt» = 4_000_000_000u
    println(unsigned)
    val letter: Char = 'A'
    val isUpper: Boolean = letter in 'A'..'Z'
    println("$letter \${letter.«code»} $isUpper")
    println(Int.MAX_VALUE + 1)
}`,
          quiz: [
            {
              q: "val n = 100; val l: Long = n 은?",
              options: [
                "정상 컴파일",
                "컴파일 오류",
                "l은 자동으로 Double"
              ],
              answer: 1,
              explain: "Int 변수는 Long으로 암시적으로 대입할 수 없다. n.toLong()을 사용한다."
            },
            {
              q: "println(7 / 2)의 출력은?",
              options: [
                "3",
                "3.5",
                "4"
              ],
              answer: 0,
              explain: "Int끼리의 나눗셈은 정수 몫만 남긴다. 소수 결과가 필요하면 한쪽을 Double로 바꾼다(7 / 2.0)."
            },
            {
              q: "출력은?",
              options: [
                "4.0",
                "5.0",
                "4"
              ],
              answer: 0,
              explain: "왼쪽부터 계산한다. 10 / 4가 먼저 정수 나눗셈으로 2가 되고, 2 * 2.0이 4.0이다.",
              code: "println(10 / 4 * 2.0)"
            }
          ]
        },
        {
          id: "string-templates",
          title: "문자열 템플릿과 Raw String",
          level: "core",
          runnable: true,
          key: "문자열을 +로 잇는 대신 \"$변수\"와 \"${식}\"을 쓴다. 여러 줄 문자열과 정규식은 \"\"\"Raw String\"\"\"으로 이스케이프 없이 쓴다.",
          syntax: `$name · \${expression} · """ · trimIndent()`,
          why: "달러 기호 뒤의 변수명은 문자열에 값으로 삽입된다. 중괄호는 연산이나 프로퍼티 접근 같은 복합 표현식을 묶는다. 큰따옴표 세 개는 Raw String의 시작/끝이며, 줄바꿈과 역슬래시를 그대로 보존한다. trimIndent()는 공통 들여쓰기와 양끝 빈 줄을 정리한다.",
          detail: [
            { h: "템플릿 규칙" },
            {
              list: [
                "`$name`은 식별자 하나를, `${식}`은 임의의 식을 넣는다. 프로퍼티 접근(`${user.name}`), 함수 호출, 연산, if 식 모두 가능하다.",
                "`$name.length`는 name 값 뒤에 \".length\"라는 글자가 붙는다. 프로퍼티를 넣으려면 `${name.length}`로 쓴다.",
                "변수 뒤에 한글이 바로 붙으면 중괄호가 필요하다. 한글도 식별자 문자라서 `$count개`는 `count개`라는 변수를 찾는다. `${count}개`로 쓴다.",
                "`$` 자체를 출력하려면 일반 문자열에서는 `\\$`, Raw String에서는 `${'$'}`를 쓴다."
              ]
            },
            { h: "문자열 종류" },
            {
              table: {
                head: ["종류", "표기", "이스케이프", "템플릿"],
                rows: [
                  ["일반 문자열", "`\"...\"`", "`\\n`, `\\t`, `\\\"`, `\\\\`, `\\$`, `\\uXXXX`", "동작"],
                  ["Raw String", "`\"\"\"...\"\"\"`", "없음. 역슬래시와 줄바꿈이 그대로", "동작"],
                  ["문자", "`'a'`", "`'\\n'`, `'\\''`", "–"]
                ]
              }
            },
            {
              list: [
                "`$`가 많은 문자열(JSON 스키마, 쉘 스크립트)은 앞에 `$`를 여러 개 붙인다. `$$\"\"\"{\"$ref\": \"$$name\"}\"\"\"`에서는 `$$name`만 치환되고 `$ref`는 그대로 남는다(Kotlin 2.2부터).",
                "`trimIndent()`는 공통 들여쓰기와 첫·마지막 빈 줄을 없앤다. `trimMargin()`은 각 줄에서 `|` 기호까지를 없앤다."
              ]
            },
            { h: "자주 쓰는 String 함수와 Java 대응" },
            {
              table: {
                head: ["Java", "Kotlin"],
                rows: [
                  ["`s.equals(t)`", "`s == t`"],
                  ["`s.equalsIgnoreCase(t)`", "`s.equals(t, ignoreCase = true)`"],
                  ["`s == null || s.isEmpty()`", "`s.isNullOrEmpty()`, `s.isNullOrBlank()`"],
                  ["`s.charAt(0)`", "`s[0]`, `s.first()`, `s.last()`"],
                  ["`s.substring(0, 3)`", "`s.substring(0, 3)`, `s.take(3)`, `s.drop(3)`, `s.substringBefore(\"@\")`, `s.substringAfter(\"@\")`"],
                  ["`s.contains(\"a\")`", "`\"a\" in s`"],
                  ["`s.toUpperCase()`", "`s.uppercase()`, `s.lowercase()`"],
                  ["`String.format(\"%05d\", n)`", "`\"%05d\".format(n)`, `n.toString().padStart(5, '0')`"],
                  ["`String.join(\",\", list)`", "`list.joinToString(\",\")`"],
                  ["`s.split(\",\")`", "`s.split(\",\")`"],
                  ["`new StringBuilder()`", "`buildString { append(\"a\") }`"]
                ]
              }
            },
            {
              list: [
                "`split`의 차이에 주의한다. Java는 인자를 정규식으로, Kotlin은 일반 문자열로 해석한다. 정규식으로 나누려면 `s.split(Regex(\"\\\\s+\"))`를 쓴다. 또 Java는 끝의 빈 문자열을 버리지만 Kotlin은 남긴다. `\"a,b,,\".split(\",\")`의 결과는 4개다.",
                "String은 불변이다. `s[0] = 'x'`는 안 된다."
              ]
            },
            { h: "콘솔에서 읽기" },
            {
              list: [
                "`readln()`은 한 줄을 읽고 입력이 끝났으면 예외를 던진다. `readlnOrNull()`은 그때 null을 준다. 알고리즘 문제에서 Scanner 대신 쓴다.",
                "숫자 여러 개는 `val (a, b) = readln().split(\" \").map { it.toInt() }`로 읽는다."
              ]
            }
          ],
          java: `String name = "Kim";
System.out.println("이름: " + name + ", 길이: " + name.length());
String json = "{\\"name\\": \\"" + name + "\\"}";
Pattern regex = Pattern.compile("\\\\d+");`,
          kotlin: `fun main() {
    val name = "Kim"
    println("이름: $name, 길이: \${name.length}")
    val json = """
        {
            "name": "$name"
        }
    """.trimIndent()
    println(json)
    val regex = """\\d+""".toRegex()      // \\\\d+ 로 쓸 필요 없음
    println(regex.find("order-42")?.value)
    println("템플릿 문법: \\$name")        // 달러 기호를 그대로 출력
}`,
          output: `이름: Kim, 길이: 3
{
    "name": "Kim"
}
42
템플릿 문법: $name`,
          steps: [
            "$name을 현재 값으로 치환",
            "중괄호 표현식은 먼저 평가",
            "Raw String은 이스케이프를 처리하지 않음",
            "문자열 템플릿은 Raw String에서도 작동"
          ],
          pitfall: "Raw String에서 \\n은 줄바꿈이 아니라 역슬래시와 n이다. 달러를 실제 문자로 출력할 때 템플릿 문법에 주의한다.",
          practice: "JSON 테스트 데이터와 Room SQL 문자열을 읽기 쉽게 작성한다.",
          fill: `fun main() {
    val name = "Kim"
    println("이름: $name, 길이: «\${name.length}»")
    val json = """
        {
            "name": "$name"
        }
    """.«trimIndent»()
    println(json)
    val regex = """\\d+""".toRegex()
    println(regex.find("order-42")?.value)
    println("템플릿 문법: «\\$»name")
}`,
          quiz: [
            {
              q: "Raw String의 역슬래시 n은?",
              options: [
                "줄바꿈",
                "문자 그대로",
                "컴파일 오류"
              ],
              answer: 1,
              explain: "Raw String은 역슬래시 이스케이프를 해석하지 않는다."
            },
            {
              q: "val a = 3 일 때 println(\"a + 1 = ${a + 1}\")의 출력은?",
              options: [
                "a + 1 = 4",
                "a + 1 = ${a + 1}",
                "a + 1 = 31"
              ],
              answer: 0,
              explain: "${ } 안의 식이 먼저 계산되어 4가 문자열에 들어간다."
            }
          ]
        }
      ],
      project: {
        task: "사용자 이름과 입력한 개수를 문자열로 출력하고, 잘못된 숫자 입력도 안전하게 처리해 보세요.",
        solution: `val name = "Kim"
val raw = "12"
val count = raw.toIntOrNull() ?: 0
println("$name: $count 개")`
      },
      interview: "val과 var의 차이는? val은 재할당 제한이며 깊은 불변성과는 별개다."
    },
    {
      id: "null-safety",
      title: "Null Safety와 형변환",
      desc: "null을 담을 수 있는 타입과 없는 타입을 구분해 NPE를 컴파일 단계에서 막습니다.",
      topics: [
        {
          id: "safe-call",
          title: "Nullable 타입과 Safe Call",
          level: "core",
          runnable: true,
          key: "타입에 ?가 없으면 null을 담을 수 없다. Java의 if (x != null) 검사는 ?.와 ?: 로 줄인다.",
          syntax: "String? · ?. · ?: · !!",
          why: "타입 뒤 ?는 null을 저장할 수 있는 타입이라는 뜻이다. ?.는 왼쪽 값이 null이면 호출하지 않고 null을 반환한다. ?:는 왼쪽이 null이면 오른쪽 값을 평가한다. !!는 null이 아님을 강제하며 실제 null이면 NPE를 던진다.",
          detail: [
            { h: "null 관련 문법 전체" },
            {
              table: {
                head: ["문법", "이름", "동작"],
                rows: [
                  ["`T?`", "nullable 타입", "null을 담을 수 있다"],
                  ["`a?.b`", "safe call", "a가 null이면 null, 아니면 `a.b`"],
                  ["`a ?: b`", "Elvis 연산자", "a가 null이면 b"],
                  ["`a!!`", "non-null 단언", "a가 null이면 NullPointerException"],
                  ["`a as? T`", "안전 캐스트", "타입이 맞지 않으면 null"],
                  ["`a?.let { }`", "–", "a가 null이 아닐 때만 블록 실행"],
                  ["`a ?: return`, `a ?: throw E()`", "조기 종료", "null이면 함수를 끝내거나 예외"]
                ]
              }
            },
            { h: "타입 규칙" },
            {
              list: [
                "`String`은 `String?`의 하위 타입이다. String 값을 String? 자리에 넣을 수 있고 반대는 안 된다.",
                "`String?` 값에 `.length`를 바로 쓰면 컴파일 오류다. `?.`를 쓰거나, null 검사를 하거나, `!!`를 붙여야 한다.",
                "체이닝하면 중간에 하나라도 null일 때 전체가 null이다. `user?.address?.city`의 타입은 `String?`다.",
                "`a?.b = c`는 a가 null이면 대입 자체를 건너뛴다. 오른쪽 식도 평가하지 않는다.",
                "`if (s != null)` 블록 안에서는 s가 자동으로 `String`으로 취급된다(스마트 캐스트)."
              ]
            },
            { h: "!!를 대신하는 방법" },
            {
              table: {
                head: ["상황", "쓸 것"],
                rows: [
                  ["null이면 쓸 기본값이 있다", "`x ?: 기본값`"],
                  ["null이면 할 일이 없다", "`x?.f()`, `x?.let { }`, `x ?: return`"],
                  ["null이면 버그다", "`requireNotNull(x) { \"이유\" }`, `checkNotNull(x)`"],
                  ["선언 시점에 값을 줄 수 없다", "`lateinit var`, `by lazy`"]
                ]
              }
            },
            { h: "null을 다루는 표준 함수" },
            {
              list: [
                "문자열: `isNullOrEmpty()`, `isNullOrBlank()`, `orEmpty()`",
                "컬렉션: `orEmpty()`, `filterNotNull()`, `firstOrNull()`, `getOrNull(i)`, `listOfNotNull(a, b)`",
                "변환: `toIntOrNull()`, `mapNotNull { }`"
              ]
            },
            { h: "그래도 NPE가 나는 경우" },
            {
              list: [
                "`!!`를 쓴 곳",
                "Java에서 온 값(플랫폼 타입)을 non-null로 받은 곳",
                "생성자나 init에서 아직 초기화되지 않은 프로퍼티를 읽은 경우",
                "`lateinit`을 초기화하기 전에 읽은 경우(UninitializedPropertyAccessException)"
              ]
            }
          ],
          java: `int length(String name) {
    return name != null ? name.length() : 0;
}`,
          kotlin: `fun length(name: String?): Int {
    return name?.length ?: 0
}

fun main() {
    val title: String? = null
    println(title?.length)        // null이면 호출하지 않고 null
    println(length(title))
    println(length("Kotlin"))
    // val s: String = null       // 컴파일 오류
    // println(title!!.length)    // 실행하면 NullPointerException
}`,
          output: `null
0
6`,
          steps: [
            "String? 타입은 null 가능",
            "name?.length 결과는 Int?",
            "?: 0이 null을 0으로 대체",
            "함수 반환 타입은 Int"
          ],
          pitfall: "빈 문자열은 null이 아니다. !!은 null을 해결하는 것이 아니라 오류를 런타임으로 미룬다.",
          practice: "Fragment의 activity?.finish()나 intent.getStringExtra(\"id\") ?: return에 활용한다.",
          fill: `fun length(name: «String?»): Int {
    return name«?.»length «?:» 0
}

fun main() {
    val title: String? = null
    println(title«?.»length)
    println(length(title))
    println(length("Kotlin"))
}`,
          quiz: [
            {
              q: "null인 name에 name?.length ?: 5 를 적용하면?",
              options: [
                "null",
                "0",
                "5",
                "NPE"
              ],
              answer: 2,
              explain: "safe call은 null을 반환하고 Elvis 오른쪽의 5가 선택된다."
            },
            {
              q: "val s: String? = null 일 때 println(s?.uppercase())의 결과는?",
              options: [
                "null이 출력된다",
                "NullPointerException이 발생한다",
                "컴파일 오류가 난다"
              ],
              answer: 0,
              explain: "?.는 수신 객체가 null이면 메서드를 호출하지 않고 null을 결과로 낸다."
            },
            {
              q: "출력은?",
              options: [
                "없음",
                "1",
                "null"
              ],
              answer: 0,
              explain: "s가 null이라 뒤의 호출이 모두 건너뛰어져 전체가 null이고, Elvis가 \"없음\"을 고른다.",
              code: `val s: String? = null
println(s?.length?.plus(1) ?: "없음")`
            }
          ]
        },
        {
          id: "smart-cast",
          title: "Smart Cast와 as?",
          level: "core",
          runnable: true,
          key: "instanceof 검사 뒤에 하던 캐스트를 컴파일러가 대신 한다(스마트 캐스트). 실패할 수 있는 캐스트는 as?로 null을 받는다.",
          syntax: "is · !is · as · as? · Any · Any?",
          why: "Any는 Kotlin 비널 타입의 최상위 타입이고 Any?는 null도 허용한다. is는 런타임 타입을 확인한다. 조건이 확인되고 참조가 안정적이면 컴파일러가 해당 영역에서 타입을 좁히는 Smart Cast를 수행한다. as는 강제 캐스트, as?는 실패 시 null을 반환하는 안전 캐스트다.",
          detail: [
            { h: "타입 검사와 변환 연산자" },
            {
              table: {
                head: ["연산자", "동작", "Java"],
                rows: [
                  ["`x is T`", "타입 검사", "`x instanceof T`"],
                  ["`x !is T`", "부정", "`!(x instanceof T)`"],
                  ["`x as T`", "캐스트. 실패하면 ClassCastException", "`(T) x`"],
                  ["`x as? T`", "캐스트. 실패하면 null", "없음"]
                ]
              }
            },
            { h: "스마트 캐스트가 일어나는 자리" },
            {
              list: [
                "`if (x is String) { ... }` 블록 안",
                "`if (x !is String) return` 다음 줄부터",
                "`&&`의 오른쪽: `x is String && x.length > 0`",
                "`||`의 오른쪽: `x !is String || x.isEmpty()`",
                "`when (x) { is Int -> ... }`의 각 분기 안",
                "null 검사 뒤: `if (x != null)`"
              ]
            },
            { h: "되는 변수와 안 되는 변수" },
            {
              table: {
                head: ["대상", "스마트 캐스트"],
                rows: [
                  ["지역 val, 함수 매개변수", "된다"],
                  ["지역 var", "검사와 사용 사이에 대입이 없고, 값을 바꾸는 람다에 잡혀 있지 않으면 된다"],
                  ["val 프로퍼티", "같은 모듈 안이고 커스텀 getter와 open이 아니면 된다"],
                  ["var 프로퍼티", "안 된다. 다른 스레드나 코드가 그 사이에 바꿀 수 있다"]
                ]
              }
            },
            {
              list: [
                "검사 결과를 지역 val에 담아도 스마트 캐스트가 이어진다(Kotlin 2.0부터): `val isText = x is String; if (isText) x.length`",
                "안 될 때는 지역 val에 복사하거나(`val item = box.item`), `(box.item as? String)?.length`처럼 안전 캐스트와 safe call을 쓴다."
              ]
            },
            { h: "Any와 캐스트의 한계" },
            {
              list: [
                "`Any`는 모든 non-null 타입의 최상위 타입이다(Java의 Object). null까지 포함하는 최상위는 `Any?`다.",
                "숫자 변환은 캐스트가 아니다. `42 as Long`은 ClassCastException이고 `42.toLong()`이 맞다.",
                "제네릭 타입 인자는 검사할 수 없다. `x is List<String>`은 컴파일 오류이고 `x is List<*>`까지만 된다."
              ]
            }
          ],
          java: `String describe(Object value) {
    if (value instanceof String) {
        return "문자열 길이 " + ((String) value).length();
    }
    if (!(value instanceof Integer)) return "기타";
    return "정수 " + ((Integer) value + 1);
}
// Java 16+ 패턴 매칭: if (value instanceof String s) { s.length(); }`,
          kotlin: `fun describe(value: Any?): String {
    if (value is String) {
        return "문자열 길이 \${value.length}"   // String으로 스마트 캐스트
    }
    if (value !is Int) return "기타"
    return "정수 \${value + 1}"                 // 여기서는 Int
}

fun main() {
    println(describe("abc"))
    println(describe(41))
    println(describe(null))
    val any: Any = 42
    val text: String? = any as? String        // 실패하면 null
    println(text?.length ?: -1)
    // val bad = any as String                // ClassCastException
}`,
          output: `문자열 길이 3
정수 42
기타
-1`,
          steps: [
            "is String 검사가 참인 블록 안에서 value는 String",
            "!is Int로 걸러 낸 뒤의 코드에서는 value가 Int",
            "as?는 타입이 맞지 않으면 예외 대신 null",
            "Elvis 연산자로 기본값 -1 선택"
          ],
          pitfall: "변경 가능한 멤버 var나 커스텀 getter는 Smart Cast하기 어려울 수 있다. 지역 val로 복사하거나 ?.를 사용한다.",
          practice: "(view as? TextView)?.text = \"안녕\" 처럼 View 타입이 맞을 때만 업데이트한다.",
          fill: `fun describe(value: Any?): String {
    if (value «is» String) {
        return "문자열 길이 \${value.length}"
    }
    if (value «!is» Int) return "기타"
    return "정수 \${value + 1}"
}

fun main() {
    println(describe("abc"))
    println(describe(41))
    println(describe(null))
    val any: Any = 42
    val text: String? = any «as?» String
    println(text?.length ?: -1)
}`,
          quiz: [
            {
              q: "val x: Any = 42; val s = x as? String의 결과는?",
              options: [
                "\"42\"",
                "null",
                "ClassCastException"
              ],
              answer: 1,
              explain: "as?는 변환 함수가 아니라 캐스트이며 실패하면 null이다."
            },
            {
              q: "class Box { var item: Any? = null } 에서 if (box.item is String) box.item.length 가 컴파일되지 않는 이유는?",
              options: [
                "var라서 그 사이에 값이 바뀔 수 있어서",
                "Any? 타입에는 is를 쓸 수 없어서",
                "String에 length 프로퍼티가 없어서"
              ],
              answer: 0,
              explain: "스마트 캐스트는 값이 바뀌지 않는다고 보장될 때만 된다. 지역 val에 복사하거나 (box.item as? String)?.length 로 쓴다."
            }
          ]
        },
        {
          id: "early-return-platform",
          title: "조기 반환과 Platform Type",
          level: "core",
          runnable: true,
          key: "?: return 으로 null이면 바로 빠져나오면 그 아래에서는 non-null로 쓸 수 있다. Java에서 온 값(String!)은 컴파일러가 null을 검사해 주지 않는다.",
          syntax: "?: return · ?: throw · String! · List<String?>?",
          why: "Elvis 오른쪽은 값뿐 아니라 return 또는 throw도 가능하다. return은 바깥 함수를 종료한다. Java의 null 정보가 불분명한 참조 타입은 Kotlin에서 Platform Type으로 취급되며 IDE가 String! 형태로 보여줄 수 있다. 제네릭에서 ? 위치는 컬렉션 자체 또는 요소의 null 허용을 결정한다.",
          detail: [
            { h: "Elvis 오른쪽에 올 수 있는 것" },
            { p: "값뿐 아니라 `return`, `throw`, `continue`, `break`도 올 수 있다. 이들은 식의 타입이 Nothing이라서 `val x = a ?: return` 뒤의 x는 non-null이 된다." },
            {
              lang: "kotlin",
              code: `val id = intent.getStringExtra("id") ?: return                 // 없으면 조용히 종료
val user = repo.find(id) ?: throw IllegalStateException("사용자 없음")   // 없으면 실패
val name = input?.trim()?.takeIf { it.isNotEmpty() } ?: "이름 없음"     // 없으면 기본값
for (line in lines) {
    val n = line.toIntOrNull() ?: continue                     // 숫자가 아닌 줄은 건너뜀
    println(n)
}`
            },
            { h: "플랫폼 타입" },
            { p: "Java 선언에 null 어노테이션이 없으면 Kotlin은 그 타입을 플랫폼 타입으로 본다. IDE에는 `String!`로 표시되며 코드에 직접 쓸 수는 없다. nullable로도 non-null로도 쓸 수 있고 컴파일러는 검사를 강제하지 않는다." },
            {
              table: {
                head: ["Java 선언", "Kotlin에서 보이는 타입"],
                rows: [
                  ["`@Nullable String f()`", "`String?`"],
                  ["`@NonNull String f()`", "`String`"],
                  ["`String f()`", "`String!`"],
                  ["`List<String> f()`", "`(Mutable)List<String!>!`"]
                ]
              }
            },
            { h: "받는 쪽 타입이 방어선이다" },
            {
              table: {
                head: ["받는 코드", "null이 왔을 때"],
                rows: [
                  ["`val s: String? = javaObj.f()`", "안전. 이후 사용에서 컴파일러가 검사한다"],
                  ["`val s: String = javaObj.f()`", "대입하는 줄에서 바로 예외"],
                  ["`val s = javaObj.f()`", "플랫폼 타입이 그대로 퍼지고, 실제로 쓰는 먼 곳에서 NPE"]
                ]
              }
            },
            {
              list: [
                "Kotlin이 읽는 어노테이션: `androidx.annotation`, `org.jetbrains.annotations`, JSR-305(`javax.annotation`), JSpecify 등."
              ]
            },
            { h: "?의 위치" },
            {
              table: {
                head: ["타입", "의미"],
                rows: [
                  ["`List<String?>`", "리스트는 있고 요소가 null일 수 있다"],
                  ["`List<String>?`", "리스트 자체가 null일 수 있다"],
                  ["`List<String?>?`", "둘 다"],
                  ["`Map<String, Int?>`", "값이 null일 수 있다"]
                ]
              }
            }
          ],
          java: `void show(String input) {
    if (input == null) return;
    System.out.println(input.length());
}`,
          kotlin: `fun show(input: String?) {
    val text = input ?: return     // null이면 여기서 함수 종료
    println(text.length)           // text는 String
}

fun main() {
    show("Kotlin")
    show(null)                     // 아무것도 출력하지 않음
    val items: List<String?>? = listOf("A", null, "B")
    val safe: List<String> = items?.filterNotNull() ?: emptyList()
    println(safe)
}`,
          output: `6
[A, B]`,
          steps: [
            "input이 null이면 함수 종료",
            "그 이후 text는 String",
            "List<String?>?는 리스트와 요소 둘 다 null 가능",
            "filterNotNull()이 null 요소 제거"
          ],
          pitfall: "Java에서 오는 Platform Type은 명시적으로 Nullable 타입에 받거나 라이브러리의 null 어노테이션을 확인한다.",
          practice: "Java 레거시 SDK의 getName() 반환값을 String?에 담아 안전하게 사용한다.",
          fill: `fun show(input: String?) {
    val text = input «?: return»
    println(text.length)
}

fun main() {
    show("Kotlin")
    show(null)
    val items: List<String?>? = listOf("A", null, "B")
    val safe: List<String> = items?.«filterNotNull»() ?: «emptyList»()
    println(safe)
}`,
          quiz: [
            {
              q: "List<String?>에서 ?가 의미하는 것은?",
              options: [
                "리스트 자체가 null 가능",
                "요소가 null 가능",
                "둘 다 불가"
              ],
              answer: 1,
              explain: "타입 인자 String?에 붙었으므로 요소가 nullable이다."
            },
            {
              q: "null을 반환할 수 있는 Java 메서드 String getName()의 결과를 val n: String = user.name 으로 받으면?",
              options: [
                "null이 오면 대입하는 순간 예외가 난다",
                "타입이 맞지 않아 컴파일 오류가 난다",
                "null이 저장되고 아무 일도 일어나지 않는다"
              ],
              answer: 0,
              explain: "플랫폼 타입은 검사를 강제하지 않는다. non-null 타입에 대입할 때 컴파일러가 넣은 null 검사에서 예외가 난다."
            }
          ]
        }
      ],
      project: {
        task: "Intent에서 필수 id가 null이면 종료하고, 이름은 기본값으로 표시하는 함수를 작성해 보세요.",
        solution: `fun show(id: String?, name: String?) {
    val userId = id ?: return
    val label = name ?: "Unknown"
    println("$userId: $label")
}`
      },
      interview: "Kotlin에서도 NPE가 발생할 수 있는 이유? !!, Java 상호운용, 초기화 중 접근 등이 대표적이다."
    },
    {
      id: "control-flow",
      title: "조건문, 표현식, 반복문",
      desc: "값을 내는 if와 when, 범위와 반복문을 Java 문법과 나란히 놓고 익힙니다.",
      topics: [
        {
          id: "if-expression",
          title: "if의 마지막 표현식",
          level: "core",
          runnable: true,
          key: "Kotlin에는 삼항 연산자(? :)가 없다. if 자체가 값을 내므로 val x = if (조건) a else b 로 쓴다.",
          syntax: "val max = if (a > b) { a } else { b }",
          why: "Java에서 if는 보통 동작을 수행하는 문이다. Kotlin에서는 if 전체가 값으로 평가되는 표현식으로도 사용된다. 선택된 중괄호 블록의 마지막 표현식이 그 블록의 결과가 된다. a는 변수 읽기 표현식이며 그 값이 if 전체의 값으로 전달된다. return은 필요 없다. return은 블록에 값을 전달하는 문법이 아니라 함수 자체를 종료하는 문법이다. 결과를 변수에 대입하는 if는 else가 필요하다.",
          detail: [
            { h: "식과 문: Java와 다른 부분" },
            {
              table: {
                head: ["구문", "Java", "Kotlin"],
                rows: [
                  ["`if`", "문", "식(값을 낸다)"],
                  ["`switch` / `when`", "문(Java 14부터 switch 식)", "식"],
                  ["`try`", "문", "식"],
                  ["대입 `a = b`", "식", "문(값을 내지 않는다)"],
                  ["삼항 `c ? a : b`", "있다", "없다"]
                ]
              }
            },
            {
              list: [
                "대입이 식이 아니므로 `a = b = c`, `if ((x = f()) != null)`, `while ((line = r.readLine()) != null)` 같은 코드는 쓸 수 없다. 마지막 패턴은 `reader.forEachLine { }`이나 `generateSequence { r.readLine() }`로 바꾼다."
              ]
            },
            { h: "if를 값으로 쓸 때의 규칙" },
            {
              list: [
                "else가 반드시 있어야 한다. else가 없으면 값이 없는 경로가 생긴다.",
                "중괄호 블록에서는 마지막 식이 값이다. 그 앞에 문장을 여러 개 둘 수 있다.",
                "분기의 타입이 다르면 공통 상위 타입이 된다. `if (c) 1 else \"a\"`는 Int도 String도 아닌 상위 타입(Comparable, Serializable)이 되어 `length`나 `+`를 쓸 수 없다. 의도한 타입인지 본다.",
                "함수 본문으로 바로 쓸 수 있다: `fun max(a: Int, b: Int) = if (a > b) a else b`",
                "세 갈래 이상이면 `else if`를 잇기보다 when이 읽기 쉽다.",
                "값이 필요한 자리면 어디든 쓴다: `return if (ok) a else b`, `val x = if (ok) a else b`, `println(if (ok) \"예\" else \"아니요\")`"
              ]
            },
            { h: "조건은 Boolean만" },
            {
              list: [
                "`if (list.size)`나 `if (obj)` 같은 코드는 컴파일되지 않는다.",
                "nullable Boolean은 `if (flag == true)`처럼 비교해서 쓴다."
              ]
            },
            { h: "if 대신 쓰는 표준 함수" },
            {
              table: {
                head: ["하려는 일", "함수"],
                rows: [
                  ["둘 중 큰/작은 값", "`maxOf(a, b)`, `minOf(a, b)`"],
                  ["범위 안으로 맞추기", "`x.coerceIn(0, 100)`, `coerceAtLeast(0)`, `coerceAtMost(100)`"],
                  ["조건이 맞을 때만 값으로 인정", "`x.takeIf { it > 0 }`"]
                ]
              }
            }
          ],
          java: `int a = 10;
int b = 20;
int max;
if (a > b) {
    max = a;
} else {
    max = b;
}
// 또는: int max = a > b ? a : b;
System.out.println(max); // 20`,
          kotlin: `fun main() {
    val a = 10
    val b = 20
    val max = if (a > b) {
        a
    } else {
        b
    }
    println(max)
    val label = if (max >= 15) "큼" else "작음"
    println(label)
}`,
          output: `20
큼`,
          steps: [
            "a > b 조건을 Boolean으로 평가 → false",
            "if 블록은 건너뛰고 else 블록만 실행",
            "마지막 표현식 b를 읽어 20을 얻음",
            "if 전체의 값 20을 max에 대입",
            "이후 println(max) 실행 — 함수는 종료되지 않음"
          ],
          pitfall: "모든 중괄호가 값을 자동 반환하는 것은 아니다. fun sum(): Int { 1 + 2 }는 오류다. 일반 함수 블록에서는 return이 필요하다. 마지막 표현식이 println(...)이면 Unit이 결과가 된다.",
          practice: "progressBar.visibility = if (isLoading) View.VISIBLE else View.GONE 처럼 UI 값을 조건에 따라 대입한다.",
          fill: `fun main() {
    val a = 10
    val b = 20
    val max = «if» (a > b) {
        a
    } else {
        b
    }
    println(max)
    val label = if (max >= 15) "큼" «else» "작음"
    println(label)
}`,
          quiz: [
            {
              q: "val x = if (true) { 10; 20 } else { 30 } 에서 x는?",
              options: [
                "10",
                "20",
                "30",
                "컴파일 오류"
              ],
              answer: 1,
              explain: "선택된 블록의 마지막 표현식 20이 if의 결과가 된다."
            },
            {
              q: "Java의 cond ? a : b 에 해당하는 Kotlin 코드는?",
              options: [
                "if (cond) a else b",
                "cond ?: a : b",
                "cond ? a : b 를 그대로 쓴다"
              ],
              answer: 0,
              explain: "Kotlin에는 삼항 연산자가 없고 if가 식이다. ?: 는 null 처리용 Elvis 연산자다."
            }
          ]
        },
        {
          id: "when",
          title: "when: 값·범위·타입 분기",
          level: "core",
          runnable: true,
          key: "switch의 대체다. break가 필요 없고 범위(in), 타입(is), 여러 값(,)을 한 분기로 쓰며 결과를 값으로 받을 수 있다.",
          syntax: `when (code) { 200 -> "OK"; else -> "Error" }`,
          why: "when은 위에서부터 분기를 검사해 처음 일치하는 분기만 실행한다. -> 왼쪽은 조건, 오른쪽은 실행할 표현식 또는 블록이다. 쉼표로 여러 값을 묶을 수 있다. in은 포함 관계, is는 타입 검사, else는 나머지 조건이다. 대상 없는 when에서는 각 조건이 Boolean이어야 한다. 결과를 값으로 사용할 때는 모든 가능한 경우를 처리해야 한다.",
          detail: [
            { h: "분기 조건의 형태" },
            {
              table: {
                head: ["형태", "예"],
                rows: [
                  ["상수", "`1 ->`, `\"a\" ->`, `Color.RED ->`"],
                  ["여러 값", "`1, 2, 3 ->`"],
                  ["범위·컬렉션 포함", "`in 1..10 ->`, `!in list ->`"],
                  ["타입", "`is String ->`, `!is Int ->`"],
                  ["임의의 식", "`limit + 1 ->` (대상과 값이 같은지 비교)"],
                  ["조건식(대상 없는 when)", "`when { a > b -> ...; else -> ... }`"],
                  ["나머지", "`else ->`"]
                ]
              }
            },
            { h: "return when: when이 올 수 있는 자리" },
            { p: "when은 값을 내는 식이라서 값이 필요한 곳이면 어디든 쓴다. 실제 코드에서 가장 자주 보는 형태는 `return when`이다." },
            {
              lang: "kotlin",
              code: `fun message(code: Int): String {
    val prefix = "[$code]"                 // 앞에 다른 문장이 있을 때
    return when (code) {                   // 고른 값을 그대로 반환
        200 -> "$prefix 성공"
        404 -> "$prefix 없음"
        else -> "$prefix 기타"
    }
}`
            },
            {
              table: {
                head: ["자리", "예"],
                rows: [
                  ["반환", "`return when (x) { ... }`"],
                  ["함수의 식 본문", "`fun f(x: Int) = when (x) { ... }`"],
                  ["변수 초기화", "`val label = when (x) { ... }`"],
                  ["함수 인자", "`println(when (x) { ... })`"],
                  ["Elvis 오른쪽", "`cached ?: when (x) { ... }`"]
                ]
              }
            },
            {
              list: [
                "함수가 when 하나뿐이면 `= when`, 앞에 다른 문장이 있으면 `return when`을 쓴다.",
                "분기마다 return을 쓰지 않는다. `when`이 고른 값을 바깥의 return 하나가 돌려준다.",
                "분기 안에 `return`이나 `throw`를 쓰면 값을 내는 대신 함수를 바로 끝낸다: `404 -> return null`",
                "`return if (a > b) a else b`, `return try { ... } catch (e: IOException) { null }`도 같은 원리다."
              ]
            },
            { h: "규칙" },
            {
              list: [
                "위에서부터 검사해 처음 일치한 분기 하나만 실행한다. fall-through가 없어서 break도 없다.",
                "값으로 쓰는 when은 모든 경우를 처리해야 한다. enum, sealed 타입, Boolean을 전부 나열했거나 else가 있어야 한다.",
                "enum과 sealed 타입은 문으로 쓰는 when에서도 빠진 경우가 있으면 오류다(Kotlin 1.7부터).",
                "대상을 변수로 잡을 수 있다: `when (val r = load()) { is Ok -> r.data; is Fail -> r.error }`",
                "분기 본문은 식 하나 또는 `{ }` 블록이고, 블록은 마지막 식이 값이다.",
                "Kotlin 2.2부터 분기에 추가 조건을 붙일 수 있다: `is Success if s.items.isEmpty() -> ...`"
              ]
            },
            { h: "Java switch와 비교" },
            {
              table: {
                head: ["항목", "Java switch(전통적 형태)", "Kotlin when"],
                rows: [
                  ["대상 타입", "정수, String, enum", "모든 타입"],
                  ["fall-through", "있다(break 필요)", "없다"],
                  ["범위·타입 조건", "없다(Java 21 패턴 매칭 이전)", "있다"],
                  ["값 반환", "Java 14부터", "항상 가능"],
                  ["누락 검사", "없다", "enum·sealed에 대해 컴파일러가 검사"]
                ]
              }
            },
            { h: "if-else 체인과의 관계" },
            { p: "대상 없는 when은 if-else if 체인과 같다. 조건이 셋 이상이면 when으로 쓰는 것이 관례다. 순서가 의미를 가지므로 좁은 조건을 위에 둔다." }
          ],
          java: `int code = 404;
String message;
if (code == 200 || code == 201) {
    message = "성공";
} else if (code >= 400 && code <= 499) {
    message = "요청 오류";
} else if (code >= 500 && code <= 599) {
    message = "서버 오류";
} else {
    message = "기타";
}`,
          kotlin: `fun message(code: Int): String = when (code) {
    200, 201 -> "성공"
    in 400..499 -> "요청 오류"
    in 500..599 -> "서버 오류"
    else -> "기타"
}

fun describe(x: Any): String = when (x) {
    is String -> "문자열(\${x.length})"       // 분기 안에서 스마트 캐스트
    is Int -> if (x % 2 == 0) "짝수" else "홀수"
    else -> "모름"
}

fun main() {
    println(message(404))
    println(message(201))
    println(describe("abc"))
    println(describe(7))
}`,
          output: `요청 오류
성공
문자열(3)
홀수`,
          steps: [
            "when의 대상 code를 평가",
            "200, 201 불일치",
            "400..499에 포함되는지 검사",
            "일치한 분기의 문자열을 반환",
            "후속 분기는 실행하지 않음"
          ],
          pitfall: "when은 Java 전통 switch처럼 fall-through하지 않는다. 넓은 조건을 먼저 쓰면 더 구체적인 조건을 가릴 수 있다. enum 전체 분기를 처리하면 else를 생략할 수 있다.",
          practice: "API 상태 코드별 메시지 및 Compose의 UiState 분기에서 사용한다.",
          fill: `fun message(code: Int): String = «when» (code) {
    «200, 201» -> "성공"
    «in» 400..499 -> "요청 오류"
    in 500..599 -> "서버 오류"
    «else» -> "기타"
}

fun describe(x: Any): String = when (x) {
    «is» String -> "문자열(\${x.length})"
    is Int -> if (x % 2 == 0) "짝수" else "홀수"
    else -> "모름"
}

fun main() {
    println(message(404))
    println(message(201))
    println(describe("abc"))
    println(describe(7))
}`,
          quiz: [
            {
              q: "when { score >= 60 -> \"D\"; score >= 90 -> \"A\"; else -> \"F\" }에서 score=95면?",
              options: [
                "A",
                "D",
                "F"
              ],
              answer: 1,
              explain: "첫 번째 참 조건이 선택된다. 나중 조건은 검사하지 않는다."
            },
            {
              q: "when을 값으로 쓸 때 else를 생략할 수 있는 경우는?",
              options: [
                "enum의 모든 상수를 분기했을 때",
                "분기가 세 개 이상 있을 때",
                "대상이 Int나 String 타입일 때"
              ],
              answer: 0,
              explain: "컴파일러가 모든 경우가 처리됐다고 확인할 수 있을 때만 else 없이 값으로 쓸 수 있다."
            },
            {
              q: "출력은?",
              options: [
                "수",
                "정수",
                "기타"
              ],
              answer: 0,
              explain: "Int는 Number의 하위 타입이라 첫 분기에서 이미 일치한다. 좁은 타입을 위에 둔다.",
              code: `val x: Any = 5
println(when (x) {
    is Number -> "수"
    is Int -> "정수"
    else -> "기타"
})`
            },
            {
              q: "출력은?",
              options: [
                "통과",
                "우수",
                "컴파일 오류"
              ],
              answer: 0,
              explain: "위에서부터 검사해 처음 맞는 분기의 값이 return된다. 95는 60 이상이라 첫 분기에서 끝난다. 좁은 조건을 위에 둔다.",
              code: `fun grade(score: Int): String {
    return when {
        score >= 60 -> "통과"
        score >= 90 -> "우수"
        else -> "재시험"
    }
}

fun main() = println(grade(95))`
            }
          ]
        },
        {
          id: "ranges",
          title: "Range, in, for, step",
          level: "core",
          runnable: true,
          key: "for (int i = 0; i < n; i++)는 for (i in 0 until n)이다. 끝 포함은 .., 끝 제외는 until 또는 ..<, 역순은 downTo다.",
          syntax: "1..5 · 0 until 5 · 0..<5 · downTo · step · !in",
          why: "..는 양 끝을 포함하는 범위를 만들고 until과 ..<는 끝을 포함하지 않는다. downTo는 감소하는 진행 순서를 만든다. step은 양의 간격을 지정한다. for (i in range)의 i는 매 반복마다 결정되는 읽기 전용 지역 변수다. in은 contains() 규약을 사용하며 범위 검사나 컬렉션 검사에도 쓰인다.",
          detail: [
            { h: "범위를 만드는 방법" },
            {
              table: {
                head: ["식", "포함하는 값", "비고"],
                rows: [
                  ["`1..5`", "1, 2, 3, 4, 5", "끝 포함"],
                  ["`1..<5`", "1, 2, 3, 4", "끝 제외. Kotlin 1.9부터"],
                  ["`1 until 5`", "1, 2, 3, 4", "`..<`와 같다(이전 표기)"],
                  ["`5 downTo 1`", "5, 4, 3, 2, 1", "감소"],
                  ["`1..10 step 3`", "1, 4, 7, 10", "간격"],
                  ["`'a'..'e'`", "a, b, c, d, e", "문자 범위"],
                  ["`1.0..2.0`", "닫힌 실수 구간", "`in` 검사만 가능. 반복은 못 한다"]
                ]
              }
            },
            {
              list: [
                "`5..1`은 오류가 아니라 빈 범위다. 반복이 한 번도 실행되지 않는다. 역순은 `downTo`를 쓴다."
              ]
            },
            { h: "for가 순회할 수 있는 것" },
            { p: "`iterator()`를 제공하는 모든 것이다. 범위, List·Set, 배열, 문자열(문자 단위), Map(`for ((k, v) in map)`), Sequence. Java의 `for (init; cond; step)` 형태는 없다." },
            { h: "인덱스 반복 패턴" },
            {
              table: {
                head: ["목적", "코드"],
                rows: [
                  ["인덱스만", "`for (i in list.indices)`"],
                  ["인덱스와 값", "`for ((i, v) in list.withIndex())`"],
                  ["마지막 인덱스", "`list.lastIndex`"],
                  ["n번 반복", "`repeat(n) { i -> }`"],
                  ["역순", "`for (i in list.indices.reversed())`"],
                  ["2칸씩", "`for (i in 0 until n step 2)`"]
                ]
              }
            },
            { h: "범위에 쓸 수 있는 것" },
            {
              list: [
                "포함 검사: `x in 1..10`, `x !in 1..10`. if와 when 조건에 그대로 쓴다.",
                "프로퍼티와 함수: `first`, `last`, `step`, `count()`, `toList()`, `random()`, `sum()`",
                "`x.coerceIn(1..10)`으로 범위 안에 맞춘다.",
                "`for (i in 0 until n)`은 범위 객체를 만들지 않고 일반 카운터 루프로 컴파일된다. 성능을 걱정할 필요가 없다."
              ]
            }
          ],
          java: `for (int i = 0; i < 5; i++) {
    System.out.println(i);
}
for (int i = 5; i >= 1; i -= 2) {
    System.out.println(i);
}
boolean isValid = 3 >= 1 && 3 <= 5;`,
          kotlin: `fun main() {
    for (i in 0 until 3) print("$i ")
    println()
    for (i in 1..3) print("$i ")
    println()
    for (i in 5 downTo 1 step 2) print("$i ")
    println()
    println(3 in 1..5)
    println(6 !in 1..5)
    println((0..<3).toList())
}`,
          output: `0 1 2
1 2 3
5 3 1
true
true
[0, 1, 2]`,
          steps: [
            "범위는 시작·끝·간격으로 표현됨",
            "모든 정수의 리스트를 생성하지 않음",
            "for는 순서대로 값을 얻음",
            "정수 범위는 JVM에서 카운터 루프로 최적화 가능"
          ],
          pitfall: "인덱스는 보통 0..size가 아니라 0 until size 또는 indices를 사용한다. ..<는 Kotlin 1.9부터 안정 지원.",
          practice: "리스트의 유효한 인덱스에만 접근하고 반복할 항목 수를 제어한다.",
          fill: `fun main() {
    for (i in 0 «until|..<» 3) print("$i ")
    println()
    for (i in 1«..»3) print("$i ")
    println()
    for (i in 5 «downTo» 1 «step» 2) print("$i ")
    println()
    println(3 in 1..5)
    println(6 «!in» 1..5)
    println((0..<3).toList())
}`,
          quiz: [
            {
              q: "for (i in 10 downTo 1 step 3)의 값은?",
              options: [
                "10,7,4,1",
                "10,7,4",
                "1,4,7,10"
              ],
              answer: 0,
              explain: "10에서 3씩 감소하며 1까지 포함한다."
            },
            {
              q: "for (i in 0..list.size) 로 list[i]를 읽으면?",
              options: [
                "마지막 반복에서 예외가 난다",
                "모든 요소를 정상으로 읽는다",
                "마지막 요소를 읽지 못한다"
              ],
              answer: 0,
              explain: "..는 끝을 포함하므로 i가 size까지 간다. 0 until list.size 나 list.indices 를 쓴다."
            },
            {
              q: "출력은?",
              options: [
                "5",
                "10",
                "0"
              ],
              answer: 0,
              explain: "5..1은 빈 범위라 0개다. 역순은 downTo로 만든다.",
              code: "println((5..1).count() + (5 downTo 1).count())"
            }
          ]
        },
        {
          id: "loops-labels",
          title: "while, break, continue, Label",
          level: "core",
          runnable: true,
          key: "while, do-while, break, continue는 Java와 같다. 라벨만 outer: 대신 outer@, break outer 대신 break@outer로 쓴다.",
          syntax: "while (condition) · do { ... } while (...) · break@outer · continue",
          why: "while은 조건이 참이면 실행하며 처음부터 거짓이면 실행하지 않는다. do-while은 먼저 실행하므로 최소 1회 실행한다. break는 가장 가까운 반복문을 끝내고 continue는 현재 반복을 건너뛴다. outer@는 반복문에 이름(라벨)을 붙인다. break@outer는 지정한 반복문을 종료한다.",
          detail: [
            { h: "반복문 종류" },
            {
              table: {
                head: ["구문", "특징"],
                rows: [
                  ["`for (x in 대상)`", "컬렉션과 범위 순회. `for (;;)` 형태는 없다"],
                  ["`while (조건) { }`", "조건을 먼저 검사"],
                  ["`do { } while (조건)`", "본문을 먼저 실행. do 블록 안에서 선언한 변수를 조건에서 쓸 수 있다"],
                  ["`repeat(n) { }`", "정해진 횟수"],
                  ["`list.forEach { }`", "함수 호출 형태"]
                ]
              }
            },
            { h: "흐름 제어" },
            {
              table: {
                head: ["문법", "의미"],
                rows: [
                  ["`break`", "가장 가까운 반복문 종료"],
                  ["`continue`", "다음 회차로"],
                  ["`break@label`, `continue@label`", "라벨이 붙은 반복문에 적용"],
                  ["`return`", "함수 종료"],
                  ["`return@label`", "람다 종료"]
                ]
              }
            },
            {
              list: [
                "라벨은 `이름@`으로 붙이고 `@이름`으로 가리킨다. Java의 `outer:`와 `break outer`에 해당한다.",
                "람다 안의 `break`와 `continue`는 람다를 감싼 바깥 반복문에 적용된다. Kotlin 2.2부터, inline 함수에 넘긴 람다에서만 쓸 수 있다. forEach 자체를 멈추거나 건너뛰는 문법이 아니므로, 바깥에 for나 while이 없으면 컴파일 오류다."
              ]
            },
            { h: "반복문 대신 쓰는 함수" },
            {
              table: {
                head: ["하려는 일", "함수"],
                rows: [
                  ["첫 일치 항목 찾기", "`firstOrNull { }`, `find { }`"],
                  ["조건 만족 여부", "`any { }`, `all { }`, `none { }`"],
                  ["개수 세기", "`count { }`"],
                  ["누적", "`sumOf { }`, `fold(초기값) { acc, x -> }`"],
                  ["조건이 맞는 동안만", "`takeWhile { }`, `dropWhile { }`"],
                  ["값을 계속 만들어 내기", "`generateSequence(시작값) { 다음값 }`"]
                ]
              }
            },
            {
              list: [
                "Java의 `while ((line = reader.readLine()) != null)`은 `reader.forEachLine { }`이나 `reader.useLines { lines -> }`로 쓴다."
              ]
            }
          ],
          java: `int count = 0;
while (count < 3) count++;

int n = 10;
do { n++; } while (n < 5);

outer:
for (int i = 1; i <= 3; i++) {
    for (int j = 1; j <= 3; j++) {
        if (j == 2) continue outer;
        if (i == 3) break outer;
        System.out.println(i + "," + j);
    }
}`,
          kotlin: `fun main() {
    var count = 0
    while (count < 3) {
        count++
    }
    println(count)

    var n = 10
    do {
        n++
    } while (n < 5)      // 조건이 거짓이어도 한 번은 실행
    println(n)

    outer@ for (i in 1..3) {
        for (j in 1..3) {
            if (j == 2) continue@outer   // 바깥 반복의 다음 회차로
            if (i == 3) break@outer      // 바깥 반복 종료
            println("$i,$j")
        }
    }
}`,
          output: `3
11
1,1
2,1`,
          steps: [
            "while은 조건을 먼저 검사하고 count가 3이 되면 종료",
            "do-while은 본문을 먼저 실행하므로 n은 11",
            "j가 2가 되면 continue@outer로 바깥 반복의 다음 i로 이동",
            "i가 3이면 break@outer로 두 반복문을 모두 종료"
          ],
          pitfall: "무한 루프나 큰 작업을 Android 메인 스레드에서 실행하면 UI가 멈출 수 있다. 반복의 종료 조건을 확인한다.",
          practice: "데이터 탐색에서 첫 번째 일치 항목을 찾으면 break 또는 find를 사용한다.",
          fill: `fun main() {
    var count = 0
    while (count < 3) {
        count++
    }
    println(count)

    var n = 10
    do {
        n++
    } while (n < 5)
    println(n)

    «outer@» for (i in 1..3) {
        for (j in 1..3) {
            if (j == 2) «continue@outer»
            if (i == 3) «break@outer»
            println("$i,$j")
        }
    }
}`,
          quiz: [
            {
              q: "do-while의 조건이 처음부터 false일 때 실행 횟수는?",
              options: [
                "0",
                "1",
                "무한"
              ],
              answer: 1,
              explain: "do 블록을 실행한 다음 조건을 검사한다."
            },
            {
              q: "중첩 반복문 안에서 break@outer가 종료하는 것은?",
              options: [
                "라벨이 붙은 반복문",
                "가장 안쪽 반복문만",
                "반복문을 감싼 함수 전체"
              ],
              answer: 0,
              explain: "라벨이 붙은 break는 그 라벨의 반복문을 끝낸다. 라벨이 없으면 가장 가까운 반복문만 끝난다."
            },
            {
              q: "출력은?",
              options: [
                "11 21 31",
                "11",
                "11 13 21 23 31 33"
              ],
              answer: 0,
              explain: "라벨이 없는 break는 안쪽 반복만 끝낸다. 바깥 반복은 계속된다.",
              code: `for (i in 1..3) {
    for (j in 1..3) {
        if (j == 2) break
        print("$i$j ")
    }
}`
            }
          ]
        },
        {
          id: "iteration",
          title: "컬렉션 순회와 forEach",
          level: "core",
          runnable: true,
          key: "인덱스가 필요하면 withIndex()나 indices, 필요 없으면 for-in이나 forEach를 쓴다. forEach 안에서 continue 역할은 return@forEach다.",
          syntax: "indices · withIndex() · (index, item) · forEach { it } · return@forEach",
          why: "indices는 인덱스 범위다. withIndex()는 인덱스와 값을 함께 제공하며 (index, item)은 component1(), component2()를 이용한 구조 분해 선언이다. forEach는 함수이며 중괄호 안은 전달되는 람다(함수 값)다. 인자가 하나면 이름을 생략해 it으로 접근한다. return@forEach는 현재 람다 호출만 끝낸다.",
          detail: [
            { h: "순회 방법 비교" },
            {
              table: {
                head: ["방법", "인덱스", "break / continue"],
                rows: [
                  ["`for (x in list)`", "없음", "가능"],
                  ["`for (i in list.indices)`", "있음", "가능"],
                  ["`for ((i, x) in list.withIndex())`", "있음", "가능"],
                  ["`list.forEach { }`", "없음", "`return@forEach`가 continue 역할"],
                  ["`list.forEachIndexed { i, x -> }`", "있음", "`return@forEachIndexed`"],
                  ["`for ((k, v) in map)`", "–", "가능"],
                  ["`map.forEach { (k, v) -> }`", "–", "`return@forEach`"]
                ]
              }
            },
            { h: "구조 분해 선언" },
            {
              list: [
                "`val (a, b) = pair`는 `component1()`과 `component2()` 호출이다.",
                "쓸 수 있는 대상: Pair, Triple, data class, List(앞의 5개까지), 배열, Map의 항목.",
                "필요 없는 자리는 `_`로 건너뛴다: `val (_, name) = user`",
                "람다 매개변수에서도 된다: `map.forEach { (key, value) -> }`",
                "괄호에 주의한다. `{ a, b -> }`는 인자 두 개, `{ (a, b) -> }`는 인자 하나를 둘로 분해한 것이다.",
                "위치 기준이라서 data class의 프로퍼티 순서를 바꾸면 컴파일은 되면서 값이 뒤바뀐다."
              ]
            },
            { h: "it" },
            {
              list: [
                "람다의 인자가 하나일 때 이름을 생략하면 `it`으로 받는다.",
                "람다가 중첩되면 안쪽 `it`이 바깥 `it`을 가린다. 중첩될 때는 이름을 붙인다."
              ]
            },
            { h: "순회 중 수정" },
            {
              list: [
                "순회하고 있는 리스트에 add나 remove를 하면 ConcurrentModificationException이 난다(Java와 같다).",
                "조건에 맞는 요소 제거는 `mutableList.removeAll { 조건 }`, 새 리스트가 필요하면 `filter { }`를 쓴다."
              ]
            }
          ],
          java: `List<String> names = Arrays.asList("Kim", "Lee", "Park");
for (int i = 0; i < names.size(); i++) {
    System.out.println(i + ": " + names.get(i));
}
for (String name : names) {
    if (name.equals("Lee")) continue;
    System.out.println(name);
}`,
          kotlin: `fun main() {
    val names = listOf("Kim", "Lee", "Park")
    for ((index, name) in names.withIndex()) {
        println("$index: $name")
    }
    for (i in names.indices) print(names[i].first())
    println()
    names.forEach {
        if (it == "Lee") return@forEach   // 이 요소만 건너뜀
        println(it)
    }
}`,
          output: `0: Kim
1: Lee
2: Park
KLP
Kim
Park`,
          steps: [
            "일반 Iterable은 iterator(), hasNext(), next()로 순회",
            "withIndex()가 index/value 제공",
            "람다 인자 it에 현재 요소 전달",
            "return@forEach로 현재 호출만 종료"
          ],
          pitfall: "inline forEach에서 라벨 없는 return은 바깥 함수를 종료할 수 있다. break/continue가 필요한 경우 일반 for가 명확하다.",
          practice: "리스트의 항목 개수와 인덱스를 표시하고 특정 항목만 건너뛴다.",
          fill: `fun main() {
    val names = listOf("Kim", "Lee", "Park")
    for ((index, name) in names.«withIndex()») {
        println("$index: $name")
    }
    for (i in names.«indices») print(names[i].first())
    println()
    names.forEach {
        if (it == "Lee") «return@forEach»
        println(it)
    }
}`,
          quiz: [
            {
              q: "names.forEach { if (it == \"Lee\") return@forEach; println(it) }의 출력은?",
              options: [
                "Kim, Park",
                "Kim, Lee",
                "Lee, Park"
              ],
              answer: 0,
              explain: "return@forEach는 Lee에 대한 람다만 종료한다."
            },
            {
              q: "forEach 람다 안에서 Java의 continue처럼 현재 요소만 건너뛰는 코드는?",
              options: [
                "return@forEach",
                "continue",
                "break@forEach"
              ],
              answer: 0,
              explain: "forEach는 반복문이 아니라 함수라서 continue의 대상이 되지 않는다. return@forEach가 현재 요소에 대한 람다 호출만 끝낸다."
            }
          ]
        }
      ],
      project: {
        task: "HTTP 코드에 따라 메시지를 결정하는 when을 작성하고, 0부터 9까지 짝수만 출력하는 for를 만들어 보세요.",
        solution: `fun message(code: Int) = when (code) {
    in 200..299 -> "성공"
    in 400..499 -> "요청 오류"
    in 500..599 -> "서버 오류"
    else -> "기타"
}
for (i in 0 until 10 step 2) println(i)`
      },
      interview: "if의 반환과 return 차이? 표현식이 값을 만들지만 return은 함수 제어 흐름을 종료한다. when은 조건에 따라 분기 명령 또는 switch 계열로 컴파일될 수 있다."
    },
    {
      id: "functions",
      title: "함수와 인자",
      desc: "함수 선언, 기본 인자와 이름 붙인 인자, 최상위 함수와 인자 검증까지 다룹니다.",
      topics: [
        {
          id: "fun-basics",
          title: "fun, 반환 타입과 표현식 본문",
          level: "core",
          runnable: true,
          key: "반환 타입은 뒤에 쓴다(fun f(a: Int): Int). 한 줄짜리는 = 식 으로 쓰고, void 대신 Unit이다.",
          syntax: `fun sum(a: Int, b: Int): Int { return a + b }
fun sum(a: Int, b: Int) = a + b`,
          why: "fun은 함수 선언 키워드, 괄호는 매개변수 목록, 각 콜론 뒤는 타입이다. 괄호 뒤 콜론은 반환 타입이다. 중괄호를 쓰는 일반 함수는 값을 돌려주려면 return을 사용한다. = 뒤에 표현식을 쓰는 단일 표현식 본문에서는 표현식의 값이 반환되고 반환 타입을 추론할 수 있다. 반환할 값이 없는 함수의 타입은 Unit이다.",
          detail: [
            { h: "선언 문법" },
            { p: "`fun <T> 수신타입.이름(매개변수: 타입 = 기본값): 반환타입 { 본문 }` 형태에서 필요한 부분만 쓴다. 앞에는 `private`, `suspend`, `inline`, `infix`, `operator`, `override`, `tailrec` 같은 수식어가 올 수 있다." },
            { h: "본문의 두 형태" },
            {
              table: {
                head: ["항목", "블록 본문 `{ }`", "식 본문 `= 식`"],
                rows: [
                  ["return", "필요하다", "쓰지 않는다"],
                  ["반환 타입", "적어야 한다(Unit이면 생략 가능)", "추론된다"],
                  ["쓰는 경우", "여러 문장", "식 하나"]
                ]
              }
            },
            {
              list: [
                "흔한 실수: `fun f() = { 1 }`은 Int가 아니라 람다(`() -> Int`)를 반환한다. `=`와 중괄호를 함께 쓰지 않는다."
              ]
            },
            { h: "반환 타입" },
            {
              table: {
                head: ["타입", "의미"],
                rows: [
                  ["`Unit`", "돌려줄 값이 없다(Java의 void). 생략할 수 있다"],
                  ["`Nothing`", "정상적으로 돌아오지 않는다(항상 예외)"],
                  ["`T?`", "null일 수 있다"],
                  ["`Pair<A, B>`, data class", "값 여러 개. 받는 쪽에서 `val (a, b) = f()`로 분해"]
                ]
              }
            },
            { h: "매개변수 규칙" },
            {
              list: [
                "타입을 생략할 수 없다.",
                "항상 val이다. Java처럼 매개변수에 다시 대입할 수 없다. 바꿀 값은 지역 변수로 새로 선언한다.",
                "전달 방식은 Java와 같다. 객체는 참조 값이 복사되므로 함수 안에서 객체의 내용을 바꾸면 호출한 쪽에도 보인다."
              ]
            },
            { h: "이름 규칙" },
            {
              table: {
                head: ["대상", "규칙", "예"],
                rows: [
                  ["함수, 변수, 매개변수", "소문자로 시작하는 카멜 표기", "`loadUser`, `itemCount`"],
                  ["클래스, 인터페이스, object", "대문자로 시작", "`UserRepository`"],
                  ["`const val`, 최상위 불변 상수", "대문자와 밑줄", "`MAX_COUNT`"],
                  ["값을 반환하지 않는 @Composable", "대문자로 시작하는 명사", "`PhotoCard`"],
                  ["외부에 숨기는 프로퍼티", "밑줄로 시작", "`_uiState`"]
                ]
              }
            },
            { h: "함수를 둘 수 있는 곳" },
            {
              list: [
                "최상위(파일에 바로), 클래스 멤버, 다른 함수 안(지역 함수), 확장 함수",
                "프로그램 진입점은 `fun main()` 또는 `fun main(args: Array<String>)`다. 클래스로 감쌀 필요가 없다.",
                "`tailrec fun`은 꼬리 재귀를 컴파일러가 반복문으로 바꿔 스택이 쌓이지 않는다."
              ]
            }
          ],
          java: `static int sum(int a, int b) {
    return a + b;
}
static int multiply(int a, int b) {
    return a * b;
}
static void log(String message) {
    System.out.println(message);
}`,
          kotlin: `fun sum(a: Int, b: Int): Int {
    return a + b
}

fun multiply(a: Int, b: Int) = a * b   // 반환 타입 Int로 추론

fun log(message: String) {             // 반환 타입 Unit 생략
    println("[LOG] $message")
}

fun main() {
    println(sum(2, 3))
    println(multiply(2, 3))
    log("done")
}`,
          output: `5
6
[LOG] done`,
          steps: [
            "호출 시 인자와 타입 검사",
            "매개변수는 읽기 전용",
            "블록 본문에서 return 수행 또는 = 표현식 평가",
            "Kotlin/JVM의 최상위 함수는 보통 파일 파사드의 static 메서드로 컴파일"
          ],
          pitfall: "블록 본문에서 반환 타입이 Int라면 마지막 줄만 적는 것으로는 값이 반환되지 않는다. Unit 함수에서 return은 생략 가능하다.",
          practice: "기존 Java 유틸리티 클래스의 static 함수를 Kotlin 최상위 함수로 옮길 수 있다.",
          fill: `fun sum(a: Int, b: Int)«: Int» {
    «return» a + b
}

fun multiply(a: Int, b: Int) «=» a * b

fun log(message: String) {
    println("[LOG] $message")
}

fun main() {
    println(sum(2, 3))
    println(multiply(2, 3))
    log("done")
}`,
          quiz: [
            {
              q: "fun sum(a: Int,b: Int): Int { a+b }는?",
              options: [
                "정상",
                "컴파일 오류",
                "실행 중 예외"
              ],
              answer: 1,
              explain: "블록 본문에서 Int 값을 반환하려면 return이 필요하다."
            },
            {
              q: "fun greet() = println(\"hi\") 의 반환 타입은?",
              options: [
                "Unit",
                "String",
                "Nothing"
              ],
              answer: 0,
              explain: "println의 결과 타입이 Unit이므로 식 본문 함수의 반환 타입도 Unit으로 추론된다."
            },
            {
              q: "f()의 반환 타입은?",
              options: [
                "() -> Int",
                "Int",
                "Unit"
              ],
              answer: 0,
              explain: "= 뒤의 중괄호는 블록이 아니라 람다다. 1을 돌려주려면 fun f() = 1로 쓴다.",
              code: "fun f() = { 1 }"
            }
          ]
        },
        {
          id: "default-named-vararg",
          title: "기본 인자, Named Argument, vararg",
          level: "core",
          runnable: true,
          key: "Java에서 오버로딩 여러 개로 하던 일을 기본 인자 하나로 한다. 호출할 때 이름 = 값 으로 순서와 상관없이 넘길 수 있다.",
          syntax: `fun greet(name: String = "Guest", count: Int = 1)
greet(count = 2) · vararg · *`,
          why: "매개변수 뒤 = 초기값은 인자가 생략될 때 사용할 기본값이다. 호출 시 name = 값으로 인자 이름을 지정하면 의미가 명확해진다. vararg는 가변 개수의 인자를 받아 배열처럼 다룬다. 배열을 가변 인자로 펼칠 때 *가 spread 연산자다. JVM에서는 기본 인자 처리를 위한 보조 메서드 등이 생성될 수 있다.",
          detail: [
            { h: "인자 전달 규칙" },
            {
              list: [
                "위치 인자는 앞에서부터 채워진다. 이름을 붙인 인자는 순서와 상관없다.",
                "기본값이 있는 매개변수는 뒤쪽에 둔다. 앞에 두면 뒤의 필수 인자를 이름으로 넘겨야 한다. 마지막 람다 매개변수는 예외다.",
                "기본값은 호출할 때마다 계산되는 식이다. 앞의 매개변수를 참조할 수 있다: `fun f(a: Int, b: Int = a * 2)`",
                "재정의(override)하는 함수에서는 기본값을 다시 쓸 수 없고 상위 함수의 것을 따른다.",
                "생성자와 data class의 `copy`에도 똑같이 적용된다."
              ]
            },
            { h: "Java에서 하던 방식과 비교" },
            {
              table: {
                head: ["Java", "Kotlin"],
                rows: [
                  ["인자 수가 다른 오버로드 여러 개", "기본 인자"],
                  ["Builder 패턴", "이름 붙인 인자와 기본값"],
                  ["`f(true, false)` 같은 뜻 모를 Boolean 인자", "`f(animate = true, force = false)`"]
                ]
              }
            },
            { h: "vararg" },
            {
              list: [
                "`vararg items: T`는 함수 안에서 `Array<out T>`로 보인다. Int 같은 기본 타입이면 `IntArray`다.",
                "함수당 하나만 쓸 수 있고 보통 마지막에 둔다.",
                "이미 있는 배열은 `*`(spread)로 펼쳐 넘긴다: `f(*arr)`, `f(1, *arr, 2)`",
                "List는 배열로 바꿔서 펼친다: `f(*list.toTypedArray())`, Int 리스트는 `f(*list.toIntArray())`",
                "Java의 `String... args` 메서드도 같은 방식으로 호출한다."
              ]
            },
            { h: "Java에서 호출할 때" },
            {
              list: [
                "Java에는 이름 붙인 인자가 없고 기본값도 쓸 수 없다. 모든 인자를 넘겨야 한다.",
                "`@JvmOverloads`를 붙이면 뒤쪽 인자부터 생략한 오버로드가 만들어진다."
              ]
            }
          ],
          java: `void greet(String name, int count) {
    for (int i = 0; i < count; i++) {
        System.out.println(name);
    }
}
void greet(int count) { greet("Guest", count); }
int total(int... numbers) {
    int sum = 0;
    for (int n : numbers) sum += n;
    return sum;
}`,
          kotlin: `fun greet(name: String = "Guest", count: Int = 1) {
    repeat(count) { println("Hello, $name") }
}

fun total(vararg numbers: Int): Int = numbers.sum()

fun main() {
    greet()                          // 기본값 둘 다 사용
    greet(count = 2)                 // name은 기본값
    greet(count = 1, name = "Kim")   // 순서 무관
    val nums = intArrayOf(1, 2, 3)
    println(total(*nums, 4))         // 배열을 펼치고 4 추가
}`,
          output: `Hello, Guest
Hello, Guest
Hello, Guest
Hello, Kim
10`,
          steps: [
            "greet 호출에서 count만 2로 지정",
            "name은 기본값 Guest 적용",
            "repeat는 지정된 횟수만큼 람다 호출",
            "spread는 배열을 개별 가변 인자로 전달"
          ],
          pitfall: "Java에서 Kotlin 함수의 named argument를 호출할 수 없다. Java용 오버로드가 필요하면 @JvmOverloads 사용을 검토한다.",
          practice: "Compose의 padding, color, text 등 여러 설정을 named argument로 전달하면 읽기 쉽다.",
          fill: `fun greet(name: String = «"Guest"», count: Int = 1) {
    repeat(count) { println("Hello, $name") }
}

fun total(«vararg» numbers: Int): Int = numbers.sum()

fun main() {
    greet()
    greet(«count» = 2)
    greet(count = 1, name = "Kim")
    val nums = intArrayOf(1, 2, 3)
    println(total(«*»nums, 4))
}`,
          quiz: [
            {
              q: "greet(count = 2)는 무엇을 출력할까?",
              options: [
                "Guest 한 번",
                "Guest 두 번",
                "컴파일 오류"
              ],
              answer: 1,
              explain: "name은 기본값이고 count는 2로 지정된다."
            },
            {
              q: "fun f(a: Int = 1, b: Int) 를 f(5)로 호출하면?",
              options: [
                "b에 넣을 값이 없어 컴파일 오류",
                "a = 1, b = 5로 호출된다",
                "a = 5, b = 0으로 호출된다"
              ],
              answer: 0,
              explain: "위치 인자는 앞에서부터 채워진다. b만 넘기려면 f(b = 5)처럼 이름을 붙인다."
            }
          ]
        },
        {
          id: "overload-nothing-infix",
          title: "오버로딩, Nothing, 중위 호출",
          level: "deep",
          runnable: true,
          key: "절대 정상 반환하지 않는 함수의 반환 타입은 Nothing이다. 컴파일러는 그 뒤 코드가 실행되지 않는다는 것을 알고 타입 추론에 활용한다.",
          syntax: "fun parse(s: String) · Nothing · infix",
          why: "오버로딩은 같은 함수 이름에 다른 매개변수 목록을 사용한다. 반환 타입만 바꿔서는 오버로딩할 수 없다. Nothing은 정상적으로 값을 반환하지 않는 표현식의 타입이다. throw나 정상 반환하지 않는 함수에서 사용된다. infix 함수는 멤버 또는 확장 함수이고 매개변수가 하나인 경우 중위 표기법으로 호출할 수 있다.",
          detail: [
            { h: "특수한 타입" },
            {
              table: {
                head: ["타입", "가질 수 있는 값", "쓰임"],
                rows: [
                  ["`Unit`", "`Unit` 하나", "돌려줄 것이 없는 함수"],
                  ["`Nothing`", "없다", "throw, 항상 예외를 던지는 함수"],
                  ["`Nothing?`", "null 하나", "null 리터럴의 타입"],
                  ["`Any` / `Any?`", "모든 값", "최상위 타입"]
                ]
              }
            },
            {
              list: [
                "Nothing은 모든 타입의 하위 타입이다. 그래서 `val x: String = TODO()`와 `val s = a ?: throw E()`가 컴파일된다.",
                "`emptyList()`의 타입이 `List<Nothing>`이라 어떤 리스트 타입 자리에도 넣을 수 있다.",
                "Nothing을 반환하는 함수 뒤의 코드는 도달할 수 없다고 판단된다. `val u = user ?: fail(\"없음\")` 다음 줄에서 u는 non-null이다.",
                "표준 함수: `TODO()`(NotImplementedError), `error(\"메시지\")`(IllegalStateException)."
              ]
            },
            { h: "오버로드 규칙" },
            {
              list: [
                "컴파일할 때의 인자 타입으로 고른다. `f(Any)`와 `f(String)`이 있으면 `f(\"a\")`는 String 쪽이 호출된다.",
                "반환 타입만 다른 오버로드는 만들 수 없다.",
                "기본 인자로 표현할 수 있으면 오버로드를 만들지 않는다."
              ]
            },
            { h: "infix 함수" },
            {
              list: [
                "조건: 멤버 함수나 확장 함수이고, 매개변수가 정확히 하나이며, vararg나 기본값이 아니어야 한다.",
                "표준 라이브러리의 infix 함수: `to`, `until`, `downTo`, `step`, `and`, `or`, `xor`, `shl`, `shr`, `zip`",
                "우선순위는 산술 연산자보다 낮다. `1 shl 2 + 3`은 `1 shl 5`로 계산된다.",
                "`to`처럼 읽었을 때 자연스러운 경우에만 만든다."
              ]
            }
          ],
          java: `String describe(int n) { return "Int: " + n; }
String describe(String s) { return "String: " + s; }
String requireName(String name) {
    if (name == null) throw new IllegalStateException("이름 필요");
    return name;
}`,
          kotlin: `fun describe(n: Int) = "Int: $n"
fun describe(s: String) = "String: $s"

fun fail(message: String): Nothing =
    throw IllegalStateException(message)

fun requireName(name: String?): String =
    name ?: fail("이름 필요")      // fail은 반환하지 않으므로 결과 타입은 String

infix fun Int.plusTwice(other: Int) = this + other * 2

fun main() {
    println(describe(1))
    println(describe("a"))
    println(requireName("Kim"))
    val pair = "name" to "Kim"    // to도 infix 함수
    println(pair.first)
    println(1 plusTwice 3)
}`,
          output: `Int: 1
String: a
Kim
name
7`,
          steps: [
            "컴파일러가 인자 타입으로 오버로드를 선택",
            "Elvis 오른쪽 fail은 정상 반환하지 않음",
            "따라서 결과는 String",
            "to는 Pair를 만드는 infix 함수"
          ],
          pitfall: "Nothing은 null이나 Unit과 다르다. 정상적으로 반환하는 값이 없음을 타입 체계에서 표현한다.",
          practice: "필수 환경 설정이 없을 때 명확한 예외로 실패하도록 처리한다.",
          fill: `fun describe(n: Int) = "Int: $n"
fun describe(s: String) = "String: $s"

fun fail(message: String): «Nothing» =
    throw IllegalStateException(message)

fun requireName(name: String?): String =
    name ?: fail("이름 필요")

«infix» fun Int.plusTwice(other: Int) = this + other * 2

fun main() {
    println(describe(1))
    println(describe("a"))
    println(requireName("Kim"))
    val pair = "name" «to» "Kim"
    println(pair.first)
    println(1 plusTwice 3)
}`,
          quiz: [
            {
              q: "Nothing 반환 함수는 정상적으로 값을 돌려줄 수 있나?",
              options: [
                "가능",
                "불가능",
                "null만 돌려줄 수 있다"
              ],
              answer: 1,
              explain: "Nothing은 정상 완료하는 값이 없는 타입이다."
            },
            {
              q: "표준 라이브러리 TODO() 함수의 반환 타입은?",
              options: [
                "Nothing",
                "Unit",
                "Any"
              ],
              answer: 0,
              explain: "TODO()는 항상 예외를 던지므로 Nothing이다. 그래서 어떤 타입이 필요한 자리에든 임시로 써 둘 수 있다."
            }
          ]
        },
        {
          id: "toplevel-require",
          title: "최상위 함수, 지역 함수, require와 check",
          level: "core",
          runnable: true,
          key: "Java의 XxxUtils static 메서드는 클래스 없이 파일에 바로 쓰는 최상위 함수로 옮긴다. 인자와 상태 검증은 require, check 한 줄로 쓴다.",
          syntax: "fun 최상위() · fun 바깥() { fun 지역() } · require(조건) { 메시지 } · check(조건) · requireNotNull(값)",
          why: "Kotlin은 함수를 클래스 안에 넣도록 강제하지 않는다. 파일에 바로 선언한 최상위 함수는 JVM에서 '파일명Kt' 클래스의 static 메서드로 컴파일된다. 함수 안에 선언한 지역 함수는 바깥 함수의 매개변수와 지역 변수에 접근할 수 있어 반복되는 검증 로직을 묶기 좋다. require는 인자가 잘못됐을 때 IllegalArgumentException을, check는 객체 상태가 잘못됐을 때 IllegalStateException을 던진다. requireNotNull과 checkNotNull은 검사와 동시에 non-null 값을 돌려준다.",
          detail: [
            { h: "함수를 둘 수 있는 위치" },
            {
              table: {
                head: ["위치", "Kotlin에서 호출", "Java에서 호출"],
                rows: [
                  ["최상위(Foo.kt)", "`f()`", "`FooKt.f()`"],
                  ["확장 함수", "`x.f()`", "`FooKt.f(x)`"],
                  ["클래스 멤버", "`obj.f()`", "`obj.f()`"],
                  ["companion object", "`Foo.f()`", "`Foo.Companion.f()`"],
                  ["object", "`Foo.f()`", "`Foo.INSTANCE.f()`"],
                  ["지역 함수", "선언한 함수 안에서만", "–"]
                ]
              }
            },
            {
              list: [
                "최상위 선언의 `private`은 그 파일 안에서만 보인다는 뜻이다.",
                "최상위에는 프로퍼티와 상수도 둘 수 있다: `const val TIMEOUT = 30`",
                "private 생성자와 static 메서드만 있는 유틸 클래스는 만들지 않는다."
              ]
            },
            { h: "검증 함수" },
            {
              table: {
                head: ["함수", "실패할 때 던지는 예외", "용도"],
                rows: [
                  ["`require(조건) { 메시지 }`", "IllegalArgumentException", "인자 검증"],
                  ["`requireNotNull(x) { 메시지 }`", "IllegalArgumentException", "인자가 null이 아님을 확인하고 값 반환"],
                  ["`check(조건) { 메시지 }`", "IllegalStateException", "객체 상태 검증"],
                  ["`checkNotNull(x) { 메시지 }`", "IllegalStateException", "상태 값이 null이 아님을 확인"],
                  ["`error(메시지)`", "IllegalStateException", "올 수 없는 분기"],
                  ["`TODO(메시지)`", "NotImplementedError", "아직 구현하지 않은 자리"]
                ]
              }
            },
            {
              list: [
                "검사를 통과하면 스마트 캐스트가 된다. `require(x is String)` 뒤에서 x는 String이고, `requireNotNull(x)` 뒤에서 x는 non-null이다.",
                "메시지는 람다라서 실패했을 때만 만들어진다."
              ]
            },
            { h: "지역 함수" },
            {
              list: [
                "바깥 함수의 매개변수와 지역 변수를 그대로 쓸 수 있다.",
                "한 함수 안에서만 반복되는 로직을 묶을 때 쓴다. 다른 곳에서도 쓰게 되면 private 함수로 꺼낸다."
              ]
            }
          ],
          java: `public final class StringUtils {
    private StringUtils() {}
    public static String maskEmail(String email) {
        if (!email.contains("@")) {
            throw new IllegalArgumentException("이메일 형식이 아님: " + email);
        }
        String[] parts = email.split("@");
        return parts[0].substring(0, 2) + "***@" + parts[1];
    }
}
// Java에서 Kotlin 최상위 함수 호출: StringUtilsKt.maskEmail("a@b.c")`,
          kotlin: `// StringUtils.kt: 클래스 없이 파일에 바로 선언
fun maskEmail(email: String): String {
    require(email.contains("@")) { "이메일 형식이 아님: $email" }
    val (id, domain) = email.split("@")
    return id.take(2) + "***@" + domain
}

fun register(name: String?, age: Int): String {
    fun validate(value: Int, label: String) {      // 지역 함수
        require(value >= 0) { "$label 값은 음수일 수 없다" }
    }
    validate(age, "age")
    val safeName = requireNotNull(name) { "name 필수" }   // String으로 좁혀짐
    return "$safeName($age)"
}

fun main() {
    println(maskEmail("kotlin@example.com"))
    println(register("Kim", 30))
    try {
        register("Lee", -1)
    } catch (e: IllegalArgumentException) {
        println(e.message)
    }
}`,
          output: `ko***@example.com
Kim(30)
age 값은 음수일 수 없다`,
          steps: [
            "maskEmail이 호출되면 require가 먼저 조건을 검사",
            "조건이 거짓이면 람다의 메시지로 IllegalArgumentException 발생",
            "validate는 register 안에서만 보이는 지역 함수",
            "requireNotNull이 null이 아님을 확인하고 String 타입 값을 반환",
            "음수 나이는 예외가 되어 catch에서 메시지 출력"
          ],
          pitfall: "최상위 함수에 너무 일반적인 이름을 붙이면 프로젝트 전체 자동완성에 섞인다. 특정 타입에 붙는 동작이면 확장 함수로, 한 파일에서만 쓰면 private으로 둔다. require의 메시지는 람다라서 실패할 때만 계산된다.",
          practice: "Fragment의 requireContext(), requireArguments()가 같은 관례다. 필수 Intent extra는 val id = requireNotNull(intent.getStringExtra(\"id\")) { \"id 누락\" } 으로 받는다.",
          fill: `fun maskEmail(email: String): String {
    «require»(email.contains("@")) { "이메일 형식이 아님: $email" }
    val «(id, domain)» = email.split("@")
    return id.take(2) + "***@" + domain
}

fun register(name: String?, age: Int): String {
    fun validate(value: Int, label: String) {
        require(value >= 0) { "$label 값은 음수일 수 없다" }
    }
    validate(age, "age")
    val safeName = «requireNotNull»(name) { "name 필수" }
    return "$safeName($age)"
}

fun main() {
    println(maskEmail("kotlin@example.com"))
    println(register("Kim", 30))
    try {
        register("Lee", -1)
    } catch (e: IllegalArgumentException) {
        println(e.message)
    }
}`,
          quiz: [
            {
              q: "require(false) { \"x\" } 가 던지는 예외는?",
              options: [
                "IllegalArgumentException",
                "IllegalStateException",
                "NullPointerException"
              ],
              answer: 0,
              explain: "require는 인자 검증용이라 IllegalArgumentException, check는 상태 검증용이라 IllegalStateException을 던진다."
            },
            {
              q: "Utils.kt 파일에 최상위 함수 fun hello()를 선언했다. Java에서 호출하는 코드는?",
              options: [
                "UtilsKt.hello()",
                "Utils.hello()",
                "new Utils().hello()"
              ],
              answer: 0,
              explain: "최상위 함수는 '파일명Kt' 클래스의 static 메서드가 된다. 파일 맨 위에 @file:JvmName(\"Utils\")를 쓰면 이름을 바꿀 수 있다."
            }
          ]
        }
      ],
      project: {
        task: "기본 timeout 값을 갖는 API 요청 함수와 가변 인자 합계 함수를 만들어 보세요.",
        solution: `fun request(path: String, timeout: Int = 30) =
    "$path (timeout=$timeout)"
fun sum(vararg values: Int): Int = values.sum()
println(sum(1, 2, 3))`
      },
      interview: "블록 본문과 표현식 본문의 반환 타입 추론 차이를 설명해 보세요."
    }
  ]
});
