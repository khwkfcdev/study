# 16강. 취소, 예외, 공유 상태

> 코루틴이 취소되거나 실패할 때 실제로 일어나는 일과 여러 코루틴이 같은 값을 바꿀 때의 안전장치를 다룹니다.

[목차](../CURRICULUM.md) · [학습실 안내](../README.md)

## 1. 취소는 협력적이다

**한 줄 요약:** cancel()은 스레드를 강제로 멈추지 않는다. 코루틴이 중단 지점(delay 등)에 도달하거나 isActive를 직접 확인할 때 CancellationException으로 끝난다.

~~~text
job.cancel() · cancelAndJoin() · isActive · ensureActive() · withTimeout(ms) · withTimeoutOrNull · withContext(NonCancellable)
~~~

### Java

~~~java
// 스레드 인터럽트도 협력적이라는 점은 같다.
Future<?> future = executor.submit(() -> {
    while (!Thread.currentThread().isInterrupted()) {
        // 작업
    }
});
future.cancel(true);   // interrupt 요청일 뿐 강제 종료가 아니다
~~~

### Kotlin

~~~kotlin
import kotlinx.coroutines.*

fun main() = runBlocking {
    val job = launch(Dispatchers.Default) {
        var i = 0L
        try {
            while (isActive) {            // 취소 여부를 직접 확인
                i++
            }
        } finally {
            println("정리 코드 실행")
        }
    }
    delay(50)
    job.cancelAndJoin()                   // 취소 요청 + 종료 대기
    println("취소 완료")

    val result = withTimeoutOrNull(100) {
        delay(1000)                       // 중단 지점에서 취소를 감지
        "완료"
    }
    println(result)

    val saver = launch {
        try {
            delay(1000)
        } finally {
            withContext(NonCancellable) { // 취소된 뒤에도 실행 보장
                delay(10)
                println("임시 파일 삭제")
            }
        }
    }
    delay(50)
    saver.cancelAndJoin()
}
~~~

<details><summary>실행 결과</summary>

~~~text
정리 코드 실행
취소 완료
null
임시 파일 삭제
~~~

</details>

### 코드 따라가기

1. cancelAndJoin이 Job을 취소 상태로 바꾸고 종료를 기다림
2. while (isActive)가 false를 보고 루프를 빠져나옴
3. finally의 정리 코드가 실행됨
4. withTimeoutOrNull은 100ms 뒤 delay를 취소하고 null을 반환
5. NonCancellable 블록 안에서는 이미 취소된 코루틴도 suspend 함수를 실행할 수 있음

### 개념 정리

취소 요청은 Job의 상태를 '취소 중'으로 바꿀 뿐이다. kotlinx.coroutines의 suspend 함수(delay, withContext, await 등)는 이 상태를 확인하고 CancellationException을 던진다. 중단 지점이 없는 CPU 루프는 취소를 알아채지 못하므로 isActive나 ensureActive()로 직접 확인해야 한다. CancellationException은 정상적인 종료 신호라서 부모에게 실패로 전파되지 않는다. 정리 코드는 finally에 두며, 취소된 뒤에도 suspend 함수를 호출해야 하면 withContext(NonCancellable)로 감싼다. withTimeout은 시간이 지나면 블록을 취소한다.

#### 취소 관련 API

| API | 동작 |
| --- | --- |
| `job.cancel()` | 취소를 요청하고 바로 돌아온다 |
| `job.cancelAndJoin()` | 취소를 요청하고 끝날 때까지 기다린다 |
| `scope.cancel()` | 스코프의 모든 코루틴을 취소한다. 그 스코프는 다시 쓸 수 없다 |
| `job.cancelChildren()` | 자식만 취소한다 |
| `isActive` | 취소됐는지 확인한다. 예외를 던지지 않는다 |
| `ensureActive()` | 취소됐으면 CancellationException을 던진다 |
| `yield()` | 취소를 확인하고 다른 코루틴에 실행 기회를 준다 |
| `withTimeout(ms) { }` | 시간이 넘으면 TimeoutCancellationException |
| `withTimeoutOrNull(ms) { }` | 시간이 넘으면 null |
| `withContext(NonCancellable) { }` | 취소된 뒤에도 suspend 함수를 부를 수 있다 |

#### 취소가 반영되는 곳과 안 되는 곳

- 반영된다: kotlinx.coroutines의 suspend 함수 전부. `delay`, `await`, `withContext`, `collect`, `Mutex.lock` 등.
- 반영되지 않는다: `Thread.sleep`과 블로킹 I/O, 중단 지점이 없는 계산 루프.
- 계산 루프에는 `ensureActive()`나 `yield()`를 넣는다. 블로킹 호출은 `runInterruptible { }`로 감싸면 취소 때 인터럽트된다.

#### CancellationException을 다루는 규칙

- 취소는 정상적인 종료다. 부모를 실패시키지 않고 예외 핸들러에도 가지 않는다.
- 잡았으면 다시 던진다. `catch (e: Exception)` 앞에 `catch (e: CancellationException) { throw e }`를 두거나, catch 안에서 `coroutineContext.ensureActive()`를 부른다.
- `runCatching`도 취소를 삼킨다.
- 이미 취소된 코루틴에서 suspend 함수를 부르면 바로 CancellationException이 난다. finally에서 suspend 정리 코드를 부르려면 `withContext(NonCancellable)`이 필요하다.

#### 정리 코드

`try { } finally { 정리 }`와 `use { }`는 취소될 때도 실행된다. 파일, 소켓, 리스너 해제는 여기에 둔다.

### 주의할 점

catch (e: Exception)은 CancellationException도 잡는다. 잡고 나서 다시 던지지 않으면 코루틴이 취소된 줄 모르고 계속 실행된다. 일반 예외를 잡는 블록에서는 CancellationException을 먼저 다시 던진다. withTimeout이 던지는 TimeoutCancellationException도 CancellationException의 하위 타입이다.

### Android 실무에서는

이미지 수백 장을 처리하는 루프 안에 ensureActive()를 넣어 화면을 나가면 바로 멈추게 한다. 네트워크 호출에는 withTimeout(10_000)으로 상한을 둔다.

### 직접 써 보기

~~~kotlin
import kotlinx.coroutines.*

fun main() = runBlocking {
    val job = launch(Dispatchers.Default) {
        var i = 0L
        try {
            while (____) {
                i++
            }
        } finally {
            println("정리 코드 실행")
        }
    }
    delay(50)
    job.____()
    println("취소 완료")

    val result = ____(100) {
        delay(1000)
        "완료"
    }
    println(result)

    val saver = launch {
        try {
            delay(1000)
        } finally {
            withContext(____) {
                delay(10)
                println("임시 파일 삭제")
            }
        }
    }
    delay(50)
    saver.cancelAndJoin()
}
~~~

<details><summary>빈칸 정답</summary>

1. `isActive`
2. `cancelAndJoin`
3. `withTimeoutOrNull`
4. `NonCancellable`

</details>

### 확인 문제

**문제 1.** 중단 지점이 없는 while (true) { 계산 } 루프를 가진 코루틴을 cancel()하면?

- 취소되지 않고 계속 실행된다
- 즉시 중단된다
- 예외로 앱이 종료된다

<details><summary>정답과 해설</summary>

**취소되지 않고 계속 실행된다**

취소는 코루틴이 스스로 확인해야 반영된다. 루프 안에서 isActive나 ensureActive()를 확인해야 한다.

</details>

**문제 2.** try { delay(1000) } catch (e: Exception) { log(e) } 의 문제는?

- 취소 신호인 CancellationException까지 삼킨다
- delay는 예외를 던지지 않으므로 catch가 쓸모없다
- 문제가 없다

<details><summary>정답과 해설</summary>

**취소 신호인 CancellationException까지 삼킨다**

취소도 예외로 전달된다. 잡았다면 다시 던져야 부모와 호출자가 취소를 알 수 있다.

</details>

**문제 3.** withTimeoutOrNull(100) { delay(500); "ok" } 의 결과는?

- null
- "ok"
- TimeoutException이 던져진다

<details><summary>정답과 해설</summary>

**null**

시간 안에 끝나지 않으면 블록을 취소하고 null을 돌려준다. withTimeout은 예외를 던진다.

</details>

## 2. 예외 전파: launch와 async

**한 줄 요약:** 자식 코루틴의 실패는 부모를 취소시킨다. launch 바깥을 try-catch로 감싸도 못 잡고, async의 await만 감싸도 부모는 이미 취소된다. 잡는 위치는 코루틴 안쪽이거나 coroutineScope 바깥이다.

~~~text
launch { try { } catch { } } · try { coroutineScope { async { } } } catch { } · CoroutineExceptionHandler · SupervisorJob
~~~

### Java

~~~java
// 다른 스레드에서 난 예외는 호출한 쪽의 try-catch로 잡히지 않는다는 점이 같다.
try {
    executor.execute(() -> { throw new IllegalStateException("서버 오류"); });
} catch (Exception e) {
    // 실행되지 않음
}
// Future.get()은 ExecutionException으로 감싸 다시 던진다(async와 await에 가깝다).
~~~

### Kotlin

~~~kotlin
import kotlinx.coroutines.*

suspend fun failing(): String { delay(50); throw IllegalStateException("서버 오류") }

fun main() = runBlocking {
    val handler = CoroutineExceptionHandler { _, e -> println("핸들러: ${e.message}") }
    val scope = CoroutineScope(SupervisorJob() + handler)   // viewModelScope와 같은 구성

    // 1) 잘못된 위치: launch 바깥의 try-catch는 잡지 못한다
    try {
        scope.launch { failing() }.join()
    } catch (e: Exception) {
        println("여기는 실행되지 않음")
    }

    // 2) 코루틴 안에서 잡기
    scope.launch {
        try {
            failing()
        } catch (e: IllegalStateException) {
            println("안에서 처리: ${e.message}")
        }
    }.join()

    // 3) async 여러 개: coroutineScope 바깥에서 잡기
    scope.launch {
        try {
            coroutineScope {
                val a = async { failing() }
                val b = async { delay(1000); "늦은 결과" }   // a가 실패하면 취소됨
                println(a.await() + b.await())
            }
        } catch (e: IllegalStateException) {
            println("스코프 밖에서 처리: ${e.message}")
        }
    }.join()
    println("앱은 계속 실행")
}
~~~

<details><summary>실행 결과</summary>

~~~text
핸들러: 서버 오류
안에서 처리: 서버 오류
스코프 밖에서 처리: 서버 오류
앱은 계속 실행
~~~

</details>

### 코드 따라가기

1. scope.launch는 코루틴을 시작하고 바로 Job을 반환하므로 예외는 나중에 다른 흐름에서 발생
2. 잡히지 않은 예외는 루트 코루틴의 CoroutineExceptionHandler로 전달
3. 코루틴 본문 안의 try-catch는 suspend 함수의 예외를 평범하게 잡음
4. async a의 실패가 coroutineScope를 취소시키고 b도 취소됨
5. coroutineScope가 예외를 다시 던져 바깥 catch에서 처리됨

### 개념 정리

launch로 시작한 코루틴에서 예외가 빠져나오면 그 코루틴은 실패하고 부모 Job을 취소시킨다. 예외는 부모를 타고 올라가 루트 코루틴의 CoroutineExceptionHandler에 전달된다(없으면 스레드의 기본 핸들러로 가고, Android에서는 앱이 종료된다). launch { } 호출은 코루틴을 시작만 하고 바로 돌아오므로 그 바깥의 try-catch는 아무것도 잡지 못한다. async는 예외를 Deferred에 담아 await에서 다시 던지지만, 일반 스코프의 자식이라면 그 전에 부모를 취소시킨다. 그래서 여러 async를 쓸 때는 coroutineScope로 묶고 그 바깥을 try-catch로 감싼다. viewModelScope는 SupervisorJob을 써서 한 launch의 실패가 다른 launch를 취소하지 않는다.

#### 빌더별 예외 동작

| 시작 방법 | 잡히지 않은 예외가 가는 곳 | 잡는 위치 |
| --- | --- | --- |
| 스코프에서 바로 시작한 `launch` | CoroutineExceptionHandler. 없으면 스레드의 기본 핸들러(Android에서는 앱 종료) | 코루틴 안의 try-catch |
| 다른 코루틴 안의 `launch` | 부모를 취소시키고 위로 전파 | 그 코루틴 안, 또는 감싼 coroutineScope의 바깥 |
| 스코프에서 바로 시작한 `async` | Deferred에 보관 | `await()`를 감싼 try-catch |
| 다른 코루틴 안의 `async` | 부모를 취소시키고 await에서도 던진다 | 감싼 coroutineScope의 바깥 |
| `coroutineScope { }` | 호출한 곳으로 다시 던진다 | 호출을 감싼 try-catch |
| `supervisorScope { }` 안의 `launch` | 핸들러로 간다. 형제는 계속 실행된다 | 각 자식 안 |
| Flow | collect하는 곳으로 던진다 | `catch { }` 연산자 또는 collect를 감싼 try-catch |

#### CoroutineExceptionHandler

- 스코프의 컨텍스트나 스코프에서 바로 시작한 launch에 넣어야 동작한다. 자식 launch에 넣으면 무시된다. async에는 효과가 없다.
- 핸들러가 불릴 때 그 코루틴은 이미 실패로 끝나 있다. 복구가 아니라 로그와 크래시 리포트용이다.

#### 계층별로 잡는 위치

| 계층 | 하는 일 |
| --- | --- |
| DataSource | 예외를 그대로 던진다 |
| Repository | 필요한 예외만 결과 타입으로 바꾼다. 취소는 다시 던진다 |
| ViewModel | `viewModelScope.launch { try { } catch (e: IOException) { 오류 상태로 } }` |
| 동시 호출 | `try { coroutineScope { async { }; async { } } } catch (e: IOException) { }` |
| 독립 작업 | `supervisorScope` 안에서 자식마다 try-catch |

#### 여러 자식이 함께 실패하면

먼저 난 예외가 전파되고 나머지는 그 예외의 suppressed 목록에 붙는다.

### 주의할 점

launch { val d = async { 실패 }; try { d.await() } catch (e: Exception) { } } 는 catch가 실행돼도 부모 launch가 이미 취소되어 예외가 위로 전파된다. Android에서는 앱이 종료된다. CoroutineExceptionHandler는 마지막 안전망일 뿐 복구 수단이 아니다. 핸들러가 불린 시점에 그 코루틴은 이미 끝났다.

### Android 실무에서는

ViewModel에서는 viewModelScope.launch { try { ... } catch (e: IOException) { _uiState.value = Error } } 처럼 launch 안에서 잡아 UI 상태로 바꾼다.

### 직접 써 보기

~~~kotlin
import kotlinx.coroutines.*

suspend fun failing(): String { delay(50); throw IllegalStateException("서버 오류") }

fun main() = runBlocking {
    val handler = ____ { _, e -> println("핸들러: ${e.message}") }
    val scope = CoroutineScope(____ + handler)

    try {
        scope.launch { failing() }.join()
    } catch (e: Exception) {
        println("여기는 실행되지 않음")
    }

    scope.launch {
        try {
            failing()
        } catch (e: IllegalStateException) {
            println("안에서 처리: ${e.message}")
        }
    }.join()

    scope.launch {
        try {
            ____ {
                val a = async { failing() }
                val b = async { delay(1000); "늦은 결과" }
                println(a.await() + b.await())
            }
        } catch (e: IllegalStateException) {
            println("스코프 밖에서 처리: ${e.message}")
        }
    }.join()
    println("앱은 계속 실행")
}
~~~

<details><summary>빈칸 정답</summary>

1. `CoroutineExceptionHandler`
2. `SupervisorJob()`
3. `coroutineScope`

</details>

### 확인 문제

**문제 1.** 아래 코드에서 "잡음"이 출력되는가?

~~~kotlin
try {
    scope.launch { throw RuntimeException("x") }
} catch (e: Exception) {
    println("잡음")
}
~~~

- 출력되지 않는다. 예외는 나중에 난다
- 출력된다. launch가 예외를 다시 던진다
- 출력된 뒤 코루틴이 다시 실행된다

<details><summary>정답과 해설</summary>

**출력되지 않는다. 예외는 나중에 난다**

try 블록은 launch 호출이 돌아오는 즉시 끝난다. 예외는 그 뒤 코루틴이 실행될 때 발생한다.

</details>

**문제 2.** 일반 launch 안에서 시작한 async가 실패했다. await를 try-catch로 감쌌다면?

- catch가 실행돼도 부모까지 취소된다
- 예외가 처리되고 부모는 계속 실행된다
- catch가 실행되지 않는다

<details><summary>정답과 해설</summary>

**catch가 실행돼도 부모까지 취소된다**

async의 실패는 await와 무관하게 부모를 취소시킨다. coroutineScope로 묶고 그 바깥에서 잡는다.

</details>

**문제 3.** viewModelScope에서 launch 하나가 실패해도 다른 launch가 취소되지 않는 이유는?

- SupervisorJob을 사용해서
- Dispatchers.Main에서 실행돼서
- 예외를 자동으로 무시해서

<details><summary>정답과 해설</summary>

**SupervisorJob을 사용해서**

SupervisorJob은 자식의 실패를 다른 자식에게 전파하지 않는다. 그래도 잡지 않은 예외는 앱을 종료시킨다.

</details>

## 3. 공유 상태와 동시성 안전 (심화)

**한 줄 요약:** 코루틴도 여러 스레드에서 동시에 돌면 count++가 깨진다. synchronized 대신 Mutex를 쓰고, 더 좋게는 상태를 한 곳(StateFlow.update)에서만 바꾼다.

~~~text
Mutex().withLock { } · MutableStateFlow.update { } · AtomicInteger
~~~

### Java

~~~java
private int count = 0;
synchronized void increment() { count++; }     // 스레드를 막는 락
private final AtomicInteger atomic = new AtomicInteger();
atomic.incrementAndGet();
// synchronized 블록 안에서는 suspend 함수를 호출할 수 없다 → Mutex
~~~

### Kotlin

~~~kotlin
import kotlinx.coroutines.*
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.sync.Mutex
import kotlinx.coroutines.sync.withLock

suspend fun repeatConcurrently(action: suspend () -> Unit) = coroutineScope {
    repeat(100) {
        launch(Dispatchers.Default) { repeat(1000) { action() } }
    }
}

fun main() = runBlocking {
    var unsafe = 0
    repeatConcurrently { unsafe++ }                  // 경쟁 상태
    println(unsafe <= 100_000)                       // 대개 100000보다 작다

    var guarded = 0
    val mutex = Mutex()
    repeatConcurrently { mutex.withLock { guarded++ } }
    println(guarded)

    val state = MutableStateFlow(0)
    repeatConcurrently { state.update { it + 1 } }   // 원자적 갱신
    println(state.value)
}
~~~

<details><summary>실행 결과</summary>

~~~text
true
100000
100000
~~~

</details>

### 코드 따라가기

1. 100개의 코루틴이 Default 스레드 풀에서 동시에 실행
2. unsafe++는 원자적이지 않아 증가가 사라질 수 있음
3. withLock은 한 번에 한 코루틴만 임계 구역에 들어가게 함
4. update는 현재 값으로 새 값을 계산하고, 그 사이 값이 바뀌었으면 다시 시도

### 개념 정리

Dispatchers.Default와 IO는 스레드 풀이라 여러 코루틴이 실제로 동시에 실행된다. count++는 읽기, 더하기, 쓰기 세 단계라서 겹치면 증가가 사라진다. synchronized 블록 안에서는 suspend 함수를 호출할 수 없고 대기하는 동안 스레드를 막는다. 코루틴에서는 기다리는 동안 스레드를 반납하는 Mutex.withLock을 쓴다. 값 하나의 갱신은 MutableStateFlow.update나 Atomic 타입이 락 없이 원자적으로 처리한다. 가장 단순한 방법은 상태 변경을 한 스레드(Main)로 모으는 것이다.

#### 공유 상태를 보호하는 방법

| 방법 | 코드 | 특징 |
| --- | --- | --- |
| 공유하지 않기 | 각 코루틴이 결과를 반환하고 `awaitAll()`로 모은다 | 가장 안전하다 |
| 한 스레드로 모으기 | `withContext(Dispatchers.Main)`, `Dispatchers.Default.limitedParallelism(1)` | 락이 필요 없다 |
| 원자적 갱신 | `MutableStateFlow.update { }`, `AtomicInteger` | 값 하나를 락 없이 |
| Mutex | `mutex.withLock { }` | 여러 단계를 묶을 때. 안에서 suspend 호출 가능 |
| 불변 객체 교체 | `state.update { it.copy(count = it.count + 1) }` | 읽는 쪽은 보호가 필요 없다 |

#### Mutex와 synchronized

| 항목 | `synchronized`, ReentrantLock | `Mutex` |
| --- | --- | --- |
| 기다릴 때 | 스레드를 막는다 | 코루틴을 멈추고 스레드는 반납한다 |
| 같은 락을 다시 잡기 | 된다 | 안 된다. 멈춰 버린다 |
| 안에서 suspend 함수 호출 | 안 된다 | 된다 |

- `@Volatile`은 다른 스레드가 최신 값을 보게 할 뿐이다. `count++`를 원자적으로 만들지는 않는다.

#### update가 안전한 이유

- `update { f(it) }`는 현재 값을 읽고, f로 새 값을 계산하고, 그 사이에 값이 바뀌지 않았을 때만 교체한다. 바뀌었으면 처음부터 다시 한다.
- 람다가 여러 번 실행될 수 있으므로 람다 안에서 다른 상태를 바꾸거나 로그를 찍지 않는다.
- `_state.value = _state.value.copy(...)`는 읽기와 쓰기가 따로라서 사이에 다른 갱신이 끼어들 수 있다.

#### ViewModel에서는

- `viewModelScope`의 코루틴은 Main 스레드에서 실행된다. ViewModel의 필드를 Main에서만 읽고 쓰면 보호가 필요 없다.
- `withContext(Dispatchers.IO)` 블록 안에서는 필드를 건드리지 않고 결과만 반환한다. 필드 갱신은 블록 밖(Main)에서 한다.

### 주의할 점

Mutex는 재진입이 안 된다. withLock 안에서 같은 Mutex를 다시 잡으면 영원히 멈춘다. _state.value = _state.value.copy(...) 는 읽기와 쓰기 사이에 다른 갱신이 끼어들 수 있으므로 _state.update { it.copy(...) } 를 쓴다.

### Android 실무에서는

ViewModel의 상태는 _uiState.update { it.copy(isLoading = false, items = result) } 로만 바꾼다. 여러 코루틴이 같은 캐시 Map을 채운다면 Mutex로 감싸거나 한 스레드에서만 수정한다.

### 직접 써 보기

~~~kotlin
import kotlinx.coroutines.*
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.sync.Mutex
import kotlinx.coroutines.sync.withLock

suspend fun repeatConcurrently(action: suspend () -> Unit) = coroutineScope {
    repeat(100) {
        launch(Dispatchers.Default) { repeat(1000) { action() } }
    }
}

fun main() = runBlocking {
    var unsafe = 0
    repeatConcurrently { unsafe++ }
    println(unsafe <= 100_000)

    var guarded = 0
    val mutex = ____()
    repeatConcurrently { mutex.____ { guarded++ } }
    println(guarded)

    val state = ____(0)
    repeatConcurrently { state.____ { it + 1 } }
    println(state.value)
}
~~~

<details><summary>빈칸 정답</summary>

1. `Mutex`
2. `withLock`
3. `MutableStateFlow`
4. `update`

</details>

### 확인 문제

**문제 1.** 코루틴에서 synchronized 대신 Mutex를 쓰는 이유는?

- 기다리는 동안 스레드를 막지 않아서
- synchronized는 Kotlin에서 쓸 수 없어서
- Mutex가 모든 경우에 더 빨라서

<details><summary>정답과 해설</summary>

**기다리는 동안 스레드를 막지 않아서**

synchronized는 스레드 단위 락이다. 코루틴은 중단 후 다른 스레드에서 재개될 수 있어 맞지 않는다.

</details>

**문제 2.** 여러 코루틴이 동시에 상태를 갱신할 때 안전한 코드는?

- _state.update { it + 1 }
- _state.value = _state.value + 1
- _state.value++

<details><summary>정답과 해설</summary>

**_state.update { it + 1 }**

읽기와 쓰기가 분리된 코드는 중간에 다른 갱신이 끼어들 수 있다. update는 원자적으로 처리한다.

</details>

## 종합 실습

여러 장의 사진을 동시에 업로드하는 함수를 작성하세요. (1) 한 장이 실패해도 나머지는 계속하고 (2) 화면을 나가면 전부 취소되며 (3) 성공한 장수를 안전하게 집계해야 합니다.

<details><summary>예시 답안</summary>

~~~kotlin
suspend fun uploadAll(photos: List<Photo>, api: UploadApi): Int = supervisorScope {
    val results = photos.map { photo ->
        async {
            try {
                api.upload(photo)          // suspend 함수
                true
            } catch (e: CancellationException) {
                throw e                    // 취소는 삼키지 않는다
            } catch (e: IOException) {
                false                      // 이 사진만 실패 처리
            }
        }
    }
    results.awaitAll().count { it }        // 공유 변수 없이 결과를 모아 집계
}

// ViewModel
// viewModelScope.launch { _uiState.value = Done(uploadAll(photos, api)) }
// 화면을 나가면 viewModelScope가 취소되어 진행 중인 업로드가 모두 취소된다.
~~~

</details>

## 면접에서 설명해 보기

launch와 async에서 예외가 전달되는 방식의 차이, CancellationException을 다시 던져야 하는 이유, 코루틴에서 공유 가변 상태를 보호하는 방법을 설명하세요.

---

> fun main이 있는 예제는 Kotlin Playground에서 그대로 실행할 수 있습니다. Android 예제는 발췌 코드이며 Gradle 의존성과 import가 필요합니다.
