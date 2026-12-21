# 18강. MVVM, UDF, Clean Architecture

> ViewModel과 데이터 계층을 연결하는 실전 설계를 이해합니다.

[목차](../CURRICULUM.md) · [학습실 안내](../README.md)

## 1. ViewModel과 단방향 데이터 흐름

### 문법 해부

~~~kotlin
UiState · ViewModel · StateFlow · Event
~~~

### 왜 그렇게 동작할까?

UI는 상태를 읽고 사용자의 이벤트를 보낸다. ViewModel은 이벤트를 처리하고 상태를 갱신한다. Repository는 데이터 획득의 계약을 추상화한다. UDF는 단방향 흐름인 상태 아래로, 이벤트 위로의 구조다. 화면 책임을 분리하면 테스트와 수명 관리가 쉬워진다.

### Kotlin 예제

~~~kotlin
class ProfileViewModel(
    private val repository: UserRepository
) : ViewModel() {
    private val _state = MutableStateFlow<UiState>(UiState.Loading)
    val state = _state.asStateFlow()
    fun load() = viewModelScope.launch {
        _state.value = UiState.Loading
        _state.value = repository.loadState()
    }
}
~~~

### Java 비교 (개념 또는 실무 대응 예시)

~~~java
// View 기반 Java MVVM
class ProfileViewModel extends ViewModel {
    private final MutableLiveData<UiState> state =
        new MutableLiveData<>();
    LiveData<UiState> getState() { return state; }
}
~~~

### 실행 순서와 내부 동작

1. UI가 load 이벤트 전달
2. ViewModel이 로딩 상태를 저장
3. Repository가 데이터/오류 상태 제공
4. 읽기 전용 StateFlow로 UI 렌더링
5. ViewModel의 수명에 따라 작업 취소

<details>
<summary>코드 속 기호와 키워드 (8개)</summary>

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

ViewModel에 Activity/Fragment View 참조를 보관하지 않는다. ViewModel도 프로세스 종료 후 자동으로 모든 데이터를 복원하지 않는다.

### Android 실무

카메라 사진 목록 앱에서 항목 loading/success/error 상태를 ViewModel로 관리한다.

### 이해도 확인

UI에서 MutableStateFlow를 직접 바꾸도록 노출하는 것이 좋은가?

- A. 예
- B. 일반적으로 아니오

<details><summary>정답과 해설</summary>

**정답: B. 일반적으로 아니오**

이벤트를 ViewModel로 전달하고 상태 변경을 한 곳에서 관리한다.

</details>

## 2. Repository, UseCase, 의존성 주입

### 문법 해부

~~~kotlin
interface · constructor injection · DTO · Entity · Domain Model
~~~

### 왜 그렇게 동작할까?

Repository는 데이터 소스의 상세 구현을 호출자와 분리한다. UseCase는 독립적인 비즈니스 로직이 필요할 때 정의한다. DTO는 전송 구조, Entity는 저장 구조, Domain Model은 도메인 표현이다. 생성자 주입은 필요한 의존성을 생성자 매개변수로 받아 준비된 객체를 사용하는 방식이다.

### Kotlin 예제

~~~kotlin
interface PhotoRepository {
    suspend fun list(): List<Photo>
}
class GetPhotos(
    private val repository: PhotoRepository
) {
    suspend operator fun invoke() = repository.list()
}
class FakePhotoRepository : PhotoRepository {
    override suspend fun list(): List<Photo> = emptyList()
}
~~~

### Java 비교 (개념 또는 실무 대응 예시)

~~~java
interface PhotoRepository {
    List<Photo> list(); // 여기서는 동기식 예시
}
class GetPhotos {
    private final PhotoRepository repository;
    GetPhotos(PhotoRepository repo) { repository = repo; }
    List<Photo> execute() { return repository.list(); }
}
~~~

### 실행 순서와 내부 동작

1. 계약이 실제 데이터 소스를 감춤
2. 생성자에서 Repository를 전달
3. operator fun invoke는 객체를 함수처럼 호출하는 규약
4. 테스트에서 Fake를 대신 주입

<details>
<summary>코드 속 기호와 키워드 (11개)</summary>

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

- **fun**: 함수를 선언한다. 매개변수 이름과 타입, 반환 타입을 지정할 수 있다.
  ~~~kotlin
  fun sum(a: Int): Int = a + 1
  ~~~

- **<>**: 제네릭 타입 매개변수 또는 실제 타입 인자를 표시한다.
  ~~~kotlin
  List<String>
  ~~~

- **open / override**: 상속·재정의를 허용하거나 상위 멤버를 재정의함을 명시한다.
  ~~~kotlin
  override fun load()
  ~~~

- **suspend**: 일시 중단 가능한 함수. 스레드의 자동 변경이나 새 코루틴 생성을 의미하지 않는다.
  ~~~kotlin
  suspend fun load()
  ~~~

- **operator**: 정해진 연산자 규약의 이름을 가진 함수를 연산자 문법으로 호출할 수 있게 한다.
  ~~~kotlin
  operator fun invoke()
  ~~~

</details>

### 주의할 점

모든 프로젝트에 UseCase와 멀티모듈이 필요한 것은 아니다. 복잡성과 테스트 필요성에 맞게 분리한다.

### Android 실무

네트워크에서 받은 사진 DTO를 Domain Photo로 변환해 UI에서 사용한다.

### 이해도 확인

생성자 주입의 장점은?

- A. 객체가 의존성을 직접 생성
- B. 테스트용 구현 교체 가능
- C. 모든 API가 정적 메서드가 됨

<details><summary>정답과 해설</summary>

**정답: B. 테스트용 구현 교체 가능**

의존 객체를 외부에서 전달하므로 구현을 바꾸기 쉽다.

</details>

## 종합 코딩 실습

사진 목록의 UiState, Repository 계약, Fake Repository, ViewModel 간 데이터 흐름을 설계하세요.

<details><summary>예시 답안</summary>

~~~kotlin
interface PhotoRepository {
    suspend fun list(): List<Photo>
}
class FakePhotoRepository : PhotoRepository {
    override suspend fun list() = emptyList<Photo>()
}
// ViewModel: repository.list() 호출 후 UiState.Success로 변경
~~~

</details>

## 기술 면접 정리

MVVM과 UDF는 동일한 개념이 아니다. 역할 분리와 데이터 흐름의 원칙을 각각 설명하세요.

---

> 예제는 문법과 구조를 설명하는 발췌 코드일 수 있습니다. Android 예제는 적절한 Gradle 의존성, import, 클래스와 실행 환경이 필요합니다. 모든 코드가 개별 컴파일 검증된 것은 아닙니다.
