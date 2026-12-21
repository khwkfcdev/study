# 16강. Flow, StateFlow, SharedFlow

> 시간에 따라 전달되는 데이터를 UI 상태로 안전하게 연결합니다.

[목차](../CURRICULUM.md) · [학습실 안내](../README.md)

## 1. Flow와 collect

### 문법 해부

~~~kotlin
flow { emit(value) } · collect · map · filter · flowOn
~~~

### 왜 그렇게 동작할까?

Flow는 여러 값을 순차적으로 비동기 전달하는 스트림 타입이다. flow 빌더로 만든 일반 Flow는 cold하다: collector가 collect할 때 블록이 실행된다. emit은 값을 보내고 collect는 값을 받는 suspend 함수다. map, filter는 스트림 중간 연산이고 flowOn은 앞쪽 upstream 실행 컨텍스트를 바꾼다.

### Kotlin 예제

~~~kotlin
fun numbers(): Flow<Int> = flow {
    emit(1)
    delay(100)
    emit(2)
}
viewModelScope.launch {
    numbers().map { it * 10 }.collect {
        println(it)
    }
}
~~~

### Java 비교 (개념 또는 실무 대응 예시)

~~~java
// Java에서는 RxJava Observable 같은 라이브러리로
// 유사한 스트림 처리 가능 (동일 API는 아님).
Observable.just(1, 2).map(n -> n * 10)
    .subscribe(System.out::println);
~~~

### 실행 순서와 내부 동작

1. flow 객체 선언만으로는 emit 실행하지 않음
2. collect가 upstream 시작
3. emit 1을 map에서 10으로 변환
4. delay 후 2를 발행해 20 처리
5. collector 취소에 따라 수집 중단

<details>
<summary>코드 속 기호와 키워드 (9개)</summary>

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

- **+, -, *, /, %**: 덧셈·뺄셈·곱셈·나눗셈·나머지. Int끼리 나누면 정수 몫을 얻는다.
  ~~~kotlin
  n % 2 == 0
  ~~~

- **fun**: 함수를 선언한다. 매개변수 이름과 타입, 반환 타입을 지정할 수 있다.
  ~~~kotlin
  fun sum(a: Int): Int = a + 1
  ~~~

- **it**: 람다 인자가 하나이고 이름이 생략되면 자동 제공되는 인자 이름이다.
  ~~~kotlin
  list.map { it * 2 }
  ~~~

- **<>**: 제네릭 타입 매개변수 또는 실제 타입 인자를 표시한다.
  ~~~kotlin
  List<String>
  ~~~

</details>

### 주의할 점

flow 빌더에서 다른 컨텍스트로 임의 전환해 emit하면 컨텍스트 규약을 위반할 수 있다. flowOn을 사용한다.

### Android 실무

Room에서 제공하는 Flow<List<Entity>>를 화면 모델로 변환한다.

### 이해도 확인

cold Flow 빌더가 일반적으로 실행되는 시점은?

- A. 선언하는 순간
- B. collect할 때
- C. 항상 애플리케이션 시작 시

<details><summary>정답과 해설</summary>

**정답: B. collect할 때**

collector가 수집을 시작할 때 upstream이 실행된다.

</details>

## 2. StateFlow, SharedFlow, 생명주기

### 문법 해부

~~~kotlin
MutableStateFlow · asStateFlow() · value · update · SharedFlow
~~~

### 왜 그렇게 동작할까?

StateFlow는 초기값을 갖는 hot 상태 스트림이며 새로운 구독자에게 최신 상태를 전달한다. MutableStateFlow는 값을 변경할 수 있다. asStateFlow()로 읽기 전용 계약을 노출한다. SharedFlow는 여러 구독자에게 이벤트를 공유하며 replay와 buffer 설정에 따라 전달 동작이 달라진다.

### Kotlin 예제

~~~kotlin
private val _count = MutableStateFlow(0)
val count = _count.asStateFlow()
fun increment() {
    _count.update { current -> current + 1 }
}
// Compose 화면 내부
val value by vm.count.collectAsStateWithLifecycle()
~~~

### Java 비교 (개념 또는 실무 대응 예시)

~~~java
// 개념적으로 LiveData를 사용하는 Java ViewModel
MutableLiveData<Integer> count = new MutableLiveData<>(0);
LiveData<Integer> getCount() { return count; }
~~~

### 실행 순서와 내부 동작

1. 초기값 0 저장
2. UI는 읽기 전용 Flow 구독
3. update가 현재 값에서 새 값 원자적으로 계산
4. 같은 값은 StateFlow 동등성 비교에 의해 합쳐질 수 있음
5. lifecycle-aware 수집은 화면 생명주기와 연결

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

- **+, -, *, /, %**: 덧셈·뺄셈·곱셈·나눗셈·나머지. Int끼리 나누면 정수 몫을 얻는다.
  ~~~kotlin
  n % 2 == 0
  ~~~

- **->**: when 분기에서 조건과 실행을 구분하고 람다에서 매개변수와 본문 또는 함수 타입의 반환 타입을 구분한다.
  ~~~kotlin
  { n -> n * 2 }
  ~~~

- **fun**: 함수를 선언한다. 매개변수 이름과 타입, 반환 타입을 지정할 수 있다.
  ~~~kotlin
  fun sum(a: Int): Int = a + 1
  ~~~

- **// / /* */**: 한 줄 주석과 블록 주석. 설명 텍스트는 실행되지 않는다.
  ~~~kotlin
  // 설명
  ~~~

- **by**: 프로퍼티 접근이나 인터페이스 구현을 다른 객체에 위임한다.
  ~~~kotlin
  val x by lazy { 10 }
  ~~~

</details>

### 주의할 점

SharedFlow를 무조건 일회성 이벤트로 쓰면 구독자가 없을 때 유실될 수 있다. 이벤트 전달 정책을 정의한다. StateFlow는 모든 중간 상태를 보장하는 큐가 아니다.

### Android 실무

ViewModel의 UiState를 노출하고 화면이 활성 상태일 때 수집한다.

### 이해도 확인

StateFlow를 새로 구독하면 기본적으로 무엇을 받나?

- A. 최신 상태
- B. 모든 과거 상태
- C. 값이 없음

<details><summary>정답과 해설</summary>

**정답: A. 최신 상태**

StateFlow는 현재 값이 있는 상태 스트림이다.

</details>

## 종합 코딩 실습

MutableStateFlow<UiState>를 비공개로 만들고 외부에 StateFlow만 노출하세요.

<details><summary>예시 답안</summary>

~~~kotlin
private val _state = MutableStateFlow<UiState>(UiState.Loading)
val state = _state.asStateFlow()
fun update(value: UiState) {
    _state.value = value
}
~~~

</details>

## 기술 면접 정리

cold Flow, StateFlow, SharedFlow의 시작 시점, replay와 최신 상태 차이를 설명하세요.

---

> 예제는 문법과 구조를 설명하는 발췌 코드일 수 있습니다. Android 예제는 적절한 Gradle 의존성, import, 클래스와 실행 환경이 필요합니다. 모든 코드가 개별 컴파일 검증된 것은 아닙니다.
