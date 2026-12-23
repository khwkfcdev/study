# 23강. 테스트

> Fake를 주입하는 단위 테스트와 코루틴, Flow, ViewModel을 가상 시간으로 검증하는 방법을 다룹니다.

[목차](../CURRICULUM.md) · [학습실 안내](../README.md)

## 1. 단위 테스트와 Fake

**한 줄 요약:** JUnit 사용법은 같다. 달라지는 것은 직접 만든 Fake를 생성자로 주입하는 방식과 테스트 이름을 백틱으로 문장처럼 쓸 수 있다는 점이다.

~~~text
@Test · fun `테스트 이름`() = runTest { } · assertEquals · Fake
~~~

### Java

~~~java
@Test
public void loadPhotos() {
    PhotoRepository fake = new FakePhotoRepository();
    assertEquals(Collections.emptyList(), new GetPhotos(fake).execute());
}
~~~

### Kotlin

~~~kotlin
class FakePhotoRepository(
    private val photos: List<Photo> = emptyList()
) : PhotoRepository {
    var callCount = 0
    override suspend fun list(): List<Photo> {
        callCount++
        return photos
    }
}

class GetPhotosTest {
    @Test
    fun `저장소의 사진 목록을 그대로 반환한다`() = runTest {
        val fake = FakePhotoRepository(listOf(Photo(1, "a.jpg")))
        val getPhotos = GetPhotos(fake)

        val result = getPhotos()            // suspend 함수 호출

        assertEquals(1, result.size)
        assertEquals(1, fake.callCount)
    }
}
~~~

### 코드 따라가기

1. Fake에 테스트용 데이터를 미리 넣어 준비
2. runTest가 suspend 함수를 호출할 수 있는 테스트 코루틴을 제공
3. 테스트 대상을 실행
4. 결과 값과 Fake에 기록된 호출 횟수를 검증

### 개념 정리

단위 테스트는 격리된 함수나 클래스의 행동을 확인한다. @Test는 테스트 러너에게 테스트 메서드를 표시한다. assertEquals는 기대값과 실제 값을 비교한다. runTest는 코루틴 테스트를 위해 테스트 스코프와 가상 시간 지원을 제공한다. Fake는 테스트 목적의 단순한 구현체다.

#### 테스트 종류

| 종류 | 소스 위치 | 실행 환경 | 대상 |
| --- | --- | --- | --- |
| 단위(로컬) 테스트 | `src/test` | JVM. 빠르다 | ViewModel, UseCase, Repository, 변환 함수 |
| 계측 테스트 | `src/androidTest` | 기기나 에뮬레이터 | Room DAO, 화면(Compose, Espresso) |
| Robolectric | `src/test` | JVM에서 Android를 흉내 | Context가 필요한 로직 |

#### 테스트 대역

| 대역 | 정의 | 쓰는 경우 |
| --- | --- | --- |
| Fake | 실제로 동작하는 단순한 구현(메모리에 저장) | 기본 선택 |
| Stub | 정해 둔 값만 돌려준다 | 값만 필요할 때 |
| Mock | 어떤 호출이 있었는지 검증한다(MockK, Mockito) | 호출 자체가 검증 대상일 때 |

- Fake를 먼저 쓰는 이유: 어떤 메서드를 몇 번 불렀는지가 아니라 결과 상태를 검증하게 되어 구현을 고쳐도 테스트가 깨지지 않는다.
- Kotlin 문법(suspend, 기본 인자, object)에는 MockK가 Mockito보다 잘 맞는다.

#### JUnit 4 어노테이션(Android 기본 설정)

| 어노테이션 | 역할 |
| --- | --- |
| `@Test` | 테스트 함수 |
| `@Before`, `@After` | 각 테스트의 앞뒤에 실행 |
| `@get:Rule` | Rule. Kotlin에서는 getter에 붙도록 `@get:`을 써야 한다 |
| `@Ignore` | 건너뛰기 |

#### 단언 함수

| 함수 | 용도 |
| --- | --- |
| `assertEquals(expected, actual)` | 값 비교. 순서가 기대값 먼저다 |
| `assertTrue(조건)`, `assertFalse(조건)` | 조건 |
| `assertNull(x)`, `assertNotNull(x)` | null 여부 |
| `assertFailsWith<E> { }` | 예외 발생 확인(kotlin.test) |
| `assertIs<T>(x)` | 타입 확인(kotlin.test) |

#### 테스트를 쓰는 방식

- 준비 → 실행 → 검증의 세 단락으로 쓴다.
- 테스트 하나는 동작 하나를 검증한다.
- 이름은 백틱으로 감싼 문장으로 쓸 수 있다. 조건과 기대 결과를 적는다. 계측 테스트에서는 minSdk가 30보다 낮으면 이름에 공백을 쓸 수 없다.
- 상태가 data class면 `assertEquals(기대상태, 실제상태)` 한 줄로 전체를 비교한다.

### 주의할 점

runTest는 실제 Dispatcher.IO의 블로킹 작업까지 자동 가상화하지 않는다. 테스트 dispatcher를 주입하고 실행 환경을 맞춘다.

### Android 실무에서는

Repository/UseCase/ViewModel 상태 변화, 실패, 취소 케이스를 검증한다.

### 직접 써 보기

~~~kotlin
class FakePhotoRepository(
    private val photos: List<Photo> = emptyList()
) : PhotoRepository {
    var callCount = 0
    ____ list(): List<Photo> {
        callCount++
        return photos
    }
}

class GetPhotosTest {
    ____
    fun `저장소의 사진 목록을 그대로 반환한다`() = ____ {
        val fake = FakePhotoRepository(listOf(Photo(1, "a.jpg")))
        val getPhotos = GetPhotos(fake)

        val result = getPhotos()

        ____(1, result.size)
        assertEquals(1, fake.callCount)
    }
}
~~~

<details><summary>빈칸 정답</summary>

1. `override suspend fun`
2. `@Test`
3. `runTest`
4. `assertEquals`

</details>

### 확인 문제

**문제 1.** Fake를 생성자 주입하는 주된 이점은?

- 실제 네트워크 없이 테스트
- 실제 기기 필수
- 항상 프로덕션 데이터

<details><summary>정답과 해설</summary>

**실제 네트워크 없이 테스트**

의존성을 격리하여 예측 가능한 테스트를 작성할 수 있다.

</details>

**문제 2.** 테스트 함수 이름을 fun `빈 목록이면 Empty 상태`() 처럼 쓸 수 있게 하는 문법은?

- 백틱으로 감싼 식별자
- 문자열 템플릿
- 어노테이션

<details><summary>정답과 해설</summary>

**백틱으로 감싼 식별자**

백틱 안에는 공백을 포함한 이름을 쓸 수 있다. JVM 테스트 코드에서 테스트 의도를 문장으로 적는 데 쓴다.

</details>

## 2. 코루틴, Flow, ViewModel 테스트

**한 줄 요약:** runTest는 delay를 실제로 기다리지 않고 가상 시간으로 건너뛴다. ViewModel 테스트는 Dispatchers.Main을 테스트용으로 바꾸는 Rule이 먼저 필요하다.

~~~text
runTest { } · StandardTestDispatcher · advanceUntilIdle() · Dispatchers.setMain / resetMain · flow.first() · toList()
~~~

### Java

~~~java
// Java + LiveData 테스트
@Rule public InstantTaskExecutorRule rule = new InstantTaskExecutorRule();

@Test public void loadSuccess() {
    PhotoViewModel vm = new PhotoViewModel(new FakePhotoRepository());
    vm.load();
    assertEquals(State.SUCCESS, vm.getState().getValue());
}
// 비동기 콜백은 CountDownLatch로 기다리거나 Executor를 동기 실행으로 바꿨다.
~~~

### Kotlin

~~~kotlin
// 모든 ViewModel 테스트에서 재사용하는 Rule
class MainDispatcherRule(
    val dispatcher: TestDispatcher = StandardTestDispatcher()
) : TestWatcher() {
    override fun starting(description: Description) = Dispatchers.setMain(dispatcher)
    override fun finished(description: Description) = Dispatchers.resetMain()
}

class PhotoViewModelTest {
    @get:Rule val mainRule = MainDispatcherRule()

    @Test
    fun `load가 성공하면 Success 상태가 된다`() = runTest {
        val viewModel = PhotoViewModel(FakePhotoRepository(listOf(Photo(1, "a"))))

        viewModel.load()
        assertEquals(PhotoUiState.Loading, viewModel.uiState.value)   // 아직 실행 전
        advanceUntilIdle()                                            // 대기 중인 코루틴 실행

        assertEquals(PhotoUiState.Success(listOf(Photo(1, "a"))), viewModel.uiState.value)
    }

    @Test
    fun `delay가 있는 Flow도 바로 끝난다`() = runTest {
        val flow = flow { emit(1); delay(1_000); emit(2) }   // 가상 시간
        assertEquals(listOf(1, 2), flow.toList())
    }
}
~~~

### 코드 따라가기

1. Rule이 테스트 시작 전에 Dispatchers.Main을 테스트 디스패처로 교체
2. load()가 viewModelScope에 코루틴을 등록하지만 아직 실행되지 않음
3. advanceUntilIdle()이 대기 중인 코루틴을 끝까지 실행
4. StateFlow.value로 최종 상태를 검증
5. delay가 있는 Flow도 가상 시간으로 즉시 완료

### 개념 정리

runTest 안의 delay(10_000)은 즉시 끝난다. 테스트 스케줄러가 가상 시계를 관리하기 때문이다. viewModelScope는 Dispatchers.Main을 쓰는데 JVM 단위 테스트에는 Main 루퍼가 없으므로 Dispatchers.setMain으로 테스트 디스패처를 넣어야 한다. StandardTestDispatcher는 코루틴을 바로 실행하지 않고 대기열에 넣어 두므로 advanceUntilIdle()로 실행시킨 뒤 검증한다. UnconfinedTestDispatcher는 바로 실행한다. Flow는 first()나 take(n).toList()로 필요한 만큼만 수집해 검증하고, 값이 나오는 순서를 세밀하게 볼 때는 Turbine 라이브러리를 쓴다.

#### 테스트 도구

| 도구 | 역할 |
| --- | --- |
| `runTest { }` | 테스트용 코루틴. delay를 기다리지 않는다 |
| `StandardTestDispatcher` | 코루틴을 대기열에 넣고 직접 진행시킨다. runTest의 기본 |
| `UnconfinedTestDispatcher` | 코루틴을 바로 실행한다 |
| `advanceUntilIdle()` | 대기 중인 작업을 모두 실행한다 |
| `advanceTimeBy(ms)` | 가상 시간을 그만큼 진행한다 |
| `runCurrent()` | 지금 실행할 수 있는 것만 실행한다 |
| `Dispatchers.setMain(d)`, `resetMain()` | Main을 테스트용으로 바꾸고 되돌린다 |
| `backgroundScope` | 테스트가 끝나면 취소되는 스코프. 끝나지 않는 수집에 쓴다 |
| Turbine의 `flow.test { awaitItem() }` | Flow가 낸 값을 순서대로 검증한다 |

#### StateFlow를 검증하는 방법

| 검증할 것 | 코드 |
| --- | --- |
| 최종 값 | `advanceUntilIdle()` 뒤 `assertEquals(기대값, vm.uiState.value)` |
| 값의 순서 | Turbine: `vm.uiState.test { assertEquals(Loading, awaitItem()); assertEquals(Success, awaitItem()) }` |
| 값의 순서(라이브러리 없이) | `backgroundScope.launch(UnconfinedTestDispatcher(testScheduler)) { vm.uiState.toList(values) }` |

- StateFlow는 최신 값만 유지하므로 Loading 같은 중간 상태를 놓칠 수 있다. 순서를 봐야 하면 수집하면서 검증한다.
- `stateIn(WhileSubscribed)`로 만든 상태는 수집자가 있어야 갱신된다. 테스트에서 `backgroundScope`로 수집을 시작해 둔다.

#### Dispatcher를 주입받는 코드

~~~kotlin
class PhotoRepository(
    private val api: PhotoApi,
    private val io: CoroutineDispatcher = Dispatchers.IO
) {
    suspend fun load() = withContext(io) { api.getPhotos() }
}

// 테스트
val repo = PhotoRepository(fakeApi, StandardTestDispatcher(testScheduler))
~~~

- 테스트 디스패처들은 같은 `testScheduler`를 써야 가상 시간이 함께 움직인다.

#### 자주 만나는 실패

| 증상 | 원인 |
| --- | --- |
| Main dispatcher 초기화 실패 예외 | `Dispatchers.setMain`을 하지 않았다 |
| 테스트가 끝나지 않는다 | 끝나지 않는 Flow를 `collect`나 `toList()`로 수집했다 |
| 상태가 바뀌지 않는다 | `advanceUntilIdle()`을 부르지 않았거나 코드가 실제 `Dispatchers.IO`를 쓴다 |
| 간헐적으로 실패한다 | 실제 시간이나 실제 스레드에 의존한다 |

### 주의할 점

코드 안에서 Dispatchers.IO를 직접 쓰면 테스트에서 바꿀 수 없어 가상 시간이 적용되지 않는다. Dispatcher를 생성자로 주입받고(기본값 Dispatchers.IO) 테스트에서는 테스트 디스패처를 넘긴다. 끝나지 않는 StateFlow를 toList()로 수집하면 테스트가 멈춘다. first()나 take(n)을 쓴다.

### Android 실무에서는

의존성은 kotlinx-coroutines-test다. ViewModel마다 성공, 실패, 빈 목록 세 가지 상태 전환 테스트부터 작성한다.

### 직접 써 보기

~~~kotlin
class MainDispatcherRule(
    val dispatcher: TestDispatcher = StandardTestDispatcher()
) : TestWatcher() {
    override fun starting(description: Description) = Dispatchers.____(dispatcher)
    override fun finished(description: Description) = Dispatchers.____()
}

class PhotoViewModelTest {
    ____ val mainRule = MainDispatcherRule()

    @Test
    fun `load가 성공하면 Success 상태가 된다`() = runTest {
        val viewModel = PhotoViewModel(FakePhotoRepository(listOf(Photo(1, "a"))))

        viewModel.load()
        assertEquals(PhotoUiState.Loading, viewModel.uiState.value)
        ____()

        assertEquals(PhotoUiState.Success(listOf(Photo(1, "a"))), viewModel.uiState.value)
    }

    @Test
    fun `delay가 있는 Flow도 바로 끝난다`() = runTest {
        val flow = flow { emit(1); delay(1_000); emit(2) }
        assertEquals(listOf(1, 2), flow.toList())
    }
}
~~~

<details><summary>빈칸 정답</summary>

1. `setMain`
2. `resetMain`
3. `@get:Rule`
4. `advanceUntilIdle`

</details>

### 확인 문제

**문제 1.** runTest 안에서 delay(60_000)을 호출하면 테스트는?

- 가상 시간으로 바로 진행된다
- 실제로 60초를 기다린다
- 예외가 발생한다

<details><summary>정답과 해설</summary>

**가상 시간으로 바로 진행된다**

runTest의 스케줄러가 시계를 가상으로 돌린다. 그래서 타임아웃이나 debounce 로직도 빠르게 검증할 수 있다.

</details>

**문제 2.** ViewModel 단위 테스트에서 Dispatchers.setMain이 필요한 이유는?

- JVM에는 Android의 Main 루퍼가 없어서
- 여러 테스트를 병렬로 실행하기 위해서
- Room을 메모리 DB로 바꾸기 위해서

<details><summary>정답과 해설</summary>

**JVM에는 Android의 Main 루퍼가 없어서**

Main 디스패처가 없으면 viewModelScope.launch에서 예외가 난다. 테스트용 디스패처로 바꿔 준다.

</details>

**문제 3.** StandardTestDispatcher에서 launch한 코루틴을 실행시키려면?

- advanceUntilIdle()을 호출한다
- Thread.sleep으로 기다린다
- 아무것도 하지 않아도 바로 실행된다

<details><summary>정답과 해설</summary>

**advanceUntilIdle()을 호출한다**

StandardTestDispatcher는 코루틴을 대기열에 넣기만 한다. 스케줄러를 진행시켜야 실행된다.

</details>

## 3. Compose UI 테스트 (심화)

**한 줄 요약:** Espresso의 onView(withId())가 onNodeWithText()로 바뀐다. 화면을 뷰 ID가 아니라 사용자에게 보이는 글자와 의미(semantics)로 찾는다.

~~~text
createComposeRule() · setContent { } · onNodeWithText("저장") · performClick() · assertIsDisplayed() · Modifier.testTag("title")
~~~

### Java

~~~java
// Espresso
onView(withId(R.id.save)).check(matches(not(isEnabled())));
onView(withId(R.id.title)).perform(typeText("제목"));
onView(withId(R.id.save)).perform(click());
~~~

### Kotlin

~~~kotlin
// 테스트 대상: 상태를 인자로 받는 화면
@Composable
fun EditScreen(title: String, onTitleChange: (String) -> Unit, onSave: () -> Unit) {
    Column {
        TextField(title, onTitleChange, Modifier.testTag("title"))
        Button(onClick = onSave, enabled = title.isNotBlank()) { Text("저장") }
    }
}

// androidTest
class EditScreenTest {
    @get:Rule val composeRule = createComposeRule()

    @Test
    fun enables_save_after_typing() {
        var saved = false
        composeRule.setContent {
            var title by remember { mutableStateOf("") }
            EditScreen(title, { title = it }, { saved = true })
        }

        composeRule.onNodeWithText("저장").assertIsNotEnabled()
        composeRule.onNodeWithTag("title").performTextInput("제목")
        composeRule.onNodeWithText("저장").assertIsEnabled().performClick()

        composeRule.runOnIdle { assertTrue(saved) }
    }
}
~~~

### 코드 따라가기

1. createComposeRule이 테스트용 화면을 준비
2. setContent로 상태를 가진 작은 껍데기를 만들어 화면을 띄움
3. 입력 전에는 저장 버튼이 비활성인지 검증
4. testTag로 입력란을 찾아 글자를 입력
5. 활성화된 버튼을 누르고 콜백이 불렸는지 검증

### 개념 정리

Compose에는 뷰 객체도 ID도 없다. 대신 화면의 의미를 담은 semantics 트리가 있고, 테스트와 접근성 서비스가 같은 트리를 읽는다. 테스트 규칙이 화면을 띄우고, onNode로 노드를 찾고, perform으로 동작하고, assert로 검증한다. 각 동작 뒤에는 화면이 안정될 때까지 자동으로 기다린다. 상태를 인자로 받는 화면이면 ViewModel 없이 상태만 넣어 테스트할 수 있다.

#### 테스트의 구성

| 단계 | API |
| --- | --- |
| 준비 | `createComposeRule()`, `setContent { }` |
| 찾기 | `onNodeWithText`, `onNodeWithContentDescription`, `onNodeWithTag`, `onAllNodesWithText` |
| 동작 | `performClick`, `performTextInput`, `performScrollTo`, `performScrollToIndex` |
| 검증 | `assertIsDisplayed`, `assertDoesNotExist`, `assertIsEnabled`, `assertTextEquals` |

- Activity가 필요하면(문자열 리소스, 화면 전환) `createAndroidComposeRule<MainActivity>()`를 쓴다.
- 찾은 노드가 없거나 둘 이상이면 실패한다. 여러 개면 `onAllNodes...`로 찾아 `[0]`으로 고른다.

#### Espresso와 비교

| Espresso | Compose |
| --- | --- |
| `onView(withId(R.id.x))` | `onNodeWithTag("x")` |
| `onView(withText("저장"))` | `onNodeWithText("저장")` |
| `perform(click())` | `performClick()` |
| `perform(typeText("a"))` | `performTextInput("a")` |
| `check(matches(isDisplayed()))` | `assertIsDisplayed()` |
| `check(doesNotExist())` | `assertDoesNotExist()` |
| IdlingResource | 대부분 자동. 필요하면 `waitUntil { }` |

#### 시간과 코루틴

| 도구 | 용도 |
| --- | --- |
| `waitForIdle()` | 재구성과 애니메이션이 끝날 때까지 |
| `waitUntil(timeout) { 조건 }` | 조건이 참이 될 때까지. 비동기 결과 |
| `mainClock.autoAdvance = false` | 애니메이션 중간 상태 검증 |
| `runOnIdle { }` | 안정된 뒤 UI 스레드에서 값 확인 |

- Compose 1.11부터 `androidx.compose.ui.test.junit4.v2`의 규칙이 기본이고 이전 것은 지원 중단됐다. v2는 `StandardTestDispatcher`를 쓰므로 시작한 코루틴이 대기열에 들어간다.

#### 찾지 못할 때

- `composeRule.onRoot().printToLog("TREE")`로 semantics 트리를 출력해 본다.
- 버튼 안의 Text는 버튼과 하나로 합쳐진다. 따로 찾으려면 `useUnmergedTree = true`를 준다.

#### 무엇을 어디서 테스트하나

| 대상 | 종류 |
| --- | --- |
| 상태 계산, 오류 처리 | ViewModel 단위 테스트(JVM) |
| 상태별로 보이는 것, 버튼 활성 여부 | Compose UI 테스트 |
| DAO 쿼리 | 메모리 DB(`Room.inMemoryDatabaseBuilder`)로 계측 테스트 |
| 핵심 흐름 전체 | 몇 개만. 느리고 깨지기 쉽다 |

#### 테스트 파일의 머리 부분 읽기

| 코드 | 의미 |
| --- | --- |
| `@RunWith(AndroidJUnit4::class)` | Android 환경이 필요한 테스트 |
| `@RunWith(RobolectricTestRunner::class)` | 기기 없이 JVM에서 Android를 흉내 내어 실행 |
| `@HiltAndroidTest` + `HiltAndroidRule(this)` | 테스트에서 Hilt 주입 사용. `hiltRule.inject()`로 채운다 |
| `@get:Rule(order = 0)` | 규칙이 여럿일 때 적용 순서 |
| `@Before`, `@After` | 테스트마다 앞뒤로 실행 |
| `assertThat(x).isEqualTo(y)` | Truth 라이브러리의 검증 문장 |

### 주의할 점

testTag만 잔뜩 붙이기보다 보이는 글자나 contentDescription으로 찾는다. 사용자가 못 찾는 화면은 테스트도 못 찾게 된다. Compose 1.11부터는 v2 패키지의 createComposeRule이 기본이고 코루틴이 바로 실행되지 않는다. 직접 시작한 코루틴의 결과는 waitForIdle()이나 waitUntil { } 뒤에 확인한다.

### Android 실무에서는

화면마다 로딩, 빈 목록, 오류, 정상 네 가지 상태를 인자로 넣어 무엇이 보이는지 검증한다. ViewModel의 로직은 JVM 단위 테스트로 따로 검증한다.

### 직접 써 보기

~~~kotlin
@Composable
fun EditScreen(title: String, onTitleChange: (String) -> Unit, onSave: () -> Unit) {
    Column {
        TextField(title, onTitleChange, Modifier.testTag("title"))
        Button(onClick = onSave, enabled = title.isNotBlank()) { Text("저장") }
    }
}

class EditScreenTest {
    @get:Rule val composeRule = ____()

    @Test
    fun enables_save_after_typing() {
        var saved = false
        composeRule.____ {
            var title by remember { mutableStateOf("") }
            EditScreen(title, { title = it }, { saved = true })
        }

        composeRule.____("저장").____()
        composeRule.____("title").____("제목")
        composeRule.onNodeWithText("저장").assertIsEnabled().performClick()

        composeRule.runOnIdle { assertTrue(saved) }
    }
}
~~~

<details><summary>빈칸 정답</summary>

1. `createComposeRule`
2. `setContent`
3. `onNodeWithText`
4. `assertIsNotEnabled`
5. `onNodeWithTag`
6. `performTextInput`

</details>

### 확인 문제

**문제 1.** Compose 테스트에서 화면의 요소를 찾는 기준은?

- semantics 트리의 글자, 설명, 태그
- XML에 선언한 뷰 ID
- Composable 함수의 이름

<details><summary>정답과 해설</summary>

**semantics 트리의 글자, 설명, 태그**

Compose에는 뷰 ID가 없다. 접근성 서비스가 읽는 것과 같은 semantics 정보로 노드를 찾는다.

</details>

**문제 2.** ViewModel 없이 화면만 테스트하기 쉬운 Composable은?

- 상태와 콜백을 인자로 받는 것
- 안에서 hiltViewModel()을 부르는 것
- 전역 object에서 상태를 읽는 것

<details><summary>정답과 해설</summary>

**상태와 콜백을 인자로 받는 것**

상태를 끌어올린 화면은 원하는 상태를 인자로 넣기만 하면 된다. 호이스팅의 이득이 테스트에서 드러난다.

</details>

## 종합 실습

FakePhotoRepository를 주입해 PhotoViewModel의 Loading → Success, Loading → Error 전환을 검증하는 테스트 두 개를 작성하세요.

<details><summary>예시 답안</summary>

~~~kotlin
class PhotoViewModelTest {
    @get:Rule val mainRule = MainDispatcherRule()   // Dispatchers.Main 교체

    @Test
    fun `성공하면 Success 상태가 된다`() = runTest {
        val photos = listOf(Photo(1, "a"))
        val viewModel = PhotoViewModel(FakePhotoRepository(photos))

        viewModel.load()
        advanceUntilIdle()

        assertEquals(PhotoUiState.Success(photos), viewModel.uiState.value)
    }

    @Test
    fun `실패하면 Error 상태가 된다`() = runTest {
        val viewModel = PhotoViewModel(FakePhotoRepository(fail = true))

        viewModel.load()
        advanceUntilIdle()

        assertTrue(viewModel.uiState.value is PhotoUiState.Error)
    }
}
~~~

</details>

## 면접에서 설명해 보기

Fake와 Mock의 차이, runTest의 가상 시간, Dispatcher를 생성자로 주입받아야 하는 이유를 설명하세요.

---

> fun main이 있는 예제는 Kotlin Playground에서 그대로 실행할 수 있습니다. Android 예제는 발췌 코드이며 Gradle 의존성과 import가 필요합니다.
