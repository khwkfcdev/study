# 17강. Compose와 상태 관리

> 선언형 UI의 핵심 문법부터 상태 호이스팅까지.

[목차](../CURRICULUM.md) · [학습실 안내](../README.md)

## 1. @Composable, remember, mutableStateOf

### 문법 해부

~~~kotlin
@Composable · remember { mutableStateOf(...) } · by · recomposition
~~~

### 왜 그렇게 동작할까?

@Composable은 Compose 컴파일러가 특별하게 처리하는 함수 어노테이션이다. 선언형 UI는 현재 상태에 맞는 UI를 기술한다. remember는 Composition 안에서 값을 기억하고 mutableStateOf는 Compose가 관찰 가능한 상태를 만든다. by는 프로퍼티 위임으로 .value 접근을 간소화한다. 관찰된 값이 바뀌면 영향받는 Composable의 재구성이 예약된다.

### Kotlin 예제

~~~kotlin
@Composable
fun Counter() {
    var count by remember { mutableStateOf(0) }
    Button(onClick = { count++ }) {
        Text("Count: $count")
    }
}
~~~

### Java 비교 (개념 또는 실무 대응 예시)

~~~java
// 기존 View 기반 Java
int count = 0;
button.setOnClickListener(v -> {
    count++;
    label.setText("Count: " + count);
});
~~~

### 실행 순서와 내부 동작

1. Composable이 상태를 읽음
2. remember가 Composition에 값 보존
3. 클릭 람다가 상태를 수정
4. Compose가 변경을 관찰하고 UI 재구성
5. 필요한 Group을 갱신

<details>
<summary>코드 속 기호와 키워드 (10개)</summary>

- **var**: 재대입 가능한 변수 또는 프로퍼티 선언. 값이 바뀔 수 있다.
  ~~~kotlin
  var n = 10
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

- **+= / ++**: 복합 대입 및 1 증가 연산. var 값에 다시 대입하며 값의 타입에 따라 operator 규약을 사용한다. 증가 연산은 원자성을 보장하지 않는다.
  ~~~kotlin
  count++
  ~~~

- **.. / ..< / until**: 정수 범위 생성. ..은 끝 포함, ..<와 until은 끝 제외다.
  ~~~kotlin
  0 until 10
  ~~~

- **fun**: 함수를 선언한다. 매개변수 이름과 타입, 반환 타입을 지정할 수 있다.
  ~~~kotlin
  fun sum(a: Int): Int = a + 1
  ~~~

- **$ / ${...}**: 문자열 템플릿. 변수 또는 표현식의 값을 문자열에 삽입한다.
  ~~~kotlin
  "이름: $name"
  ~~~

- **@Annotation**: 컴파일러 또는 프레임워크가 이용하는 메타데이터. 어노테이션마다 효과가 다르다.
  ~~~kotlin
  @Composable
  ~~~

- **by**: 프로퍼티 접근이나 인터페이스 구현을 다른 객체에 위임한다.
  ~~~kotlin
  val x by lazy { 10 }
  ~~~

</details>

### 주의할 점

일반 var만 변경하면 Compose가 자동 관찰하지 않는다. remember는 프로세스 종료 또는 Composition 제거를 버티는 저장소가 아니다. import getValue/setValue 필요.

### Android 실무

카운터, 입력폼, 접힘 여부 등 화면 내부 일시적 상태를 다룬다.

### 이해도 확인

remember만 사용한 값이 프로세스 종료 뒤 반드시 보존되나?

- A. 예
- B. 아니오

<details><summary>정답과 해설</summary>

**정답: B. 아니오**

remember는 Composition 수명 내에서 값을 기억한다.

</details>

## 2. 상태 호이스팅, Modifier, LazyColumn

### 문법 해부

~~~kotlin
state · onEvent · Modifier · LazyColumn · items
~~~

### 왜 그렇게 동작할까?

상태 호이스팅은 상태와 이벤트를 상위로 올려 하위 UI를 제어 가능한 함수로 만드는 방식이다. Modifier는 레이아웃, 그리기, 터치 동작 등을 연결하는 객체이며 호출 순서가 의미를 가진다. LazyColumn은 필요한 항목을 지연 구성하는 목록 컴포넌트다.

### Kotlin 예제

~~~kotlin
@Composable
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
}
~~~

### Java 비교 (개념 또는 실무 대응 예시)

~~~java
// View 시스템: RecyclerView + Adapter
// onBindViewHolder에서 값 바인딩과 클릭 리스너 설정
holder.label.setText(name);
holder.itemView.setOnClickListener(v -> onSelect(name));
~~~

### 실행 순서와 내부 동작

1. 부모가 이름 목록과 선택 콜백 전달
2. LazyColumn이 필요한 항목 구성
3. items 람다에 각 name 전달
4. Modifier 순서대로 클릭 영역과 여백 적용
5. 클릭하면 상위 콜백 실행

<details>
<summary>코드 속 기호와 키워드 (10개)</summary>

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

- **->**: when 분기에서 조건과 실행을 구분하고 람다에서 매개변수와 본문 또는 함수 타입의 반환 타입을 구분한다.
  ~~~kotlin
  { n -> n * 2 }
  ~~~

- **fun**: 함수를 선언한다. 매개변수 이름과 타입, 반환 타입을 지정할 수 있다.
  ~~~kotlin
  fun sum(a: Int): Int = a + 1
  ~~~

- **<>**: 제네릭 타입 매개변수 또는 실제 타입 인자를 표시한다.
  ~~~kotlin
  List<String>
  ~~~

- **@Annotation**: 컴파일러 또는 프레임워크가 이용하는 메타데이터. 어노테이션마다 효과가 다르다.
  ~~~kotlin
  @Composable
  ~~~

- **Unit**: 의미 있는 반환값이 없는 함수의 결과 타입. 유일한 Unit 객체가 존재한다.
  ~~~kotlin
  fun log(): Unit
  ~~~

</details>

### 주의할 점

상태를 무조건 모든 Composable에 저장하지 않는다. 변경 가능한 목록을 직접 수정하면 관찰되지 않을 수 있다. 안정적 key와 상태 소유권을 고려한다.

### Android 실무

사진 가이드 목록에서 항목 선택 이벤트만 ViewModel에 전달한다.

### 이해도 확인

상태 호이스팅의 장점은?

- A. 재사용 및 테스트 용이
- B. 항상 객체 생성 증가
- C. UI가 상태를 가질 수 없게 됨

<details><summary>정답과 해설</summary>

**정답: A. 재사용 및 테스트 용이**

데이터와 이벤트를 분리해 하위 UI를 제어하고 재사용하기 쉽다.

</details>

## 종합 코딩 실습

상태 없는 NameList를 작성하고 선택 이벤트를 부모에 전달하도록 구성하세요.

<details><summary>예시 답안</summary>

~~~kotlin
@Composable
fun NameList(names: List<String>, onSelect: (String) -> Unit) {
    LazyColumn {
        items(names) { name ->
            Text(name, modifier = Modifier.clickable { onSelect(name) })
        }
    }
}
~~~

</details>

## 기술 면접 정리

Compose 재구성은 전체 Activity를 새로 생성한다는 뜻인가? 아니다. 관찰 상태의 변경에 따른 구성 갱신이다.

---

> 예제는 문법과 구조를 설명하는 발췌 코드일 수 있습니다. Android 예제는 적절한 Gradle 의존성, import, 클래스와 실행 환경이 필요합니다. 모든 코드가 개별 컴파일 검증된 것은 아닙니다.
