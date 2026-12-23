# 18강. Flow, StateFlow, SharedFlow

> 시간에 따라 여러 값을 내보내는 Flow를 만들고 변환하고, 화면 상태로 안전하게 연결합니다.

[목차](../CURRICULUM.md) · [학습실 안내](../README.md)

## 1. Flow와 collect

**한 줄 요약:** suspend 함수가 값 하나를 돌려준다면 Flow는 여러 값을 시간에 걸쳐 돌려준다. collect하기 전에는 아무것도 실행되지 않는다(cold).

~~~text
flow { emit(value) } · collect { } · map · filter · first() · toList()
~~~

### Java

~~~java
// Java에서는 RxJava Observable 같은 라이브러리로
// 유사한 스트림 처리 가능 (동일 API는 아님).
Observable.just(1, 2).map(n -> n * 10)
    .subscribe(System.out::println);
~~~

### Kotlin

~~~kotlin
import kotlinx.coroutines.*
import kotlinx.coroutines.flow.*

fun numbers(): Flow<Int> = flow {
    println("flow 시작")
    emit(1)
    delay(100)
    emit(2)
}

fun main() = runBlocking {
    val flow = numbers()            // 아직 아무것도 실행되지 않음
    println("collect 전")
    flow.map { it * 10 }.collect { println(it) }
    println("두 번째 collect")
    flow.collect { println(it) }    // 처음부터 다시 실행
}
~~~

<details><summary>실행 결과</summary>

~~~text
collect 전
flow 시작
10
20
두 번째 collect
flow 시작
1
2
~~~

</details>

### 코드 따라가기

1. numbers() 호출은 Flow 객체만 만듦
2. collect가 호출돼야 flow 블록이 실행됨
3. emit(1)이 map을 거쳐 10으로 수집됨
4. delay 뒤 2를 내보내 20을 출력
5. 다시 collect하면 블록이 처음부터 새로 실행됨

### 개념 정리

Flow는 여러 값을 순차적으로 비동기 전달하는 스트림 타입이다. flow 빌더로 만든 일반 Flow는 cold하다: collector가 collect할 때 블록이 실행된다. emit은 값을 보내고 collect는 값을 받는 suspend 함수다. map, filter는 스트림 중간 연산이고 flowOn은 앞쪽 upstream 실행 컨텍스트를 바꾼다.

#### 비동기 결과를 돌려주는 형태

| 선언 | 값의 개수 | 예 |
| --- | --- | --- |
| `suspend fun load(): T` | 하나 | 네트워크 요청 한 번 |
| `fun observe(): Flow<T>` | 여러 개, 시간에 걸쳐 | DB 변경 관찰, 위치 갱신, 입력 변화 |
| `fun generate(): Sequence<T>` | 여러 개, 동기 | 계산으로 만드는 목록 |

- Flow를 돌려주는 함수는 보통 suspend가 아니다. 멈추는 것은 수집할 때다.

#### Flow를 만드는 방법

| 방법 | 쓰는 경우 |
| --- | --- |
| `flow { emit(x) }` | 일반적인 경우 |
| `flowOf(1, 2, 3)`, `list.asFlow()` | 정해진 값 |
| `callbackFlow { trySend(x); awaitClose { 해제 } }` | 리스너 방식 API를 Flow로 감쌀 때 |
| `MutableStateFlow(초기값)`, `MutableSharedFlow()` | 코드에서 값을 밀어 넣을 때 |
| Room DAO의 `Flow<T>` 반환, DataStore의 `data` | 라이브러리가 제공 |

#### 종단 연산

| 연산 | 동작 |
| --- | --- |
| `collect { }` | 값이 올 때마다 처리 |
| `collectLatest { }` | 새 값이 오면 이전 값의 처리를 취소 |
| `first()`, `firstOrNull()` | 첫 값만 받고 수집을 끝낸다 |
| `toList()` | 전부 모은다. 끝나는 Flow에만 |
| `launchIn(scope)` | 새 코루틴에서 수집을 시작한다 |
| `stateIn(...)`, `shareIn(...)` | hot Flow로 바꾼다 |

#### cold와 hot

| 항목 | cold(`flow { }`) | hot(StateFlow, SharedFlow) |
| --- | --- | --- |
| 실행 시작 | 수집할 때마다 처음부터 | 수집자와 상관없이 존재 |
| 수집자 사이 | 각자 따로 실행 | 같은 값을 공유 |
| 끝 | 블록이 끝나면 완료 | 끝나지 않는다 |

#### 알아 둘 동작

- `emit`은 수집자가 그 값을 처리할 때까지 기다린다. 생산이 소비보다 빨라도 값이 쌓이지 않는다. 쌓아 두려면 `buffer()`, 최신 값만 필요하면 `conflate()`를 쓴다.
- `flow { }` 안에서 `withContext`로 스레드를 바꿔 emit하면 예외가 난다. 실행 스레드는 `flowOn`으로 바꾼다.
- 수집을 멈추려면 수집하는 코루틴을 취소한다.

#### RxJava 대응

| RxJava | 코루틴 |
| --- | --- |
| `Observable`, `Flowable` | `Flow` |
| `Single`, `Completable` | `suspend fun` |
| `subscribe` | `collect` |
| `subscribeOn` | `flowOn` |
| `switchMap` | `flatMapLatest` |
| `BehaviorSubject` | `StateFlow` |
| `PublishSubject` | `SharedFlow` |
| `Disposable` | `Job` |

### 주의할 점

flow 빌더에서 다른 컨텍스트로 임의 전환해 emit하면 컨텍스트 규약을 위반할 수 있다. flowOn을 사용한다.

### Android 실무에서는

Room에서 제공하는 Flow<List<Entity>>를 화면 모델로 변환한다.

### 직접 써 보기

~~~kotlin
import kotlinx.coroutines.*
import kotlinx.coroutines.flow.*

fun numbers(): ____ = ____ {
    println("flow 시작")
    ____(1)
    delay(100)
    emit(2)
}

fun main() = runBlocking {
    val flow = numbers()
    println("collect 전")
    flow.map { it * 10 }.____ { println(it) }
    println("두 번째 collect")
    flow.collect { println(it) }
}
~~~

<details><summary>빈칸 정답</summary>

1. `Flow<Int>`
2. `flow`
3. `emit`
4. `collect`

</details>

### 확인 문제

**문제 1.** cold Flow 빌더가 일반적으로 실행되는 시점은?

- 선언하는 순간
- collect할 때
- 항상 애플리케이션 시작 시

<details><summary>정답과 해설</summary>

**collect할 때**

collector가 수집을 시작할 때 upstream이 실행된다.

</details>

**문제 2.** 같은 cold Flow를 두 번 collect하면 flow { } 블록은?

- 두 번 실행된다
- 한 번만 실행되고 결과를 공유한다
- 두 번째 collect에서 오류가 난다

<details><summary>정답과 해설</summary>

**두 번 실행된다**

cold Flow는 수집자마다 처음부터 새로 실행된다. 결과를 공유하려면 stateIn이나 shareIn으로 hot Flow로 바꾼다.

</details>

**문제 3.** 출력은?

~~~kotlin
fun main() = runBlocking {
    val f = flow { print("시작 "); emit(1) }
    print("전 ")
    f.collect { print("$it ") }
    f.collect { print("$it ") }
}
~~~

- 전 시작 1 시작 1
- 시작 전 1 1
- 전 시작 1 1

<details><summary>정답과 해설</summary>

**전 시작 1 시작 1**

cold Flow는 collect할 때마다 블록을 처음부터 다시 실행한다.

</details>

## 2. Flow 연산자: 변환, 결합, 오류 처리

**한 줄 요약:** 검색창이 대표 예제다. debounce로 입력이 멈출 때까지 기다리고, flatMapLatest로 이전 요청을 취소하고, catch로 오류를 값으로 바꾼다.

~~~text
onEach · catch { } · flowOn(Dispatchers.IO) · debounce(ms) · distinctUntilChanged() · flatMapLatest { } · combine(a, b) { }
~~~

### Java

~~~java
// RxJava로 같은 흐름을 구성하면
queryChanges
    .debounce(200, TimeUnit.MILLISECONDS)
    .distinctUntilChanged()
    .switchMap(q -> api.search(q).onErrorReturn(e -> "오류"))
    .observeOn(AndroidSchedulers.mainThread())
    .subscribe(this::render);
// Rx 없이 구현하면 Handler.postDelayed와 요청 취소를 직접 관리해야 한다.
~~~

### Kotlin

~~~kotlin
import kotlinx.coroutines.*
import kotlinx.coroutines.flow.*

fun search(query: String): Flow<String> = flow {
    delay(100)                                   // 네트워크 호출이라고 가정
    if (query == "error") throw IllegalStateException("서버 오류")
    emit("'$query' 결과")
}

@OptIn(FlowPreview::class, ExperimentalCoroutinesApi::class)
fun main() = runBlocking {
    val typing = flow {                          // 사용자의 입력 흐름
        emit("k"); delay(50)
        emit("ko"); delay(50)
        emit("kot"); delay(500)                  // 입력이 멈춤
        emit("error"); delay(500)
    }
    typing
        .debounce(200)                           // 200ms 동안 조용할 때만 통과
        .distinctUntilChanged()
        .flatMapLatest { query ->                // 새 검색어가 오면 이전 검색 취소
            search(query).catch { emit("오류: ${it.message}") }
        }
        .collect { println(it) }

    val name = flowOf("Kim")
    val unread = flowOf(1, 2, 3).onEach { delay(50) }
    combine(name, unread) { n, count -> "$n: 안 읽음 $count" }
        .collect { println(it) }
}
~~~

<details><summary>실행 결과</summary>

~~~text
'kot' 결과
오류: 서버 오류
Kim: 안 읽음 1
Kim: 안 읽음 2
Kim: 안 읽음 3
~~~

</details>

### 코드 따라가기

1. "k"와 "ko"는 200ms 안에 다음 입력이 와서 버려짐
2. "kot" 뒤에 입력이 멈춰 debounce를 통과
3. flatMapLatest가 search("kot")를 수집해 결과를 내보냄
4. "error" 검색은 예외가 나지만 안쪽 catch가 문자열로 바꿔 흐름이 끊기지 않음
5. combine은 두 Flow의 최신 값 조합을 내보냄

### 개념 정리

중간 연산자는 새 Flow를 돌려줄 뿐 실행하지 않는다. catch는 자기보다 위쪽(upstream)에서 난 예외만 잡고, 대신 값을 emit할 수 있다. flowOn은 자기 위쪽의 실행 컨텍스트만 바꾸며 collect는 호출한 쪽 컨텍스트에서 실행된다. debounce는 지정한 시간 동안 새 값이 없을 때만 마지막 값을 통과시킨다. flatMapLatest는 새 값이 오면 진행 중이던 안쪽 Flow를 취소하고 새로 시작한다. combine은 여러 Flow의 최신 값을 묶어 어느 한쪽이 바뀔 때마다 결과를 낸다.

#### 중간 연산자 지도

| 범주 | 연산자 |
| --- | --- |
| 변환 | `map`, `mapNotNull`, `transform { emit(x) }`, `scan`(누적 값을 계속 방출) |
| 선택 | `filter`, `filterNotNull`, `take(n)`, `drop(n)`, `distinctUntilChanged()` |
| 시간 | `debounce(ms)`, `sample(ms)` |
| 결합 | `combine(a, b) { }`, `a.zip(b) { }`, `merge(a, b)` |
| 펼치기 | `flatMapLatest`, `flatMapConcat`, `flatMapMerge` |
| 부수 작업 | `onStart { }`, `onEach { }`, `onCompletion { }` |
| 오류 | `catch { }`, `retry(n)`, `retryWhen { cause, attempt -> }` |
| 실행 제어 | `flowOn(dispatcher)`, `buffer()`, `conflate()` |

#### 위치가 뜻을 정하는 연산자

~~~kotlin
repository.observePhotos()             // IO에서 실행
    .map { it.toUi() }                 // IO에서 실행
    .flowOn(Dispatchers.IO)            // 여기 위쪽까지가 IO
    .onStart { emit(UiState.Loading) } // 첫 값 전에 Loading
    .catch { emit(UiState.Error) }     // 위쪽에서 난 예외를 값으로
    .collect { render(it) }            // 수집한 쪽(Main)에서 실행
~~~

- `flowOn`은 자기 위쪽에만 적용된다.
- `catch`는 자기 위쪽에서 난 예외만 잡는다. collect 블록 안의 예외는 잡지 못한다.

#### combine과 zip

| 항목 | `combine` | `zip` |
| --- | --- | --- |
| 값을 내는 때 | 어느 한쪽이 새 값을 낼 때마다 양쪽의 최신 값으로 | 양쪽에서 하나씩 짝이 맞을 때 |
| 쓰는 곳 | 여러 상태를 합쳐 화면 상태 하나로 | 순서대로 대응하는 두 흐름 |

#### flatMap 고르기

| 연산자 | 새 값이 왔을 때 진행 중이던 안쪽 Flow | 쓰는 곳 |
| --- | --- | --- |
| `flatMapLatest` | 취소한다 | 검색어 → 결과, 선택한 ID → 상세 |
| `flatMapConcat` | 끝날 때까지 기다린 뒤 다음 | 순서가 지켜져야 하는 처리 |
| `flatMapMerge` | 함께 실행한다 | 서로 무관한 병렬 작업 |

### 주의할 점

catch는 아래쪽(collect 블록)에서 난 예외를 잡지 못한다. catch를 바깥 흐름에 한 번만 붙이면 예외가 난 순간 전체 흐름이 끝난다. 검색처럼 계속 살아 있어야 하는 흐름은 flatMapLatest 안쪽에서 잡는다.

### Android 실무에서는

ViewModel에서 queryFlow.debounce(300).flatMapLatest { repo.search(it) }.stateIn(...) 으로 검색 결과 상태를 만든다. 로그인 상태와 설정 값을 combine으로 묶어 하나의 UiState로 만든다.

### 직접 써 보기

~~~kotlin
import kotlinx.coroutines.*
import kotlinx.coroutines.flow.*

fun search(query: String): Flow<String> = flow {
    delay(100)
    if (query == "error") throw IllegalStateException("서버 오류")
    emit("'$query' 결과")
}

@OptIn(FlowPreview::class, ExperimentalCoroutinesApi::class)
fun main() = runBlocking {
    val typing = flow {
        emit("k"); delay(50)
        emit("ko"); delay(50)
        emit("kot"); delay(500)
        emit("error"); delay(500)
    }
    typing
        .____(200)
        .____()
        .____ { query ->
            search(query).____ { emit("오류: ${it.message}") }
        }
        .collect { println(it) }

    val name = flowOf("Kim")
    val unread = flowOf(1, 2, 3).onEach { delay(50) }
    ____(name, unread) { n, count -> "$n: 안 읽음 $count" }
        .collect { println(it) }
}
~~~

<details><summary>빈칸 정답</summary>

1. `debounce`
2. `distinctUntilChanged`
3. `flatMapLatest`
4. `catch`
5. `combine`

</details>

### 확인 문제

**문제 1.** flatMapLatest에서 이전 요청이 끝나지 않았는데 새 값이 오면?

- 이전 안쪽 Flow를 취소하고 새로 시작한다
- 이전 것이 끝날 때까지 기다린다
- 둘 다 끝까지 실행해 순서대로 내보낸다

<details><summary>정답과 해설</summary>

**이전 안쪽 Flow를 취소하고 새로 시작한다**

Latest라는 이름대로 가장 최근 값에 대한 작업만 남긴다. 검색처럼 이전 결과가 쓸모없어지는 경우에 맞다.

</details>

**문제 2.** flow.map { ... }.catch { ... }.collect { throw X } 에서 collect 안의 예외 X는?

- 잡히지 않고 밖으로 던져진다
- catch가 잡아 흐름이 이어진다
- 무시되고 다음 값을 처리한다

<details><summary>정답과 해설</summary>

**잡히지 않고 밖으로 던져진다**

catch는 자기 위쪽 연산에서 난 예외만 처리한다. 수집 로직은 onEach로 올리고 그 아래에 catch를 둔다.

</details>

**문제 3.** flow { emit(load()) }.flowOn(Dispatchers.IO).collect { render(it) } 에서 render가 실행되는 곳은?

- collect를 호출한 코루틴의 컨텍스트
- Dispatchers.IO
- Dispatchers.Default

<details><summary>정답과 해설</summary>

**collect를 호출한 코루틴의 컨텍스트**

flowOn은 자기 위쪽에만 적용된다. 수집은 collect를 호출한 쪽에서 실행된다.

</details>

**문제 4.** 출력은?

~~~kotlin
fun main() = runBlocking {
    flowOf(1, 2, 3)
        .onEach { if (it == 2) throw RuntimeException() }
        .catch { emit(-1) }
        .collect { print("$it ") }
}
~~~

- 1 -1
- 1 -1 3
- 1 2 3

<details><summary>정답과 해설</summary>

**1 -1**

catch는 대신 값을 내보낼 수 있지만, 예외가 난 위쪽 흐름은 거기서 끝난다.

</details>

## 3. StateFlow, SharedFlow, 생명주기

**한 줄 요약:** StateFlow는 LiveData의 코루틴 버전이다. 항상 현재 값이 있고 새 구독자는 최신 값을 바로 받는다. ViewModel 안에서는 Mutable로 두고 밖으로는 읽기 전용으로 노출한다.

~~~text
MutableStateFlow · asStateFlow() · value · update · SharedFlow
~~~

### Java

~~~java
// 개념적으로 LiveData를 사용하는 Java ViewModel
MutableLiveData<Integer> count = new MutableLiveData<>(0);
LiveData<Integer> getCount() { return count; }
~~~

### Kotlin

~~~kotlin
import kotlinx.coroutines.*
import kotlinx.coroutines.flow.*

class CounterViewModel {
    private val _count = MutableStateFlow(0)            // 안에서만 수정
    val count: StateFlow<Int> = _count.asStateFlow()    // 밖에는 읽기 전용
    fun increment() = _count.update { it + 1 }
}

fun main() = runBlocking {
    val vm = CounterViewModel()
    vm.increment()
    println(vm.count.value)          // collect 없이도 현재 값을 읽음

    val job = launch {
        vm.count.collect { println("수집: $it") }   // 끝나지 않는 수집
    }
    delay(50)
    vm.increment()
    delay(50)
    vm.increment()
    delay(50)
    job.cancel()                     // hot Flow의 수집은 직접 취소해야 끝남

    val events = MutableSharedFlow<String>()        // replay 0
    events.emit("구독자 없음")       // 아무도 받지 못하고 사라짐
    println("구독자 수: ${events.subscriptionCount.value}")
}
~~~

<details><summary>실행 결과</summary>

~~~text
1
수집: 1
수집: 2
수집: 3
구독자 수: 0
~~~

</details>

### 코드 따라가기

1. MutableStateFlow(0)이 초기값을 가진 상태를 생성
2. value로 현재 값을 바로 읽음
3. collect를 시작하면 최신 값 1을 먼저 받음
4. 이후 값이 바뀔 때마다 수집됨
5. 구독자가 없는 SharedFlow에 emit한 값은 버려짐

### 개념 정리

StateFlow는 초기값을 갖는 hot 상태 스트림이며 새로운 구독자에게 최신 상태를 전달한다. MutableStateFlow는 값을 변경할 수 있다. asStateFlow()로 읽기 전용 계약을 노출한다. SharedFlow는 여러 구독자에게 이벤트를 공유하며 replay와 buffer 설정에 따라 전달 동작이 달라진다.

#### StateFlow, SharedFlow, LiveData 비교

| 항목 | StateFlow | SharedFlow | LiveData |
| --- | --- | --- | --- |
| 초기값 | 반드시 있다 | 없다 | 없어도 된다 |
| 현재 값 읽기 | `.value` | 없다 | `.value` |
| 새 수집자가 받는 것 | 최신 값 하나 | replay로 정한 개수 | 최신 값 |
| 같은 값이 연달아 오면 | 건너뛴다 | 모두 전달 | 모두 전달 |
| 값을 넣는 스레드 | 아무 스레드 | 아무 스레드 | setValue는 Main, 그 외는 postValue |
| 생명주기 처리 | 수집하는 쪽에서 | 수집하는 쪽에서 | 스스로 |
| 쓰는 곳 | 화면 상태 | 여러 수집자에게 알릴 이벤트 | 기존 코드 |

#### 선언과 갱신

~~~kotlin
private val _uiState = MutableStateFlow(UiState())
val uiState: StateFlow<UiState> = _uiState.asStateFlow()

_uiState.value = newState                      // 통째로 교체
_uiState.update { it.copy(isLoading = false) } // 현재 값에서 일부만 바꿀 때
~~~

#### 밑줄 프로퍼티 없이 쓰기(Kotlin 2.4부터)

~~~kotlin
val uiState: StateFlow<UiState>
    field = MutableStateFlow(UiState())        // 클래스 안에서만 Mutable로 보인다

fun onLoaded() = uiState.update { it.copy(isLoading = false) }
~~~

- 조건: val이고, open이 아니고, 커스텀 getter와 위임이 없어야 한다. 실무 코드와 예제에는 아직 `_uiState` 방식이 많으므로 둘 다 읽을 수 있어야 한다.

#### StateFlow의 성질에서 나오는 주의점

- 최신 값만 유지한다. 빠르게 연달아 바꾸면 수집자가 중간 값을 보지 못할 수 있다. 모든 값을 봐야 하는 이벤트에는 맞지 않다.
- equals로 비교해 같으면 방출하지 않는다. MutableList를 제자리에서 고친 뒤 같은 객체를 다시 넣으면 화면이 갱신되지 않는다. 새 리스트를 만들어 넣는다.
- 끝나지 않는다. `collect` 아래에 쓴 코드는 실행되지 않는다. 한 코루틴에서 두 Flow를 수집하려면 각각 `launch`한다.

#### LiveData에서 옮길 때

| LiveData | Flow |
| --- | --- |
| `MutableLiveData(x)` | `MutableStateFlow(x)` |
| `observe(owner) { }` | `repeatOnLifecycle(STARTED) { flow.collect { } }`, Compose에서는 `collectAsStateWithLifecycle()` |
| `Transformations.map` | `map { }` |
| `Transformations.switchMap` | `flatMapLatest { }` |
| `MediatorLiveData` | `combine(a, b) { }` |
| `liveData { emit(x) }` | `flow { emit(x) }.stateIn(...)` |

- 한꺼번에 못 바꿀 때는 `flow.asLiveData()`와 `liveData.asFlow()`로 이어 쓴다.

### 주의할 점

SharedFlow를 무조건 일회성 이벤트로 쓰면 구독자가 없을 때 유실될 수 있다. 이벤트 전달 정책을 정의한다. StateFlow는 모든 중간 상태를 보장하는 큐가 아니다.

### Android 실무에서는

ViewModel의 UiState를 노출하고 화면이 활성 상태일 때 수집한다.

### 직접 써 보기

~~~kotlin
import kotlinx.coroutines.*
import kotlinx.coroutines.flow.*

class CounterViewModel {
    private val _count = ____(0)
    val count: ____ = _count.____()
    fun increment() = _count.____ { it + 1 }
}

fun main() = runBlocking {
    val vm = CounterViewModel()
    vm.increment()
    println(vm.count.value)

    val job = launch {
        vm.count.collect { println("수집: $it") }
    }
    delay(50)
    vm.increment()
    delay(50)
    vm.increment()
    delay(50)
    job.____()

    val events = MutableSharedFlow<String>()
    events.emit("구독자 없음")
    println("구독자 수: ${events.subscriptionCount.value}")
}
~~~

<details><summary>빈칸 정답</summary>

1. `MutableStateFlow`
2. `StateFlow<Int>`
3. `asStateFlow`
4. `update`
5. `cancel`

</details>

### 확인 문제

**문제 1.** StateFlow를 새로 구독하면 기본적으로 무엇을 받나?

- 최신 상태
- 모든 과거 상태
- 값이 없음

<details><summary>정답과 해설</summary>

**최신 상태**

StateFlow는 현재 값이 있는 상태 스트림이다.

</details>

**문제 2.** StateFlow에 현재 값과 같은 값을 다시 대입하면 수집자는?

- 아무것도 받지 않는다
- 같은 값을 한 번 더 받는다
- 예외가 발생한다

<details><summary>정답과 해설</summary>

**아무것도 받지 않는다**

StateFlow는 equals로 비교해 값이 같으면 내보내지 않는다. 그래서 상태 객체는 data class로 만든다.

</details>

**문제 3.** 출력은?

~~~kotlin
fun main() = runBlocking {
    val s = MutableStateFlow(0)
    val job = launch { s.collect { print("$it ") } }
    s.value = 1
    s.value = 2
    delay(10)
    job.cancel()
}
~~~

- 2
- 0 1 2
- 1 2

<details><summary>정답과 해설</summary>

**2**

수집이 시작되기 전에 값이 두 번 바뀌었다. StateFlow는 최신 값만 유지하므로 중간 값은 보이지 않는다.

</details>

## 4. stateIn과 생명주기에 맞춘 수집

**한 줄 요약:** cold Flow를 화면이 볼 StateFlow로 바꿀 때는 stateIn(viewModelScope, WhileSubscribed(5000), 초기값)을 쓴다. 화면에서는 collectAsStateWithLifecycle()(Compose)이나 repeatOnLifecycle(STARTED)(View)로 수집한다.

~~~text
stateIn(scope, SharingStarted.WhileSubscribed(5_000), initial) · collectAsStateWithLifecycle() · repeatOnLifecycle(Lifecycle.State.STARTED) { }
~~~

### Java

~~~java
// LiveData는 생명주기를 스스로 인식한다.
viewModel.getUiState().observe(getViewLifecycleOwner(), state -> render(state));
// Flow는 그렇지 않으므로 repeatOnLifecycle이나
// collectAsStateWithLifecycle로 생명주기를 연결해야 한다.
~~~

### Kotlin

~~~kotlin
// ViewModel
class PhotoViewModel(repository: PhotoRepository) : ViewModel() {
    val uiState: StateFlow<PhotoUiState> = repository.observePhotos()   // cold Flow
        .map { photos -> PhotoUiState(photos = photos, isLoading = false) }
        .stateIn(
            scope = viewModelScope,
            started = SharingStarted.WhileSubscribed(5_000),
            initialValue = PhotoUiState(isLoading = true)
        )
}

// Compose 화면
@Composable
fun PhotoScreen(viewModel: PhotoViewModel) {
    val state by viewModel.uiState.collectAsStateWithLifecycle()
    PhotoList(state.photos)
}

// View 기반 Fragment
override fun onViewCreated(view: View, savedInstanceState: Bundle?) {
    viewLifecycleOwner.lifecycleScope.launch {
        viewLifecycleOwner.repeatOnLifecycle(Lifecycle.State.STARTED) {
            viewModel.uiState.collect { render(it) }
        }
    }
}
~~~

### 코드 따라가기

1. 화면이 uiState 수집을 시작하면 stateIn이 위쪽 Flow 수집을 시작
2. 초기값 isLoading = true가 먼저 전달됨
3. Room이 목록을 내보내면 map을 거쳐 새 상태가 나옴
4. 화면이 STOPPED가 되면 화면 쪽 수집이 취소됨
5. 5초 안에 돌아오지 않으면 위쪽 Flow 수집도 멈춤

### 개념 정리

Room이나 DataStore가 주는 Flow는 cold라서 수집자마다 쿼리를 새로 실행한다. stateIn은 이것을 하나의 공유된 StateFlow로 바꾼다. SharingStarted.WhileSubscribed(5_000)은 구독자가 있을 때만 위쪽 Flow를 수집하고, 마지막 구독자가 사라진 뒤 5초 동안은 유지한다. 화면 회전처럼 잠깐 끊기는 경우에는 다시 시작하지 않고, 앱이 백그라운드로 가면 수집을 멈추기 위해서다. 화면 쪽에서 lifecycleScope.launch { flow.collect { } } 만 쓰면 화면이 보이지 않는 동안에도 계속 수집한다. repeatOnLifecycle(STARTED)는 STARTED 이상일 때만 블록을 실행하고 STOPPED가 되면 취소했다가 다시 시작한다.

#### SharingStarted 옵션

| 옵션 | 위쪽 Flow 수집을 시작하는 때 | 멈추는 때 | 쓰는 곳 |
| --- | --- | --- | --- |
| `WhileSubscribed(5_000)` | 첫 수집자가 생길 때 | 마지막 수집자가 사라지고 5초 뒤 | 화면 상태(권장) |
| `WhileSubscribed()` | 첫 수집자가 생길 때 | 마지막 수집자가 사라지는 즉시 | – |
| `Lazily` | 첫 수집자가 생길 때 | 스코프가 취소될 때 | 한 번 시작하면 유지할 데이터 |
| `Eagerly` | 만들자마자 | 스코프가 취소될 때 | 항상 최신이어야 하는 캐시 |

- 5초를 두는 이유: 화면 회전은 수집이 잠깐 끊겼다 바로 이어지므로 그 사이에 위쪽을 다시 시작하지 않게 하고, 홈으로 나가 오래 돌아오지 않으면 멈추게 한다.

#### 화면에서 수집하는 방법

| 환경 | 코드 | 수집이 멈추는 때 |
| --- | --- | --- |
| Compose | `val state by vm.uiState.collectAsStateWithLifecycle()` | 화면이 STOPPED가 될 때 |
| Compose | `collectAsState()` | 구성에서 빠질 때만. 백그라운드에서도 수집한다 |
| Fragment, Activity | `repeatOnLifecycle(Lifecycle.State.STARTED) { flow.collect { } }` | STOPPED. 다시 STARTED가 되면 재시작 |
| Flow 하나만 | `flow.flowWithLifecycle(lifecycle).collect { }` | 위와 같다 |

- 여러 Flow를 수집할 때는 `repeatOnLifecycle` 블록 안에서 Flow마다 `launch { flow.collect { } }`를 쓴다.
- Fragment에서는 `viewLifecycleOwner.lifecycleScope`와 `viewLifecycleOwner.repeatOnLifecycle`을 쓴다.

#### 화면 상태를 만드는 두 방식

| 방식 | 코드 형태 | 특징 |
| --- | --- | --- |
| 직접 갱신 | `MutableStateFlow` + `init { load() }` + `update { }` | 단순하다. 수집자가 없어도 로딩이 시작된다 |
| 변환해서 노출 | `repo.observe().map { }.stateIn(...)` | 수집자가 있을 때만 동작한다. 데이터 원본이 Flow일 때 맞다 |

#### 데이터가 흐르는 길

Room DAO의 Flow → Repository에서 도메인 모델로 변환 → ViewModel에서 UiState로 변환하고 `stateIn` → 화면에서 `collectAsStateWithLifecycle`.

### 주의할 점

stateIn을 함수 안에서 호출하면(fun state() = flow.stateIn(...)) 호출할 때마다 새 StateFlow가 생긴다. 프로퍼티로 한 번만 만든다. Fragment에서는 viewLifecycleOwner 기준으로 수집해야 뷰가 파괴된 뒤에 접근하지 않는다.

### Android 실무에서는

Room DAO의 Flow → Repository → ViewModel의 stateIn → 화면의 collectAsStateWithLifecycle 이 현재 권장되는 기본 구성이다. collectAsStateWithLifecycle은 lifecycle-runtime-compose 의존성에 있다.

### 직접 써 보기

~~~kotlin
class PhotoViewModel(repository: PhotoRepository) : ViewModel() {
    val uiState: StateFlow<PhotoUiState> = repository.observePhotos()
        .map { photos -> PhotoUiState(photos = photos, isLoading = false) }
        .____(
            scope = ____,
            started = SharingStarted.____(5_000),
            initialValue = PhotoUiState(isLoading = true)
        )
}

@Composable
fun PhotoScreen(viewModel: PhotoViewModel) {
    val state by viewModel.uiState.____()
    PhotoList(state.photos)
}

override fun onViewCreated(view: View, savedInstanceState: Bundle?) {
    viewLifecycleOwner.lifecycleScope.launch {
        viewLifecycleOwner.____(Lifecycle.State.STARTED) {
            viewModel.uiState.collect { render(it) }
        }
    }
}
~~~

<details><summary>빈칸 정답</summary>

1. `stateIn`
2. `viewModelScope`
3. `WhileSubscribed`
4. `collectAsStateWithLifecycle`
5. `repeatOnLifecycle`

</details>

### 확인 문제

**문제 1.** SharingStarted.WhileSubscribed(5_000)의 5초는 무엇인가?

- 구독자가 사라진 뒤 유지하는 시간
- 위쪽 Flow의 값을 내보내는 주기
- 초기값을 화면에 보여 주는 시간

<details><summary>정답과 해설</summary>

**구독자가 사라진 뒤 유지하는 시간**

화면 회전처럼 구독이 잠깐 끊겼다 이어지는 경우에 위쪽 Flow를 다시 시작하지 않기 위한 여유 시간이다.

</details>

**문제 2.** Fragment에서 lifecycleScope.launch { flow.collect { } } 만 쓰면 생기는 문제는?

- 백그라운드에서도 계속 수집한다
- 컴파일 오류가 난다
- 첫 값을 받은 뒤 수집이 끝난다

<details><summary>정답과 해설</summary>

**백그라운드에서도 계속 수집한다**

lifecycleScope는 파괴될 때만 취소된다. 보이지 않을 때 멈추려면 repeatOnLifecycle이 필요하다.

</details>

## 5. 일회성 이벤트 다루기 (심화)

**한 줄 요약:** 토스트나 화면 이동처럼 한 번만 처리해야 하는 신호를 StateFlow에 넣으면 회전 때 다시 실행된다. 가능하면 상태로 표현하고, 이벤트 스트림이 필요하면 Channel을 쓴다.

~~~text
Channel<Event>(Channel.BUFFERED) · receiveAsFlow() · MutableSharedFlow<Event>() · 상태 필드 + 처리 완료 알림
~~~

### Java

~~~java
// LiveData 시절에는 SingleLiveEvent나 Event 래퍼로 같은 문제를 우회했다.
class Event<T> {
    private final T content;
    private boolean handled = false;
    Event(T content) { this.content = content; }
    T getIfNotHandled() {
        if (handled) return null;
        handled = true;
        return content;
    }
}
~~~

### Kotlin

~~~kotlin
import kotlinx.coroutines.*
import kotlinx.coroutines.channels.Channel
import kotlinx.coroutines.flow.*

sealed interface Event {
    data class ShowMessage(val text: String) : Event
    data object NavigateBack : Event
}

class EditViewModel {
    private val channel = Channel<Event>(Channel.BUFFERED)
    val events: Flow<Event> = channel.receiveAsFlow()

    private val shared = MutableSharedFlow<Event>()     // 비교용
    val sharedEvents: SharedFlow<Event> = shared

    suspend fun save() {
        shared.emit(Event.ShowMessage("shared: 저장됨"))   // 구독자가 없으면 사라짐
        channel.send(Event.ShowMessage("channel: 저장됨")) // 버퍼에 보관
        channel.send(Event.NavigateBack)
    }
}

fun main() = runBlocking {
    val vm = EditViewModel()
    vm.save()                      // 화면이 아직 수집을 시작하지 않은 시점
    val job = launch {
        launch { vm.sharedEvents.collect { println(it) } }
        vm.events.collect { println(it) }
    }
    delay(100)
    job.cancel()
}
~~~

<details><summary>실행 결과</summary>

~~~text
ShowMessage(text=channel: 저장됨)
NavigateBack
~~~

</details>

### 코드 따라가기

1. save 시점에 구독자가 없어 SharedFlow의 이벤트는 버려짐
2. Channel은 두 이벤트를 버퍼에 보관
3. 수집이 시작되자 Channel의 이벤트가 순서대로 한 번씩 전달됨
4. SharedFlow 수집자는 이후 이벤트만 받을 수 있어 아무것도 출력하지 않음

### 개념 정리

StateFlow는 최신 값을 다시 전달하므로 '저장 완료' 같은 신호를 담으면 화면이 다시 만들어질 때마다 또 처리된다. MutableSharedFlow(replay = 0)는 구독자가 없는 순간에 emit한 이벤트를 버린다. Channel은 받는 쪽이 가져갈 때까지 버퍼에 보관하고 한 번만 전달하므로 유실과 중복이 모두 줄어든다. Android 공식 가이드는 이벤트도 상태의 일부로 두고(예: userMessage 필드) 화면이 처리한 뒤 ViewModel에 알려 비우는 방식을 권장한다.

#### 선택지 비교

| 방식 | 수집자가 없을 때 보낸 것 | 화면이 다시 만들어질 때 | 판단 |
| --- | --- | --- | --- |
| StateFlow에 이벤트 값을 넣기 | 보관된다 | 다시 전달되어 또 처리된다 | 쓰지 않는다 |
| SharedFlow(replay 0) | 사라진다 | 전달되지 않는다 | 놓쳐도 되는 신호에만 |
| SharedFlow(replay 1) | 보관된다 | 다시 전달되어 또 처리된다 | 쓰지 않는다 |
| Channel과 `receiveAsFlow()` | 버퍼에 보관된다 | 한 번만 전달된다 | 수집자가 하나일 때 |
| 상태의 필드로 두고 처리 후 비우기 | 보관된다 | 비우기 전까지 유지된다 | 가장 안전하다 |

#### 상태로 표현하기

~~~kotlin
data class EditUiState(
    val title: String = "",
    val userMessage: String? = null,   // 보여 줄 메시지가 있으면 값이 있다
    val isSaved: Boolean = false       // 저장이 끝났으면 true
)

// 화면
LaunchedEffect(state.userMessage) {
    state.userMessage?.let {
        snackbarHostState.showSnackbar(it)
        viewModel.messageShown()       // 상태에서 메시지를 비운다
    }
}
LaunchedEffect(state.isSaved) {
    if (state.isSaved) onNavigateBack()
}
~~~

#### Channel을 쓸 때의 규칙

- 수집자는 하나여야 한다. 둘이면 이벤트가 둘에게 나뉘어 간다.
- 용량은 `Channel.BUFFERED`로 둔다. suspend 함수가 아닌 곳에서는 `trySend`로 보낸다.
- 화면에서는 `repeatOnLifecycle(STARTED)` 안에서 수집한다.

#### 방향을 구분한다

| 방향 | 방법 |
| --- | --- |
| 화면 → ViewModel(사용자 동작) | 함수 호출: `viewModel.onSaveClick()` |
| ViewModel → 화면(결과) | 상태. 한 번 일어난 일도 상태의 변화로 표현할 수 있는지 먼저 본다 |

### 주의할 점

Channel 이벤트도 화면이 받은 직후 파괴되면 처리되지 못할 수 있다. 결제 완료처럼 놓치면 안 되는 결과는 반드시 상태에 남긴다. 화면 이동은 이벤트 대신 상태(isSaved = true)를 보고 화면이 결정하게 하면 재생성에도 안전하다.

### Android 실무에서는

스낵바는 uiState.userMessage가 null이 아니면 표시하고 viewModel.messageShown()으로 비운다. 팀 코드에 SingleLiveEvent가 있다면 Kotlin 전환 때 이 구조로 바꾼다.

### 직접 써 보기

~~~kotlin
import kotlinx.coroutines.*
import kotlinx.coroutines.channels.Channel
import kotlinx.coroutines.flow.*

sealed interface Event {
    data class ShowMessage(val text: String) : Event
    data object NavigateBack : Event
}

class EditViewModel {
    private val channel = Channel<Event>(Channel.____)
    val events: Flow<Event> = channel.____()

    private val shared = MutableSharedFlow<Event>()
    val sharedEvents: SharedFlow<Event> = shared

    suspend fun save() {
        shared.emit(Event.ShowMessage("shared: 저장됨"))
        channel.send(Event.ShowMessage("channel: 저장됨"))
        channel.____(Event.NavigateBack)
    }
}

fun main() = runBlocking {
    val vm = EditViewModel()
    vm.save()
    val job = launch {
        launch { vm.sharedEvents.collect { println(it) } }
        vm.events.collect { println(it) }
    }
    delay(100)
    job.cancel()
}
~~~

<details><summary>빈칸 정답</summary>

1. `BUFFERED`
2. `receiveAsFlow`
3. `send`

</details>

### 확인 문제

**문제 1.** '저장 완료' 토스트 신호를 StateFlow<Boolean>에 true로 넣어 두면 화면 회전 때 어떻게 되나?

- 토스트가 다시 뜬다
- 한 번만 뜬다
- 값이 자동으로 false가 된다

<details><summary>정답과 해설</summary>

**토스트가 다시 뜬다**

StateFlow는 새 수집자에게 현재 값을 다시 전달한다. 일회성 신호에는 맞지 않는다.

</details>

**문제 2.** 구독자가 없을 때 보낸 이벤트를 나중에 시작한 수집자가 받을 수 있는 것은?

- Channel(Channel.BUFFERED)
- MutableSharedFlow(replay = 0)
- 둘 다 받을 수 없다

<details><summary>정답과 해설</summary>

**Channel(Channel.BUFFERED)**

Channel은 수신자가 가져갈 때까지 버퍼에 보관한다. replay가 0인 SharedFlow는 그 순간의 구독자에게만 전달한다.

</details>

## 종합 실습

검색어를 받아 debounce와 flatMapLatest로 검색하고, 결과를 stateIn으로 UiState StateFlow로 노출하는 ViewModel을 작성하세요.

<details><summary>예시 답안</summary>

~~~kotlin
sealed interface SearchUiState {
    data object Idle : SearchUiState
    data object Loading : SearchUiState
    data class Success(val items: List<String>) : SearchUiState
    data class Error(val message: String) : SearchUiState
}

class SearchViewModel(private val repository: SearchRepository) : ViewModel() {
    private val query = MutableStateFlow("")

    @OptIn(FlowPreview::class, ExperimentalCoroutinesApi::class)
    val uiState: StateFlow<SearchUiState> = query
        .debounce(300)                         // 입력이 멈출 때까지 대기
        .distinctUntilChanged()
        .flatMapLatest { q ->                  // 새 검색어가 오면 이전 검색 취소
            if (q.isBlank()) flowOf<SearchUiState>(SearchUiState.Idle)
            else flow<SearchUiState> {
                emit(SearchUiState.Loading)
                emit(SearchUiState.Success(repository.search(q)))
            }.catch { emit(SearchUiState.Error("검색 실패")) }
        }
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5_000), SearchUiState.Idle)

    fun onQueryChange(text: String) { query.value = text }
}
~~~

</details>

## 면접에서 설명해 보기

cold Flow, StateFlow, SharedFlow의 시작 시점, replay와 최신 상태 차이를 설명하세요.

---

> fun main이 있는 예제는 Kotlin Playground에서 그대로 실행할 수 있습니다. Android 예제는 발췌 코드이며 Gradle 의존성과 import가 필요합니다.
