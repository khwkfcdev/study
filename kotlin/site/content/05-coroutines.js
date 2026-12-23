// Coroutine과 Flow — 강의·주제·퀴즈 데이터. 이 파일을 직접 고친 뒤 scripts/export-lessons.mjs 를 실행하세요.
// 주제 id는 진도 저장 키입니다. 한 번 정한 id는 바꾸지 마세요(순서 변경·추가는 자유).
KA.addPart({
  id: "coroutines",
  title: "Coroutine과 Flow",
  lessons: [
    {
      id: "coroutines",
      title: "Coroutine 기초",
      desc: "suspend 함수, 스코프, Dispatcher, async를 직접 실행해 보며 구조적 동시성까지 이해합니다.",
      topics: [
        {
          id: "suspend-scope",
          title: "suspend와 CoroutineScope",
          level: "core",
          runnable: true,
          key: "콜백, Executor, Handler 조합을 위에서 아래로 읽히는 순차 코드로 바꾼다. suspend 함수는 스레드를 막지 않고 잠시 멈췄다가 이어서 실행된다.",
          syntax: "suspend fun · launch · delay · CoroutineScope",
          why: "suspend 함수는 실행을 일시 중단할 수 있는 함수다. suspend 자체는 새 스레드를 만들거나 자동으로 백그라운드에서 실행하지 않는다. launch는 CoroutineScope 안에서 코루틴을 시작하고 Job을 반환한다. delay는 스레드를 점유하며 기다리는 대신 코루틴을 일시 중단한다. 컴파일러는 suspend 함수를 상태 머신과 Continuation을 이용해 재개할 수 있게 변환한다.",
          detail: [
            { h: "코루틴의 기본 요소" },
            {
              table: {
                head: ["요소", "역할"],
                rows: [
                  ["`suspend fun`", "중간에 멈췄다 이어질 수 있는 함수. 다른 suspend 함수나 코루틴 안에서만 호출한다"],
                  ["`CoroutineScope`", "코루틴이 사는 범위. 취소의 단위다"],
                  ["`launch { }`", "결과가 없는 코루틴 시작. `Job`을 돌려준다"],
                  ["`async { }`", "결과가 있는 코루틴 시작. `Deferred<T>`를 돌려준다"],
                  ["`runBlocking { }`", "현재 스레드를 막고 코루틴 실행. main 함수와 테스트용"],
                  ["`Job`", "코루틴 핸들. `cancel()`, `join()`, `isActive`, `isCompleted`, `isCancelled`"],
                  ["`CoroutineContext`", "Job, Dispatcher, 이름, 예외 핸들러의 묶음"]
                ]
              }
            },
            { h: "Android에서 쓰는 스코프" },
            {
              table: {
                head: ["스코프", "취소되는 때", "실행 스레드"],
                rows: [
                  ["`viewModelScope`", "ViewModel이 정리될 때", "Main"],
                  ["`lifecycleScope`", "Activity나 Fragment가 파괴될 때", "Main"],
                  ["`viewLifecycleOwner.lifecycleScope`", "Fragment의 뷰가 파괴될 때", "Main"],
                  ["`rememberCoroutineScope()`", "Composable이 화면 구성에서 빠질 때", "Main"],
                  ["`GlobalScope`", "취소되지 않는다. 쓰지 않는다", "Default"]
                ]
              }
            },
            { h: "suspend가 뜻하는 것과 뜻하지 않는 것" },
            {
              list: [
                "뜻하는 것: 이 함수는 실행 도중 멈췄다가 나중에 이어질 수 있다.",
                "뜻하지 않는 것: 다른 스레드에서 실행된다, 백그라운드에서 돈다. 스레드는 Dispatcher가 정한다.",
                "멈추는 지점은 다른 suspend 함수를 부르는 곳이다(delay, withContext, await, Retrofit과 Room의 suspend 함수). IDE가 줄 번호 옆에 화살표 아이콘으로 표시한다.",
                "컴파일러는 suspend 함수를 마지막 인자로 Continuation을 받는 상태 머신으로 바꾼다. 지역 변수는 멈출 때 Continuation 객체에 저장된다.",
                "관례: suspend 함수는 어느 스레드에서 불러도 안전해야 한다(main-safe). 블로킹 작업은 함수 안에서 `withContext(Dispatchers.IO)`로 옮긴다."
              ]
            },
            { h: "스레드와 비교" },
            {
              table: {
                head: ["항목", "스레드", "코루틴"],
                rows: [
                  ["만드는 비용", "스택 메모리 약 1MB와 OS 자원", "작은 객체 하나"],
                  ["기다릴 때", "스레드를 점유한다(block)", "스레드를 반납한다(suspend)"],
                  ["취소", "interrupt를 직접 관리", "스코프를 취소하면 안의 코루틴이 함께 취소"],
                  ["결과 전달", "콜백이나 Future", "함수의 반환값"]
                ]
              }
            }
          ],
          java: `// 개념적으로 Executor / callback으로 구현
executor.execute(() -> {
    String name = fetchNameBlocking();
    mainHandler.post(() -> showName(name));
});`,
          kotlin: `import kotlinx.coroutines.*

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
}`,
          output: `launch 직후
이름: Kim
끝`,
          steps: [
            "runBlocking이 스코프를 만들고 본문을 코루틴으로 실행",
            "launch는 자식 코루틴을 예약하고 바로 Job을 반환",
            "그래서 \"launch 직후\"가 먼저 출력됨",
            "fetchName의 delay에서 코루틴이 멈추고 스레드는 다른 일을 할 수 있음",
            "300ms 뒤 멈춘 지점부터 이어서 실행되어 이름을 출력"
          ],
          pitfall: "suspend 함수 안에서 Thread.sleep이나 블로킹 I/O를 호출하면 스레드가 그대로 막힌다. suspend라는 표시만으로 안전해지지 않는다. runBlocking은 스레드를 막으므로 실습, 테스트, main 함수에서만 쓴다.",
          practice: "viewModelScope.launch에서 Repository의 suspend 데이터 요청을 실행한다.",
          fill: `import kotlinx.coroutines.*

«suspend fun» fetchName(): String {
    «delay»(300)
    return "Kim"
}

fun main() = «runBlocking» {
    val job = «launch» {
        val name = fetchName()
        println("이름: $name")
    }
    println("launch 직후")
    job.«join»()
    println("끝")
}`,
          quiz: [
            {
              q: "suspend 함수는 자동으로 IO 스레드에서 실행되는가?",
              options: [
                "예",
                "아니오",
                "delay를 호출할 때만 IO 스레드로 바뀐다"
              ],
              answer: 1,
              explain: "실행 스레드는 코루틴 컨텍스트/Dispatcher와 내부 구현에 따라 달라진다."
            },
            {
              q: "위 예제에서 가장 먼저 출력되는 줄은?",
              options: [
                "launch 직후",
                "이름: Kim",
                "끝"
              ],
              answer: 0,
              explain: "launch는 코루틴을 시작만 하고 바로 돌아온다. 자식 코루틴은 부모가 join에서 멈출 때 실행된다."
            },
            {
              q: "delay(1000)과 Thread.sleep(1000)의 차이는?",
              options: [
                "delay는 스레드를 반납하고 코루틴만 멈춘다",
                "차이가 없다",
                "delay가 시간을 더 정확하게 잰다"
              ],
              answer: 0,
              explain: "delay 동안 그 스레드는 다른 코루틴을 실행할 수 있다. Thread.sleep은 스레드 자체를 막는다."
            },
            {
              q: "출력은?",
              options: [
                "A B C",
                "B A C",
                "A C B"
              ],
              answer: 0,
              explain: "launch는 예약만 하고 돌아온다. delay에서 스레드가 비면 그때 B가 실행된다.",
              code: `fun main() = runBlocking {
    launch { print("B ") }
    print("A ")
    delay(10)
    print("C ")
}`
            }
          ]
        },
        {
          id: "dispatchers-async",
          title: "Dispatcher, withContext, async/await",
          level: "core",
          runnable: true,
          key: "스레드 전환은 withContext, 여러 작업의 동시 실행은 async와 await다. 순차 호출 두 번은 시간이 더해지고 async 두 개는 긴 쪽만큼만 걸린다.",
          syntax: "Dispatchers.Main · IO · Default · withContext · async · await",
          why: "Dispatcher는 코루틴을 어느 스레드(풀)에서 실행할지 정한다. Main은 UI, IO는 블로킹 I/O, Default는 CPU 연산용이다. withContext는 지정한 컨텍스트에서 블록을 실행하고 결과와 함께 원래 컨텍스트로 돌아온다. async는 결과를 나중에 받을 수 있는 Deferred<T>를 돌려주고 await로 값을 꺼낸다. 독립적인 작업 여러 개를 동시에 돌릴 때 쓴다. async는 coroutineScope { } 안에서 시작해야 하나가 실패했을 때 나머지가 함께 취소되고 예외가 호출자에게 한 번만 전달된다.",
          detail: [
            { h: "Dispatcher 종류" },
            {
              table: {
                head: ["Dispatcher", "스레드", "용도"],
                rows: [
                  ["`Dispatchers.Main`", "UI 스레드 하나", "화면 갱신, 가벼운 작업"],
                  ["`Dispatchers.Main.immediate`", "UI 스레드", "이미 Main이면 다시 예약하지 않고 바로 실행"],
                  ["`Dispatchers.IO`", "기본 최대 64개 스레드", "블로킹 I/O(파일, JDBC, 블로킹 네트워크 호출)"],
                  ["`Dispatchers.Default`", "CPU 코어 수만큼", "계산(정렬, 파싱, 이미지 처리)"],
                  ["`Dispatchers.Unconfined`", "호출한 스레드에서 시작", "일반 코드에서는 쓰지 않는다"]
                ]
              }
            },
            {
              list: [
                "Retrofit, Room, DataStore의 suspend 함수는 내부에서 스레드를 옮긴다. `withContext(Dispatchers.IO)`로 다시 감쌀 필요가 없다.",
                "Dispatcher는 생성자로 주입받으면 테스트에서 바꿀 수 있다."
              ]
            },
            { h: "launch와 async" },
            {
              table: {
                head: ["항목", "`launch`", "`async`"],
                rows: [
                  ["반환", "`Job`", "`Deferred<T>`"],
                  ["결과", "없다", "`await()`로 받는다"],
                  ["예외", "바로 부모에게 전파", "await에서 던져지고, 자식이면 부모도 취소시킨다"],
                  ["쓰는 경우", "실행만 하면 될 때", "여러 작업을 동시에 돌려 결과를 합칠 때"]
                ]
              }
            },
            {
              list: [
                "`async { f() }.await()`를 바로 붙여 쓰면 순차 실행과 같다. 스레드만 바꾸려는 것이면 `withContext`를 쓴다.",
                "여러 개를 한 번에: `ids.map { async { load(it) } }.awaitAll()`"
              ]
            },
            { h: "withContext" },
            {
              list: [
                "새 코루틴을 만들지 않는다. 블록을 지정한 컨텍스트에서 실행하고 결과와 함께 돌아온다.",
                "블록 안에서 예외가 나면 그대로 호출한 곳으로 던져진다. try-catch로 평범하게 잡는다.",
                "전형적인 위치는 Repository나 DataSource 안이다. 호출하는 ViewModel은 스레드를 신경 쓰지 않는다."
              ]
            },
            { h: "순차와 동시" },
            {
              lang: "kotlin",
              code: `// 순차: 걸리는 시간이 더해진다
val user = loadUser()
val posts = loadPosts()

// 동시: 오래 걸리는 쪽만큼 걸린다
coroutineScope {
    val user = async { loadUser() }
    val posts = async { loadPosts() }
    show(user.await(), posts.await())
}`
            },
            {
              list: [
                "뒤 호출이 앞 호출의 결과를 필요로 하면 순차로, 서로 무관하면 동시로 한다."
              ]
            }
          ],
          java: `CompletableFuture<User> a =
    CompletableFuture.supplyAsync(() -> loadUser());
CompletableFuture<List<Post>> b =
    CompletableFuture.supplyAsync(() -> loadPosts());
a.thenCombine(b, (user, posts) -> combine(user, posts));`,
          kotlin: `import kotlinx.coroutines.*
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
            println("\${user.await()} \${posts.await()}")
        }
    }
    println(sequential >= 600)
    println(concurrent < 600)
    println(heavyWork())
}`,
          output: `user [p1, p2]
true
true
500500`,
          steps: [
            "순차 호출은 loadUser가 끝난 뒤에 loadPosts를 시작",
            "async는 결과를 기다리지 않고 두 코루틴을 바로 시작",
            "await에서 결과가 준비될 때까지 멈춤",
            "withContext는 Default 스레드 풀에서 블록을 실행하고 원래 컨텍스트로 돌아옴"
          ],
          pitfall: "이미 메인 안전하게 구현된 Retrofit suspend 호출을 무조건 IO로 감싸야 하는 것은 아니다. CPU 작업의 dispatcher를 고려한다.",
          practice: "독립인 사용자 정보와 게시글 요청을 동시에 수행하고 결과를 합친다.",
          fill: `import kotlinx.coroutines.*
import kotlin.system.measureTimeMillis

suspend fun loadUser(): String { delay(300); return "user" }
suspend fun loadPosts(): List<String> { delay(300); return listOf("p1", "p2") }

suspend fun heavyWork(): Int = «withContext»(Dispatchers.«Default») {
    (1..1_000).sum()
}

fun main() = runBlocking {
    val sequential = measureTimeMillis {
        loadUser()
        loadPosts()
    }
    val concurrent = measureTimeMillis {
        coroutineScope {
            val user = «async» { loadUser() }
            val posts = async { loadPosts() }
            println("\${user.«await»()} \${posts.await()}")
        }
    }
    println(sequential >= 600)
    println(concurrent < 600)
    println(heavyWork())
}`,
          quiz: [
            {
              q: "async의 반환 타입은?",
              options: [
                "Job",
                "Deferred<T>",
                "Result<T>"
              ],
              answer: 1,
              explain: "Deferred는 결과를 가진 Job이며 await로 값을 얻을 수 있다."
            },
            {
              q: "val a = async { f() }; val b = async { g() }; a.await() + b.await() 에서 f와 g가 각각 1초 걸리면 전체 시간은?",
              options: [
                "약 1초",
                "약 2초",
                "0초에 가깝다"
              ],
              answer: 0,
              explain: "두 async가 동시에 실행되므로 더 오래 걸리는 쪽의 시간만큼 걸린다."
            },
            {
              q: "파일 읽기나 JDBC 호출 같은 블로킹 I/O를 실행할 Dispatcher는?",
              options: [
                "Dispatchers.IO",
                "Dispatchers.Main",
                "Dispatchers.Unconfined"
              ],
              answer: 0,
              explain: "IO는 블로킹 호출이 스레드를 오래 잡고 있어도 되도록 스레드 수가 넉넉한 풀이다. CPU 연산은 Default를 쓴다."
            }
          ]
        },
        {
          id: "structured-concurrency",
          title: "구조적 동시성: coroutineScope와 supervisorScope",
          level: "core",
          runnable: true,
          key: "코루틴은 항상 스코프 안에서 시작하고, 부모는 자식이 모두 끝나야 끝난다. 그래서 화면이 닫히면(스코프 취소) 그 안에서 시작한 작업이 전부 정리된다.",
          syntax: "coroutineScope { } · supervisorScope { } · 부모-자식 Job · job.cancel() · viewModelScope",
          why: "구조적 동시성은 코루틴을 부모-자식 관계로 묶는 원칙이다. 부모가 취소되면 자식이 모두 취소되고, 부모는 자식이 전부 끝날 때까지 완료되지 않는다. coroutineScope는 자식 하나가 실패하면 나머지 자식을 취소하고 예외를 호출자에게 던진다(전부 성공해야 의미 있는 작업에 쓴다). supervisorScope는 자식의 실패를 다른 자식에게 전파하지 않는다(서로 독립적인 작업에 쓴다). Java에서 Future 취소, Executor 종료, 콜백 해제를 각각 챙기던 일을 스코프 하나로 묶는 것이다.",
          detail: [
            { h: "세 가지 규칙" },
            {
              list: [
                "모든 코루틴은 스코프 안에서 시작하고 부모를 가진다.",
                "부모는 자식이 모두 끝나야 끝난다.",
                "취소는 부모에서 자식으로, 실패는 자식에서 부모로 전파된다."
              ]
            },
            { h: "스코프를 만드는 함수 비교" },
            {
              table: {
                head: ["함수", "새 코루틴을 만드나", "자식 하나가 실패하면", "쓰는 곳"],
                rows: [
                  ["`coroutineScope { }`", "아니다", "나머지 자식을 취소하고 예외를 던진다", "suspend 함수 안에서 동시 작업"],
                  ["`supervisorScope { }`", "아니다", "다른 자식에 영향이 없다", "서로 독립적인 작업 묶음"],
                  ["`withContext(ctx) { }`", "아니다", "coroutineScope와 같다", "실행 스레드 변경"],
                  ["`withTimeout(ms) { }`", "아니다", "coroutineScope와 같다", "시간 제한"],
                  ["`launch { }`", "만든다", "부모에게 전파", "결과가 필요 없는 작업"],
                  ["`async { }`", "만든다", "부모에게 전파하고 await에서도 던진다", "결과가 필요한 작업"]
                ]
              }
            },
            { h: "Job과 SupervisorJob" },
            {
              table: {
                head: ["항목", "`Job`", "`SupervisorJob`"],
                rows: [
                  ["자식이 실패하면", "부모와 다른 자식이 모두 취소된다", "실패한 자식만 끝난다"],
                  ["쓰이는 곳", "`coroutineScope`, 일반 `launch`", "`viewModelScope`, `lifecycleScope`, `supervisorScope`"]
                ]
              }
            },
            {
              list: [
                "흔한 실수: `launch(SupervisorJob()) { }`. 새 Job이 부모가 되어 원래 스코프와의 연결이 끊긴다. 스코프를 취소해도 이 코루틴은 취소되지 않는다. `supervisorScope { }`를 쓴다."
              ]
            },
            { h: "Job의 상태" },
            {
              table: {
                head: ["상태", "isActive", "isCompleted", "isCancelled"],
                rows: [
                  ["실행 중", "true", "false", "false"],
                  ["자식을 기다리는 중", "true", "false", "false"],
                  ["취소되는 중", "false", "false", "true"],
                  ["정상 완료", "false", "true", "false"],
                  ["취소로 끝남", "false", "true", "true"]
                ]
              }
            },
            { h: "스코프 밖으로 내보내면 안 되는 이유" },
            {
              list: [
                "`GlobalScope.launch`나 직접 만든 `CoroutineScope()`에서 시작한 작업은 화면이 닫혀도 계속 돈다. 파괴된 뷰를 건드리거나 자원을 낭비한다.",
                "화면보다 오래 살아야 하는 작업(저장 완료 보장)은 앱 수준 스코프를 주입받거나 WorkManager에 맡긴다."
              ]
            }
          ],
          java: `// Java에서 유사한 생명주기 관리는
// Future 취소, executor 종료, 콜백 해제 등을
// 직접 조합해야 함.`,
          kotlin: `import kotlinx.coroutines.*

suspend fun loadAll(): String = coroutineScope {      // 하나라도 실패하면 전체 실패
    val a = async { delay(100); "A" }
    val b = async { delay(200); "B" }
    a.await() + b.await()
}

suspend fun loadWidgets() = supervisorScope {         // 실패가 서로 전파되지 않음
    val weather = async { delay(100); "날씨" }
    val broken = async<String> { throw IllegalStateException("뉴스 실패") }
    val news = try { broken.await() } catch (e: IllegalStateException) { "뉴스 없음" }
    println("\${weather.await()}, $news")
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
    println("부모 취소됨: \${parent.isCancelled}")
}`,
          output: `AB
날씨, 뉴스 없음
부모 취소됨: true`,
          steps: [
            "coroutineScope는 두 async가 모두 끝나야 값을 반환",
            "supervisorScope에서는 broken의 실패가 weather를 취소하지 않음",
            "async의 예외는 await에서 다시 던져져 try-catch로 처리",
            "parent.cancel()이 자식 launch까지 취소해 \"자식 완료\"는 출력되지 않음"
          ],
          pitfall: "GlobalScope.launch나 직접 만든 CoroutineScope(Job())에서 시작한 작업은 아무도 취소해 주지 않는다. 화면에 묶인 작업은 viewModelScope나 lifecycleScope에서 시작한다. suspend 함수 안에서 새 스코프를 만들지 말고 coroutineScope { } 로 호출자의 스코프에 연결한다.",
          practice: "viewModelScope는 ViewModel이 정리될 때 취소된다. 화면을 나가면 진행 중이던 네트워크 요청이 자동으로 취소된다.",
          fill: `import kotlinx.coroutines.*

suspend fun loadAll(): String = «coroutineScope» {
    val a = async { delay(100); "A" }
    val b = async { delay(200); "B" }
    a.await() + b.await()
}

suspend fun loadWidgets() = «supervisorScope» {
    val weather = async { delay(100); "날씨" }
    val broken = async<String> { throw IllegalStateException("뉴스 실패") }
    val news = try { broken.await() } catch (e: IllegalStateException) { "뉴스 없음" }
    println("\${weather.await()}, $news")
}

fun main() = runBlocking {
    println(loadAll())
    loadWidgets()

    val parent = launch {
        launch { delay(1000); println("자식 완료") }
    }
    delay(100)
    parent.«cancel»()
    parent.join()
    println("부모 취소됨: \${parent.isCancelled}")
}`,
          quiz: [
            {
              q: "coroutineScope { } 안의 자식 하나가 예외로 실패하면?",
              options: [
                "나머지 자식도 취소되고 예외가 호출자에게 던져진다",
                "실패한 자식만 끝나고 나머지는 계속 실행된다",
                "예외가 무시된다"
              ],
              answer: 0,
              explain: "coroutineScope는 자식 전체를 하나의 작업으로 본다. 독립적으로 두려면 supervisorScope를 쓴다."
            },
            {
              q: "부모 Job을 cancel()하면 자식 코루틴은?",
              options: [
                "함께 취소된다",
                "끝까지 실행된다",
                "부모가 끝날 때까지 대기한다"
              ],
              answer: 0,
              explain: "취소는 부모에서 자식 방향으로 전파된다."
            },
            {
              q: "서로 독립적인 위젯 여러 개를 동시에 불러오되 하나의 실패가 나머지에 영향을 주지 않게 하려면?",
              options: [
                "supervisorScope",
                "coroutineScope",
                "GlobalScope"
              ],
              answer: 0,
              explain: "supervisorScope는 자식의 실패를 형제에게 전파하지 않는다. 각 자식의 예외는 직접 처리해야 한다."
            },
            {
              q: "출력은?",
              options: [
                "2 1 3",
                "2 3 1",
                "1 2 3"
              ],
              answer: 0,
              explain: "runBlocking은 자식 launch가 끝날 때까지 끝나지 않는다. 그래서 3이 마지막이다.",
              code: `fun main() {
    runBlocking {
        launch { delay(100); print("1 ") }
        print("2 ")
    }
    print("3 ")
}`
            }
          ]
        }
      ],
      project: {
        task: "viewModelScope에서 독립된 두 suspend 함수를 async로 호출하고 실패와 취소를 구분해 처리하세요.",
        solution: `viewModelScope.launch {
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
// 한쪽이 실패할 때 부모 launch까지 취소되어 catch를 해도 앱이 종료된다.`
      },
      interview: "suspend와 Thread blocking의 차이, 구조적 동시성, launch와 async 차이를 설명하세요."
    },
    {
      id: "coroutine-errors",
      title: "취소, 예외, 공유 상태",
      desc: "코루틴이 취소되거나 실패할 때 실제로 일어나는 일과 여러 코루틴이 같은 값을 바꿀 때의 안전장치를 다룹니다.",
      topics: [
        {
          id: "cancellation",
          title: "취소는 협력적이다",
          level: "core",
          runnable: true,
          key: "cancel()은 스레드를 강제로 멈추지 않는다. 코루틴이 중단 지점(delay 등)에 도달하거나 isActive를 직접 확인할 때 CancellationException으로 끝난다.",
          syntax: "job.cancel() · cancelAndJoin() · isActive · ensureActive() · withTimeout(ms) · withTimeoutOrNull · withContext(NonCancellable)",
          why: "취소 요청은 Job의 상태를 '취소 중'으로 바꿀 뿐이다. kotlinx.coroutines의 suspend 함수(delay, withContext, await 등)는 이 상태를 확인하고 CancellationException을 던진다. 중단 지점이 없는 CPU 루프는 취소를 알아채지 못하므로 isActive나 ensureActive()로 직접 확인해야 한다. CancellationException은 정상적인 종료 신호라서 부모에게 실패로 전파되지 않는다. 정리 코드는 finally에 두며, 취소된 뒤에도 suspend 함수를 호출해야 하면 withContext(NonCancellable)로 감싼다. withTimeout은 시간이 지나면 블록을 취소한다.",
          detail: [
            { h: "취소 관련 API" },
            {
              table: {
                head: ["API", "동작"],
                rows: [
                  ["`job.cancel()`", "취소를 요청하고 바로 돌아온다"],
                  ["`job.cancelAndJoin()`", "취소를 요청하고 끝날 때까지 기다린다"],
                  ["`scope.cancel()`", "스코프의 모든 코루틴을 취소한다. 그 스코프는 다시 쓸 수 없다"],
                  ["`job.cancelChildren()`", "자식만 취소한다"],
                  ["`isActive`", "취소됐는지 확인한다. 예외를 던지지 않는다"],
                  ["`ensureActive()`", "취소됐으면 CancellationException을 던진다"],
                  ["`yield()`", "취소를 확인하고 다른 코루틴에 실행 기회를 준다"],
                  ["`withTimeout(ms) { }`", "시간이 넘으면 TimeoutCancellationException"],
                  ["`withTimeoutOrNull(ms) { }`", "시간이 넘으면 null"],
                  ["`withContext(NonCancellable) { }`", "취소된 뒤에도 suspend 함수를 부를 수 있다"]
                ]
              }
            },
            { h: "취소가 반영되는 곳과 안 되는 곳" },
            {
              list: [
                "반영된다: kotlinx.coroutines의 suspend 함수 전부. `delay`, `await`, `withContext`, `collect`, `Mutex.lock` 등.",
                "반영되지 않는다: `Thread.sleep`과 블로킹 I/O, 중단 지점이 없는 계산 루프.",
                "계산 루프에는 `ensureActive()`나 `yield()`를 넣는다. 블로킹 호출은 `runInterruptible { }`로 감싸면 취소 때 인터럽트된다."
              ]
            },
            { h: "CancellationException을 다루는 규칙" },
            {
              list: [
                "취소는 정상적인 종료다. 부모를 실패시키지 않고 예외 핸들러에도 가지 않는다.",
                "잡았으면 다시 던진다. `catch (e: Exception)` 앞에 `catch (e: CancellationException) { throw e }`를 두거나, catch 안에서 `coroutineContext.ensureActive()`를 부른다.",
                "`runCatching`도 취소를 삼킨다.",
                "이미 취소된 코루틴에서 suspend 함수를 부르면 바로 CancellationException이 난다. finally에서 suspend 정리 코드를 부르려면 `withContext(NonCancellable)`이 필요하다."
              ]
            },
            { h: "정리 코드" },
            { p: "`try { } finally { 정리 }`와 `use { }`는 취소될 때도 실행된다. 파일, 소켓, 리스너 해제는 여기에 둔다." }
          ],
          java: `// 스레드 인터럽트도 협력적이라는 점은 같다.
Future<?> future = executor.submit(() -> {
    while (!Thread.currentThread().isInterrupted()) {
        // 작업
    }
});
future.cancel(true);   // interrupt 요청일 뿐 강제 종료가 아니다`,
          kotlin: `import kotlinx.coroutines.*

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
}`,
          output: `정리 코드 실행
취소 완료
null
임시 파일 삭제`,
          steps: [
            "cancelAndJoin이 Job을 취소 상태로 바꾸고 종료를 기다림",
            "while (isActive)가 false를 보고 루프를 빠져나옴",
            "finally의 정리 코드가 실행됨",
            "withTimeoutOrNull은 100ms 뒤 delay를 취소하고 null을 반환",
            "NonCancellable 블록 안에서는 이미 취소된 코루틴도 suspend 함수를 실행할 수 있음"
          ],
          pitfall: "catch (e: Exception)은 CancellationException도 잡는다. 잡고 나서 다시 던지지 않으면 코루틴이 취소된 줄 모르고 계속 실행된다. 일반 예외를 잡는 블록에서는 CancellationException을 먼저 다시 던진다. withTimeout이 던지는 TimeoutCancellationException도 CancellationException의 하위 타입이다.",
          practice: "이미지 수백 장을 처리하는 루프 안에 ensureActive()를 넣어 화면을 나가면 바로 멈추게 한다. 네트워크 호출에는 withTimeout(10_000)으로 상한을 둔다.",
          fill: `import kotlinx.coroutines.*

fun main() = runBlocking {
    val job = launch(Dispatchers.Default) {
        var i = 0L
        try {
            while («isActive») {
                i++
            }
        } finally {
            println("정리 코드 실행")
        }
    }
    delay(50)
    job.«cancelAndJoin»()
    println("취소 완료")

    val result = «withTimeoutOrNull»(100) {
        delay(1000)
        "완료"
    }
    println(result)

    val saver = launch {
        try {
            delay(1000)
        } finally {
            withContext(«NonCancellable») {
                delay(10)
                println("임시 파일 삭제")
            }
        }
    }
    delay(50)
    saver.cancelAndJoin()
}`,
          quiz: [
            {
              q: "중단 지점이 없는 while (true) { 계산 } 루프를 가진 코루틴을 cancel()하면?",
              options: [
                "취소되지 않고 계속 실행된다",
                "즉시 중단된다",
                "예외로 앱이 종료된다"
              ],
              answer: 0,
              explain: "취소는 코루틴이 스스로 확인해야 반영된다. 루프 안에서 isActive나 ensureActive()를 확인해야 한다."
            },
            {
              q: "try { delay(1000) } catch (e: Exception) { log(e) } 의 문제는?",
              options: [
                "취소 신호인 CancellationException까지 삼킨다",
                "delay는 예외를 던지지 않으므로 catch가 쓸모없다",
                "문제가 없다"
              ],
              answer: 0,
              explain: "취소도 예외로 전달된다. 잡았다면 다시 던져야 부모와 호출자가 취소를 알 수 있다."
            },
            {
              q: "withTimeoutOrNull(100) { delay(500); \"ok\" } 의 결과는?",
              options: [
                "null",
                "\"ok\"",
                "TimeoutException이 던져진다"
              ],
              answer: 0,
              explain: "시간 안에 끝나지 않으면 블록을 취소하고 null을 돌려준다. withTimeout은 예외를 던진다."
            }
          ]
        },
        {
          id: "exception-propagation",
          title: "예외 전파: launch와 async",
          level: "core",
          runnable: true,
          key: "자식 코루틴의 실패는 부모를 취소시킨다. launch 바깥을 try-catch로 감싸도 못 잡고, async의 await만 감싸도 부모는 이미 취소된다. 잡는 위치는 코루틴 안쪽이거나 coroutineScope 바깥이다.",
          syntax: "launch { try { } catch { } } · try { coroutineScope { async { } } } catch { } · CoroutineExceptionHandler · SupervisorJob",
          why: "launch로 시작한 코루틴에서 예외가 빠져나오면 그 코루틴은 실패하고 부모 Job을 취소시킨다. 예외는 부모를 타고 올라가 루트 코루틴의 CoroutineExceptionHandler에 전달된다(없으면 스레드의 기본 핸들러로 가고, Android에서는 앱이 종료된다). launch { } 호출은 코루틴을 시작만 하고 바로 돌아오므로 그 바깥의 try-catch는 아무것도 잡지 못한다. async는 예외를 Deferred에 담아 await에서 다시 던지지만, 일반 스코프의 자식이라면 그 전에 부모를 취소시킨다. 그래서 여러 async를 쓸 때는 coroutineScope로 묶고 그 바깥을 try-catch로 감싼다. viewModelScope는 SupervisorJob을 써서 한 launch의 실패가 다른 launch를 취소하지 않는다.",
          detail: [
            { h: "빌더별 예외 동작" },
            {
              table: {
                head: ["시작 방법", "잡히지 않은 예외가 가는 곳", "잡는 위치"],
                rows: [
                  ["스코프에서 바로 시작한 `launch`", "CoroutineExceptionHandler. 없으면 스레드의 기본 핸들러(Android에서는 앱 종료)", "코루틴 안의 try-catch"],
                  ["다른 코루틴 안의 `launch`", "부모를 취소시키고 위로 전파", "그 코루틴 안, 또는 감싼 coroutineScope의 바깥"],
                  ["스코프에서 바로 시작한 `async`", "Deferred에 보관", "`await()`를 감싼 try-catch"],
                  ["다른 코루틴 안의 `async`", "부모를 취소시키고 await에서도 던진다", "감싼 coroutineScope의 바깥"],
                  ["`coroutineScope { }`", "호출한 곳으로 다시 던진다", "호출을 감싼 try-catch"],
                  ["`supervisorScope { }` 안의 `launch`", "핸들러로 간다. 형제는 계속 실행된다", "각 자식 안"],
                  ["Flow", "collect하는 곳으로 던진다", "`catch { }` 연산자 또는 collect를 감싼 try-catch"]
                ]
              }
            },
            { h: "CoroutineExceptionHandler" },
            {
              list: [
                "스코프의 컨텍스트나 스코프에서 바로 시작한 launch에 넣어야 동작한다. 자식 launch에 넣으면 무시된다. async에는 효과가 없다.",
                "핸들러가 불릴 때 그 코루틴은 이미 실패로 끝나 있다. 복구가 아니라 로그와 크래시 리포트용이다."
              ]
            },
            { h: "계층별로 잡는 위치" },
            {
              table: {
                head: ["계층", "하는 일"],
                rows: [
                  ["DataSource", "예외를 그대로 던진다"],
                  ["Repository", "필요한 예외만 결과 타입으로 바꾼다. 취소는 다시 던진다"],
                  ["ViewModel", "`viewModelScope.launch { try { } catch (e: IOException) { 오류 상태로 } }`"],
                  ["동시 호출", "`try { coroutineScope { async { }; async { } } } catch (e: IOException) { }`"],
                  ["독립 작업", "`supervisorScope` 안에서 자식마다 try-catch"]
                ]
              }
            },
            { h: "여러 자식이 함께 실패하면" },
            { p: "먼저 난 예외가 전파되고 나머지는 그 예외의 suppressed 목록에 붙는다." }
          ],
          java: `// 다른 스레드에서 난 예외는 호출한 쪽의 try-catch로 잡히지 않는다는 점이 같다.
try {
    executor.execute(() -> { throw new IllegalStateException("서버 오류"); });
} catch (Exception e) {
    // 실행되지 않음
}
// Future.get()은 ExecutionException으로 감싸 다시 던진다(async와 await에 가깝다).`,
          kotlin: `import kotlinx.coroutines.*

suspend fun failing(): String { delay(50); throw IllegalStateException("서버 오류") }

fun main() = runBlocking {
    val handler = CoroutineExceptionHandler { _, e -> println("핸들러: \${e.message}") }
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
            println("안에서 처리: \${e.message}")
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
            println("스코프 밖에서 처리: \${e.message}")
        }
    }.join()
    println("앱은 계속 실행")
}`,
          output: `핸들러: 서버 오류
안에서 처리: 서버 오류
스코프 밖에서 처리: 서버 오류
앱은 계속 실행`,
          steps: [
            "scope.launch는 코루틴을 시작하고 바로 Job을 반환하므로 예외는 나중에 다른 흐름에서 발생",
            "잡히지 않은 예외는 루트 코루틴의 CoroutineExceptionHandler로 전달",
            "코루틴 본문 안의 try-catch는 suspend 함수의 예외를 평범하게 잡음",
            "async a의 실패가 coroutineScope를 취소시키고 b도 취소됨",
            "coroutineScope가 예외를 다시 던져 바깥 catch에서 처리됨"
          ],
          pitfall: "launch { val d = async { 실패 }; try { d.await() } catch (e: Exception) { } } 는 catch가 실행돼도 부모 launch가 이미 취소되어 예외가 위로 전파된다. Android에서는 앱이 종료된다. CoroutineExceptionHandler는 마지막 안전망일 뿐 복구 수단이 아니다. 핸들러가 불린 시점에 그 코루틴은 이미 끝났다.",
          practice: "ViewModel에서는 viewModelScope.launch { try { ... } catch (e: IOException) { _uiState.value = Error } } 처럼 launch 안에서 잡아 UI 상태로 바꾼다.",
          fill: `import kotlinx.coroutines.*

suspend fun failing(): String { delay(50); throw IllegalStateException("서버 오류") }

fun main() = runBlocking {
    val handler = «CoroutineExceptionHandler» { _, e -> println("핸들러: \${e.message}") }
    val scope = CoroutineScope(«SupervisorJob()» + handler)

    try {
        scope.launch { failing() }.join()
    } catch (e: Exception) {
        println("여기는 실행되지 않음")
    }

    scope.launch {
        try {
            failing()
        } catch (e: IllegalStateException) {
            println("안에서 처리: \${e.message}")
        }
    }.join()

    scope.launch {
        try {
            «coroutineScope» {
                val a = async { failing() }
                val b = async { delay(1000); "늦은 결과" }
                println(a.await() + b.await())
            }
        } catch (e: IllegalStateException) {
            println("스코프 밖에서 처리: \${e.message}")
        }
    }.join()
    println("앱은 계속 실행")
}`,
          quiz: [
            {
              q: "아래 코드에서 \"잡음\"이 출력되는가?",
              options: [
                "출력되지 않는다. 예외는 나중에 난다",
                "출력된다. launch가 예외를 다시 던진다",
                "출력된 뒤 코루틴이 다시 실행된다"
              ],
              answer: 0,
              explain: "try 블록은 launch 호출이 돌아오는 즉시 끝난다. 예외는 그 뒤 코루틴이 실행될 때 발생한다.",
              code: `try {
    scope.launch { throw RuntimeException("x") }
} catch (e: Exception) {
    println("잡음")
}`
            },
            {
              q: "일반 launch 안에서 시작한 async가 실패했다. await를 try-catch로 감쌌다면?",
              options: [
                "catch가 실행돼도 부모까지 취소된다",
                "예외가 처리되고 부모는 계속 실행된다",
                "catch가 실행되지 않는다"
              ],
              answer: 0,
              explain: "async의 실패는 await와 무관하게 부모를 취소시킨다. coroutineScope로 묶고 그 바깥에서 잡는다."
            },
            {
              q: "viewModelScope에서 launch 하나가 실패해도 다른 launch가 취소되지 않는 이유는?",
              options: [
                "SupervisorJob을 사용해서",
                "Dispatchers.Main에서 실행돼서",
                "예외를 자동으로 무시해서"
              ],
              answer: 0,
              explain: "SupervisorJob은 자식의 실패를 다른 자식에게 전파하지 않는다. 그래도 잡지 않은 예외는 앱을 종료시킨다."
            }
          ]
        },
        {
          id: "shared-state",
          title: "공유 상태와 동시성 안전",
          level: "deep",
          runnable: true,
          key: "코루틴도 여러 스레드에서 동시에 돌면 count++가 깨진다. synchronized 대신 Mutex를 쓰고, 더 좋게는 상태를 한 곳(StateFlow.update)에서만 바꾼다.",
          syntax: "Mutex().withLock { } · MutableStateFlow.update { } · AtomicInteger",
          why: "Dispatchers.Default와 IO는 스레드 풀이라 여러 코루틴이 실제로 동시에 실행된다. count++는 읽기, 더하기, 쓰기 세 단계라서 겹치면 증가가 사라진다. synchronized 블록 안에서는 suspend 함수를 호출할 수 없고 대기하는 동안 스레드를 막는다. 코루틴에서는 기다리는 동안 스레드를 반납하는 Mutex.withLock을 쓴다. 값 하나의 갱신은 MutableStateFlow.update나 Atomic 타입이 락 없이 원자적으로 처리한다. 가장 단순한 방법은 상태 변경을 한 스레드(Main)로 모으는 것이다.",
          detail: [
            { h: "공유 상태를 보호하는 방법" },
            {
              table: {
                head: ["방법", "코드", "특징"],
                rows: [
                  ["공유하지 않기", "각 코루틴이 결과를 반환하고 `awaitAll()`로 모은다", "가장 안전하다"],
                  ["한 스레드로 모으기", "`withContext(Dispatchers.Main)`, `Dispatchers.Default.limitedParallelism(1)`", "락이 필요 없다"],
                  ["원자적 갱신", "`MutableStateFlow.update { }`, `AtomicInteger`", "값 하나를 락 없이"],
                  ["Mutex", "`mutex.withLock { }`", "여러 단계를 묶을 때. 안에서 suspend 호출 가능"],
                  ["불변 객체 교체", "`state.update { it.copy(count = it.count + 1) }`", "읽는 쪽은 보호가 필요 없다"]
                ]
              }
            },
            { h: "Mutex와 synchronized" },
            {
              table: {
                head: ["항목", "`synchronized`, ReentrantLock", "`Mutex`"],
                rows: [
                  ["기다릴 때", "스레드를 막는다", "코루틴을 멈추고 스레드는 반납한다"],
                  ["같은 락을 다시 잡기", "된다", "안 된다. 멈춰 버린다"],
                  ["안에서 suspend 함수 호출", "안 된다", "된다"]
                ]
              }
            },
            {
              list: [
                "`@Volatile`은 다른 스레드가 최신 값을 보게 할 뿐이다. `count++`를 원자적으로 만들지는 않는다."
              ]
            },
            { h: "update가 안전한 이유" },
            {
              list: [
                "`update { f(it) }`는 현재 값을 읽고, f로 새 값을 계산하고, 그 사이에 값이 바뀌지 않았을 때만 교체한다. 바뀌었으면 처음부터 다시 한다.",
                "람다가 여러 번 실행될 수 있으므로 람다 안에서 다른 상태를 바꾸거나 로그를 찍지 않는다.",
                "`_state.value = _state.value.copy(...)`는 읽기와 쓰기가 따로라서 사이에 다른 갱신이 끼어들 수 있다."
              ]
            },
            { h: "ViewModel에서는" },
            {
              list: [
                "`viewModelScope`의 코루틴은 Main 스레드에서 실행된다. ViewModel의 필드를 Main에서만 읽고 쓰면 보호가 필요 없다.",
                "`withContext(Dispatchers.IO)` 블록 안에서는 필드를 건드리지 않고 결과만 반환한다. 필드 갱신은 블록 밖(Main)에서 한다."
              ]
            }
          ],
          java: `private int count = 0;
synchronized void increment() { count++; }     // 스레드를 막는 락
private final AtomicInteger atomic = new AtomicInteger();
atomic.incrementAndGet();
// synchronized 블록 안에서는 suspend 함수를 호출할 수 없다 → Mutex`,
          kotlin: `import kotlinx.coroutines.*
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
}`,
          output: `true
100000
100000`,
          steps: [
            "100개의 코루틴이 Default 스레드 풀에서 동시에 실행",
            "unsafe++는 원자적이지 않아 증가가 사라질 수 있음",
            "withLock은 한 번에 한 코루틴만 임계 구역에 들어가게 함",
            "update는 현재 값으로 새 값을 계산하고, 그 사이 값이 바뀌었으면 다시 시도"
          ],
          pitfall: "Mutex는 재진입이 안 된다. withLock 안에서 같은 Mutex를 다시 잡으면 영원히 멈춘다. _state.value = _state.value.copy(...) 는 읽기와 쓰기 사이에 다른 갱신이 끼어들 수 있으므로 _state.update { it.copy(...) } 를 쓴다.",
          practice: "ViewModel의 상태는 _uiState.update { it.copy(isLoading = false, items = result) } 로만 바꾼다. 여러 코루틴이 같은 캐시 Map을 채운다면 Mutex로 감싸거나 한 스레드에서만 수정한다.",
          fill: `import kotlinx.coroutines.*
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
    val mutex = «Mutex»()
    repeatConcurrently { mutex.«withLock» { guarded++ } }
    println(guarded)

    val state = «MutableStateFlow»(0)
    repeatConcurrently { state.«update» { it + 1 } }
    println(state.value)
}`,
          quiz: [
            {
              q: "코루틴에서 synchronized 대신 Mutex를 쓰는 이유는?",
              options: [
                "기다리는 동안 스레드를 막지 않아서",
                "synchronized는 Kotlin에서 쓸 수 없어서",
                "Mutex가 모든 경우에 더 빨라서"
              ],
              answer: 0,
              explain: "synchronized는 스레드 단위 락이다. 코루틴은 중단 후 다른 스레드에서 재개될 수 있어 맞지 않는다."
            },
            {
              q: "여러 코루틴이 동시에 상태를 갱신할 때 안전한 코드는?",
              options: [
                "_state.update { it + 1 }",
                "_state.value = _state.value + 1",
                "_state.value++"
              ],
              answer: 0,
              explain: "읽기와 쓰기가 분리된 코드는 중간에 다른 갱신이 끼어들 수 있다. update는 원자적으로 처리한다."
            }
          ]
        }
      ],
      project: {
        task: "여러 장의 사진을 동시에 업로드하는 함수를 작성하세요. (1) 한 장이 실패해도 나머지는 계속하고 (2) 화면을 나가면 전부 취소되며 (3) 성공한 장수를 안전하게 집계해야 합니다.",
        solution: `suspend fun uploadAll(photos: List<Photo>, api: UploadApi): Int = supervisorScope {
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
// 화면을 나가면 viewModelScope가 취소되어 진행 중인 업로드가 모두 취소된다.`
      },
      interview: "launch와 async에서 예외가 전달되는 방식의 차이, CancellationException을 다시 던져야 하는 이유, 코루틴에서 공유 가변 상태를 보호하는 방법을 설명하세요."
    },
    {
      id: "flow",
      title: "Flow, StateFlow, SharedFlow",
      desc: "시간에 따라 여러 값을 내보내는 Flow를 만들고 변환하고, 화면 상태로 안전하게 연결합니다.",
      topics: [
        {
          id: "flow-collect",
          title: "Flow와 collect",
          level: "core",
          runnable: true,
          key: "suspend 함수가 값 하나를 돌려준다면 Flow는 여러 값을 시간에 걸쳐 돌려준다. collect하기 전에는 아무것도 실행되지 않는다(cold).",
          syntax: "flow { emit(value) } · collect { } · map · filter · first() · toList()",
          why: "Flow는 여러 값을 순차적으로 비동기 전달하는 스트림 타입이다. flow 빌더로 만든 일반 Flow는 cold하다: collector가 collect할 때 블록이 실행된다. emit은 값을 보내고 collect는 값을 받는 suspend 함수다. map, filter는 스트림 중간 연산이고 flowOn은 앞쪽 upstream 실행 컨텍스트를 바꾼다.",
          detail: [
            { h: "비동기 결과를 돌려주는 형태" },
            {
              table: {
                head: ["선언", "값의 개수", "예"],
                rows: [
                  ["`suspend fun load(): T`", "하나", "네트워크 요청 한 번"],
                  ["`fun observe(): Flow<T>`", "여러 개, 시간에 걸쳐", "DB 변경 관찰, 위치 갱신, 입력 변화"],
                  ["`fun generate(): Sequence<T>`", "여러 개, 동기", "계산으로 만드는 목록"]
                ]
              }
            },
            {
              list: [
                "Flow를 돌려주는 함수는 보통 suspend가 아니다. 멈추는 것은 수집할 때다."
              ]
            },
            { h: "Flow를 만드는 방법" },
            {
              table: {
                head: ["방법", "쓰는 경우"],
                rows: [
                  ["`flow { emit(x) }`", "일반적인 경우"],
                  ["`flowOf(1, 2, 3)`, `list.asFlow()`", "정해진 값"],
                  ["`callbackFlow { trySend(x); awaitClose { 해제 } }`", "리스너 방식 API를 Flow로 감쌀 때"],
                  ["`MutableStateFlow(초기값)`, `MutableSharedFlow()`", "코드에서 값을 밀어 넣을 때"],
                  ["Room DAO의 `Flow<T>` 반환, DataStore의 `data`", "라이브러리가 제공"]
                ]
              }
            },
            { h: "종단 연산" },
            {
              table: {
                head: ["연산", "동작"],
                rows: [
                  ["`collect { }`", "값이 올 때마다 처리"],
                  ["`collectLatest { }`", "새 값이 오면 이전 값의 처리를 취소"],
                  ["`first()`, `firstOrNull()`", "첫 값만 받고 수집을 끝낸다"],
                  ["`toList()`", "전부 모은다. 끝나는 Flow에만"],
                  ["`launchIn(scope)`", "새 코루틴에서 수집을 시작한다"],
                  ["`stateIn(...)`, `shareIn(...)`", "hot Flow로 바꾼다"]
                ]
              }
            },
            { h: "cold와 hot" },
            {
              table: {
                head: ["항목", "cold(`flow { }`)", "hot(StateFlow, SharedFlow)"],
                rows: [
                  ["실행 시작", "수집할 때마다 처음부터", "수집자와 상관없이 존재"],
                  ["수집자 사이", "각자 따로 실행", "같은 값을 공유"],
                  ["끝", "블록이 끝나면 완료", "끝나지 않는다"]
                ]
              }
            },
            { h: "알아 둘 동작" },
            {
              list: [
                "`emit`은 수집자가 그 값을 처리할 때까지 기다린다. 생산이 소비보다 빨라도 값이 쌓이지 않는다. 쌓아 두려면 `buffer()`, 최신 값만 필요하면 `conflate()`를 쓴다.",
                "`flow { }` 안에서 `withContext`로 스레드를 바꿔 emit하면 예외가 난다. 실행 스레드는 `flowOn`으로 바꾼다.",
                "수집을 멈추려면 수집하는 코루틴을 취소한다."
              ]
            },
            { h: "RxJava 대응" },
            {
              table: {
                head: ["RxJava", "코루틴"],
                rows: [
                  ["`Observable`, `Flowable`", "`Flow`"],
                  ["`Single`, `Completable`", "`suspend fun`"],
                  ["`subscribe`", "`collect`"],
                  ["`subscribeOn`", "`flowOn`"],
                  ["`switchMap`", "`flatMapLatest`"],
                  ["`BehaviorSubject`", "`StateFlow`"],
                  ["`PublishSubject`", "`SharedFlow`"],
                  ["`Disposable`", "`Job`"]
                ]
              }
            }
          ],
          java: `// Java에서는 RxJava Observable 같은 라이브러리로
// 유사한 스트림 처리 가능 (동일 API는 아님).
Observable.just(1, 2).map(n -> n * 10)
    .subscribe(System.out::println);`,
          kotlin: `import kotlinx.coroutines.*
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
}`,
          output: `collect 전
flow 시작
10
20
두 번째 collect
flow 시작
1
2`,
          steps: [
            "numbers() 호출은 Flow 객체만 만듦",
            "collect가 호출돼야 flow 블록이 실행됨",
            "emit(1)이 map을 거쳐 10으로 수집됨",
            "delay 뒤 2를 내보내 20을 출력",
            "다시 collect하면 블록이 처음부터 새로 실행됨"
          ],
          pitfall: "flow 빌더에서 다른 컨텍스트로 임의 전환해 emit하면 컨텍스트 규약을 위반할 수 있다. flowOn을 사용한다.",
          practice: "Room에서 제공하는 Flow<List<Entity>>를 화면 모델로 변환한다.",
          fill: `import kotlinx.coroutines.*
import kotlinx.coroutines.flow.*

fun numbers(): «Flow<Int>» = «flow» {
    println("flow 시작")
    «emit»(1)
    delay(100)
    emit(2)
}

fun main() = runBlocking {
    val flow = numbers()
    println("collect 전")
    flow.map { it * 10 }.«collect» { println(it) }
    println("두 번째 collect")
    flow.collect { println(it) }
}`,
          quiz: [
            {
              q: "cold Flow 빌더가 일반적으로 실행되는 시점은?",
              options: [
                "선언하는 순간",
                "collect할 때",
                "항상 애플리케이션 시작 시"
              ],
              answer: 1,
              explain: "collector가 수집을 시작할 때 upstream이 실행된다."
            },
            {
              q: "같은 cold Flow를 두 번 collect하면 flow { } 블록은?",
              options: [
                "두 번 실행된다",
                "한 번만 실행되고 결과를 공유한다",
                "두 번째 collect에서 오류가 난다"
              ],
              answer: 0,
              explain: "cold Flow는 수집자마다 처음부터 새로 실행된다. 결과를 공유하려면 stateIn이나 shareIn으로 hot Flow로 바꾼다."
            },
            {
              q: "출력은?",
              options: [
                "전 시작 1 시작 1",
                "시작 전 1 1",
                "전 시작 1 1"
              ],
              answer: 0,
              explain: "cold Flow는 collect할 때마다 블록을 처음부터 다시 실행한다.",
              code: `fun main() = runBlocking {
    val f = flow { print("시작 "); emit(1) }
    print("전 ")
    f.collect { print("$it ") }
    f.collect { print("$it ") }
}`
            }
          ]
        },
        {
          id: "flow-operators",
          title: "Flow 연산자: 변환, 결합, 오류 처리",
          level: "core",
          runnable: true,
          key: "검색창이 대표 예제다. debounce로 입력이 멈출 때까지 기다리고, flatMapLatest로 이전 요청을 취소하고, catch로 오류를 값으로 바꾼다.",
          syntax: "onEach · catch { } · flowOn(Dispatchers.IO) · debounce(ms) · distinctUntilChanged() · flatMapLatest { } · combine(a, b) { }",
          why: "중간 연산자는 새 Flow를 돌려줄 뿐 실행하지 않는다. catch는 자기보다 위쪽(upstream)에서 난 예외만 잡고, 대신 값을 emit할 수 있다. flowOn은 자기 위쪽의 실행 컨텍스트만 바꾸며 collect는 호출한 쪽 컨텍스트에서 실행된다. debounce는 지정한 시간 동안 새 값이 없을 때만 마지막 값을 통과시킨다. flatMapLatest는 새 값이 오면 진행 중이던 안쪽 Flow를 취소하고 새로 시작한다. combine은 여러 Flow의 최신 값을 묶어 어느 한쪽이 바뀔 때마다 결과를 낸다.",
          detail: [
            { h: "중간 연산자 지도" },
            {
              table: {
                head: ["범주", "연산자"],
                rows: [
                  ["변환", "`map`, `mapNotNull`, `transform { emit(x) }`, `scan`(누적 값을 계속 방출)"],
                  ["선택", "`filter`, `filterNotNull`, `take(n)`, `drop(n)`, `distinctUntilChanged()`"],
                  ["시간", "`debounce(ms)`, `sample(ms)`"],
                  ["결합", "`combine(a, b) { }`, `a.zip(b) { }`, `merge(a, b)`"],
                  ["펼치기", "`flatMapLatest`, `flatMapConcat`, `flatMapMerge`"],
                  ["부수 작업", "`onStart { }`, `onEach { }`, `onCompletion { }`"],
                  ["오류", "`catch { }`, `retry(n)`, `retryWhen { cause, attempt -> }`"],
                  ["실행 제어", "`flowOn(dispatcher)`, `buffer()`, `conflate()`"]
                ]
              }
            },
            { h: "위치가 뜻을 정하는 연산자" },
            {
              lang: "kotlin",
              code: `repository.observePhotos()             // IO에서 실행
    .map { it.toUi() }                 // IO에서 실행
    .flowOn(Dispatchers.IO)            // 여기 위쪽까지가 IO
    .onStart { emit(UiState.Loading) } // 첫 값 전에 Loading
    .catch { emit(UiState.Error) }     // 위쪽에서 난 예외를 값으로
    .collect { render(it) }            // 수집한 쪽(Main)에서 실행`
            },
            {
              list: [
                "`flowOn`은 자기 위쪽에만 적용된다.",
                "`catch`는 자기 위쪽에서 난 예외만 잡는다. collect 블록 안의 예외는 잡지 못한다."
              ]
            },
            { h: "combine과 zip" },
            {
              table: {
                head: ["항목", "`combine`", "`zip`"],
                rows: [
                  ["값을 내는 때", "어느 한쪽이 새 값을 낼 때마다 양쪽의 최신 값으로", "양쪽에서 하나씩 짝이 맞을 때"],
                  ["쓰는 곳", "여러 상태를 합쳐 화면 상태 하나로", "순서대로 대응하는 두 흐름"]
                ]
              }
            },
            { h: "flatMap 고르기" },
            {
              table: {
                head: ["연산자", "새 값이 왔을 때 진행 중이던 안쪽 Flow", "쓰는 곳"],
                rows: [
                  ["`flatMapLatest`", "취소한다", "검색어 → 결과, 선택한 ID → 상세"],
                  ["`flatMapConcat`", "끝날 때까지 기다린 뒤 다음", "순서가 지켜져야 하는 처리"],
                  ["`flatMapMerge`", "함께 실행한다", "서로 무관한 병렬 작업"]
                ]
              }
            }
          ],
          java: `// RxJava로 같은 흐름을 구성하면
queryChanges
    .debounce(200, TimeUnit.MILLISECONDS)
    .distinctUntilChanged()
    .switchMap(q -> api.search(q).onErrorReturn(e -> "오류"))
    .observeOn(AndroidSchedulers.mainThread())
    .subscribe(this::render);
// Rx 없이 구현하면 Handler.postDelayed와 요청 취소를 직접 관리해야 한다.`,
          kotlin: `import kotlinx.coroutines.*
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
            search(query).catch { emit("오류: \${it.message}") }
        }
        .collect { println(it) }

    val name = flowOf("Kim")
    val unread = flowOf(1, 2, 3).onEach { delay(50) }
    combine(name, unread) { n, count -> "$n: 안 읽음 $count" }
        .collect { println(it) }
}`,
          output: `'kot' 결과
오류: 서버 오류
Kim: 안 읽음 1
Kim: 안 읽음 2
Kim: 안 읽음 3`,
          steps: [
            "\"k\"와 \"ko\"는 200ms 안에 다음 입력이 와서 버려짐",
            "\"kot\" 뒤에 입력이 멈춰 debounce를 통과",
            "flatMapLatest가 search(\"kot\")를 수집해 결과를 내보냄",
            "\"error\" 검색은 예외가 나지만 안쪽 catch가 문자열로 바꿔 흐름이 끊기지 않음",
            "combine은 두 Flow의 최신 값 조합을 내보냄"
          ],
          pitfall: "catch는 아래쪽(collect 블록)에서 난 예외를 잡지 못한다. catch를 바깥 흐름에 한 번만 붙이면 예외가 난 순간 전체 흐름이 끝난다. 검색처럼 계속 살아 있어야 하는 흐름은 flatMapLatest 안쪽에서 잡는다.",
          practice: "ViewModel에서 queryFlow.debounce(300).flatMapLatest { repo.search(it) }.stateIn(...) 으로 검색 결과 상태를 만든다. 로그인 상태와 설정 값을 combine으로 묶어 하나의 UiState로 만든다.",
          fill: `import kotlinx.coroutines.*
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
        .«debounce»(200)
        .«distinctUntilChanged»()
        .«flatMapLatest» { query ->
            search(query).«catch» { emit("오류: \${it.message}") }
        }
        .collect { println(it) }

    val name = flowOf("Kim")
    val unread = flowOf(1, 2, 3).onEach { delay(50) }
    «combine»(name, unread) { n, count -> "$n: 안 읽음 $count" }
        .collect { println(it) }
}`,
          quiz: [
            {
              q: "flatMapLatest에서 이전 요청이 끝나지 않았는데 새 값이 오면?",
              options: [
                "이전 안쪽 Flow를 취소하고 새로 시작한다",
                "이전 것이 끝날 때까지 기다린다",
                "둘 다 끝까지 실행해 순서대로 내보낸다"
              ],
              answer: 0,
              explain: "Latest라는 이름대로 가장 최근 값에 대한 작업만 남긴다. 검색처럼 이전 결과가 쓸모없어지는 경우에 맞다."
            },
            {
              q: "flow.map { ... }.catch { ... }.collect { throw X } 에서 collect 안의 예외 X는?",
              options: [
                "잡히지 않고 밖으로 던져진다",
                "catch가 잡아 흐름이 이어진다",
                "무시되고 다음 값을 처리한다"
              ],
              answer: 0,
              explain: "catch는 자기 위쪽 연산에서 난 예외만 처리한다. 수집 로직은 onEach로 올리고 그 아래에 catch를 둔다."
            },
            {
              q: "flow { emit(load()) }.flowOn(Dispatchers.IO).collect { render(it) } 에서 render가 실행되는 곳은?",
              options: [
                "collect를 호출한 코루틴의 컨텍스트",
                "Dispatchers.IO",
                "Dispatchers.Default"
              ],
              answer: 0,
              explain: "flowOn은 자기 위쪽에만 적용된다. 수집은 collect를 호출한 쪽에서 실행된다."
            },
            {
              q: "출력은?",
              options: [
                "1 -1",
                "1 -1 3",
                "1 2 3"
              ],
              answer: 0,
              explain: "catch는 대신 값을 내보낼 수 있지만, 예외가 난 위쪽 흐름은 거기서 끝난다.",
              code: `fun main() = runBlocking {
    flowOf(1, 2, 3)
        .onEach { if (it == 2) throw RuntimeException() }
        .catch { emit(-1) }
        .collect { print("$it ") }
}`
            }
          ]
        },
        {
          id: "stateflow-sharedflow",
          title: "StateFlow, SharedFlow, 생명주기",
          level: "core",
          runnable: true,
          key: "StateFlow는 LiveData의 코루틴 버전이다. 항상 현재 값이 있고 새 구독자는 최신 값을 바로 받는다. ViewModel 안에서는 Mutable로 두고 밖으로는 읽기 전용으로 노출한다.",
          syntax: "MutableStateFlow · asStateFlow() · value · update · SharedFlow",
          why: "StateFlow는 초기값을 갖는 hot 상태 스트림이며 새로운 구독자에게 최신 상태를 전달한다. MutableStateFlow는 값을 변경할 수 있다. asStateFlow()로 읽기 전용 계약을 노출한다. SharedFlow는 여러 구독자에게 이벤트를 공유하며 replay와 buffer 설정에 따라 전달 동작이 달라진다.",
          detail: [
            { h: "StateFlow, SharedFlow, LiveData 비교" },
            {
              table: {
                head: ["항목", "StateFlow", "SharedFlow", "LiveData"],
                rows: [
                  ["초기값", "반드시 있다", "없다", "없어도 된다"],
                  ["현재 값 읽기", "`.value`", "없다", "`.value`"],
                  ["새 수집자가 받는 것", "최신 값 하나", "replay로 정한 개수", "최신 값"],
                  ["같은 값이 연달아 오면", "건너뛴다", "모두 전달", "모두 전달"],
                  ["값을 넣는 스레드", "아무 스레드", "아무 스레드", "setValue는 Main, 그 외는 postValue"],
                  ["생명주기 처리", "수집하는 쪽에서", "수집하는 쪽에서", "스스로"],
                  ["쓰는 곳", "화면 상태", "여러 수집자에게 알릴 이벤트", "기존 코드"]
                ]
              }
            },
            { h: "선언과 갱신" },
            {
              lang: "kotlin",
              code: `private val _uiState = MutableStateFlow(UiState())
val uiState: StateFlow<UiState> = _uiState.asStateFlow()

_uiState.value = newState                      // 통째로 교체
_uiState.update { it.copy(isLoading = false) } // 현재 값에서 일부만 바꿀 때`
            },
            { h: "밑줄 프로퍼티 없이 쓰기(Kotlin 2.4부터)" },
            {
              lang: "kotlin",
              code: `val uiState: StateFlow<UiState>
    field = MutableStateFlow(UiState())        // 클래스 안에서만 Mutable로 보인다

fun onLoaded() = uiState.update { it.copy(isLoading = false) }`
            },
            {
              list: [
                "조건: val이고, open이 아니고, 커스텀 getter와 위임이 없어야 한다. 실무 코드와 예제에는 아직 `_uiState` 방식이 많으므로 둘 다 읽을 수 있어야 한다."
              ]
            },
            { h: "StateFlow의 성질에서 나오는 주의점" },
            {
              list: [
                "최신 값만 유지한다. 빠르게 연달아 바꾸면 수집자가 중간 값을 보지 못할 수 있다. 모든 값을 봐야 하는 이벤트에는 맞지 않다.",
                "equals로 비교해 같으면 방출하지 않는다. MutableList를 제자리에서 고친 뒤 같은 객체를 다시 넣으면 화면이 갱신되지 않는다. 새 리스트를 만들어 넣는다.",
                "끝나지 않는다. `collect` 아래에 쓴 코드는 실행되지 않는다. 한 코루틴에서 두 Flow를 수집하려면 각각 `launch`한다."
              ]
            },
            { h: "LiveData에서 옮길 때" },
            {
              table: {
                head: ["LiveData", "Flow"],
                rows: [
                  ["`MutableLiveData(x)`", "`MutableStateFlow(x)`"],
                  ["`observe(owner) { }`", "`repeatOnLifecycle(STARTED) { flow.collect { } }`, Compose에서는 `collectAsStateWithLifecycle()`"],
                  ["`Transformations.map`", "`map { }`"],
                  ["`Transformations.switchMap`", "`flatMapLatest { }`"],
                  ["`MediatorLiveData`", "`combine(a, b) { }`"],
                  ["`liveData { emit(x) }`", "`flow { emit(x) }.stateIn(...)`"]
                ]
              }
            },
            {
              list: [
                "한꺼번에 못 바꿀 때는 `flow.asLiveData()`와 `liveData.asFlow()`로 이어 쓴다."
              ]
            }
          ],
          java: `// 개념적으로 LiveData를 사용하는 Java ViewModel
MutableLiveData<Integer> count = new MutableLiveData<>(0);
LiveData<Integer> getCount() { return count; }`,
          kotlin: `import kotlinx.coroutines.*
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
    println("구독자 수: \${events.subscriptionCount.value}")
}`,
          output: `1
수집: 1
수집: 2
수집: 3
구독자 수: 0`,
          steps: [
            "MutableStateFlow(0)이 초기값을 가진 상태를 생성",
            "value로 현재 값을 바로 읽음",
            "collect를 시작하면 최신 값 1을 먼저 받음",
            "이후 값이 바뀔 때마다 수집됨",
            "구독자가 없는 SharedFlow에 emit한 값은 버려짐"
          ],
          pitfall: "SharedFlow를 무조건 일회성 이벤트로 쓰면 구독자가 없을 때 유실될 수 있다. 이벤트 전달 정책을 정의한다. StateFlow는 모든 중간 상태를 보장하는 큐가 아니다.",
          practice: "ViewModel의 UiState를 노출하고 화면이 활성 상태일 때 수집한다.",
          fill: `import kotlinx.coroutines.*
import kotlinx.coroutines.flow.*

class CounterViewModel {
    private val _count = «MutableStateFlow»(0)
    val count: «StateFlow<Int>» = _count.«asStateFlow»()
    fun increment() = _count.«update» { it + 1 }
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
    job.«cancel»()

    val events = MutableSharedFlow<String>()
    events.emit("구독자 없음")
    println("구독자 수: \${events.subscriptionCount.value}")
}`,
          quiz: [
            {
              q: "StateFlow를 새로 구독하면 기본적으로 무엇을 받나?",
              options: [
                "최신 상태",
                "모든 과거 상태",
                "값이 없음"
              ],
              answer: 0,
              explain: "StateFlow는 현재 값이 있는 상태 스트림이다."
            },
            {
              q: "StateFlow에 현재 값과 같은 값을 다시 대입하면 수집자는?",
              options: [
                "아무것도 받지 않는다",
                "같은 값을 한 번 더 받는다",
                "예외가 발생한다"
              ],
              answer: 0,
              explain: "StateFlow는 equals로 비교해 값이 같으면 내보내지 않는다. 그래서 상태 객체는 data class로 만든다."
            },
            {
              q: "출력은?",
              options: [
                "2",
                "0 1 2",
                "1 2"
              ],
              answer: 0,
              explain: "수집이 시작되기 전에 값이 두 번 바뀌었다. StateFlow는 최신 값만 유지하므로 중간 값은 보이지 않는다.",
              code: `fun main() = runBlocking {
    val s = MutableStateFlow(0)
    val job = launch { s.collect { print("$it ") } }
    s.value = 1
    s.value = 2
    delay(10)
    job.cancel()
}`
            }
          ]
        },
        {
          id: "statein-lifecycle",
          title: "stateIn과 생명주기에 맞춘 수집",
          level: "core",
          key: "cold Flow를 화면이 볼 StateFlow로 바꿀 때는 stateIn(viewModelScope, WhileSubscribed(5000), 초기값)을 쓴다. 화면에서는 collectAsStateWithLifecycle()(Compose)이나 repeatOnLifecycle(STARTED)(View)로 수집한다.",
          syntax: "stateIn(scope, SharingStarted.WhileSubscribed(5_000), initial) · collectAsStateWithLifecycle() · repeatOnLifecycle(Lifecycle.State.STARTED) { }",
          why: "Room이나 DataStore가 주는 Flow는 cold라서 수집자마다 쿼리를 새로 실행한다. stateIn은 이것을 하나의 공유된 StateFlow로 바꾼다. SharingStarted.WhileSubscribed(5_000)은 구독자가 있을 때만 위쪽 Flow를 수집하고, 마지막 구독자가 사라진 뒤 5초 동안은 유지한다. 화면 회전처럼 잠깐 끊기는 경우에는 다시 시작하지 않고, 앱이 백그라운드로 가면 수집을 멈추기 위해서다. 화면 쪽에서 lifecycleScope.launch { flow.collect { } } 만 쓰면 화면이 보이지 않는 동안에도 계속 수집한다. repeatOnLifecycle(STARTED)는 STARTED 이상일 때만 블록을 실행하고 STOPPED가 되면 취소했다가 다시 시작한다.",
          detail: [
            { h: "SharingStarted 옵션" },
            {
              table: {
                head: ["옵션", "위쪽 Flow 수집을 시작하는 때", "멈추는 때", "쓰는 곳"],
                rows: [
                  ["`WhileSubscribed(5_000)`", "첫 수집자가 생길 때", "마지막 수집자가 사라지고 5초 뒤", "화면 상태(권장)"],
                  ["`WhileSubscribed()`", "첫 수집자가 생길 때", "마지막 수집자가 사라지는 즉시", "–"],
                  ["`Lazily`", "첫 수집자가 생길 때", "스코프가 취소될 때", "한 번 시작하면 유지할 데이터"],
                  ["`Eagerly`", "만들자마자", "스코프가 취소될 때", "항상 최신이어야 하는 캐시"]
                ]
              }
            },
            {
              list: [
                "5초를 두는 이유: 화면 회전은 수집이 잠깐 끊겼다 바로 이어지므로 그 사이에 위쪽을 다시 시작하지 않게 하고, 홈으로 나가 오래 돌아오지 않으면 멈추게 한다."
              ]
            },
            { h: "화면에서 수집하는 방법" },
            {
              table: {
                head: ["환경", "코드", "수집이 멈추는 때"],
                rows: [
                  ["Compose", "`val state by vm.uiState.collectAsStateWithLifecycle()`", "화면이 STOPPED가 될 때"],
                  ["Compose", "`collectAsState()`", "구성에서 빠질 때만. 백그라운드에서도 수집한다"],
                  ["Fragment, Activity", "`repeatOnLifecycle(Lifecycle.State.STARTED) { flow.collect { } }`", "STOPPED. 다시 STARTED가 되면 재시작"],
                  ["Flow 하나만", "`flow.flowWithLifecycle(lifecycle).collect { }`", "위와 같다"]
                ]
              }
            },
            {
              list: [
                "여러 Flow를 수집할 때는 `repeatOnLifecycle` 블록 안에서 Flow마다 `launch { flow.collect { } }`를 쓴다.",
                "Fragment에서는 `viewLifecycleOwner.lifecycleScope`와 `viewLifecycleOwner.repeatOnLifecycle`을 쓴다."
              ]
            },
            { h: "화면 상태를 만드는 두 방식" },
            {
              table: {
                head: ["방식", "코드 형태", "특징"],
                rows: [
                  ["직접 갱신", "`MutableStateFlow` + `init { load() }` + `update { }`", "단순하다. 수집자가 없어도 로딩이 시작된다"],
                  ["변환해서 노출", "`repo.observe().map { }.stateIn(...)`", "수집자가 있을 때만 동작한다. 데이터 원본이 Flow일 때 맞다"]
                ]
              }
            },
            { h: "데이터가 흐르는 길" },
            { p: "Room DAO의 Flow → Repository에서 도메인 모델로 변환 → ViewModel에서 UiState로 변환하고 `stateIn` → 화면에서 `collectAsStateWithLifecycle`." }
          ],
          java: `// LiveData는 생명주기를 스스로 인식한다.
viewModel.getUiState().observe(getViewLifecycleOwner(), state -> render(state));
// Flow는 그렇지 않으므로 repeatOnLifecycle이나
// collectAsStateWithLifecycle로 생명주기를 연결해야 한다.`,
          kotlin: `// ViewModel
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
}`,
          steps: [
            "화면이 uiState 수집을 시작하면 stateIn이 위쪽 Flow 수집을 시작",
            "초기값 isLoading = true가 먼저 전달됨",
            "Room이 목록을 내보내면 map을 거쳐 새 상태가 나옴",
            "화면이 STOPPED가 되면 화면 쪽 수집이 취소됨",
            "5초 안에 돌아오지 않으면 위쪽 Flow 수집도 멈춤"
          ],
          pitfall: "stateIn을 함수 안에서 호출하면(fun state() = flow.stateIn(...)) 호출할 때마다 새 StateFlow가 생긴다. 프로퍼티로 한 번만 만든다. Fragment에서는 viewLifecycleOwner 기준으로 수집해야 뷰가 파괴된 뒤에 접근하지 않는다.",
          practice: "Room DAO의 Flow → Repository → ViewModel의 stateIn → 화면의 collectAsStateWithLifecycle 이 현재 권장되는 기본 구성이다. collectAsStateWithLifecycle은 lifecycle-runtime-compose 의존성에 있다.",
          fill: `class PhotoViewModel(repository: PhotoRepository) : ViewModel() {
    val uiState: StateFlow<PhotoUiState> = repository.observePhotos()
        .map { photos -> PhotoUiState(photos = photos, isLoading = false) }
        .«stateIn»(
            scope = «viewModelScope»,
            started = SharingStarted.«WhileSubscribed»(5_000),
            initialValue = PhotoUiState(isLoading = true)
        )
}

@Composable
fun PhotoScreen(viewModel: PhotoViewModel) {
    val state by viewModel.uiState.«collectAsStateWithLifecycle»()
    PhotoList(state.photos)
}

override fun onViewCreated(view: View, savedInstanceState: Bundle?) {
    viewLifecycleOwner.lifecycleScope.launch {
        viewLifecycleOwner.«repeatOnLifecycle»(Lifecycle.State.STARTED) {
            viewModel.uiState.collect { render(it) }
        }
    }
}`,
          quiz: [
            {
              q: "SharingStarted.WhileSubscribed(5_000)의 5초는 무엇인가?",
              options: [
                "구독자가 사라진 뒤 유지하는 시간",
                "위쪽 Flow의 값을 내보내는 주기",
                "초기값을 화면에 보여 주는 시간"
              ],
              answer: 0,
              explain: "화면 회전처럼 구독이 잠깐 끊겼다 이어지는 경우에 위쪽 Flow를 다시 시작하지 않기 위한 여유 시간이다."
            },
            {
              q: "Fragment에서 lifecycleScope.launch { flow.collect { } } 만 쓰면 생기는 문제는?",
              options: [
                "백그라운드에서도 계속 수집한다",
                "컴파일 오류가 난다",
                "첫 값을 받은 뒤 수집이 끝난다"
              ],
              answer: 0,
              explain: "lifecycleScope는 파괴될 때만 취소된다. 보이지 않을 때 멈추려면 repeatOnLifecycle이 필요하다."
            }
          ]
        },
        {
          id: "ui-events",
          title: "일회성 이벤트 다루기",
          level: "deep",
          runnable: true,
          key: "토스트나 화면 이동처럼 한 번만 처리해야 하는 신호를 StateFlow에 넣으면 회전 때 다시 실행된다. 가능하면 상태로 표현하고, 이벤트 스트림이 필요하면 Channel을 쓴다.",
          syntax: "Channel<Event>(Channel.BUFFERED) · receiveAsFlow() · MutableSharedFlow<Event>() · 상태 필드 + 처리 완료 알림",
          why: "StateFlow는 최신 값을 다시 전달하므로 '저장 완료' 같은 신호를 담으면 화면이 다시 만들어질 때마다 또 처리된다. MutableSharedFlow(replay = 0)는 구독자가 없는 순간에 emit한 이벤트를 버린다. Channel은 받는 쪽이 가져갈 때까지 버퍼에 보관하고 한 번만 전달하므로 유실과 중복이 모두 줄어든다. Android 공식 가이드는 이벤트도 상태의 일부로 두고(예: userMessage 필드) 화면이 처리한 뒤 ViewModel에 알려 비우는 방식을 권장한다.",
          detail: [
            { h: "선택지 비교" },
            {
              table: {
                head: ["방식", "수집자가 없을 때 보낸 것", "화면이 다시 만들어질 때", "판단"],
                rows: [
                  ["StateFlow에 이벤트 값을 넣기", "보관된다", "다시 전달되어 또 처리된다", "쓰지 않는다"],
                  ["SharedFlow(replay 0)", "사라진다", "전달되지 않는다", "놓쳐도 되는 신호에만"],
                  ["SharedFlow(replay 1)", "보관된다", "다시 전달되어 또 처리된다", "쓰지 않는다"],
                  ["Channel과 `receiveAsFlow()`", "버퍼에 보관된다", "한 번만 전달된다", "수집자가 하나일 때"],
                  ["상태의 필드로 두고 처리 후 비우기", "보관된다", "비우기 전까지 유지된다", "가장 안전하다"]
                ]
              }
            },
            { h: "상태로 표현하기" },
            {
              lang: "kotlin",
              code: `data class EditUiState(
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
}`
            },
            { h: "Channel을 쓸 때의 규칙" },
            {
              list: [
                "수집자는 하나여야 한다. 둘이면 이벤트가 둘에게 나뉘어 간다.",
                "용량은 `Channel.BUFFERED`로 둔다. suspend 함수가 아닌 곳에서는 `trySend`로 보낸다.",
                "화면에서는 `repeatOnLifecycle(STARTED)` 안에서 수집한다."
              ]
            },
            { h: "방향을 구분한다" },
            {
              table: {
                head: ["방향", "방법"],
                rows: [
                  ["화면 → ViewModel(사용자 동작)", "함수 호출: `viewModel.onSaveClick()`"],
                  ["ViewModel → 화면(결과)", "상태. 한 번 일어난 일도 상태의 변화로 표현할 수 있는지 먼저 본다"]
                ]
              }
            }
          ],
          java: `// LiveData 시절에는 SingleLiveEvent나 Event 래퍼로 같은 문제를 우회했다.
class Event<T> {
    private final T content;
    private boolean handled = false;
    Event(T content) { this.content = content; }
    T getIfNotHandled() {
        if (handled) return null;
        handled = true;
        return content;
    }
}`,
          kotlin: `import kotlinx.coroutines.*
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
}`,
          output: `ShowMessage(text=channel: 저장됨)
NavigateBack`,
          steps: [
            "save 시점에 구독자가 없어 SharedFlow의 이벤트는 버려짐",
            "Channel은 두 이벤트를 버퍼에 보관",
            "수집이 시작되자 Channel의 이벤트가 순서대로 한 번씩 전달됨",
            "SharedFlow 수집자는 이후 이벤트만 받을 수 있어 아무것도 출력하지 않음"
          ],
          pitfall: "Channel 이벤트도 화면이 받은 직후 파괴되면 처리되지 못할 수 있다. 결제 완료처럼 놓치면 안 되는 결과는 반드시 상태에 남긴다. 화면 이동은 이벤트 대신 상태(isSaved = true)를 보고 화면이 결정하게 하면 재생성에도 안전하다.",
          practice: "스낵바는 uiState.userMessage가 null이 아니면 표시하고 viewModel.messageShown()으로 비운다. 팀 코드에 SingleLiveEvent가 있다면 Kotlin 전환 때 이 구조로 바꾼다.",
          fill: `import kotlinx.coroutines.*
import kotlinx.coroutines.channels.Channel
import kotlinx.coroutines.flow.*

sealed interface Event {
    data class ShowMessage(val text: String) : Event
    data object NavigateBack : Event
}

class EditViewModel {
    private val channel = Channel<Event>(Channel.«BUFFERED»)
    val events: Flow<Event> = channel.«receiveAsFlow»()

    private val shared = MutableSharedFlow<Event>()
    val sharedEvents: SharedFlow<Event> = shared

    suspend fun save() {
        shared.emit(Event.ShowMessage("shared: 저장됨"))
        channel.send(Event.ShowMessage("channel: 저장됨"))
        channel.«send»(Event.NavigateBack)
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
}`,
          quiz: [
            {
              q: "'저장 완료' 토스트 신호를 StateFlow<Boolean>에 true로 넣어 두면 화면 회전 때 어떻게 되나?",
              options: [
                "토스트가 다시 뜬다",
                "한 번만 뜬다",
                "값이 자동으로 false가 된다"
              ],
              answer: 0,
              explain: "StateFlow는 새 수집자에게 현재 값을 다시 전달한다. 일회성 신호에는 맞지 않는다."
            },
            {
              q: "구독자가 없을 때 보낸 이벤트를 나중에 시작한 수집자가 받을 수 있는 것은?",
              options: [
                "Channel(Channel.BUFFERED)",
                "MutableSharedFlow(replay = 0)",
                "둘 다 받을 수 없다"
              ],
              answer: 0,
              explain: "Channel은 수신자가 가져갈 때까지 버퍼에 보관한다. replay가 0인 SharedFlow는 그 순간의 구독자에게만 전달한다."
            }
          ]
        }
      ],
      project: {
        task: "검색어를 받아 debounce와 flatMapLatest로 검색하고, 결과를 stateIn으로 UiState StateFlow로 노출하는 ViewModel을 작성하세요.",
        solution: `sealed interface SearchUiState {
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
}`
      },
      interview: "cold Flow, StateFlow, SharedFlow의 시작 시점, replay와 최신 상태 차이를 설명하세요."
    }
  ]
});
