# 15강. Coroutine 기초

> suspend 함수, 스코프, Dispatcher, async를 직접 실행해 보며 구조적 동시성까지 이해합니다.

[목차](../CURRICULUM.md) · [학습실 안내](../README.md)

## 1. suspend와 CoroutineScope

**한 줄 요약:** 콜백, Executor, Handler 조합을 위에서 아래로 읽히는 순차 코드로 바꾼다. suspend 함수는 스레드를 막지 않고 잠시 멈췄다가 이어서 실행된다.

~~~text
suspend fun · launch · delay · CoroutineScope
~~~

### Java

~~~java
// 개념적으로 Executor / callback으로 구현
executor.execute(() -> {
    String name = fetchNameBlocking();
    mainHandler.post(() -> showName(name));
});
~~~

### Kotlin

~~~kotlin
import kotlinx.coroutines.*

suspend fun fetchName(): String {
    delay(300)                   // 스레드를 막지 않고 코루틴만 멈춤
    return "Kim"
}

fun main() = runBlocking {       // 실습용 스코프 (Android에서는 viewModelScope)
    val job = launch {           // 새 코루틴 시작, Job 반환
        val name = fetchName()   // 결과가 올 때까지 이 코루틴만 대기
        println("이름: $name")
    }
    println("launch 직후")       // fetchName을 기다리지 않고 먼저 실행
    job.join()
    println("끝")
}
~~~

<details><summary>실행 결과</summary>

~~~text
launch 직후
이름: Kim
끝
~~~

</details>

### 코드 따라가기

1. runBlocking이 스코프를 만들고 본문을 코루틴으로 실행
2. launch는 자식 코루틴을 예약하고 바로 Job을 반환
3. 그래서 "launch 직후"가 먼저 출력됨
4. fetchName의 delay에서 코루틴이 멈추고 스레드는 다른 일을 할 수 있음
5. 300ms 뒤 멈춘 지점부터 이어서 실행되어 이름을 출력

### 개념 정리

suspend 함수는 실행을 일시 중단할 수 있는 함수다. suspend 자체는 새 스레드를 만들거나 자동으로 백그라운드에서 실행하지 않는다. launch는 CoroutineScope 안에서 코루틴을 시작하고 Job을 반환한다. delay는 스레드를 점유하며 기다리는 대신 코루틴을 일시 중단한다. 컴파일러는 suspend 함수를 상태 머신과 Continuation을 이용해 재개할 수 있게 변환한다.

#### 코루틴의 기본 요소

| 요소 | 역할 |
| --- | --- |
| `suspend fun` | 중간에 멈췄다 이어질 수 있는 함수. 다른 suspend 함수나 코루틴 안에서만 호출한다 |
| `CoroutineScope` | 코루틴이 사는 범위. 취소의 단위다 |
| `launch { }` | 결과가 없는 코루틴 시작. `Job`을 돌려준다 |
| `async { }` | 결과가 있는 코루틴 시작. `Deferred<T>`를 돌려준다 |
| `runBlocking { }` | 현재 스레드를 막고 코루틴 실행. main 함수와 테스트용 |
| `Job` | 코루틴 핸들. `cancel()`, `join()`, `isActive`, `isCompleted`, `isCancelled` |
| `CoroutineContext` | Job, Dispatcher, 이름, 예외 핸들러의 묶음 |

#### Android에서 쓰는 스코프

| 스코프 | 취소되는 때 | 실행 스레드 |
| --- | --- | --- |
| `viewModelScope` | ViewModel이 정리될 때 | Main |
| `lifecycleScope` | Activity나 Fragment가 파괴될 때 | Main |
| `viewLifecycleOwner.lifecycleScope` | Fragment의 뷰가 파괴될 때 | Main |
| `rememberCoroutineScope()` | Composable이 화면 구성에서 빠질 때 | Main |
| `GlobalScope` | 취소되지 않는다. 쓰지 않는다 | Default |

#### suspend가 뜻하는 것과 뜻하지 않는 것

- 뜻하는 것: 이 함수는 실행 도중 멈췄다가 나중에 이어질 수 있다.
- 뜻하지 않는 것: 다른 스레드에서 실행된다, 백그라운드에서 돈다. 스레드는 Dispatcher가 정한다.
- 멈추는 지점은 다른 suspend 함수를 부르는 곳이다(delay, withContext, await, Retrofit과 Room의 suspend 함수). IDE가 줄 번호 옆에 화살표 아이콘으로 표시한다.
- 컴파일러는 suspend 함수를 마지막 인자로 Continuation을 받는 상태 머신으로 바꾼다. 지역 변수는 멈출 때 Continuation 객체에 저장된다.
- 관례: suspend 함수는 어느 스레드에서 불러도 안전해야 한다(main-safe). 블로킹 작업은 함수 안에서 `withContext(Dispatchers.IO)`로 옮긴다.

#### 스레드와 비교

| 항목 | 스레드 | 코루틴 |
| --- | --- | --- |
| 만드는 비용 | 스택 메모리 약 1MB와 OS 자원 | 작은 객체 하나 |
| 기다릴 때 | 스레드를 점유한다(block) | 스레드를 반납한다(suspend) |
| 취소 | interrupt를 직접 관리 | 스코프를 취소하면 안의 코루틴이 함께 취소 |
| 결과 전달 | 콜백이나 Future | 함수의 반환값 |

### 주의할 점

suspend 함수 안에서 Thread.sleep이나 블로킹 I/O를 호출하면 스레드가 그대로 막힌다. suspend라는 표시만으로 안전해지지 않는다. runBlocking은 스레드를 막으므로 실습, 테스트, main 함수에서만 쓴다.

### Android 실무에서는

viewModelScope.launch에서 Repository의 suspend 데이터 요청을 실행한다.

### 직접 써 보기

~~~kotlin
import kotlinx.coroutines.*

____ fetchName(): String {
    ____(300)
    return "Kim"
}

fun main() = ____ {
    val job = ____ {
        val name = fetchName()
        println("이름: $name")
    }
    println("launch 직후")
    job.____()
    println("끝")
}
~~~

<details><summary>빈칸 정답</summary>

1. `suspend fun`
2. `delay`
3. `runBlocking`
4. `launch`
5. `join`

</details>

### 확인 문제

**문제 1.** suspend 함수는 자동으로 IO 스레드에서 실행되는가?

- 예
- 아니오
- delay를 호출할 때만 IO 스레드로 바뀐다

<details><summary>정답과 해설</summary>

**아니오**

실행 스레드는 코루틴 컨텍스트/Dispatcher와 내부 구현에 따라 달라진다.

</details>

**문제 2.** 위 예제에서 가장 먼저 출력되는 줄은?

- launch 직후
- 이름: Kim
- 끝

<details><summary>정답과 해설</summary>

**launch 직후**

launch는 코루틴을 시작만 하고 바로 돌아온다. 자식 코루틴은 부모가 join에서 멈출 때 실행된다.

</details>

**문제 3.** delay(1000)과 Thread.sleep(1000)의 차이는?

- delay는 스레드를 반납하고 코루틴만 멈춘다
- 차이가 없다
- delay가 시간을 더 정확하게 잰다

<details><summary>정답과 해설</summary>

**delay는 스레드를 반납하고 코루틴만 멈춘다**

delay 동안 그 스레드는 다른 코루틴을 실행할 수 있다. Thread.sleep은 스레드 자체를 막는다.

</details>

**문제 4.** 출력은?

~~~kotlin
fun main() = runBlocking {
    launch { print("B ") }
    print("A ")
    delay(10)
    print("C ")
}
~~~

- A B C
- B A C
- A C B

<details><summary>정답과 해설</summary>

**A B C**

launch는 예약만 하고 돌아온다. delay에서 스레드가 비면 그때 B가 실행된다.

</details>

## 2. Dispatcher, withContext, async/await

**한 줄 요약:** 스레드 전환은 withContext, 여러 작업의 동시 실행은 async와 await다. 순차 호출 두 번은 시간이 더해지고 async 두 개는 긴 쪽만큼만 걸린다.

~~~text
Dispatchers.Main · IO · Default · withContext · async · await
~~~

### Java

~~~java
CompletableFuture<User> a =
    CompletableFuture.supplyAsync(() -> loadUser());
CompletableFuture<List<Post>> b =
    CompletableFuture.supplyAsync(() -> loadPosts());
a.thenCombine(b, (user, posts) -> combine(user, posts));
~~~

### Kotlin

~~~kotlin
import kotlinx.coroutines.*
import kotlin.system.measureTimeMillis

suspend fun loadUser(): String { delay(300); return "user" }
suspend fun loadPosts(): List<String> { delay(300); return listOf("p1", "p2") }

suspend fun heavyWork(): Int = withContext(Dispatchers.Default) {
    (1..1_000).sum()             // CPU 작업은 Default, 블로킹 I/O는 IO
}

fun main() = runBlocking {
    val sequential = measureTimeMillis {
        loadUser()
        loadPosts()                              // 300 + 300
    }
    val concurrent = measureTimeMillis {
        coroutineScope {
            val user = async { loadUser() }      // 둘 다 바로 시작
            val posts = async { loadPosts() }
            println("${user.await()} ${posts.await()}")
        }
    }
    println(sequential >= 600)
    println(concurrent < 600)
    println(heavyWork())
}
~~~

<details><summary>실행 결과</summary>

~~~text
user [p1, p2]
true
true
500500
~~~

</details>

### 코드 따라가기

1. 순차 호출은 loadUser가 끝난 뒤에 loadPosts를 시작
2. async는 결과를 기다리지 않고 두 코루틴을 바로 시작
3. await에서 결과가 준비될 때까지 멈춤
4. withContext는 Default 스레드 풀에서 블록을 실행하고 원래 컨텍스트로 돌아옴

### 개념 정리

Dispatcher는 코루틴을 어느 스레드(풀)에서 실행할지 정한다. Main은 UI, IO는 블로킹 I/O, Default는 CPU 연산용이다. withContext는 지정한 컨텍스트에서 블록을 실행하고 결과와 함께 원래 컨텍스트로 돌아온다. async는 결과를 나중에 받을 수 있는 Deferred<T>를 돌려주고 await로 값을 꺼낸다. 독립적인 작업 여러 개를 동시에 돌릴 때 쓴다. async는 coroutineScope { } 안에서 시작해야 하나가 실패했을 때 나머지가 함께 취소되고 예외가 호출자에게 한 번만 전달된다.

#### Dispatcher 종류

| Dispatcher | 스레드 | 용도 |
| --- | --- | --- |
| `Dispatchers.Main` | UI 스레드 하나 | 화면 갱신, 가벼운 작업 |
| `Dispatchers.Main.immediate` | UI 스레드 | 이미 Main이면 다시 예약하지 않고 바로 실행 |
| `Dispatchers.IO` | 기본 최대 64개 스레드 | 블로킹 I/O(파일, JDBC, 블로킹 네트워크 호출) |
| `Dispatchers.Default` | CPU 코어 수만큼 | 계산(정렬, 파싱, 이미지 처리) |
| `Dispatchers.Unconfined` | 호출한 스레드에서 시작 | 일반 코드에서는 쓰지 않는다 |

- Retrofit, Room, DataStore의 suspend 함수는 내부에서 스레드를 옮긴다. `withContext(Dispatchers.IO)`로 다시 감쌀 필요가 없다.
- Dispatcher는 생성자로 주입받으면 테스트에서 바꿀 수 있다.

#### launch와 async

| 항목 | `launch` | `async` |
| --- | --- | --- |
| 반환 | `Job` | `Deferred<T>` |
| 결과 | 없다 | `await()`로 받는다 |
| 예외 | 바로 부모에게 전파 | await에서 던져지고, 자식이면 부모도 취소시킨다 |
| 쓰는 경우 | 실행만 하면 될 때 | 여러 작업을 동시에 돌려 결과를 합칠 때 |

- `async { f() }.await()`를 바로 붙여 쓰면 순차 실행과 같다. 스레드만 바꾸려는 것이면 `withContext`를 쓴다.
- 여러 개를 한 번에: `ids.map { async { load(it) } }.awaitAll()`

#### withContext

- 새 코루틴을 만들지 않는다. 블록을 지정한 컨텍스트에서 실행하고 결과와 함께 돌아온다.
- 블록 안에서 예외가 나면 그대로 호출한 곳으로 던져진다. try-catch로 평범하게 잡는다.
- 전형적인 위치는 Repository나 DataSource 안이다. 호출하는 ViewModel은 스레드를 신경 쓰지 않는다.

#### 순차와 동시

~~~kotlin
// 순차: 걸리는 시간이 더해진다
val user = loadUser()
val posts = loadPosts()

// 동시: 오래 걸리는 쪽만큼 걸린다
coroutineScope {
    val user = async { loadUser() }
    val posts = async { loadPosts() }
    show(user.await(), posts.await())
}
~~~

- 뒤 호출이 앞 호출의 결과를 필요로 하면 순차로, 서로 무관하면 동시로 한다.

### 주의할 점

이미 메인 안전하게 구현된 Retrofit suspend 호출을 무조건 IO로 감싸야 하는 것은 아니다. CPU 작업의 dispatcher를 고려한다.

### Android 실무에서는

독립인 사용자 정보와 게시글 요청을 동시에 수행하고 결과를 합친다.

### 직접 써 보기

~~~kotlin
import kotlinx.coroutines.*
import kotlin.system.measureTimeMillis

suspend fun loadUser(): String { delay(300); return "user" }
suspend fun loadPosts(): List<String> { delay(300); return listOf("p1", "p2") }

suspend fun heavyWork(): Int = ____(Dispatchers.____) {
    (1..1_000).sum()
}

fun main() = runBlocking {
    val sequential = measureTimeMillis {
        loadUser()
        loadPosts()
    }
    val concurrent = measureTimeMillis {
        coroutineScope {
            val user = ____ { loadUser() }
            val posts = async { loadPosts() }
            println("${user.____()} ${posts.await()}")
        }
    }
    println(sequential >= 600)
    println(concurrent < 600)
    println(heavyWork())
}
~~~

<details><summary>빈칸 정답</summary>

1. `withContext`
2. `Default`
3. `async`
4. `await`

</details>

### 확인 문제

**문제 1.** async의 반환 타입은?

- Job
- Deferred<T>
- Result<T>

<details><summary>정답과 해설</summary>

**Deferred<T>**

Deferred는 결과를 가진 Job이며 await로 값을 얻을 수 있다.

</details>

**문제 2.** val a = async { f() }; val b = async { g() }; a.await() + b.await() 에서 f와 g가 각각 1초 걸리면 전체 시간은?

- 약 1초
- 약 2초
- 0초에 가깝다

<details><summary>정답과 해설</summary>

**약 1초**

두 async가 동시에 실행되므로 더 오래 걸리는 쪽의 시간만큼 걸린다.

</details>

**문제 3.** 파일 읽기나 JDBC 호출 같은 블로킹 I/O를 실행할 Dispatcher는?

- Dispatchers.IO
- Dispatchers.Main
- Dispatchers.Unconfined

<details><summary>정답과 해설</summary>

**Dispatchers.IO**

IO는 블로킹 호출이 스레드를 오래 잡고 있어도 되도록 스레드 수가 넉넉한 풀이다. CPU 연산은 Default를 쓴다.

</details>

## 3. 구조적 동시성: coroutineScope와 supervisorScope

**한 줄 요약:** 코루틴은 항상 스코프 안에서 시작하고, 부모는 자식이 모두 끝나야 끝난다. 그래서 화면이 닫히면(스코프 취소) 그 안에서 시작한 작업이 전부 정리된다.

~~~text
coroutineScope { } · supervisorScope { } · 부모-자식 Job · job.cancel() · viewModelScope
~~~

### Java

~~~java
// Java에서 유사한 생명주기 관리는
// Future 취소, executor 종료, 콜백 해제 등을
// 직접 조합해야 함.
~~~

### Kotlin

~~~kotlin
import kotlinx.coroutines.*

suspend fun loadAll(): String = coroutineScope {      // 하나라도 실패하면 전체 실패
    val a = async { delay(100); "A" }
    val b = async { delay(200); "B" }
    a.await() + b.await()
}

suspend fun loadWidgets() = supervisorScope {         // 실패가 서로 전파되지 않음
    val weather = async { delay(100); "날씨" }
    val broken = async<String> { throw IllegalStateException("뉴스 실패") }
    val news = try { broken.await() } catch (e: IllegalStateException) { "뉴스 없음" }
    println("${weather.await()}, $news")
}

fun main() = runBlocking {
    println(loadAll())
    loadWidgets()

    val parent = launch {
        launch { delay(1000); println("자식 완료") }   // 출력되지 않음
    }
    delay(100)
    parent.cancel()                // 부모를 취소하면 자식도 취소
    parent.join()
    println("부모 취소됨: ${parent.isCancelled}")
}
~~~

<details><summary>실행 결과</summary>

~~~text
AB
날씨, 뉴스 없음
부모 취소됨: true
~~~

</details>

### 코드 따라가기

1. coroutineScope는 두 async가 모두 끝나야 값을 반환
2. supervisorScope에서는 broken의 실패가 weather를 취소하지 않음
3. async의 예외는 await에서 다시 던져져 try-catch로 처리
4. parent.cancel()이 자식 launch까지 취소해 "자식 완료"는 출력되지 않음

### 개념 정리

구조적 동시성은 코루틴을 부모-자식 관계로 묶는 원칙이다. 부모가 취소되면 자식이 모두 취소되고, 부모는 자식이 전부 끝날 때까지 완료되지 않는다. coroutineScope는 자식 하나가 실패하면 나머지 자식을 취소하고 예외를 호출자에게 던진다(전부 성공해야 의미 있는 작업에 쓴다). supervisorScope는 자식의 실패를 다른 자식에게 전파하지 않는다(서로 독립적인 작업에 쓴다). Java에서 Future 취소, Executor 종료, 콜백 해제를 각각 챙기던 일을 스코프 하나로 묶는 것이다.

#### 세 가지 규칙

- 모든 코루틴은 스코프 안에서 시작하고 부모를 가진다.
- 부모는 자식이 모두 끝나야 끝난다.
- 취소는 부모에서 자식으로, 실패는 자식에서 부모로 전파된다.

#### 스코프를 만드는 함수 비교

| 함수 | 새 코루틴을 만드나 | 자식 하나가 실패하면 | 쓰는 곳 |
| --- | --- | --- | --- |
| `coroutineScope { }` | 아니다 | 나머지 자식을 취소하고 예외를 던진다 | suspend 함수 안에서 동시 작업 |
| `supervisorScope { }` | 아니다 | 다른 자식에 영향이 없다 | 서로 독립적인 작업 묶음 |
| `withContext(ctx) { }` | 아니다 | coroutineScope와 같다 | 실행 스레드 변경 |
| `withTimeout(ms) { }` | 아니다 | coroutineScope와 같다 | 시간 제한 |
| `launch { }` | 만든다 | 부모에게 전파 | 결과가 필요 없는 작업 |
| `async { }` | 만든다 | 부모에게 전파하고 await에서도 던진다 | 결과가 필요한 작업 |

#### Job과 SupervisorJob

| 항목 | `Job` | `SupervisorJob` |
| --- | --- | --- |
| 자식이 실패하면 | 부모와 다른 자식이 모두 취소된다 | 실패한 자식만 끝난다 |
| 쓰이는 곳 | `coroutineScope`, 일반 `launch` | `viewModelScope`, `lifecycleScope`, `supervisorScope` |

- 흔한 실수: `launch(SupervisorJob()) { }`. 새 Job이 부모가 되어 원래 스코프와의 연결이 끊긴다. 스코프를 취소해도 이 코루틴은 취소되지 않는다. `supervisorScope { }`를 쓴다.

#### Job의 상태

| 상태 | isActive | isCompleted | isCancelled |
| --- | --- | --- | --- |
| 실행 중 | true | false | false |
| 자식을 기다리는 중 | true | false | false |
| 취소되는 중 | false | false | true |
| 정상 완료 | false | true | false |
| 취소로 끝남 | false | true | true |

#### 스코프 밖으로 내보내면 안 되는 이유

- `GlobalScope.launch`나 직접 만든 `CoroutineScope()`에서 시작한 작업은 화면이 닫혀도 계속 돈다. 파괴된 뷰를 건드리거나 자원을 낭비한다.
- 화면보다 오래 살아야 하는 작업(저장 완료 보장)은 앱 수준 스코프를 주입받거나 WorkManager에 맡긴다.

### 주의할 점

GlobalScope.launch나 직접 만든 CoroutineScope(Job())에서 시작한 작업은 아무도 취소해 주지 않는다. 화면에 묶인 작업은 viewModelScope나 lifecycleScope에서 시작한다. suspend 함수 안에서 새 스코프를 만들지 말고 coroutineScope { } 로 호출자의 스코프에 연결한다.

### Android 실무에서는

viewModelScope는 ViewModel이 정리될 때 취소된다. 화면을 나가면 진행 중이던 네트워크 요청이 자동으로 취소된다.

### 직접 써 보기

~~~kotlin
import kotlinx.coroutines.*

suspend fun loadAll(): String = ____ {
    val a = async { delay(100); "A" }
    val b = async { delay(200); "B" }
    a.await() + b.await()
}

suspend fun loadWidgets() = ____ {
    val weather = async { delay(100); "날씨" }
    val broken = async<String> { throw IllegalStateException("뉴스 실패") }
    val news = try { broken.await() } catch (e: IllegalStateException) { "뉴스 없음" }
    println("${weather.await()}, $news")
}

fun main() = runBlocking {
    println(loadAll())
    loadWidgets()

    val parent = launch {
        launch { delay(1000); println("자식 완료") }
    }
    delay(100)
    parent.____()
    parent.join()
    println("부모 취소됨: ${parent.isCancelled}")
}
~~~

<details><summary>빈칸 정답</summary>

1. `coroutineScope`
2. `supervisorScope`
3. `cancel`

</details>

### 확인 문제

**문제 1.** coroutineScope { } 안의 자식 하나가 예외로 실패하면?

- 나머지 자식도 취소되고 예외가 호출자에게 던져진다
- 실패한 자식만 끝나고 나머지는 계속 실행된다
- 예외가 무시된다

<details><summary>정답과 해설</summary>

**나머지 자식도 취소되고 예외가 호출자에게 던져진다**

coroutineScope는 자식 전체를 하나의 작업으로 본다. 독립적으로 두려면 supervisorScope를 쓴다.

</details>

**문제 2.** 부모 Job을 cancel()하면 자식 코루틴은?

- 함께 취소된다
- 끝까지 실행된다
- 부모가 끝날 때까지 대기한다

<details><summary>정답과 해설</summary>

**함께 취소된다**

취소는 부모에서 자식 방향으로 전파된다.

</details>

**문제 3.** 서로 독립적인 위젯 여러 개를 동시에 불러오되 하나의 실패가 나머지에 영향을 주지 않게 하려면?

- supervisorScope
- coroutineScope
- GlobalScope

<details><summary>정답과 해설</summary>

**supervisorScope**

supervisorScope는 자식의 실패를 형제에게 전파하지 않는다. 각 자식의 예외는 직접 처리해야 한다.

</details>

**문제 4.** 출력은?

~~~kotlin
fun main() {
    runBlocking {
        launch { delay(100); print("1 ") }
        print("2 ")
    }
    print("3 ")
}
~~~

- 2 1 3
- 2 3 1
- 1 2 3

<details><summary>정답과 해설</summary>

**2 1 3**

runBlocking은 자식 launch가 끝날 때까지 끝나지 않는다. 그래서 3이 마지막이다.

</details>

## 종합 실습

viewModelScope에서 독립된 두 suspend 함수를 async로 호출하고 실패와 취소를 구분해 처리하세요.

<details><summary>예시 답안</summary>

~~~kotlin
viewModelScope.launch {
    try {
        coroutineScope {                         // async는 반드시 스코프로 묶는다
            val user = async { repository.loadUser() }
            val posts = async { repository.loadPosts() }
            render(user.await(), posts.await())
        }
    } catch (e: CancellationException) {
        throw e                                  // 취소는 다시 던진다
    } catch (e: IOException) {
        showError(e)                             // 실패는 UI 상태로
    }
}
// coroutineScope 없이 launch 바로 아래에서 async를 시작하면
// 한쪽이 실패할 때 부모 launch까지 취소되어 catch를 해도 앱이 종료된다.
~~~

</details>

## 면접에서 설명해 보기

suspend와 Thread blocking의 차이, 구조적 동시성, launch와 async 차이를 설명하세요.

---

> fun main이 있는 예제는 Kotlin Playground에서 그대로 실행할 수 있습니다. Android 예제는 발췌 코드이며 Gradle 의존성과 import가 필요합니다.
