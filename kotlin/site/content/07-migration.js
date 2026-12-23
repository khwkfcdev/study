// Java → Kotlin 전환 — 강의·주제·퀴즈 데이터. 이 파일을 직접 고친 뒤 scripts/export-lessons.mjs 를 실행하세요.
// 주제 id는 진도 저장 키입니다. 한 번 정한 id는 바꾸지 마세요(순서 변경·추가는 자유).
KA.addPart({
  id: "migration",
  title: "Java → Kotlin 전환",
  lessons: [
    {
      id: "migration",
      title: "전환 실전과 포트폴리오",
      desc: "자동 변환 뒤에 손봐야 할 것, Java와 Kotlin이 섞인 프로젝트의 운영 방법, 배운 것을 앱 하나로 증명하는 방법을 다룹니다.",
      topics: [
        {
          id: "j2k-cleanup",
          title: "자동 변환 뒤에 손볼 것",
          level: "core",
          runnable: true,
          key: "Android Studio의 'Convert Java File to Kotlin File'은 문법만 옮긴다. 변환 직후 코드는 Kotlin 문법으로 쓴 Java라서 !!, 불필요한 nullable, var, companion을 정리해야 한다.",
          syntax: "!! 제거 · String? → String · var → val · companion → 최상위 함수 · 익명 클래스 → 람다 · if-else 체인 → when",
          why: "변환기는 Java 코드에서 null 여부를 알 수 없으면 nullable 타입과 !!를 넣는다. static 멤버는 모두 companion object로, 필드와 getter/setter는 프로퍼티로 옮기지만 val로 만들 수 있는지는 판단하지 못한다. 변환 뒤에 할 일은 타입을 좁히는 것이다. null이 될 수 없는 값은 non-null로, 바뀌지 않는 값은 val로, 상태 없는 유틸은 최상위 함수나 확장 함수로 바꾼다. 한 번에 한 가지씩, 컴파일과 테스트를 통과시키며 진행한다.",
          detail: [
            { h: "변환기의 결과와 사람이 할 일" },
            {
              table: {
                head: ["Java 코드", "변환 결과", "고칠 것"],
                rows: [
                  ["null 정보가 없는 타입", "`T?`와 `!!`", "호출하는 쪽을 확인해 non-null로 좁힌다"],
                  ["필드와 getter/setter", "var 프로퍼티", "바뀌지 않으면 val로, 생성자로 옮긴다"],
                  ["static 멤버", "companion object", "유틸 함수는 최상위로, 상수는 `const val`로"],
                  ["익명 클래스", "`object : X { }`", "메서드가 하나면 람다로"],
                  ["인덱스 for 문", "while이나 범위 for", "`indices`, `withIndex()`, 컬렉션 함수로"],
                  ["if-else 체인", "그대로", "값을 돌려주는 when으로"],
                  ["문자열 연결", "그대로", "문자열 템플릿으로"],
                  ["getter/setter만 있는 클래스", "일반 class", "data class로"],
                  ["오버로드, 빌더", "그대로", "기본 인자와 이름 붙인 인자로"],
                  ["Stream", "그대로", "컬렉션 함수로"]
                ]
              }
            },
            { h: "!!를 없애는 방법" },
            {
              table: {
                head: ["상황", "바꿀 코드"],
                rows: [
                  ["실제로 null이 올 수 없다", "타입을 non-null로"],
                  ["null이면 쓸 기본값이 있다", "`x ?: 기본값`"],
                  ["null이면 할 일이 없다", "`x?.f()`, `x?.let { }`, `x ?: return`"],
                  ["null이면 버그다", "`requireNotNull(x) { \"이유\" }`"],
                  ["선언할 때 값을 줄 수 없다", "`lateinit var`, `by lazy`"]
                ]
              }
            },
            { h: "변환 직후 확인할 것" },
            {
              list: [
                "비교 연산자: Java의 `==`(참조 비교)는 `===`로, `equals()`는 `==`로 변환된다. 값 비교를 의도한 곳인데 `===`가 남아 있지 않은지 본다.",
                "Java 호출부: 필드가 프로퍼티가 되면서 `obj.field`가 `obj.getField()`로, static 호출이 `Foo.Companion.f()`로 바뀐다.",
                "상속: 클래스가 final이 된다. 다른 클래스가 상속하고 있었다면 `open`을 붙인다.",
                "어노테이션: 필드에 붙던 것이 프로퍼티에 붙는다. 필요하면 `@field:`로 지정한다.",
                "Parcelable 구현은 `@Parcelize`로 바꾼다.",
                "변환할 때마다 컴파일하고 테스트를 돌린다."
              ]
            }
          ],
          java: `// 원본 Java
public class UserFormatter {
    private String prefix;
    public void setPrefix(String prefix) { this.prefix = prefix; }
    public String format(User user) {
        if (user == null) return null;
        String result = "";
        if (prefix != null) result = prefix + " ";
        result = result + user.getName();
        return result;
    }
    public static boolean isValid(String name) {
        return name != null && name.length() > 0;
    }
}`,
          kotlin: `data class User(val name: String)

// ① 변환 직후: 문법만 Kotlin
class UserFormatterConverted {
    private var prefix: String? = null
    fun updatePrefix(prefix: String?) { this.prefix = prefix }
    fun format(user: User?): String? {
        if (user == null) { return null }
        var result = ""
        if (prefix != null) { result = prefix!! + " " }
        result = result + user!!.name
        return result
    }
    companion object {
        fun isValid(name: String?): Boolean {
            return name != null && name!!.length > 0
        }
    }
}

// ② 정리 후
class UserFormatter(private val prefix: String? = null) {
    fun format(user: User): String =                    // null을 받을 이유가 없으면 non-null
        listOfNotNull(prefix, user.name).joinToString(" ")
}

fun String?.isValidName(): Boolean = !isNullOrEmpty()   // companion → 확장 함수

fun main() {
    val before = UserFormatterConverted().apply { updatePrefix("Dr.") }
    println(before.format(User("Kim")))
    println(UserFormatter("Dr.").format(User("Kim")))
    println(UserFormatter().format(User("Lee")))
    println("".isValidName())
}`,
          output: `Dr. Kim
Dr. Kim
Lee
false`,
          steps: [
            "변환기는 null 여부를 몰라 String?와 !!를 넣음",
            "호출하는 쪽을 확인해 null이 오지 않는 매개변수는 non-null로 변경",
            "setter로 한 번만 설정하던 값은 생성자의 val로 이동",
            "문자열 조립은 listOfNotNull과 joinToString으로 대체",
            "static 유틸은 확장 함수나 최상위 함수로 이동"
          ],
          pitfall: "변환과 정리를 한 커밋에 섞으면 리뷰와 되돌리기가 어렵다. 파일 이름 변경(.java → .kt), 자동 변환, 관용구 정리를 커밋으로 나눈다. git이 이름 변경으로 인식해야 변경 이력(blame)이 유지된다. 타입을 non-null로 좁힐 때는 Java 호출부가 실제로 null을 넘기지 않는지 먼저 확인한다.",
          practice: "정리 순서: !!를 전부 검색해 제거 → var를 val로 → nullable 좁히기 → companion의 상수는 const val, 함수는 최상위로 → 익명 클래스는 람다로 → if-else 체인은 when으로 → 모델 클래스는 data class로.",
          fill: `data class User(val name: String)

class UserFormatterConverted {
    private var prefix: String? = null
    fun updatePrefix(prefix: String?) { this.prefix = prefix }
    fun format(user: User?): String? {
        if (user == null) { return null }
        var result = ""
        if (prefix != null) { result = prefix!! + " " }
        result = result + user!!.name
        return result
    }
    companion object {
        fun isValid(name: String?): Boolean {
            return name != null && name!!.length > 0
        }
    }
}

class UserFormatter(«private val» prefix: String? = null) {
    fun format(«user: User»): String =
        «listOfNotNull»(prefix, user.name).joinToString(" ")
}

fun «String?».isValidName(): Boolean = !isNullOrEmpty()

fun main() {
    val before = UserFormatterConverted().apply { updatePrefix("Dr.") }
    println(before.format(User("Kim")))
    println(UserFormatter("Dr.").format(User("Kim")))
    println(UserFormatter().format(User("Lee")))
    println("".isValidName())
}`,
          quiz: [
            {
              q: "자동 변환 결과에 !!가 많이 생기는 이유는?",
              options: [
                "Java 코드에는 null 정보가 없어서",
                "Kotlin이 !! 사용을 권장해서",
                "변환기의 버그라서"
              ],
              answer: 0,
              explain: "변환기는 안전한 쪽(nullable)으로 옮기고, 원래 코드가 검사 없이 쓰던 곳에 !!를 넣는다. 사람이 타입을 좁혀야 한다."
            },
            {
              q: "변환 작업을 커밋으로 나눌 때 맞는 순서는?",
              options: [
                "이름 변경 → 자동 변환 → 관용구 정리",
                "관용구 정리 → 자동 변환 → 이름 변경",
                "한 커밋에 전부 넣는다"
              ],
              answer: 0,
              explain: "이름 변경을 따로 커밋하면 git이 같은 파일로 추적한다. 변환과 정리를 나누면 리뷰어가 의미 있는 변경만 볼 수 있다."
            }
          ]
        },
        {
          id: "mixed-codebase",
          title: "Java와 Kotlin이 섞인 프로젝트 운영",
          level: "deep",
          key: "전체를 한 번에 바꾸지 않는다. 새 코드는 Kotlin으로 쓰고, 기존 코드는 테스트가 있는 말단부터 바꾸며, 경계에는 null 어노테이션과 @Jvm 어노테이션을 둔다.",
          syntax: "suspendCancellableCoroutine · cont.resume / resumeWithException · scope.future { } · @file:JvmName · @JvmOverloads",
          why: "Kotlin과 Java는 같은 모듈에서 서로 호출할 수 있어 점진적으로 전환할 수 있다. 다른 코드에 의존을 적게 주는 말단(모델, 유틸, 테스트)부터 바꾸면 영향 범위가 작다. Java가 계속 호출해야 하는 Kotlin API에는 @JvmStatic, @JvmOverloads로 Java 관례에 맞는 시그니처를 준다. Java는 suspend 함수를 직접 호출하기 어려우므로(Continuation 인자가 추가된다) Java 쪽에 노출할 때는 콜백이나 CompletableFuture로 감싼 함수를 따로 둔다. 반대로 Java의 콜백 API는 suspendCancellableCoroutine으로 감싸 suspend 함수로 만든다.",
          detail: [
            { h: "경계에서 생기는 일과 대응" },
            {
              table: {
                head: ["방향", "불편한 점", "대응"],
                rows: [
                  ["Java가 Kotlin을 부를 때", "기본 인자를 쓸 수 없다", "`@JvmOverloads`"],
                  ["", "companion 멤버 호출이 길다", "`@JvmStatic`, `const val`, `@JvmField`"],
                  ["", "최상위 함수의 클래스 이름이 `FooKt`다", "`@file:JvmName(\"Foo\")`"],
                  ["", "suspend 함수를 부르기 어렵다", "Future나 콜백을 돌려주는 함수를 따로 둔다"],
                  ["", "함수 타입 인자가 `Function1`으로 보인다", "fun interface로 선언한다"],
                  ["", "checked exception을 catch할 수 없다", "`@Throws`"],
                  ["Kotlin이 Java를 부를 때", "null 여부를 알 수 없다", "Java에 `@Nullable`, `@NonNull`을 붙인다"],
                  ["", "콜백 방식 API다", "suspend 함수나 Flow로 감싼다"]
                ]
              }
            },
            { h: "콜백을 코루틴으로 바꾸는 도구" },
            {
              table: {
                head: ["Java API의 형태", "Kotlin 래퍼"],
                rows: [
                  ["결과를 한 번 주는 콜백(onSuccess, onError)", "`suspendCancellableCoroutine { cont -> }`"],
                  ["여러 번 불리는 리스너", "`callbackFlow { trySend(x); awaitClose { 리스너 해제 } }`"],
                  ["`CompletableFuture`, `ListenableFuture`, Play Services의 `Task`", "각 통합 라이브러리의 `await()` 확장"],
                  ["RxJava의 Single, Observable", "kotlinx-coroutines-rx3의 `await()`, `asFlow()`"]
                ]
              }
            },
            { h: "전환 전략" },
            {
              list: [
                "새 파일은 Kotlin으로 쓴다.",
                "기존 Java 파일은 고칠 일이 생겼을 때 변환한다. 건드릴 일이 없는 안정된 코드는 그대로 둬도 된다.",
                "순서는 다른 코드에 의존을 적게 주는 것부터다. 테스트, 모델, 유틸, 데이터 계층, ViewModel, 화면 순이 일반적이다.",
                "화면은 Compose로 한꺼번에 바꾸지 않아도 된다. XML 레이아웃 안에 `ComposeView`를 두거나 Compose 안에 `AndroidView`를 두어 화면 단위로 옮긴다."
              ]
            },
            { h: "빌드와 팀 운영" },
            {
              list: [
                "Kotlin Gradle 플러그인을 추가하고 어노테이션 프로세서를 KSP로 옮긴다.",
                "혼용 기간에는 컴파일 시간이 늘어난다.",
                "ktlint나 detekt로 스타일을 맞추고, 리뷰에서 Kotlin 문법으로 쓴 Java 코드(`!!`, 불필요한 var와 nullable)를 걸러 낸다."
              ]
            }
          ],
          java: `// Java 쪽에서 Kotlin 호출
CompletableFuture<User> future = repository.loadUserAsync("42");
future.thenAccept(user -> render(user));

String title = Strings.ellipsize(name);        // @file:JvmName + @JvmOverloads
String short10 = Strings.ellipsize(name, 10);

// Kotlin이 null 여부를 알 수 있게 기존 Java에 어노테이션 추가
public @Nullable User findCached(@NonNull String id) { ... }`,
          kotlin: `// ── LegacyBridge.kt
// ① Java 콜백 API → suspend 함수로 감싸기
suspend fun LegacyApi.fetchUser(id: String): User =
    suspendCancellableCoroutine { cont ->
        val call = getUser(id, object : LegacyCallback<User> {
            override fun onSuccess(user: User) = cont.resume(user)
            override fun onError(e: Exception) = cont.resumeWithException(e)
        })
        cont.invokeOnCancellation { call.cancel() }   // 코루틴 취소 → 요청 취소
    }

// ② Kotlin suspend 함수 → Java가 부를 수 있는 형태로 노출
class UserRepository(private val api: LegacyApi, private val scope: CoroutineScope) {
    suspend fun loadUser(id: String): User = api.fetchUser(id)

    fun loadUserAsync(id: String): CompletableFuture<User> =   // Java용
        scope.future { loadUser(id) }                // kotlinx.coroutines.future.future
}

// ── Strings.kt (아래 줄이 파일의 첫 줄)
@file:JvmName("Strings")

@JvmOverloads
fun ellipsize(text: String, max: Int = 20): String =
    if (text.length <= max) text else text.take(max - 1) + "…"`,
          steps: [
            "콜백의 onSuccess와 onError가 멈춰 있던 코루틴을 값 또는 예외로 다시 실행",
            "invokeOnCancellation이 코루틴 취소를 기존 요청 취소로 연결",
            "Java는 suspend를 직접 부르기 어려우므로 CompletableFuture를 돌려주는 함수를 제공",
            "@file:JvmName과 @JvmOverloads로 Java에서 정적 유틸처럼 호출"
          ],
          pitfall: "같은 클래스를 Java와 Kotlin 양쪽에서 오래 걸쳐 고치면 충돌이 잦다. 변환 중인 파일은 짧게 끝낸다. Kotlin data class를 Java에서 쓰면 copy의 기본 인자와 구조 분해를 쓸 수 없다. Lombok이 만든 getter는 Kotlin 컴파일러가 보지 못할 수 있으므로 Lombok 클래스는 먼저 Kotlin으로 옮긴다.",
          practice: "전환 순서의 예: 단위 테스트 → DTO와 모델(data class) → 유틸(최상위 함수, 확장 함수) → Repository(suspend, Flow) → ViewModel(StateFlow) → 화면(Compose는 화면 단위로 ComposeView에 끼워 넣기).",
          fill: `suspend fun LegacyApi.fetchUser(id: String): User =
    «suspendCancellableCoroutine» { cont ->
        val call = getUser(id, object : LegacyCallback<User> {
            override fun onSuccess(user: User) = cont.«resume»(user)
            override fun onError(e: Exception) = cont.«resumeWithException»(e)
        })
        cont.«invokeOnCancellation» { call.cancel() }
    }

class UserRepository(private val api: LegacyApi, private val scope: CoroutineScope) {
    suspend fun loadUser(id: String): User = api.fetchUser(id)

    fun loadUserAsync(id: String): CompletableFuture<User> =
        scope.«future» { loadUser(id) }
}

@file:JvmName("Strings")

@JvmOverloads
fun ellipsize(text: String, max: Int = 20): String =
    if (text.length <= max) text else text.take(max - 1) + "…"`,
          quiz: [
            {
              q: "Java 코드에서 Kotlin의 suspend fun load()를 직접 호출하기 어려운 이유는?",
              options: [
                "Continuation 매개변수가 추가돼서",
                "suspend 함수는 항상 private이라서",
                "Java는 Kotlin 클래스를 볼 수 없어서"
              ],
              answer: 0,
              explain: "suspend 함수는 마지막 인자로 Continuation을 받는 메서드로 컴파일된다. Java용으로는 콜백이나 Future를 돌려주는 래퍼를 둔다."
            },
            {
              q: "점진적 전환에서 먼저 Kotlin으로 바꾸기 좋은 대상은?",
              options: [
                "데이터 모델과 유틸 클래스",
                "코드가 가장 많은 Activity",
                "모든 화면이 쓰는 Base 클래스"
              ],
              answer: 0,
              explain: "말단은 바꿔도 영향 범위가 작고, data class와 확장 함수의 이득을 바로 얻는다."
            }
          ]
        },
        {
          id: "portfolio-interview",
          title: "실전 포트폴리오와 면접 준비",
          level: "core",
          key: "배운 것을 증명하는 가장 빠른 방법은 기능 하나를 권한 처리부터 저장, 목록, 테스트까지 세로로 완성하는 것이다.",
          syntax: "CameraX · 상태 모델 · 권한 · Persistence · CI",
          why: "사진 가이드 앱을 만들며 기술을 증명한다. CameraX는 카메라 수명과 촬영 흐름에 맞춰 연결하고 권한 상태를 분리한다. 화면 상태는 sealed interface, 데이터는 data class, 비동기는 Coroutine/Flow, 저장은 Room 또는 DataStore로 관리한다. 작은 기능부터 테스트와 배포 흐름까지 구축한다.",
          detail: [
            { h: "기능 하나를 세로로 완성하기" },
            {
              table: {
                head: ["단계", "쓰는 것", "확인할 것"],
                rows: [
                  ["권한", "`ActivityResultContracts.RequestPermission`, 권한 상태 모델", "거부했을 때, 다시 묻지 않음을 골랐을 때"],
                  ["촬영", "CameraX의 Preview와 ImageCapture", "회전, 백그라운드에 갔다 돌아올 때"],
                  ["저장", "파일 저장과 Room(경로, 시각)", "저장 실패가 화면 상태로 드러나는가"],
                  ["목록", "Room의 Flow → `stateIn` → `LazyVerticalGrid`", "빈 목록 화면, 항목 key"],
                  ["테스트", "Fake Repository, `runTest`", "상태 전환 네다섯 가지"],
                  ["마무리", "README(구조, 선택한 이유), CI에서 빌드와 테스트", "–"]
                ]
              }
            },
            {
              list: [
                "기능을 여러 개 얕게 만드는 것보다 하나를 권한부터 테스트까지 끝내는 편이 설계 판단을 보여 주기 좋다."
              ]
            },
            { h: "면접에서 자주 나오는 질문과 해당 주제" },
            {
              table: {
                head: ["질문", "이 교재의 주제"],
                rows: [
                  ["val, var, const val의 차이", "val과 var"],
                  ["Kotlin의 null 안전성과 그래도 NPE가 나는 경우", "Nullable 타입과 Safe Call, 조기 반환과 Platform Type"],
                  ["data class가 만들어 주는 것과 copy의 한계", "data class와 구조 분해"],
                  ["enum과 sealed class의 차이", "enum class, sealed 타입"],
                  ["object, companion object와 Java static의 차이", "object와 companion object"],
                  ["확장 함수는 어떻게 컴파일되는가", "extension function과 receiver"],
                  ["let, run, apply, also, with의 차이", "스코프 함수 세 주제"],
                  ["lateinit과 lazy의 차이", "가시성, lateinit, lazy"],
                  ["inline과 reified가 필요한 이유", "inline, 타입 소거와 reified"],
                  ["suspend 함수의 동작 원리", "suspend와 CoroutineScope"],
                  ["launch와 async의 차이, 예외 처리", "예외 전파: launch와 async"],
                  ["구조적 동시성과 취소", "구조적 동시성, 취소는 협력적이다"],
                  ["StateFlow와 SharedFlow, LiveData의 차이", "StateFlow, SharedFlow, 생명주기"],
                  ["Compose의 재구성과 remember", "@Composable, remember, mutableStateOf"],
                  ["ViewModel이 회전에서 유지되는 이유", "ViewModel과 단방향 데이터 흐름"]
                ]
              }
            },
            { h: "답하는 틀" },
            {
              list: [
                "정의를 한 문장으로 말한다.",
                "Java에서는 같은 일을 어떻게 했는지 말한다.",
                "Kotlin이 무엇을 바꿨는지 말한다.",
                "직접 쓰면서 겪은 사례나 함정을 하나 덧붙인다."
              ]
            }
          ],
          java: `// Java에서는 상태별 클래스/enum과
// ViewModel + LiveData 등을 조합하여 설계할 수 있다.`,
          kotlin: `data class Photo(val id: Long, val path: String)
sealed interface CameraUiState {
    data object NeedPermission : CameraUiState
    data object Ready : CameraUiState
    data class Captured(val photo: Photo) : CameraUiState
}
fun message(state: CameraUiState) = when (state) {
    CameraUiState.NeedPermission -> "권한 필요"
    CameraUiState.Ready -> "촬영 준비"
    is CameraUiState.Captured -> state.photo.path
}`,
          steps: [
            "권한 필요/준비/촬영 완료 상태를 정의",
            "필요한 상태에만 Photo 데이터 포함",
            "when으로 모든 상태 렌더링",
            "Repository에서 저장/동기화 관리",
            "테스트로 각 상태 전환 검증"
          ],
          pitfall: "예제는 완성된 CameraX 앱이 아니라 상태 모델 샘플이다. 실제 카메라에는 권한 처리, use case 바인딩, 파일 처리, lifecycle, 보안과 예외 처리가 필요하다.",
          practice: "포즈 가이드 + 타임캡슐 사진 앱: 먼저 촬영/갤러리/저장, 이후 Room/지도/알림 및 CI를 단계적으로 추가한다.",
          fill: `data class Photo(val id: Long, val path: String)
«sealed interface» CameraUiState {
    «data object» NeedPermission : CameraUiState
    data object Ready : CameraUiState
    data class Captured(val photo: Photo) : CameraUiState
}
fun message(state: CameraUiState) = when (state) {
    CameraUiState.NeedPermission -> "권한 필요"
    CameraUiState.Ready -> "촬영 준비"
    «is» CameraUiState.Captured -> state.photo.path
}`,
          quiz: [
            {
              q: "상태를 sealed 타입으로 표현하는 장점은?",
              options: [
                "상태별 데이터와 분기 누락 확인",
                "권한 자동 부여",
                "모든 UI가 무조건 빠름"
              ],
              answer: 0,
              explain: "상태별로 필요한 데이터가 달라질 수 있으며 exhaustive when으로 누락을 확인한다."
            },
            {
              q: "카메라 화면 상태에서 PermissionRequired나 Ready처럼 데이터가 없는 상태를 선언하는 문법은?",
              options: [
                "data object",
                "data class",
                "빈 enum class"
              ],
              answer: 0,
              explain: "프로퍼티가 없는 상태는 인스턴스가 하나면 충분하다. data object는 toString이 이름으로 나와 로그를 읽기 좋다."
            }
          ]
        }
      ],
      project: {
        task: "카메라 가이드 앱의 최소 기능을 하나의 세로 흐름(권한 → 촬영 → 저장 → 목록 표시)으로 구현하고 테스트 계획을 작성하세요.",
        solution: `sealed interface CameraUiState {
    data object PermissionRequired : CameraUiState
    data object Ready : CameraUiState
    data object Saving : CameraUiState
    data class Captured(val photo: Photo) : CameraUiState
    data class Error(val message: String, val canRetry: Boolean) : CameraUiState
}

class CameraViewModel(private val repository: PhotoRepository) : ViewModel() {
    private val _uiState = MutableStateFlow<CameraUiState>(CameraUiState.PermissionRequired)
    val uiState = _uiState.asStateFlow()

    fun onPermissionResult(granted: Boolean) {
        _uiState.value = if (granted) CameraUiState.Ready else CameraUiState.PermissionRequired
    }

    fun onCaptured(path: String) = viewModelScope.launch {
        _uiState.value = CameraUiState.Saving
        _uiState.value = try {
            CameraUiState.Captured(repository.save(path))
        } catch (e: IOException) {
            CameraUiState.Error("저장 실패", canRetry = true)
        }
    }
}

// 테스트 계획
// 1. 권한 거부 → PermissionRequired 유지
// 2. 권한 승인 → Ready
// 3. 촬영 성공 → Saving → Captured(photo)
// 4. 저장 실패(Fake가 IOException) → Error(canRetry = true)
// 5. 목록 화면: 저장한 사진을 Room Flow가 내보내는지 DAO 테스트`
      },
      interview: "경력직 면접: Java에서 Kotlin으로 전환할 때 Null Safety, 불변성, Coroutine 취소, UI 상태 관리를 어떤 근거로 선택했는지 실제 사례와 연결해 설명하세요."
    }
  ]
});
