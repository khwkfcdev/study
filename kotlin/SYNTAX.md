# Kotlin 기호와 키워드 사전

## 1. val

읽기 전용 변수 선언. 초기화한 참조를 재대입할 수 없다.

~~~kotlin
val n = 10
~~~

자세히: val과 var

## 2. var

재대입 가능한 변수 또는 프로퍼티 선언. 값이 바뀔 수 있다.

~~~kotlin
var n = 10
~~~

자세히: val과 var

## 3. :

변수·매개변수·반환 타입을 명시하거나 상위 타입과 타입 상한을 지정한다.

~~~kotlin
val n: Int = 10
~~~

자세히: fun, 반환 타입과 표현식 본문

## 4. =

초기화·대입 또는 표현식 본문에 쓰인다. == 비교 연산자와 다르다.

~~~kotlin
fun sum() = 1 + 2
~~~

자세히: fun, 반환 타입과 표현식 본문

## 5. ()

함수 호출 인자 목록·매개변수 목록 또는 연산 그룹을 표현한다.

~~~kotlin
println(10)
~~~

자세히: 함수 타입과 람다

## 6. {}

블록, 람다, 클래스 본문 등의 범위를 표시한다. 모든 블록이 마지막 표현식을 반환하는 것은 아니다.

~~~kotlin
if (ok) { 1 } else { 0 }
~~~

자세히: 함수 타입과 람다

## 7. ;

같은 줄에 여러 문을 구분할 때 사용할 수 있다. 보통 줄바꿈으로 생략 가능하다.

~~~kotlin
val a = 1; val b = 2
~~~

자세히: val과 var

## 8. .

객체의 멤버나 확장 함수 접근, 패키지 경로 구분 등에 사용한다.

~~~kotlin
name.length
~~~

자세히: Nullable 타입과 Safe Call

## 9. ?

타입 바로 뒤의 ?는 null이 허용됨을 의미한다.

~~~kotlin
String?
~~~

자세히: Nullable 타입과 Safe Call

## 10. ?.

Safe Call. 수신 값이 null이면 멤버 접근 대신 null을 반환한다.

~~~kotlin
name?.length
~~~

자세히: Nullable 타입과 Safe Call

## 11. ?:

Elvis. 왼쪽이 null일 때만 오른쪽 표현식을 평가한다.

~~~kotlin
name ?: "Unknown"
~~~

자세히: Nullable 타입과 Safe Call

## 12. !!

Non-null Assertion. 실제 값이 null이면 NullPointerException이 발생한다.

~~~kotlin
name!!.length
~~~

자세히: Nullable 타입과 Safe Call

## 13. is / !is

런타임 타입을 검사한다. !is는 해당 타입이 아님을 확인한다.

~~~kotlin
value is String
~~~

자세히: Smart Cast와 as?

## 14. as / as?

as는 타입 캐스트, as?는 실패했을 때 null을 반환하는 안전 캐스트다.

~~~kotlin
obj as? String
~~~

자세히: Smart Cast와 as?

## 15. == / !=

구조적 동등성 비교 또는 그 부정이다. 참조의 equals() 호출에 해당하는 의미다.

~~~kotlin
a == b
~~~

자세히: data class와 구조 분해

## 16. ===

참조 동일성 비교. ==는 값의 동등성을 비교한다.

~~~kotlin
a === b
~~~

자세히: data class와 구조 분해

## 17. && / || / !

논리 AND, OR, NOT. &&와 ||는 필요한 경우에만 오른쪽을 평가한다.

~~~kotlin
age > 0 && active
~~~

자세히: if의 마지막 표현식

## 18. >, <, >=, <=

값의 크기 관계를 평가해 Boolean을 생성한다.

~~~kotlin
a > b
~~~

자세히: 연산자 오버로딩과 비교

## 19. +, -, *, /, %

덧셈·뺄셈·곱셈·나눗셈·나머지. Int끼리 나누면 정수 몫을 얻는다.

~~~kotlin
n % 2 == 0
~~~

자세히: 숫자 타입과 변환

## 20. += / ++

복합 대입 및 1 증가 연산. var 값에 다시 대입하며 값의 타입에 따라 operator 규약을 사용한다. 증가 연산은 원자성을 보장하지 않는다.

~~~kotlin
count++
~~~

자세히: 연산자 오버로딩과 비교

## 21. .. / ..< / until

정수 범위 생성. ..은 끝 포함, ..<와 until은 끝 제외다.

~~~kotlin
0 until 10
~~~

자세히: Range, in, for, step

## 22. in / !in

범위·컬렉션 포함 검사 또는 for의 순회 구문. !in은 포함되지 않음을 검사한다.

~~~kotlin
3 in 1..5
~~~

자세히: Range, in, for, step

## 23. downTo / step

내림차순 진행과 양의 증감 간격을 지정한다.

~~~kotlin
5 downTo 1 step 2
~~~

자세히: Range, in, for, step

## 24. ->

when 분기에서 조건과 실행을 구분하고 람다에서 매개변수와 본문 또는 함수 타입의 반환 타입을 구분한다.

~~~kotlin
{ n -> n * 2 }
~~~

자세히: 함수 타입과 람다

## 25. return / return@label

함수를 종료하여 값을 반환하거나 지정한 라벨의 람다 실행을 종료한다.

~~~kotlin
return@forEach
~~~

자세히: 람다 안의 return과 익명 함수

## 26. @label / break@label

@는 라벨 문법에도 사용된다. 라벨이 붙은 반복문 또는 람다로 제어 흐름의 대상을 명확히 한다.

~~~kotlin
outer@ for (...) { break@outer }
~~~

자세히: while, break, continue, Label

## 27. fun

함수를 선언한다. 매개변수 이름과 타입, 반환 타입을 지정할 수 있다.

~~~kotlin
fun sum(a: Int): Int = a + 1
~~~

자세히: fun, 반환 타입과 표현식 본문

## 28. it

람다 인자가 하나이고 이름이 생략되면 자동 제공되는 인자 이름이다.

~~~kotlin
list.map { it * 2 }
~~~

자세히: 함수 타입과 람다

## 29. this / super

this는 현재 수신 객체, super는 상위 타입의 구현을 가리킨다.

~~~kotlin
this.name
~~~

자세히: open, override, super

## 30. ::

함수·프로퍼티·클래스 참조 문법이다. 클래스 리터럴 T::class는 KClass를 제공한다.

~~~kotlin
list.map(::twice)
~~~

자세히: 고차 함수, trailing lambda, 함수 참조

## 31. <>

제네릭 타입 매개변수 또는 실제 타입 인자를 표시한다.

~~~kotlin
List<String>
~~~

자세히: 타입 매개변수와 제약

## 32. * (spread / projection)

가변 인자 호출의 *array는 배열을 펼치고 타입 인자 List<*>의 *는 모르는 타입을 안전하게 투영한다.

~~~kotlin
sum(*nums)
~~~

자세히: 기본 인자, Named Argument, vararg

## 33. []

인덱스 접근·대입. operator get/set 규약이 구현된 객체에 사용할 수 있다.

~~~kotlin
names[0]
~~~

자세히: 연산자 오버로딩과 비교

## 34. (a, b)

구조 분해 선언은 component1(), component2() 등을 호출해 여러 값을 별도 변수로 꺼낸다.

~~~kotlin
val (index, item) = pair
~~~

자세히: data class와 구조 분해

## 35. $ / ${...}

문자열 템플릿. 변수 또는 표현식의 값을 문자열에 삽입한다.

~~~kotlin
"이름: $name"
~~~

자세히: 문자열 템플릿과 Raw String

## 36. """

Raw String의 경계. 줄바꿈·역슬래시를 그대로 보존하며 템플릿은 동작한다.

~~~kotlin
"""\d+"""
~~~

자세히: 문자열 템플릿과 Raw String

## 37. // / /* */

한 줄 주석과 블록 주석. 설명 텍스트는 실행되지 않는다.

~~~kotlin
// 설명
~~~

자세히: fun, 반환 타입과 표현식 본문

## 38. @Annotation

컴파일러 또는 프레임워크가 이용하는 메타데이터. 어노테이션마다 효과가 다르다.

~~~kotlin
@Composable
~~~

자세히: Java에서 호출하기 좋게: @Jvm 어노테이션

## 39. by

프로퍼티 접근이나 인터페이스 구현을 다른 객체에 위임한다.

~~~kotlin
val x by lazy { 10 }
~~~

자세히: by: 클래스 위임과 lazy, observable

## 40. _

구조 분해 또는 람다에서 사용하지 않는 값의 이름을 생략하는 표기다.

~~~kotlin
{ _, old, new -> ... }
~~~

자세히: 함수 타입과 람다

## 41. object

싱글턴 선언 또는 익명 객체 표현식을 만드는 키워드다.

~~~kotlin
object Session
~~~

자세히: object와 companion object

## 42. open / override

상속·재정의를 허용하거나 상위 멤버를 재정의함을 명시한다.

~~~kotlin
override fun load()
~~~

자세히: open, override, super

## 43. data / sealed / enum

데이터 클래스, 제한된 타입 계층, 고정 상수 집합을 정의하는 키워드다.

~~~kotlin
sealed interface UiState
~~~

자세히: sealed 타입과 빠짐없는 when

## 44. suspend

일시 중단 가능한 함수. 스레드의 자동 변경이나 새 코루틴 생성을 의미하지 않는다.

~~~kotlin
suspend fun load()
~~~

자세히: suspend와 CoroutineScope

## 45. operator

정해진 연산자 규약의 이름을 가진 함수를 연산자 문법으로 호출할 수 있게 한다.

~~~kotlin
operator fun invoke()
~~~

자세히: 연산자 오버로딩과 비교

## 46. const

컴파일 시간 상수에 붙이며 기본 타입이나 문자열 값 등 조건을 만족해야 한다.

~~~kotlin
const val VERSION = 1
~~~

자세히: object와 companion object

## 47. vararg

0개 이상의 가변 개수 인자를 받는 매개변수를 선언한다.

~~~kotlin
fun total(vararg nums: Int)
~~~

자세히: 기본 인자, Named Argument, vararg

## 48. Unit

의미 있는 반환값이 없는 함수의 결과 타입. 유일한 Unit 객체가 존재한다.

~~~kotlin
fun log(): Unit
~~~

자세히: fun, 반환 타입과 표현식 본문

## 49. Nothing

정상 반환이 가능한 값이 없는 타입. throw 및 종료되는 흐름의 타입으로 사용된다.

~~~kotlin
fun fail(): Nothing
~~~

자세히: 오버로딩, Nothing, 중위 호출

## 50. T.() -> R

수신 객체 지정 함수 타입. 이 타입의 람다 안에서는 this가 T다.

~~~kotlin
block: StringBuilder.() -> Unit
~~~

자세히: 수신 객체 지정 람다와 DSL

## 51. fun interface

추상 메서드가 하나인 인터페이스. 람다로 구현 객체를 만들 수 있다(SAM 변환).

~~~kotlin
fun interface Validator { fun check(s: String): Boolean }
~~~

자세히: fun interface와 SAM 변환

## 52. inner

바깥 클래스의 인스턴스를 참조하는 내부 클래스. 없으면 Java의 static 중첩 클래스와 같다.

~~~kotlin
inner class Inner
~~~

자세히: 중첩 클래스, inner, 객체 식

## 53. value class

값 하나를 감싸 타입 안전성을 주는 클래스. 가능한 곳에서는 내부 값으로 대체된다.

~~~kotlin
@JvmInline value class UserId(val value: String)
~~~

자세히: value class와 typealias

## 54. inline / reified

inline은 호출 지점에 본문을 복사한다. reified는 inline 함수에서 타입 인자를 실행 중에도 쓸 수 있게 한다.

~~~kotlin
inline fun <reified T> isType(v: Any) = v is T
~~~

자세히: inline, noinline, crossinline

## 55. where

타입 매개변수에 제약을 둘 이상 걸 때 쓴다.

~~~kotlin
fun <T> f(x: T) where T : CharSequence, T : Comparable<T>
~~~

자세히: 타입 매개변수와 제약

## 56. lateinit

non-null var의 초기화를 나중으로 미룬다. 초기화 전에 읽으면 예외가 난다.

~~~kotlin
lateinit var title: String
~~~

자세히: 가시성, lateinit, lazy

## 57. typealias

기존 타입에 다른 이름을 붙인다. 새 타입을 만들지는 않는다.

~~~kotlin
typealias Handler = (Int) -> Unit
~~~

자세히: value class와 typealias

## 58. class / interface

class는 클래스, interface는 인터페이스를 선언한다. 둘 다 기본이 public이고 class는 기본이 final이다.

~~~kotlin
class User(val name: String) : Printable
~~~

자세히: 클래스와 주 생성자

## 59. constructor

생성자를 선언한다. 주 생성자는 클래스 이름 뒤 괄호에 쓰고 보통 이 키워드를 생략한다. 본문에 쓰면 부 생성자다.

~~~kotlin
class A(val n: Int) { constructor() : this(0) }
~~~

자세히: 클래스와 주 생성자

## 60. init { }

객체를 만들 때 실행되는 초기화 블록. 여러 개 쓸 수 있고 프로퍼티 초기화와 함께 위에서 아래로 실행된다. Java의 생성자 본문 자리다.

~~~kotlin
init { require(age >= 0) }
~~~

자세히: 클래스와 주 생성자

## 61. public / private / protected

가시성 제한자. 생략하면 public이다. protected는 하위 클래스에만 보이고 Java와 달리 같은 패키지에는 안 보인다.

~~~kotlin
private val cache = mutableMapOf<String, User>()
~~~

자세히: 가시성, lateinit, lazy

## 62. internal

같은 모듈 안에서만 보이는 가시성. 모듈은 함께 컴파일되는 단위(보통 Gradle 모듈의 소스 집합)다. Java의 package-private과 다르다.

~~~kotlin
internal class ApiClient
~~~

자세히: 가시성, lateinit, lazy

## 63. abstract / final

abstract는 하위에서 반드시 구현할 멤버나 직접 만들 수 없는 클래스, final은 더 재정의하지 못하게 막는다. 클래스와 멤버는 기본이 final이다.

~~~kotlin
abstract class Shape { abstract fun area(): Double }
~~~

자세히: interface, abstract, 다중 구현

## 64. companion object

클래스에 하나 둘 수 있는 동반 객체. Java의 static 멤버 자리로, 클래스 이름으로 바로 접근한다.

~~~kotlin
companion object { const val MAX = 10 }
~~~

자세히: object와 companion object

## 65. annotation class

어노테이션 타입을 선언한다. Java의 @interface에 해당한다.

~~~kotlin
annotation class Experimental
~~~

자세히: 어노테이션 만들기, 붙이는 위치, @OptIn

## 66. get() / set(value)

프로퍼티의 접근자를 직접 정의한다. 읽을 때 get, 대입할 때 set이 실행된다.

~~~kotlin
val isAdult get() = age >= 18
~~~

자세히: getter / setter와 field

## 67. field

접근자 안에서 실제 저장 공간(뒷받침 필드)을 가리킨다. 접근자 안에서 프로퍼티 이름을 다시 쓰면 무한 재귀가 된다.

~~~kotlin
set(value) { field = value.trim() }
~~~

자세히: getter / setter와 field

## 68. if / else

조건에 따라 분기한다. 식으로 쓰면 값을 내므로 삼항 연산자가 없다. 이때 else가 필요하다.

~~~kotlin
val max = if (a > b) a else b
~~~

자세히: if의 마지막 표현식

## 69. when

값, 범위, 타입으로 분기한다. switch와 달리 break가 없고 식으로 쓰면 값을 낸다.

~~~kotlin
when (x) { 0 -> "영"; in 1..9 -> "한 자리"; else -> "기타" }
~~~

자세히: when: 값·범위·타입 분기

## 70. return when / return if

when이나 if가 고른 값을 그대로 반환한다. 둘 다 값을 내는 식이라 return, =, 함수 인자 자리에 올 수 있다. return try도 같다.

~~~kotlin
return when (code) { 200 -> "성공"; else -> "기타" }
~~~

자세히: when: 값·범위·타입 분기

## 71. for

범위, 컬렉션처럼 iterator()가 있는 것을 순회한다. Java의 for (초기화; 조건; 증감) 형태는 없다.

~~~kotlin
for (i in 1..3) println(i)
~~~

자세히: Range, in, for, step

## 72. while / do-while

조건이 참인 동안 반복한다. do-while은 본문을 먼저 한 번 실행하며, 본문에서 선언한 변수를 조건에 쓸 수 있다.

~~~kotlin
do { val line = next() } while (line != null)
~~~

자세히: while, break, continue, Label

## 73. break / continue

break는 반복문을 끝내고 continue는 다음 회차로 넘어간다. 라벨을 붙이면 바깥 반복문을 가리킨다.

~~~kotlin
if (n < 0) continue
~~~

자세히: while, break, continue, Label

## 74. try / catch / finally

예외를 처리한다. try는 식이라서 값을 낸다. finally의 마지막 값은 결과가 되지 않는다.

~~~kotlin
val n = try { s.toInt() } catch (e: NumberFormatException) { 0 }
~~~

자세히: try Expression, catch, finally, throw

## 75. throw

예외를 던진다. 식이고 타입이 Nothing이라 ?: 오른쪽에 쓸 수 있다.

~~~kotlin
val u = find(id) ?: throw NotFoundException()
~~~

자세히: try Expression, catch, finally, throw

## 76. null

값이 없음을 나타낸다. 타입에 ?가 붙은 곳에만 넣을 수 있다.

~~~kotlin
val name: String? = null
~~~

자세히: Nullable 타입과 Safe Call

## 77. @Composable () -> Unit

화면 내용을 담은 람다의 타입. 이 타입의 매개변수를 슬롯이라 부르고, 호출하는 쪽이 넣은 내용을 원하는 자리에서 그린다.

~~~kotlin
fun Card(content: @Composable () -> Unit)
~~~

자세히: 화면 배치: Column, Row, Scaffold와 슬롯

## 78. and / or / xor / shl / shr

비트 연산을 하는 infix 함수. Java의 &, |, ^, <<, >>에 해당한다. 조건을 잇는 &&, ||와 다르다.

~~~kotlin
val bit = flags and 0x01
~~~

자세히: 숫자 타입과 변환

## 79. package / import

package는 파일이 속한 패키지, import는 가져올 이름이다. 함수도 가져올 수 있고 as로 이름을 바꾼다. import static은 없다.

~~~kotlin
import com.api.User as ApiUser
~~~

자세히: 최상위 함수, 지역 함수, require와 check

## 80. infix

점과 괄호 없이 a f b 형태로 부를 수 있게 하는 함수 제한자. 인자가 하나인 멤버나 확장 함수에만 붙인다.

~~~kotlin
infix fun Int.pow(n: Int): Int
~~~

자세히: 오버로딩, Nothing, 중위 호출

## 81. tailrec

자기 호출이 마지막 동작인 재귀 함수를 반복문으로 바꿔 스택이 쌓이지 않게 한다.

~~~kotlin
tailrec fun gcd(a: Int, b: Int): Int = if (b == 0) a else gcd(b, a % b)
~~~

자세히: fun, 반환 타입과 표현식 본문

## 82. noinline / crossinline

inline 함수의 람다 매개변수에 붙인다. noinline은 그 람다만 인라인하지 않고, crossinline은 람다 안의 비지역 return을 막는다.

~~~kotlin
inline fun post(crossinline f: () -> Unit)
~~~

자세히: inline, noinline, crossinline

## 83. out / in (제네릭)

out T는 T를 내보내기만 하는 생산자, in T는 받기만 하는 소비자다. Java의 ? extends T, ? super T에 해당한다.

~~~kotlin
interface Source<out T> { fun next(): T }
~~~

자세히: out, in, star projection

## 84. as (이름 바꾸기)

import 뒤의 as는 타입 변환이 아니라 별칭이다. 이름이 겹치는 두 클래스를 함께 쓸 때 쓴다.

~~~kotlin
import java.util.Date as JavaDate
~~~

자세히: value class와 typealias

## 85. @file: / @field: / @get:

어노테이션을 붙일 정확한 위치를 지정한다. 프로퍼티 하나가 필드, getter, setter, 생성자 매개변수로 나뉘기 때문에 필요하다.

~~~kotlin
@field:NotNull val name: String
~~~

자세히: 어노테이션 만들기, 붙이는 위치, @OptIn

## 86. context(...)

호출하는 쪽의 문맥에 있어야 하는 값을 선언하는 컨텍스트 매개변수. 매번 인자로 넘기지 않아도 컴파일러가 찾아 준다.

~~~kotlin
context(log: Logger) fun save() { log.info("저장") }
~~~

자세히: 컨텍스트 매개변수: context(...)

## 87. (val a, val b) / [a, b]

Kotlin 2.5의 구조 분해. 소괄호 안에 val을 쓰면 프로퍼티 이름으로, 대괄호는 위치로 꺼낸다. val (a, b)는 기본 설정에서 위치 기준이다.

~~~kotlin
(val name, val mail = email) = user
~~~

자세히: 이름 기반 구조 분해와 반환값 검사 (Kotlin 2.5)

## 88. expect / actual

Kotlin Multiplatform에서 공통 코드가 요구하는 선언(expect)과 플랫폼별 구현(actual)을 짝짓는다. Android 전용 코드에는 나오지 않는다.

~~~kotlin
expect fun platformName(): String
~~~

## 89. external

구현이 Kotlin 밖에 있다는 표시. JVM에서는 JNI로 연결한 C/C++ 함수로, Java의 native에 해당한다.

~~~kotlin
external fun decode(data: ByteArray): Int
~~~

## 90. dynamic

타입 검사를 하지 않는 타입. Kotlin/JS에서만 쓸 수 있고 Android(JVM)에서는 컴파일되지 않는다.

~~~kotlin
val obj: dynamic = js("{}")
~~~
