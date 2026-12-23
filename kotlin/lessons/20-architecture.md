# 20강. MVVM, UDF, 상태 설계

> ViewModel, Repository, UiState가 어떻게 연결되는지와 오류를 화면 상태로 바꾸는 방법을 다룹니다.

[목차](../CURRICULUM.md) · [학습실 안내](../README.md)

## 1. ViewModel과 단방향 데이터 흐름

**한 줄 요약:** Activity가 직접 데이터를 가져와 뷰를 고치던 구조를 '상태는 아래로, 이벤트는 위로' 한 방향으로 정리한다. 화면은 UiState 하나만 보고 그린다.

~~~text
UiState · ViewModel · StateFlow · Event
~~~

### Java

~~~java
// View 기반 Java MVVM
class ProfileViewModel extends ViewModel {
    private final MutableLiveData<UiState> state =
        new MutableLiveData<>();
    LiveData<UiState> getState() { return state; }
}
~~~

### Kotlin

~~~kotlin
data class ProfileUiState(
    val isLoading: Boolean = false,
    val user: User? = null,
    val errorMessage: String? = null
)

class ProfileViewModel(
    private val repository: UserRepository
) : ViewModel() {
    private val _uiState = MutableStateFlow(ProfileUiState(isLoading = true))
    val uiState: StateFlow<ProfileUiState> = _uiState.asStateFlow()

    init { load() }

    fun load() {                                  // 화면 이벤트(재시도 버튼 등)
        viewModelScope.launch {
            _uiState.update { it.copy(isLoading = true, errorMessage = null) }
            try {
                val user = repository.getUser()   // suspend 함수
                _uiState.update { it.copy(isLoading = false, user = user) }
            } catch (e: IOException) {            // 연결 실패
                _uiState.update { it.copy(isLoading = false, errorMessage = "네트워크 오류") }
            } catch (e: HttpException) {          // Retrofit의 4xx, 5xx
                _uiState.update { it.copy(isLoading = false, errorMessage = "서버 오류") }
            }
        }
    }
}
~~~

### 코드 따라가기

1. 화면이 uiState를 수집해 그대로 그림
2. 재시도 같은 이벤트는 viewModel.load() 호출로 올라감
3. ViewModel이 Repository를 호출하고 결과를 새 UiState로 반영
4. update와 copy로 필요한 필드만 바꾼 새 객체를 생성
5. 화면을 나가면 viewModelScope가 취소되어 요청이 정리됨

### 개념 정리

UI는 상태를 읽고 사용자의 이벤트를 보낸다. ViewModel은 이벤트를 처리하고 상태를 갱신한다. Repository는 데이터 획득의 계약을 추상화한다. UDF는 단방향 흐름인 상태 아래로, 이벤트 위로의 구조다. 화면 책임을 분리하면 테스트와 수명 관리가 쉬워진다.

#### 계층과 책임

| 계층 | 구성 요소 | 책임 |
| --- | --- | --- |
| UI | Composable, Fragment | 상태를 그리고 사용자 동작을 전달한다 |
| ViewModel | `StateFlow<UiState>`와 이벤트 함수 | 화면 로직을 처리하고 상태를 보관한다 |
| Domain(선택) | UseCase | 여러 화면이 함께 쓰는 규칙 |
| Data | Repository, DataSource(Room, Retrofit) | 데이터 출처를 조정하고 캐시한다 |

- 의존은 한 방향이다: UI → ViewModel → (UseCase) → Repository. 아래 계층은 위 계층을 모른다.

#### 단방향 데이터 흐름 한 바퀴

- 화면이 `uiState`를 수집해 그린다.
- 사용자가 동작하면 화면이 ViewModel의 함수를 부른다.
- ViewModel이 Repository를 호출하고 결과로 상태를 갱신한다.
- 새 상태가 방출되어 화면이 다시 그려진다.

#### ViewModel이 하는 것과 하지 않는 것

| 한다 | 하지 않는다 |
| --- | --- |
| `viewModelScope`에서 코루틴을 시작한다 | Activity, Fragment, View, Context를 필드로 갖는다 |
| 읽기 전용 `StateFlow`를 노출한다 | `MutableStateFlow`를 밖에 내보낸다 |
| 일반 함수로 사용자 동작을 받는다 | 화면에 suspend 함수를 노출한다 |
| 의존성을 생성자로 받는다 | 안에서 Repository를 직접 만든다 |

- 문자열 리소스가 필요하면 상태에 리소스 ID(`@StringRes Int`)를 담고 화면에서 문자열로 바꾼다.

#### ViewModel의 수명

- 화면 회전 같은 구성 변경에서는 유지된다.
- 화면이 완전히 끝나면(finish, 백스택에서 제거) `onCleared`가 불리고 `viewModelScope`가 취소된다.
- 프로세스가 종료되면 사라진다. 복원해야 하는 값은 `SavedStateHandle`에 둔다.
- 범위는 Activity, Fragment, Navigation의 백스택 항목 중 하나다.

#### 용어 정리

| 용어 | 뜻 |
| --- | --- |
| MVVM | View, ViewModel, Model로 역할을 나누는 구조 |
| UDF | 상태는 아래로, 이벤트는 위로 흐르게 하는 규칙 |
| MVI | UDF에 더해 사용자 동작을 sealed 타입으로, 상태를 객체 하나로 다루는 방식 |

### 주의할 점

ViewModel에 Activity/Fragment View 참조를 보관하지 않는다. ViewModel도 프로세스 종료 후 자동으로 모든 데이터를 복원하지 않는다.

### Android 실무에서는

카메라 사진 목록 앱에서 항목 loading/success/error 상태를 ViewModel로 관리한다.

### 직접 써 보기

~~~kotlin
data class ProfileUiState(
    val isLoading: Boolean = false,
    val user: User? = null,
    val errorMessage: String? = null
)

class ProfileViewModel(
    private val repository: UserRepository
) : ViewModel() {
    private val _uiState = ____(ProfileUiState(isLoading = true))
    val uiState: StateFlow<ProfileUiState> = _uiState.____()

    init { load() }

    fun load() {
        ____.launch {
            _uiState.update { it.copy(isLoading = true, errorMessage = null) }
            try {
                val user = repository.getUser()
                _uiState.update { it.copy(isLoading = false, user = user) }
            } catch (e: IOException) {
                _uiState.update { it.copy(isLoading = false, errorMessage = "네트워크 오류") }
            } catch (e: ____) {
                _uiState.update { it.copy(isLoading = false, errorMessage = "서버 오류") }
            }
        }
    }
}
~~~

<details><summary>빈칸 정답</summary>

1. `MutableStateFlow`
2. `asStateFlow`
3. `viewModelScope`
4. `HttpException`

</details>

### 확인 문제

**문제 1.** UI에서 MutableStateFlow를 직접 바꾸도록 노출하는 것이 좋은가?

- 예
- 일반적으로 아니오
- Compose 화면이면 항상 그렇게 해야 한다

<details><summary>정답과 해설</summary>

**일반적으로 아니오**

이벤트를 ViewModel로 전달하고 상태 변경을 한 곳에서 관리한다.

</details>

**문제 2.** ViewModel이 Activity나 View 참조를 필드로 가지면 안 되는 이유는?

- ViewModel이 화면보다 오래 살아서
- Activity가 ViewModel보다 오래 살아서
- ViewModel은 메인 스레드에서 쓸 수 없다

<details><summary>정답과 해설</summary>

**ViewModel이 화면보다 오래 살아서**

회전하면 Activity는 새로 만들어지지만 ViewModel은 유지된다. 옛 Activity를 붙잡고 있으면 메모리에서 해제되지 않는다.

</details>

## 2. Repository, UseCase, 의존성 주입

**한 줄 요약:** 클래스 안에서 new Repository()를 직접 하지 않고 생성자로 받는다. 그래야 테스트에서 Fake로 바꿔 끼울 수 있다.

~~~text
interface · constructor injection · DTO · Entity · Domain Model
~~~

### Java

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

### Kotlin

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

### 코드 따라가기

1. 계약이 실제 데이터 소스를 감춤
2. 생성자에서 Repository를 전달
3. operator fun invoke는 객체를 함수처럼 호출하는 규약
4. 테스트에서 Fake를 대신 주입

### 개념 정리

Repository는 데이터 소스의 상세 구현을 호출자와 분리한다. UseCase는 독립적인 비즈니스 로직이 필요할 때 정의한다. DTO는 전송 구조, Entity는 저장 구조, Domain Model은 도메인 표현이다. 생성자 주입은 필요한 의존성을 생성자 매개변수로 받아 준비된 객체를 사용하는 방식이다.

#### 모델의 종류

| 모델 | 계층 | 모양 | 예 |
| --- | --- | --- | --- |
| DTO | 네트워크 | 서버 JSON 그대로. nullable이 많다 | `PhotoDto(val img_url: String?)` |
| Entity | DB | 테이블 그대로 | `@Entity PhotoEntity` |
| Domain 모델 | 앱 전체 | 로직과 화면이 쓰기 좋은 모양. non-null | `Photo` |
| UI 모델(선택) | 화면 | 표시용으로 가공한 값 | `PhotoUi(val priceText: String)` |

- 변환은 확장 함수로 둔다: `fun PhotoDto.toDomain() = Photo(id = id, url = img_url.orEmpty())`
- 서버 필드 이름이 바뀌어도 고칠 곳이 변환 함수 하나로 한정된다.

#### Repository의 역할

- 데이터가 네트워크에서 오는지 DB에서 오는지 캐시에서 오는지를 감춘다.
- 어느 스레드에서 불러도 안전하게 만든다.
- API 형태: 한 번 조회는 `suspend fun`, 계속 관찰은 `Flow` 반환.
- 인터페이스, 실제 구현(`...Impl`), 테스트용 Fake의 세 벌로 둔다.

#### UseCase를 만드는 경우

| 만든다 | 만들지 않는다 |
| --- | --- |
| 여러 ViewModel이 같은 로직을 쓴다 | `repository.get()`을 그대로 넘기기만 한다 |
| 여러 Repository를 조합한다 | 화면이 하나뿐이고 로직이 단순하다 |
| ViewModel이 너무 커졌다 | – |

- 이름은 동사로 시작한다(`GetPhotosUseCase`). `operator fun invoke`로 정의해 `getPhotos()`처럼 부른다.

#### 의존성을 넘기는 방법

| 방법 | 코드 | 비고 |
| --- | --- | --- |
| 생성자 주입 | `class PhotoViewModel(private val repo: PhotoRepository)` | 기본. 테스트에서 Fake를 넘기기 쉽다 |
| 필드 주입 | `@Inject lateinit var analytics: Analytics` | Activity, Fragment처럼 생성자를 쓸 수 없는 곳 |
| 서비스 로케이터 | `ServiceLocator.repo` | 의존 관계가 숨는다. 테스트가 어렵다 |
| DI 프레임워크 | Hilt, Koin | 생성과 수명 관리를 맡긴다 |

### 주의할 점

모든 프로젝트에 UseCase와 멀티모듈이 필요한 것은 아니다. 복잡성과 테스트 필요성에 맞게 분리한다.

### Android 실무에서는

네트워크에서 받은 사진 DTO를 Domain Photo로 변환해 UI에서 사용한다.

### 직접 써 보기

~~~kotlin
____ PhotoRepository {
    suspend fun list(): List<Photo>
}
class GetPhotos(
    private val repository: PhotoRepository
) {
    suspend ____() = repository.list()
}
class FakePhotoRepository : ____ {
    override suspend fun list(): List<Photo> = emptyList()
}
~~~

<details><summary>빈칸 정답</summary>

1. `interface`
2. `operator fun invoke`
3. `PhotoRepository`

</details>

### 확인 문제

**문제 1.** 생성자 주입의 장점은?

- 객체가 의존성을 직접 생성
- 테스트용 구현 교체 가능
- 모든 API가 정적 메서드가 됨

<details><summary>정답과 해설</summary>

**테스트용 구현 교체 가능**

의존 객체를 외부에서 전달하므로 구현을 바꾸기 쉽다.

</details>

**문제 2.** class GetPhotos { suspend operator fun invoke() = ... } 의 인스턴스 getPhotos를 호출하는 코드는?

- getPhotos()
- getPhotos.execute()
- invoke getPhotos

<details><summary>정답과 해설</summary>

**getPhotos()**

operator fun invoke가 있으면 객체를 함수처럼 괄호로 호출한다.

</details>

## 3. UiState 설계와 오류 매핑

**한 줄 요약:** 화면 상태의 모양은 '동시에 참일 수 있는가'로 정한다. 서로 배타적이면 sealed, 겹칠 수 있으면(목록을 보여 주면서 새로고침 중) data class 하나다. 예외는 Repository 경계에서 결과 값으로 바꾼다.

~~~text
sealed interface UiState · data class UiState(items, isRefreshing, userMessage) · Result<T> · fold · update { it.copy(...) }
~~~

### Java

~~~java
// 콜백 두 개로 성공과 실패를 나누고 뷰를 직접 조작하던 구조
api.getPhotos().enqueue(new Callback<List<PhotoDto>>() {
    @Override public void onResponse(Call<List<PhotoDto>> c, Response<List<PhotoDto>> r) {
        progress.setVisibility(View.GONE);
        adapter.submit(r.body());
    }
    @Override public void onFailure(Call<List<PhotoDto>> c, Throwable t) {
        progress.setVisibility(View.GONE);
        Toast.makeText(ctx, "실패", Toast.LENGTH_SHORT).show();
    }
});
~~~

### Kotlin

~~~kotlin
// 1) 겹칠 수 있는 상태 → data class
data class PhotoListUiState(
    val photos: List<Photo> = emptyList(),
    val isRefreshing: Boolean = false,
    val userMessage: String? = null        // 표시한 뒤 비우는 일회성 메시지
)

// 2) Repository: 예외를 결과 값으로
class PhotoRepository(private val api: PhotoApi, private val dao: PhotoDao) {
    suspend fun refresh(): Result<Unit> = try {
        dao.replaceAll(api.getPhotos().map { it.toEntity() })
        Result.success(Unit)
    } catch (e: CancellationException) {
        throw e                            // 취소는 그대로 전달
    } catch (e: IOException) {             // 연결 실패, 타임아웃
        Result.failure(e)
    } catch (e: HttpException) {           // 4xx, 5xx 응답. IOException이 아니다
        Result.failure(e)
    }
}

// 3) ViewModel: 결과를 상태로
class PhotoListViewModel(private val repository: PhotoRepository) : ViewModel() {
    private val _uiState = MutableStateFlow(PhotoListUiState())
    val uiState = _uiState.asStateFlow()

    fun refresh() = viewModelScope.launch {
        _uiState.update { it.copy(isRefreshing = true) }
        val message = repository.refresh().fold(
            onSuccess = { null },
            onFailure = { "새로고침에 실패했습니다. 연결을 확인하세요." }
        )
        _uiState.update { it.copy(isRefreshing = false, userMessage = message) }
    }

    fun messageShown() = _uiState.update { it.copy(userMessage = null) }
}
~~~

### 코드 따라가기

1. refresh 이벤트가 isRefreshing을 true로 바꿔 인디케이터를 표시
2. Repository가 네트워크 예외를 Result.failure로 바꿔 반환
3. fold가 성공이면 null, 실패면 안내 문구를 선택
4. 한 번의 update로 새로고침 종료와 메시지를 함께 반영
5. 화면이 스낵바를 띄운 뒤 messageShown()으로 메시지를 비움

### 개념 정리

로딩, 성공, 실패가 한 번에 하나만 가능하면 sealed 타입이 불가능한 조합(로딩이면서 실패)을 컴파일 단계에서 없앤다. 반면 기존 목록을 보여 주면서 당겨서 새로고침 중이거나 목록 위에 오류 스낵바를 띄우는 화면은 여러 값이 동시에 유효하므로 data class의 필드로 두는 편이 맞다. 예외를 ViewModel까지 그대로 올리면 화면 계층이 Retrofit과 Room의 예외 타입을 알아야 한다. Repository에서 Result나 전용 오류 타입으로 바꿔 올리면 ViewModel은 fold로 상태만 만들면 된다.

#### 상태의 모양 고르기

| 화면의 성격 | 모델 | 이유 |
| --- | --- | --- |
| 로딩, 결과, 실패 중 한 번에 하나 | sealed interface | 있을 수 없는 조합이 타입으로 막힌다 |
| 내용, 새로고침, 메시지가 동시에 | data class | 필드가 서로 독립이다 |
| 구역마다 따로 로딩하는 큰 화면 | data class 안에 구역별 sealed 타입 | 두 방식을 섞는다 |

~~~kotlin
data class HomeUiState(
    val feed: FeedState = FeedState.Loading,
    val isRefreshing: Boolean = false,
    val userMessage: String? = null
)
sealed interface FeedState {
    data object Loading : FeedState
    data class Ready(val items: List<Item>) : FeedState
    data object Empty : FeedState
    data class Failed(val canRetry: Boolean) : FeedState
}
~~~

#### UiState를 만드는 규칙

- 모든 프로퍼티는 val, 컬렉션은 읽기 전용 List다. 바꿀 때는 `copy`로 새 객체를 만든다.
- 화면이 그대로 그릴 수 있는 값을 담는다. 정렬, 필터, 포맷은 ViewModel에서 끝낸다.
- 다른 필드에서 계산되는 값은 계산 프로퍼티로 둔다: `val isEmpty get() = items.isEmpty() && !isLoading`
- 화면 하나에 StateFlow 하나로 노출한다. 여러 개로 나누면 서로 맞지 않는 순간이 화면에 그려진다.

#### 오류가 바뀌어 가는 과정

| 계층 | 받는 것 | 내보내는 것 |
| --- | --- | --- |
| DataSource | – | HttpException, IOException, SQLiteException |
| Repository | 위 예외 | `Result` 또는 앱이 정의한 오류 타입 |
| ViewModel | 오류 타입 | UiState의 오류 정보(메시지 리소스 ID, 재시도 가능 여부) |
| 화면 | UiState | 스낵바, 오류 화면, 재시도 버튼 |

#### 오류 분류의 예

| 종류 | 화면의 대응 |
| --- | --- |
| 네트워크 연결 없음 | 안내와 재시도 버튼 |
| 서버 오류(5xx) | 안내와 재시도 버튼 |
| 인증 만료(401) | 로그인 화면으로 |
| 입력 검증 실패 | 해당 입력란에 표시 |
| 알 수 없는 오류 | 로그를 남기고 일반 안내 |

### 주의할 점

isLoading, isError, isEmpty 같은 Boolean을 여러 개 두면 서로 모순되는 조합이 생긴다. Retrofit의 HttpException은 IOException의 하위 타입이 아니라서 IOException만 잡으면 404나 500 응답에서 앱이 종료된다. 배타적인 것은 sealed 타입이나 enum 하나로 합친다. 예외 메시지(e.message)를 그대로 사용자에게 보여 주지 않고 사용자용 문구로 바꾼다.

### Android 실무에서는

목록 화면은 data class, 로그인이나 결제처럼 단계가 분명한 화면은 sealed 타입이 잘 맞는다. Room Flow가 목록을 공급하고 refresh는 성공과 실패만 알리는 구조가 오프라인 우선 앱의 기본형이다.

### 직접 써 보기

~~~kotlin
data class PhotoListUiState(
    val photos: List<Photo> = emptyList(),
    val isRefreshing: Boolean = false,
    val userMessage: String? = null
)

class PhotoRepository(private val api: PhotoApi, private val dao: PhotoDao) {
    suspend fun refresh(): ____ = try {
        dao.replaceAll(api.getPhotos().map { it.toEntity() })
        Result.success(Unit)
    } catch (e: ____) {
        throw e
    } catch (e: IOException) {
        Result.failure(e)
    } catch (e: HttpException) {
        Result.failure(e)
    }
}

class PhotoListViewModel(private val repository: PhotoRepository) : ViewModel() {
    private val _uiState = MutableStateFlow(PhotoListUiState())
    val uiState = _uiState.asStateFlow()

    fun refresh() = viewModelScope.launch {
        _uiState.update { it.copy(isRefreshing = true) }
        val message = repository.refresh().____(
            onSuccess = { null },
            onFailure = { "새로고침에 실패했습니다. 연결을 확인하세요." }
        )
        _uiState.update { it.copy(isRefreshing = false, userMessage = message) }
    }

    fun messageShown() = _uiState.update { it.____(userMessage = null) }
}
~~~

<details><summary>빈칸 정답</summary>

1. `Result<Unit>`
2. `CancellationException`
3. `fold`
4. `copy`

</details>

### 확인 문제

**문제 1.** 목록을 보여 주면서 동시에 새로고침 인디케이터를 표시하는 화면에 맞는 상태 모델은?

- 필드 여러 개를 가진 data class
- Loading, Success, Error로 나눈 sealed 타입
- Boolean 값 하나

<details><summary>정답과 해설</summary>

**필드 여러 개를 가진 data class**

목록과 새로고침 여부가 동시에 참일 수 있다. 배타적인 sealed 타입으로는 이 조합을 표현할 수 없다.

</details>

**문제 2.** Repository에서 예외를 잡아 Result.failure로 바꿀 때 빠뜨리면 안 되는 것은?

- 취소 예외를 다시 던지기
- 모든 예외를 로그로 출력하기
- finally에서 Result를 반환하기

<details><summary>정답과 해설</summary>

**취소 예외를 다시 던지기**

취소를 실패 결과로 바꿔 버리면 코루틴이 취소되지 않고 계속 진행한다.

</details>

## 종합 실습

사진 목록의 UiState, Repository 계약, Fake Repository, ViewModel 간 데이터 흐름을 설계하세요.

<details><summary>예시 답안</summary>

~~~kotlin
data class Photo(val id: Long, val title: String)

sealed interface PhotoUiState {
    data object Loading : PhotoUiState
    data class Success(val photos: List<Photo>) : PhotoUiState
    data class Error(val message: String) : PhotoUiState
}

interface PhotoRepository {
    suspend fun list(): List<Photo>
}

class FakePhotoRepository(
    private val photos: List<Photo> = emptyList(),
    private val fail: Boolean = false
) : PhotoRepository {
    override suspend fun list(): List<Photo> =
        if (fail) throw IOException("fake 오류") else photos
}

class PhotoViewModel(private val repository: PhotoRepository) : ViewModel() {
    private val _uiState = MutableStateFlow<PhotoUiState>(PhotoUiState.Loading)
    val uiState: StateFlow<PhotoUiState> = _uiState.asStateFlow()

    fun load() = viewModelScope.launch {
        _uiState.value = PhotoUiState.Loading
        _uiState.value = try {
            PhotoUiState.Success(repository.list())
        } catch (e: IOException) {
            PhotoUiState.Error("목록을 불러오지 못했습니다")
        }
    }
}
// 흐름: 화면 → load() → Repository → UiState 갱신 → 화면이 uiState를 수집해 다시 그림
~~~

</details>

## 면접에서 설명해 보기

MVVM과 UDF는 동일한 개념이 아니다. 역할 분리와 데이터 흐름의 원칙을 각각 설명하세요.

---

> fun main이 있는 예제는 Kotlin Playground에서 그대로 실행할 수 있습니다. Android 예제는 발췌 코드이며 Gradle 의존성과 import가 필요합니다.
