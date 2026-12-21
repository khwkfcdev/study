# 02강. Null Safety와 형변환

> null 가능 타입을 이해하고 NPE를 컴파일 단계에서 줄입니다.

[목차](../CURRICULUM.md) · [학습실 안내](../README.md)

## 1. Nullable 타입과 Safe Call

### 문법 해부

~~~kotlin
String? · ?. · ?: · !!
~~~

### 왜 그렇게 동작할까?

타입 뒤 ?는 null을 저장할 수 있는 타입이라는 뜻이다. ?.는 왼쪽 값이 null이면 호출하지 않고 null을 반환한다. ?:는 왼쪽이 null이면 오른쪽 값을 평가한다. !!는 null이 아님을 강제하며 실제 null이면 NPE를 던진다.

### Kotlin 예제

~~~kotlin
fun length(name: String?): Int {
    val n = name?.length ?: 0
    return n
}
val title: String? = null
// title!!.length // 런타임 NPE
println(length(title)) // 0
~~~

### Java 비교 (개념 또는 실무 대응 예시)

~~~java
int length(String name) {
    return name != null ? name.length() : 0;
}
~~~

### 실행 순서와 내부 동작

1. String? 타입은 null 가능
2. name?.length 결과는 Int? 
3. ?: 0이 null을 0으로 대체
4. 함수 반환 타입은 Int

<details>
<summary>코드 속 기호와 키워드 (12개)</summary>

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

- **{}**: 블록, 람다, 클래스 본문 등의 범위를 표시한다. 모든 블록이 마지막 표현식을 반환하는 것은 아니다.
  ~~~kotlin
  if (ok) { 1 } else { 0 }
  ~~~

- **?**: 타입 바로 뒤의 ?는 null이 허용됨을 의미한다.
  ~~~kotlin
  String?
  ~~~

- **?.**: Safe Call. 수신 값이 null이면 멤버 접근 대신 null을 반환한다.
  ~~~kotlin
  name?.length
  ~~~

- **?:**: Elvis. 왼쪽이 null일 때만 오른쪽 표현식을 평가한다.
  ~~~kotlin
  name ?: "Unknown"
  ~~~

- **!!**: Non-null Assertion. 실제 값이 null이면 NullPointerException이 발생한다.
  ~~~kotlin
  name!!.length
  ~~~

- **return / return@label**: 함수를 종료하여 값을 반환하거나 지정한 라벨의 람다 실행을 종료한다.
  ~~~kotlin
  return@forEach
  ~~~

- **fun**: 함수를 선언한다. 매개변수 이름과 타입, 반환 타입을 지정할 수 있다.
  ~~~kotlin
  fun sum(a: Int): Int = a + 1
  ~~~

- **// / /* */**: 한 줄 주석과 블록 주석. 설명 텍스트는 실행되지 않는다.
  ~~~kotlin
  // 설명
  ~~~

</details>

### 주의할 점

빈 문자열은 null이 아니다. !!은 null을 해결하는 것이 아니라 오류를 런타임으로 미룬다.

### Android 실무

Fragment의 activity?.finish()나 intent.getStringExtra("id") ?: return에 활용한다.

### 이해도 확인

null인 name에 name?.length ?: 5 를 적용하면?

- A. null
- B. 0
- C. 5
- D. NPE

<details><summary>정답과 해설</summary>

**정답: C. 5**

safe call은 null을 반환하고 Elvis 오른쪽의 5가 선택된다.

</details>

## 2. Smart Cast와 as?

### 문법 해부

~~~kotlin
is · !is · as · as? · Any · Any?
~~~

### 왜 그렇게 동작할까?

Any는 Kotlin 비널 타입의 최상위 타입이고 Any?는 null도 허용한다. is는 런타임 타입을 확인한다. 조건이 확인되고 참조가 안정적이면 컴파일러가 해당 영역에서 타입을 좁히는 Smart Cast를 수행한다. as는 강제 캐스트, as?는 실패 시 null을 반환하는 안전 캐스트다.

### Kotlin 예제

~~~kotlin
fun size(value: Any?): Int {
    if (value is String) {
        return value.length
    }
    val text = value as? String
    return text?.length ?: 0
}
~~~

### Java 비교 (개념 또는 실무 대응 예시)

~~~java
int size(Object value) {
    if (value instanceof String) {
        return ((String) value).length();
    }
    return 0;
}
~~~

### 실행 순서와 내부 동작

1. is String으로 타입을 검사
2. 조건이 참인 영역에서 String으로 취급
3. as? 실패 시 null
4. Elvis로 기본값 선택

<details>
<summary>코드 속 기호와 키워드 (14개)</summary>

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

- **{}**: 블록, 람다, 클래스 본문 등의 범위를 표시한다. 모든 블록이 마지막 표현식을 반환하는 것은 아니다.
  ~~~kotlin
  if (ok) { 1 } else { 0 }
  ~~~

- **.**: 객체의 멤버나 확장 함수 접근, 패키지 경로 구분 등에 사용한다.
  ~~~kotlin
  name.length
  ~~~

- **?**: 타입 바로 뒤의 ?는 null이 허용됨을 의미한다.
  ~~~kotlin
  String?
  ~~~

- **?.**: Safe Call. 수신 값이 null이면 멤버 접근 대신 null을 반환한다.
  ~~~kotlin
  name?.length
  ~~~

- **?:**: Elvis. 왼쪽이 null일 때만 오른쪽 표현식을 평가한다.
  ~~~kotlin
  name ?: "Unknown"
  ~~~

- **is / !is**: 런타임 타입을 검사한다. !is는 해당 타입이 아님을 확인한다.
  ~~~kotlin
  value is String
  ~~~

- **as / as?**: as는 타입 캐스트, as?는 실패했을 때 null을 반환하는 안전 캐스트다.
  ~~~kotlin
  obj as? String
  ~~~

- **&& / || / !**: 논리 AND, OR, NOT. &&와 ||는 필요한 경우에만 오른쪽을 평가한다.
  ~~~kotlin
  age > 0 && active
  ~~~

- **return / return@label**: 함수를 종료하여 값을 반환하거나 지정한 라벨의 람다 실행을 종료한다.
  ~~~kotlin
  return@forEach
  ~~~

- **fun**: 함수를 선언한다. 매개변수 이름과 타입, 반환 타입을 지정할 수 있다.
  ~~~kotlin
  fun sum(a: Int): Int = a + 1
  ~~~

</details>

### 주의할 점

변경 가능한 멤버 var나 커스텀 getter는 Smart Cast하기 어려울 수 있다. 지역 val로 복사하거나 ?.를 사용한다.

### Android 실무

(view as? TextView)?.text = "안녕" 처럼 View 타입이 맞을 때만 업데이트한다.

### 이해도 확인

val x: Any = 42; val s = x as? String의 결과는?

- A. "42"
- B. null
- C. ClassCastException

<details><summary>정답과 해설</summary>

**정답: B. null**

as?는 변환 함수가 아니라 캐스트이며 실패하면 null이다.

</details>

## 3. 조기 반환과 Platform Type

### 문법 해부

~~~kotlin
?: return · ?: throw · String! · List<String?>?
~~~

### 왜 그렇게 동작할까?

Elvis 오른쪽은 값뿐 아니라 return 또는 throw도 가능하다. return은 바깥 함수를 종료한다. Java의 null 정보가 불분명한 참조 타입은 Kotlin에서 Platform Type으로 취급되며 IDE가 String! 형태로 보여줄 수 있다. 제네릭에서 ? 위치는 컬렉션 자체 또는 요소의 null 허용을 결정한다.

### Kotlin 예제

~~~kotlin
fun show(input: String?) {
    val text = input ?: return
    println(text.length)
}
val items: List<String?>? = listOf("A", null)
val safe: List<String> = items?.filterNotNull() ?: emptyList()
~~~

### Java 비교 (개념 또는 실무 대응 예시)

~~~java
void show(String input) {
    if (input == null) return;
    System.out.println(input.length());
}
~~~

### 실행 순서와 내부 동작

1. input이 null이면 함수 종료
2. 그 이후 text는 String
3. List<String?>?는 리스트와 요소 둘 다 null 가능
4. filterNotNull()이 null 요소 제거

<details>
<summary>코드 속 기호와 키워드 (12개)</summary>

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

- **{}**: 블록, 람다, 클래스 본문 등의 범위를 표시한다. 모든 블록이 마지막 표현식을 반환하는 것은 아니다.
  ~~~kotlin
  if (ok) { 1 } else { 0 }
  ~~~

- **.**: 객체의 멤버나 확장 함수 접근, 패키지 경로 구분 등에 사용한다.
  ~~~kotlin
  name.length
  ~~~

- **?**: 타입 바로 뒤의 ?는 null이 허용됨을 의미한다.
  ~~~kotlin
  String?
  ~~~

- **?.**: Safe Call. 수신 값이 null이면 멤버 접근 대신 null을 반환한다.
  ~~~kotlin
  name?.length
  ~~~

- **?:**: Elvis. 왼쪽이 null일 때만 오른쪽 표현식을 평가한다.
  ~~~kotlin
  name ?: "Unknown"
  ~~~

- **return / return@label**: 함수를 종료하여 값을 반환하거나 지정한 라벨의 람다 실행을 종료한다.
  ~~~kotlin
  return@forEach
  ~~~

- **fun**: 함수를 선언한다. 매개변수 이름과 타입, 반환 타입을 지정할 수 있다.
  ~~~kotlin
  fun sum(a: Int): Int = a + 1
  ~~~

- **<>**: 제네릭 타입 매개변수 또는 실제 타입 인자를 표시한다.
  ~~~kotlin
  List<String>
  ~~~

</details>

### 주의할 점

Java에서 오는 Platform Type은 명시적으로 Nullable 타입에 받거나 라이브러리의 null 어노테이션을 확인한다.

### Android 실무

Java 레거시 SDK의 getName() 반환값을 String?에 담아 안전하게 사용한다.

### 이해도 확인

List<String?>에서 ?가 의미하는 것은?

- A. 리스트 자체가 null 가능
- B. 요소가 null 가능
- C. 둘 다 불가

<details><summary>정답과 해설</summary>

**정답: B. 요소가 null 가능**

타입 인자 String?에 붙었으므로 요소가 nullable이다.

</details>

## 종합 코딩 실습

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

## 기술 면접 정리

Kotlin에서도 NPE가 발생할 수 있는 이유? !!, Java 상호운용, 초기화 중 접근 등이 대표적이다.

---

> 예제는 문법과 구조를 설명하는 발췌 코드일 수 있습니다. Android 예제는 적절한 Gradle 의존성, import, 클래스와 실행 환경이 필요합니다. 모든 코드가 개별 컴파일 검증된 것은 아닙니다.
