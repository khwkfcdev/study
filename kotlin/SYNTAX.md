# Kotlin 기호와 키워드 사전

## 1. val

읽기 전용 변수 선언. 초기화한 참조를 재대입할 수 없다.

~~~kotlin
val n = 10
~~~

## 2. var

재대입 가능한 변수 또는 프로퍼티 선언. 값이 바뀔 수 있다.

~~~kotlin
var n = 10
~~~

## 3. :

변수·매개변수·반환 타입을 명시하거나 상위 타입과 타입 상한을 지정한다.

~~~kotlin
val n: Int = 10
~~~

## 4. =

초기화·대입 또는 표현식 본문에 쓰인다. == 비교 연산자와 다르다.

~~~kotlin
fun sum() = 1 + 2
~~~

## 5. ()

함수 호출 인자 목록·매개변수 목록 또는 연산 그룹을 표현한다.

~~~kotlin
println(10)
~~~

## 6. {}

블록, 람다, 클래스 본문 등의 범위를 표시한다. 모든 블록이 마지막 표현식을 반환하는 것은 아니다.

~~~kotlin
if (ok) { 1 } else { 0 }
~~~

## 7. ;

같은 줄에 여러 문을 구분할 때 사용할 수 있다. 보통 줄바꿈으로 생략 가능하다.

~~~kotlin
val a = 1; val b = 2
~~~

## 8. .

객체의 멤버나 확장 함수 접근, 패키지 경로 구분 등에 사용한다.

~~~kotlin
name.length
~~~

## 9. ?

타입 바로 뒤의 ?는 null이 허용됨을 의미한다.

~~~kotlin
String?
~~~

## 10. ?.

Safe Call. 수신 값이 null이면 멤버 접근 대신 null을 반환한다.

~~~kotlin
name?.length
~~~

## 11. ?:

Elvis. 왼쪽이 null일 때만 오른쪽 표현식을 평가한다.

~~~kotlin
name ?: "Unknown"
~~~

## 12. !!

Non-null Assertion. 실제 값이 null이면 NullPointerException이 발생한다.

~~~kotlin
name!!.length
~~~

## 13. is / !is

런타임 타입을 검사한다. !is는 해당 타입이 아님을 확인한다.

~~~kotlin
value is String
~~~

## 14. as / as?

as는 타입 캐스트, as?는 실패했을 때 null을 반환하는 안전 캐스트다.

~~~kotlin
obj as? String
~~~

## 15. == / !=

구조적 동등성 비교 또는 그 부정이다. 참조의 equals() 호출에 해당하는 의미다.

~~~kotlin
a == b
~~~

## 16. ===

참조 동일성 비교. ==는 값의 동등성을 비교한다.

~~~kotlin
a === b
~~~

## 17. && / || / !

논리 AND, OR, NOT. &&와 ||는 필요한 경우에만 오른쪽을 평가한다.

~~~kotlin
age > 0 && active
~~~

## 18. >, <, >=, <=

값의 크기 관계를 평가해 Boolean을 생성한다.

~~~kotlin
a > b
~~~

## 19. +, -, *, /, %

덧셈·뺄셈·곱셈·나눗셈·나머지. Int끼리 나누면 정수 몫을 얻는다.

~~~kotlin
n % 2 == 0
~~~

## 20. += / ++

복합 대입 및 1 증가 연산. var 값에 다시 대입하며 값의 타입에 따라 operator 규약을 사용한다. 증가 연산은 원자성을 보장하지 않는다.

~~~kotlin
count++
~~~

## 21. .. / ..< / until

정수 범위 생성. ..은 끝 포함, ..<와 until은 끝 제외다.

~~~kotlin
0 until 10
~~~

## 22. in / !in

범위·컬렉션 포함 검사 또는 for의 순회 구문. !in은 포함되지 않음을 검사한다.

~~~kotlin
3 in 1..5
~~~

## 23. downTo / step

내림차순 진행과 양의 증감 간격을 지정한다.

~~~kotlin
5 downTo 1 step 2
~~~

## 24. ->

when 분기에서 조건과 실행을 구분하고 람다에서 매개변수와 본문 또는 함수 타입의 반환 타입을 구분한다.

~~~kotlin
{ n -> n * 2 }
~~~

## 25. return / return@label

함수를 종료하여 값을 반환하거나 지정한 라벨의 람다 실행을 종료한다.

~~~kotlin
return@forEach
~~~

## 26. @label / break@label

@는 라벨 문법에도 사용된다. 라벨이 붙은 반복문 또는 람다로 제어 흐름의 대상을 명확히 한다.

~~~kotlin
outer@ for (...) { break@outer }
~~~

## 27. fun

함수를 선언한다. 매개변수 이름과 타입, 반환 타입을 지정할 수 있다.

~~~kotlin
fun sum(a: Int): Int = a + 1
~~~

## 28. it

람다 인자가 하나이고 이름이 생략되면 자동 제공되는 인자 이름이다.

~~~kotlin
list.map { it * 2 }
~~~

## 29. this / super

this는 현재 수신 객체, super는 상위 타입의 구현을 가리킨다.

~~~kotlin
this.name
~~~

## 30. ::

함수·프로퍼티·클래스 참조 문법이다. 클래스 리터럴 T::class는 KClass를 제공한다.

~~~kotlin
list.map(::twice)
~~~

## 31. <>

제네릭 타입 매개변수 또는 실제 타입 인자를 표시한다.

~~~kotlin
List<String>
~~~

## 32. * (spread / projection)

가변 인자 호출의 *array는 배열을 펼치고 타입 인자 List<*>의 *는 모르는 타입을 안전하게 투영한다.

~~~kotlin
sum(*nums)
~~~

## 33. []

인덱스 접근·대입. operator get/set 규약이 구현된 객체에 사용할 수 있다.

~~~kotlin
names[0]
~~~

## 34. (a, b)

구조 분해 선언은 component1(), component2() 등을 호출해 여러 값을 별도 변수로 꺼낸다.

~~~kotlin
val (index, item) = pair
~~~

## 35. $ / ${...}

문자열 템플릿. 변수 또는 표현식의 값을 문자열에 삽입한다.

~~~kotlin
"이름: $name"
~~~

## 36. """

Raw String의 경계. 줄바꿈·역슬래시를 그대로 보존하며 템플릿은 동작한다.

~~~kotlin
"""\d+"""
~~~

## 37. // / /* */

한 줄 주석과 블록 주석. 설명 텍스트는 실행되지 않는다.

~~~kotlin
// 설명
~~~

## 38. @Annotation

컴파일러 또는 프레임워크가 이용하는 메타데이터. 어노테이션마다 효과가 다르다.

~~~kotlin
@Composable
~~~

## 39. by

프로퍼티 접근이나 인터페이스 구현을 다른 객체에 위임한다.

~~~kotlin
val x by lazy { 10 }
~~~

## 40. _

구조 분해 또는 람다에서 사용하지 않는 값의 이름을 생략하는 표기다.

~~~kotlin
{ _, old, new -> ... }
~~~

## 41. object

싱글턴 선언 또는 익명 객체 표현식을 만드는 키워드다.

~~~kotlin
object Session
~~~

## 42. open / override

상속·재정의를 허용하거나 상위 멤버를 재정의함을 명시한다.

~~~kotlin
override fun load()
~~~

## 43. data / sealed / enum

데이터 클래스, 제한된 타입 계층, 고정 상수 집합을 정의하는 키워드다.

~~~kotlin
sealed interface UiState
~~~

## 44. suspend

일시 중단 가능한 함수. 스레드의 자동 변경이나 새 코루틴 생성을 의미하지 않는다.

~~~kotlin
suspend fun load()
~~~

## 45. operator

정해진 연산자 규약의 이름을 가진 함수를 연산자 문법으로 호출할 수 있게 한다.

~~~kotlin
operator fun invoke()
~~~

## 46. const

컴파일 시간 상수에 붙이며 기본 타입이나 문자열 값 등 조건을 만족해야 한다.

~~~kotlin
const val VERSION = 1
~~~

## 47. vararg

0개 이상의 가변 개수 인자를 받는 매개변수를 선언한다.

~~~kotlin
fun total(vararg nums: Int)
~~~

## 48. Unit

의미 있는 반환값이 없는 함수의 결과 타입. 유일한 Unit 객체가 존재한다.

~~~kotlin
fun log(): Unit
~~~

## 49. Nothing

정상 반환이 가능한 값이 없는 타입. throw 및 종료되는 흐름의 타입으로 사용된다.

~~~kotlin
fun fail(): Nothing
~~~

## 50. T.() -> R

수신 객체 지정 함수 타입. 이 타입의 람다 안에서는 this가 T다.

~~~kotlin
block: StringBuilder.() -> Unit
~~~

## 51. fun interface

추상 메서드가 하나인 인터페이스. 람다로 구현 객체를 만들 수 있다(SAM 변환).

~~~kotlin
fun interface Validator { fun check(s: String): Boolean }
~~~

## 52. inner

바깥 클래스의 인스턴스를 참조하는 내부 클래스. 없으면 Java의 static 중첩 클래스와 같다.

~~~kotlin
inner class Inner
~~~

## 53. value class

값 하나를 감싸 타입 안전성을 주는 클래스. 가능한 곳에서는 내부 값으로 대체된다.

~~~kotlin
@JvmInline value class UserId(val value: String)
~~~

## 54. inline / reified

inline은 호출 지점에 본문을 복사한다. reified는 inline 함수에서 타입 인자를 실행 중에도 쓸 수 있게 한다.

~~~kotlin
inline fun <reified T> isType(v: Any) = v is T
~~~

## 55. where

타입 매개변수에 제약을 둘 이상 걸 때 쓴다.

~~~kotlin
fun <T> f(x: T) where T : CharSequence, T : Comparable<T>
~~~

## 56. lateinit

non-null var의 초기화를 나중으로 미룬다. 초기화 전에 읽으면 예외가 난다.

~~~kotlin
lateinit var title: String
~~~

## 57. typealias

기존 타입에 다른 이름을 붙인다. 새 타입을 만들지는 않는다.

~~~kotlin
typealias Handler = (Int) -> Unit
~~~
