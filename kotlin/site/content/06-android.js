// Android 실무 — 강의·주제·퀴즈 데이터. 이 파일을 직접 고친 뒤 scripts/export-lessons.mjs 를 실행하세요.
// 주제 id는 진도 저장 키입니다. 한 번 정한 id는 바꾸지 마세요(순서 변경·추가는 자유).
KA.addPart({
  id: "android",
  title: "Android 실무",
  lessons: [
    {
      id: "project-setup",
      title: "프로젝트 설정과 JSON",
      desc: "Android 프로젝트의 Gradle 설정을 읽고 고치는 방법과, 서버 JSON을 Kotlin 객체로 바꾸는 kotlinx.serialization을 다룹니다.",
      topics: [
        {
          id: "gradle-setup",
          title: "Gradle 설정: 플러그인, 버전 카탈로그, KSP",
          level: "core",
          key: "Compose, Hilt, Room은 라이브러리 추가만으로 동작하지 않고 Gradle 플러그인이 함께 필요하다. 버전은 libs.versions.toml 한 곳에 모으고, 코드 생성은 kapt 대신 KSP를 쓴다.",
          syntax: "plugins { alias(libs.plugins.ksp) } · implementation(libs.xxx) · ksp(libs.xxx) · testImplementation · libs.versions.toml",
          why: "Android 빌드는 플러그인이 하는 일과 의존성이 하는 일로 나뉜다. 플러그인은 컴파일 과정 자체를 바꾼다. Compose 컴파일러 플러그인은 @Composable 함수를 변환하고, KSP는 어노테이션을 읽어 Room과 Hilt의 구현 코드를 만든다. 의존성은 컴파일하고 실행할 때 쓸 라이브러리다. 라이브러리만 추가하고 플러그인이나 ksp 줄을 빠뜨리면 구현체를 찾지 못하는 오류가 난다. 버전 카탈로그는 버전과 좌표를 파일 하나에 모아 여러 모듈이 같은 버전을 쓰게 한다.",
          detail: [
            { h: "자주 쓰는 플러그인" },
            {
              table: {
                head: ["플러그인", "하는 일", "필요한 때"],
                rows: [
                  ["`com.android.application`", "앱 모듈을 빌드한다", "앱 모듈"],
                  ["`com.android.library`", "라이브러리 모듈을 빌드한다", "나눈 모듈"],
                  ["`org.jetbrains.kotlin.android`", "Kotlin 컴파일", "AGP 8까지. AGP 9부터는 내장이라 제거한다"],
                  ["`org.jetbrains.kotlin.plugin.compose`", "@Composable 함수 변환", "Compose를 쓸 때(Kotlin 2.0부터)"],
                  ["`org.jetbrains.kotlin.plugin.serialization`", "@Serializable 변환 코드 생성", "JSON, Navigation route"],
                  ["`com.google.devtools.ksp`", "어노테이션 기반 코드 생성", "Room, Hilt, Moshi"],
                  ["`com.google.dagger.hilt.android`", "Hilt 컴포넌트 연결", "Hilt를 쓸 때"]
                ]
              }
            },
            {
              list: [
                "AGP 9에서 `org.jetbrains.kotlin.android`를 그대로 적용하면 빌드가 실패한다. 인터넷 예제의 상당수가 AGP 8 기준이라 이 줄이 남아 있다.",
                "Compose 컴파일러와 serialization 플러그인의 버전은 Kotlin 버전과 같다."
              ]
            },
            { h: "의존성 설정의 종류" },
            {
              table: {
                head: ["설정", "의미"],
                rows: [
                  ["`implementation`", "이 모듈에서만 쓴다. 기본 선택"],
                  ["`api`", "이 모듈을 쓰는 다른 모듈에도 노출한다"],
                  ["`ksp`", "코드 생성기. 앱에는 들어가지 않는다"],
                  ["`testImplementation`", "JVM 단위 테스트용"],
                  ["`androidTestImplementation`", "기기에서 도는 계측 테스트용"],
                  ["`debugImplementation`", "디버그 빌드에만 포함"],
                  ["`platform(...)`", "BOM. 여러 라이브러리의 버전을 한 번에 맞춘다"]
                ]
              }
            },
            { h: "버전 카탈로그" },
            { p: "`gradle/libs.versions.toml` 파일에 적는다. 이름의 `-`는 코드에서 `.`으로 바뀐다(`room-runtime` → `libs.room.runtime`)." },
            {
              table: {
                head: ["구역", "내용", "예"],
                rows: [
                  ["`[versions]`", "버전 이름과 값", "`kotlin = \"2.4.21\"`"],
                  ["`[libraries]`", "라이브러리 좌표", "`junit = { module = \"junit:junit\", version.ref = \"junit\" }`"],
                  ["`[plugins]`", "플러그인 ID", "`ksp = { id = \"com.google.devtools.ksp\", version.ref = \"ksp\" }`"],
                  ["`[bundles]`", "함께 쓰는 라이브러리 묶음", "`compose = [\"ui\", \"material3\"]`"]
                ]
              }
            },
            { h: "SDK 버전 세 가지" },
            {
              table: {
                head: ["설정", "의미"],
                rows: [
                  ["`minSdk`", "설치할 수 있는 가장 낮은 Android 버전"],
                  ["`targetSdk`", "동작을 맞춰 검증한 버전. 올리면 새 제한이 적용된다"],
                  ["`compileSdk`", "컴파일할 때 쓸 수 있는 API의 버전. 실행 동작은 바꾸지 않는다"]
                ]
              }
            },
            { h: "kapt와 KSP" },
            {
              table: {
                head: ["항목", "kapt", "KSP"],
                rows: [
                  ["방식", "Java 스텁을 만든 뒤 Java 프로세서 실행", "Kotlin 코드를 직접 읽는다"],
                  ["속도", "느리다", "빠르다"],
                  ["상태", "AGP 9의 내장 Kotlin과 함께 쓸 수 없다. KSP로 옮긴다", "권장"]
                ]
              }
            },
            { h: "오류 메시지로 원인 찾기" },
            {
              table: {
                head: ["증상", "먼저 볼 곳"],
                rows: [
                  ["구현 클래스(`..._Impl`)를 찾을 수 없다", "`ksp(room-compiler)` 줄"],
                  ["Unresolved reference: libs.xxx", "toml의 이름, `-`와 `.`의 변환"],
                  ["Serializer for class is not found", "serialization 플러그인"],
                  ["plugin is no longer required", "AGP 9에 남아 있는 kotlin-android 플러그인"]
                ]
              }
            },
            { h: "릴리스 빌드와 R8" },
            { p: "R8은 릴리스 빌드에서 쓰지 않는 코드와 리소스를 지우고, 이름을 짧게 바꾼다. AGP 9.2까지는 아래처럼 켠다." },
            {
              lang: "kotlin",
              code: `buildTypes {
    release {
        isMinifyEnabled = true
        isShrinkResources = true
        proguardFiles(
            getDefaultProguardFile("proguard-android-optimize.txt"),
            "proguard-rules.pro"          // 남길 코드를 적는 파일
        )
    }
}`
            },
            {
              list: [
                "디버그에서는 되는데 릴리스에서만 깨지면 R8부터 의심한다. 리플렉션으로 찾는 클래스가 지워지거나 이름이 바뀐 경우가 많다.",
                "Gson으로 읽는 클래스처럼 이름이 필요한 것은 `-keep` 규칙으로 남긴다. kotlinx.serialization, Room, Hilt는 필요한 규칙을 라이브러리가 함께 제공한다.",
                "`proguard-android.txt`는 AGP 9부터 지원하지 않는다. `-optimize`가 붙은 파일을 쓴다.",
                "출시한 앱의 오류 로그는 이름이 바뀌어 있다. 빌드할 때 나온 `mapping.txt`가 있어야 원래 이름으로 되돌릴 수 있다."
              ]
            }
          ],
          java: `// 예전 Java 프로젝트의 build.gradle (Groovy)
apply plugin: 'com.android.application'

android {
    compileSdkVersion 30
    defaultConfig { minSdkVersion 21 }
}
dependencies {
    implementation 'androidx.room:room-runtime:2.3.0'      // 버전을 줄마다 직접 적음
    annotationProcessor 'androidx.room:room-compiler:2.3.0'
}`,
          kotlin: `// gradle/libs.versions.toml에 이름과 버전을 정의해 두고 libs.xxx로 쓴다

// app/build.gradle.kts
plugins {
    alias(libs.plugins.android.application)
    alias(libs.plugins.compose.compiler)       // @Composable 변환
    alias(libs.plugins.kotlin.serialization)   // @Serializable 변환
    alias(libs.plugins.ksp)                    // Room, Hilt 코드 생성
    alias(libs.plugins.hilt)
}

android {
    namespace = "com.example.photos"
    compileSdk = libs.versions.compileSdk.get().toInt()

    defaultConfig {
        applicationId = "com.example.photos"
        minSdk = 26
        targetSdk = libs.versions.targetSdk.get().toInt()
    }
    buildFeatures { compose = true }
}

dependencies {
    implementation(platform(libs.androidx.compose.bom))   // Compose 버전을 한 번에 맞춤
    implementation(libs.androidx.compose.material3)
    implementation(libs.androidx.room.runtime)
    ksp(libs.androidx.room.compiler)                      // 빠뜨리면 DAO 구현이 없다는 오류
    implementation(libs.hilt.android)
    ksp(libs.hilt.compiler)
    testImplementation(libs.junit)
    debugImplementation(libs.androidx.compose.ui.tooling)
}`,
          steps: [
            "plugins 블록이 컴파일 과정을 바꿀 플러그인을 적용",
            "libs.xxx는 libs.versions.toml에 정의한 이름을 가리킴",
            "android 블록이 SDK 버전과 앱 ID를 정함",
            "implementation은 라이브러리를, ksp는 코드 생성기를 추가",
            "BOM이 Compose 라이브러리들의 버전을 서로 맞는 조합으로 고정"
          ],
          pitfall: "ksp(...) 줄을 빠뜨리면 컴파일은 되는데 실행 중 Room 구현 클래스를 찾지 못하거나 Hilt 컴포넌트가 만들어지지 않는다. Kotlin과 KSP, Compose 컴파일러 플러그인은 버전이 서로 맞아야 한다. Kotlin을 올릴 때 함께 확인한다.",
          practice: "새 프로젝트는 Android Studio 템플릿이 만든 설정에서 시작하고, 라이브러리를 추가할 때 카탈로그에 먼저 등록한다. 기존 프로젝트라면 plugins 블록과 카탈로그부터 읽으면 무엇을 쓰는 프로젝트인지 바로 보인다.",
          fill: `plugins {
    alias(libs.plugins.android.application)
    alias(libs.plugins.«compose.compiler»)
    alias(libs.plugins.kotlin.serialization)
    alias(libs.plugins.«ksp»)
    alias(libs.plugins.hilt)
}

android {
    namespace = "com.example.photos"
    compileSdk = libs.versions.compileSdk.get().toInt()

    defaultConfig {
        applicationId = "com.example.photos"
        minSdk = 26
        targetSdk = libs.versions.targetSdk.get().toInt()
    }
    buildFeatures { compose = true }
}

dependencies {
    implementation(platform(libs.androidx.compose.bom))
    implementation(libs.androidx.compose.material3)
    «implementation»(libs.androidx.room.runtime)
    «ksp»(libs.androidx.room.compiler)
    implementation(libs.hilt.android)
    ksp(libs.hilt.compiler)
    «testImplementation»(libs.junit)
    debugImplementation(libs.androidx.compose.ui.tooling)
}`,
          quiz: [
            {
              q: "Room 라이브러리는 추가했는데 DAO 구현이 만들어지지 않는다. 빠뜨렸을 가능성이 큰 것은?",
              options: [
                "ksp(room-compiler) 줄",
                "buildFeatures의 compose = true",
                "testImplementation 줄"
              ],
              answer: 0,
              explain: "DAO의 구현 코드는 KSP가 room-compiler를 실행해 만든다. runtime만 있으면 인터페이스만 있고 구현이 없다."
            },
            {
              q: "implementation과 plugins의 차이로 맞는 것은?",
              options: [
                "플러그인은 컴파일 과정을 바꾸고, implementation은 라이브러리를 더한다",
                "플러그인은 테스트에만, implementation은 앱에만 적용된다",
                "둘은 같은 일을 하고 적는 위치만 다르다"
              ],
              answer: 0,
              explain: "Compose나 serialization처럼 코드를 변환해야 하는 기능은 라이브러리와 플러그인이 둘 다 필요하다."
            }
          ]
        },
        {
          id: "serialization",
          title: "kotlinx.serialization으로 JSON 다루기",
          level: "core",
          runnable: true,
          key: "Gson의 자리를 @Serializable data class가 대신한다. 필드가 없으면 기본값을 쓰고, 기본값도 없으면 조용히 null을 넣는 대신 예외를 던진다.",
          syntax: `@Serializable · @SerialName("user_id") · Json { ignoreUnknownKeys = true } · decodeFromString<T>() · encodeToString()`,
          why: "Gson은 리플렉션으로 객체를 만들기 때문에 Kotlin의 규칙을 모른다. non-null 필드가 JSON에 없으면 null이 들어가고 기본값도 무시된다. kotlinx.serialization은 컴파일러 플러그인이 클래스마다 변환 코드를 만들어 생성자를 정상적으로 호출한다. 그래서 non-null과 기본값이 지켜지고, 잘못된 응답은 받는 자리에서 바로 드러난다.",
          detail: [
            { h: "어노테이션" },
            {
              table: {
                head: ["어노테이션", "역할"],
                rows: [
                  ["`@Serializable`", "변환 대상 클래스 표시. 필수"],
                  ["`@SerialName(\"user_id\")`", "JSON의 필드 이름이나 enum 값, sealed 하위 타입의 이름 지정"],
                  ["`@Transient`", "변환에서 제외. 기본값이 있어야 한다(kotlinx.serialization의 것을 import)"],
                  ["`@EncodeDefault`", "기본값과 같아도 항상 출력"]
                ]
              }
            },
            { h: "Json 설정" },
            {
              table: {
                head: ["옵션", "기본값", "켜면"],
                rows: [
                  ["`ignoreUnknownKeys`", "false", "클래스에 없는 필드를 무시"],
                  ["`encodeDefaults`", "false", "기본값과 같은 프로퍼티도 출력"],
                  ["`explicitNulls`", "true", "(끄면) null 필드를 생략하고, 없는 nullable 필드를 null로 읽음"],
                  ["`coerceInputValues`", "false", "모르는 enum 값이나 non-null 자리의 null을 기본값으로"],
                  ["`prettyPrint`", "false", "들여쓰기해서 출력"]
                ]
              }
            },
            {
              list: [
                "인스턴스를 만드는 비용이 있으므로 호출할 때마다 `Json { }`을 만들지 않고 하나를 공유한다."
              ]
            },
            { h: "필드가 없거나 null일 때" },
            {
              table: {
                head: ["선언", "JSON에 없음", "JSON이 null"],
                rows: [
                  ["`val a: String`", "예외", "예외"],
                  ["`val a: String = \"x\"`", "\"x\"", "예외. `coerceInputValues`면 \"x\""],
                  ["`val a: String?`", "예외. `explicitNulls = false`면 null", "null"],
                  ["`val a: String? = null`", "null", "null"]
                ]
              }
            },
            {
              list: [
                "nullable이라고 해서 자동으로 선택 필드가 되지 않는다. 없을 수 있는 필드에는 기본값을 준다."
              ]
            },
            { h: "변환할 수 있는 타입" },
            {
              list: [
                "기본 타입, String, enum, List, Set, Map, Pair, nullable, 그리고 `@Serializable`이 붙은 클래스와 object.",
                "sealed 타입은 어느 하위 타입인지를 `type` 필드로 구분한다.",
                "날짜처럼 어노테이션을 붙일 수 없는 타입은 `KSerializer<T>`를 직접 만들어 `@Serializable(with = ...)`로 지정한다."
              ]
            },
            { h: "라이브러리 비교" },
            {
              table: {
                head: ["항목", "Gson", "Moshi", "kotlinx.serialization"],
                rows: [
                  ["방식", "리플렉션", "코드 생성 또는 리플렉션", "컴파일러 플러그인"],
                  ["non-null 지킴", "아니다", "그렇다", "그렇다"],
                  ["기본값 지킴", "아니다", "그렇다", "그렇다"],
                  ["제네릭", "TypeToken", "Types", "`decodeFromString<List<User>>`"]
                ]
              }
            }
          ],
          java: `// Gson
class User {
    @SerializedName("user_id") long id;
    String name;
    String nickname;
    List<String> tags = new ArrayList<>();
}
User user = new Gson().fromJson(text, User.class);
// name이 JSON에 없어도 오류 없이 null이 들어간다.
String out = new Gson().toJson(user);`,
          kotlin: `import kotlinx.serialization.SerialName
import kotlinx.serialization.Serializable
import kotlinx.serialization.SerializationException
import kotlinx.serialization.json.Json

@Serializable
data class User(
    @SerialName("user_id") val id: Long,   // JSON 이름이 다를 때
    val name: String,
    val nickname: String? = null,          // 없으면 null
    val tags: List<String> = emptyList()   // 없으면 빈 리스트
)

val json = Json { ignoreUnknownKeys = true }   // 모르는 필드는 무시

fun main() {
    val text = """{"user_id": 7, "name": "Kim", "grade": "A"}"""
    val user = json.decodeFromString<User>(text)
    println(user)
    println(json.encodeToString(user))       // 기본값과 같은 필드는 생략
    try {
        json.decodeFromString<User>("""{"user_id": 8}""")
    } catch (e: SerializationException) {
        println("name이 없어 실패")            // Gson이라면 null이 들어간다
    }
}`,
          output: `User(id=7, name=Kim, nickname=null, tags=[])
{"user_id":7,"name":"Kim"}
name이 없어 실패`,
          steps: [
            "컴파일러 플러그인이 @Serializable 클래스의 변환 코드를 생성",
            "@SerialName이 JSON의 user_id를 id 프로퍼티에 연결",
            "모르는 필드 grade는 ignoreUnknownKeys 덕분에 무시",
            "nickname과 tags는 JSON에 없으므로 기본값을 사용",
            "필수 필드 name이 없는 JSON은 SerializationException으로 실패"
          ],
          pitfall: "ignoreUnknownKeys의 기본값은 false다. 켜지 않으면 서버가 필드를 하나 추가하는 순간 앱의 파싱이 실패한다. 반대로 서버가 뺄 수 있는 필드에는 기본값을 준다. Gradle에 serialization 플러그인을 추가하지 않으면 실행 중 serializer를 찾지 못한다는 예외가 난다.",
          practice: "Retrofit에는 converter-kotlinx-serialization을 붙이고, Navigation의 route도 @Serializable로 선언한다. Json 인스턴스는 앱에서 하나를 만들어 Hilt로 공유한다.",
          fill: `import kotlinx.serialization.SerialName
import kotlinx.serialization.Serializable
import kotlinx.serialization.SerializationException
import kotlinx.serialization.json.Json

«@Serializable»
data class User(
    «@SerialName»("user_id") val id: Long,
    val name: String,
    val nickname: String? = null,
    val tags: List<String> = emptyList()
)

val json = Json { «ignoreUnknownKeys» = true }

fun main() {
    val text = """{"user_id": 7, "name": "Kim", "grade": "A"}"""
    val user = json.«decodeFromString»<User>(text)
    println(user)
    println(json.«encodeToString»(user))
    try {
        json.decodeFromString<User>("""{"user_id": 8}""")
    } catch (e: SerializationException) {
        println("name이 없어 실패")
    }
}`,
          quiz: [
            {
              q: "Json 기본 설정에서 클래스에 없는 필드가 JSON에 있으면?",
              options: [
                "예외가 발생한다",
                "무시하고 계속 읽는다",
                "null로 채워진다"
              ],
              answer: 0,
              explain: "기본값은 엄격한 모드다. 서버 응답을 읽을 때는 Json { ignoreUnknownKeys = true }로 만든다."
            },
            {
              q: "val name: String 필드가 JSON에 없을 때 Gson과 kotlinx.serialization의 차이는?",
              options: [
                "Gson은 null을 넣고, serialization은 예외를 던진다",
                "Gson은 예외를 던지고, serialization은 null을 넣는다",
                "둘 다 빈 문자열을 넣는다"
              ],
              answer: 0,
              explain: "Gson은 생성자를 거치지 않고 필드를 채워 non-null 타입에도 null이 들어간다. 문제가 한참 뒤에 NPE로 나타난다."
            },
            {
              q: "출력은?",
              options: [
                "{\"a\":1}",
                "{\"a\":1,\"b\":0}",
                "P(a=1, b=0)"
              ],
              answer: 0,
              explain: "기본값과 같은 프로퍼티는 출력에서 빠진다. 항상 넣으려면 Json { encodeDefaults = true }를 쓴다.",
              code: `@Serializable
data class P(val a: Int, val b: Int = 0)

fun main() {
    println(Json.encodeToString(P(1)))
}`
            }
          ]
        }
      ],
      project: {
        task: "서버가 주는 사용자 목록 JSON을 읽어 활성 사용자의 이름만 출력하세요. 응답에는 앱이 모르는 필드가 있고, nickname은 없을 수 있습니다.",
        solution: `import kotlinx.serialization.SerialName
import kotlinx.serialization.Serializable
import kotlinx.serialization.json.Json

@Serializable
data class UserDto(
    val id: Long,
    val name: String,
    val nickname: String? = null,                  // 없을 수 있는 필드는 기본값
    @SerialName("is_active") val isActive: Boolean
)

val json = Json { ignoreUnknownKeys = true }       // 모르는 필드는 무시

fun main() {
    val text = """
        [{"id":1,"name":"Kim","is_active":true,"grade":"A"},
         {"id":2,"name":"Lee","nickname":"L","is_active":false}]
    """
    val users = json.decodeFromString<List<UserDto>>(text)
    println(users.filter { it.isActive }.map { it.name })   // [Kim]
}`
      },
      interview: "KSP와 kapt의 차이, 버전 카탈로그를 쓰는 이유, Gson 대신 kotlinx.serialization을 고르는 이유를 설명하세요."
    },
    {
      id: "compose",
      title: "Compose와 상태 관리",
      desc: "선언형 UI의 기본 문법, 상태 호이스팅, 부수 효과 처리를 View 시스템과 비교합니다.",
      topics: [
        {
          id: "composable-state",
          title: "@Composable, remember, mutableStateOf",
          level: "core",
          key: "findViewById로 뷰를 찾아 setText하던 방식이 사라진다. 상태(State)를 바꾸면 그 상태를 읽는 Composable이 다시 호출되어 화면이 갱신된다.",
          syntax: "@Composable · remember { mutableStateOf(...) } · by · recomposition",
          why: "@Composable은 Compose 컴파일러가 특별하게 처리하는 함수 어노테이션이다. 선언형 UI는 현재 상태에 맞는 UI를 기술한다. remember는 Composition 안에서 값을 기억하고 mutableStateOf는 Compose가 관찰 가능한 상태를 만든다. by는 프로퍼티 위임으로 .value 접근을 간소화한다. 관찰된 값이 바뀌면 영향받는 Composable의 재구성이 예약된다.",
          detail: [
            { h: "Compose의 기본 개념" },
            {
              table: {
                head: ["개념", "설명"],
                rows: [
                  ["Composable 함수", "`@Composable`이 붙은 함수. UI를 반환하지 않고 호출 자체가 화면을 구성한다"],
                  ["Composition", "Composable 호출로 만들어진 UI 트리"],
                  ["Recomposition(재구성)", "읽고 있던 State가 바뀌면 그것을 읽는 Composable만 다시 호출된다"],
                  ["`State<T>`", "값이 바뀌면 읽는 쪽을 재구성시키는 값 보관함"],
                  ["`remember { }`", "재구성 사이에 값을 유지한다"]
                ]
              }
            },
            { h: "상태를 선언하는 표기" },
            {
              lang: "kotlin",
              code: `val count = remember { mutableStateOf(0) }              // count.value로 읽고 쓴다
var count by remember { mutableStateOf(0) }             // count로 바로 읽고 쓴다
val (count, setCount) = remember { mutableStateOf(0) }  // 값과 변경 함수로 나눈다`
            },
            {
              list: [
                "`by`를 쓰려면 `androidx.compose.runtime.getValue`와 `setValue`를 import해야 한다.",
                "기본 타입 전용: `mutableIntStateOf(0)`, `mutableFloatStateOf(0f)`. 박싱이 없다.",
                "리스트와 맵: `mutableStateListOf()`, `mutableStateMapOf()`. 일반 MutableList를 `mutableStateOf`에 넣고 add하면 변경이 감지되지 않는다."
              ]
            },
            { h: "값이 유지되는 범위" },
            {
              table: {
                head: ["선언", "재구성", "화면 회전", "프로세스 종료"],
                rows: [
                  ["일반 지역 변수", "사라진다", "사라진다", "사라진다"],
                  ["`remember`", "유지", "사라진다", "사라진다"],
                  ["`rememberSaveable`", "유지", "유지", "유지(Bundle에 저장)"],
                  ["`retain`", "유지", "유지", "사라진다. 직렬화할 수 없는 객체(플레이어, 캐시)용. Compose 1.10부터"],
                  ["ViewModel", "유지", "유지", "사라진다. SavedStateHandle을 쓰면 유지"]
                ]
              }
            },
            { h: "Composable을 쓸 때의 규칙" },
            {
              list: [
                "몇 번, 어떤 순서로 불릴지 정해져 있지 않고 자주 불린다. 본문은 가볍고 부수 효과가 없어야 한다.",
                "다른 Composable 안에서만 호출할 수 있다.",
                "이름은 대문자로 시작하는 명사(`UserCard`)로 짓는다.",
                "데이터는 매개변수로 받고 이벤트는 람다로 올려 보낸다. `modifier: Modifier = Modifier`를 받아 최상위 요소에 넘긴다."
              ]
            },
            { h: "View 시스템과 대응" },
            {
              table: {
                head: ["View", "Compose"],
                rows: [
                  ["XML 레이아웃", "Composable 함수"],
                  ["`findViewById`, ViewBinding", "없다. 뷰를 찾아 고치지 않는다"],
                  ["`setText`, `setVisibility`", "상태를 바꾼다"],
                  ["LinearLayout", "`Column`, `Row`"],
                  ["FrameLayout", "`Box`"],
                  ["RecyclerView", "`LazyColumn`"],
                  ["커스텀 View", "Composable과 `Canvas`"]
                ]
              }
            }
          ],
          java: `// 기존 View 기반 Java
int count = 0;
button.setOnClickListener(v -> {
    count++;
    label.setText("Count: " + count);
});`,
          kotlin: `@Composable
fun Counter() {
    var count by remember { mutableStateOf(0) }
    Button(onClick = { count++ }) {
        Text("Count: $count")
    }
}`,
          steps: [
            "Composable이 상태를 읽음",
            "remember가 Composition에 값 보존",
            "클릭 람다가 상태를 수정",
            "Compose가 변경을 관찰하고 UI 재구성",
            "필요한 Group을 갱신"
          ],
          pitfall: "일반 var만 변경하면 Compose가 자동 관찰하지 않는다. remember는 프로세스 종료 또는 Composition 제거를 버티는 저장소가 아니다. import getValue/setValue 필요.",
          practice: "카운터, 입력폼, 접힘 여부 등 화면 내부 일시적 상태를 다룬다.",
          fill: `«@Composable»
fun Counter() {
    var count «by» «remember» { «mutableStateOf»(0) }
    Button(onClick = { count++ }) {
        Text("Count: $count")
    }
}`,
          quiz: [
            {
              q: "remember만 사용한 값이 프로세스 종료 뒤 반드시 보존되나?",
              options: [
                "예",
                "아니오",
                "Int 같은 기본형 값만 보존된다"
              ],
              answer: 1,
              explain: "remember는 Composition 수명 내에서 값을 기억한다."
            },
            {
              q: "@Composable 함수 안에서 var count = 0 으로 선언하고 클릭할 때 count++ 하면?",
              options: [
                "화면이 갱신되지 않는다",
                "클릭할 때마다 갱신된다",
                "컴파일 오류가 난다"
              ],
              answer: 0,
              explain: "일반 변수는 변경을 알릴 방법이 없고, 재구성될 때마다 0으로 다시 초기화된다. remember { mutableStateOf(0) } 을 쓴다."
            }
          ]
        },
        {
          id: "compose-layout",
          title: "화면 배치: Column, Row, Scaffold와 슬롯",
          level: "core",
          key: "LinearLayout은 Column과 Row, FrameLayout은 Box가 대신한다. 화면의 뼈대는 Scaffold가 잡고, 내용은 @Composable () -> Unit 타입의 람다(슬롯)로 끼워 넣는다.",
          syntax: "Column(verticalArrangement, horizontalAlignment) { } · Row { } · Box { } · Spacer · Scaffold(topBar = { }) { innerPadding -> } · stringResource(R.string.x) · 16.dp / 14.sp",
          why: "XML에서는 부모 레이아웃과 속성으로 자리를 정했다. Compose에서는 부모 Composable이 자식을 어떻게 늘어놓을지 정하고, 자식은 Modifier로 크기와 여백을 정한다. TopAppBar의 title처럼 내용이 들어갈 자리는 문자열이 아니라 Composable 람다를 받는다. 이것을 슬롯이라 부른다. 그래서 Compose 코드에는 중괄호가 여러 겹 겹치는데, 각각이 어느 매개변수에 들어가는 내용인지 보면 읽힌다.",
          detail: [
            { h: "배치 컨테이너" },
            {
              table: {
                head: ["Composable", "View 시절", "자식 배치"],
                rows: [
                  ["`Column`", "세로 LinearLayout", "위에서 아래로"],
                  ["`Row`", "가로 LinearLayout", "왼쪽에서 오른쪽으로"],
                  ["`Box`", "FrameLayout", "겹쳐서"],
                  ["`LazyColumn`, `LazyRow`", "RecyclerView", "보이는 것만"],
                  ["`LazyVerticalGrid(GridCells.Fixed(2))`", "GridLayoutManager", "격자"],
                  ["`FlowRow`", "FlexboxLayout", "넘치면 다음 줄로"]
                ]
              }
            },
            { h: "배치와 정렬" },
            {
              table: {
                head: ["컨테이너", "쌓는 방향(Arrangement)", "반대 방향(Alignment)"],
                rows: [
                  ["`Column`", "`verticalArrangement`", "`horizontalAlignment`"],
                  ["`Row`", "`horizontalArrangement`", "`verticalAlignment`"],
                  ["`Box`", "–", "`contentAlignment`, 자식의 `Modifier.align`"]
                ]
              }
            },
            {
              list: [
                "Arrangement의 값: `spacedBy(8.dp)`, `Center`, `SpaceBetween`, `Top`, `End`",
                "남은 공간 나누기: 자식에 `Modifier.weight(1f)`. Column과 Row 안에서만 쓸 수 있다."
              ]
            },
            { h: "자주 쓰는 Material 3 요소" },
            {
              table: {
                head: ["요소", "용도"],
                rows: [
                  ["`Surface`", "배경색, 모양, 그림자를 가진 바탕. 글자색도 맞춰 준다"],
                  ["`Card`", "묶음 하나"],
                  ["`Button`, `OutlinedButton`, `TextButton`", "강조 정도가 다른 버튼"],
                  ["`IconButton` + `Icon`", "아이콘 버튼"],
                  ["`OutlinedTextField`", "입력창"],
                  ["`AlertDialog`, `ModalBottomSheet`", "대화상자, 아래에서 올라오는 창"],
                  ["`SnackbarHost`", "잠깐 보이는 안내. Scaffold의 `snackbarHost` 자리에 둔다"],
                  ["`NavigationBar`", "아래쪽 탭"]
                ]
              }
            },
            { h: "리소스와 단위" },
            {
              table: {
                head: ["코드", "의미"],
                rows: [
                  ["`stringResource(R.string.x, arg)`", "문자열. Composable 안에서만 호출"],
                  ["`painterResource(R.drawable.x)`", "이미지"],
                  ["`dimensionResource`, `colorResource`", "크기, 색"],
                  ["`16.dp`", "크기와 여백"],
                  ["`14.sp`", "글자 크기. 사용자의 글자 크기 설정을 따른다"],
                  ["`with(LocalDensity.current) { 16.dp.toPx() }`", "픽셀로 변환"]
                ]
              }
            },
            {
              list: [
                "함수의 매개변수에 붙은 `@StringRes id: Int`, `@DrawableRes id: Int`는 그 종류의 리소스 ID만 받는다는 표시다."
              ]
            },
            { h: "슬롯 타입 읽기" },
            {
              table: {
                head: ["매개변수 타입", "뜻"],
                rows: [
                  ["`@Composable () -> Unit`", "아무 화면 내용"],
                  ["`(@Composable () -> Unit)?`", "없어도 되는 내용"],
                  ["`@Composable RowScope.() -> Unit`", "Row 안에 놓일 내용. `weight`를 쓸 수 있다"],
                  ["`@Composable (PaddingValues) -> Unit`", "여백을 받아 그리는 내용(Scaffold의 본문)"],
                  ["`LazyListScope.() -> Unit`", "화면 내용이 아니라 항목을 등록하는 블록. `item`, `items`를 부른다"]
                ]
              }
            },
            { h: "꾸밀 때 자주 보이는 이름" },
            {
              table: {
                head: ["코드", "의미"],
                rows: [
                  ["`RoundedCornerShape(8.dp)`, `CircleShape`", "모서리 모양. `clip`이나 `shape =`에 준다"],
                  ["`ContentScale.Crop`, `.Fit`", "이미지를 채워 자르기, 전체가 보이게 맞추기"],
                  ["`TextAlign.Center`", "글자 정렬"],
                  ["`maxLines = 1, overflow = TextOverflow.Ellipsis`", "한 줄로 자르고 … 표시"],
                  ["`style = MaterialTheme.typography.bodyLarge`", "글자 크기와 굵기 묶음(`TextStyle`)"],
                  ["`ButtonDefaults`, `CardDefaults`, `TopAppBarDefaults`", "요소의 기본 색과 크기. 일부만 바꿀 때 쓴다"],
                  ["`heightIn(min = 48.dp)`, `widthIn`, `sizeIn`", "최소, 최대 크기"],
                  ["`fillMaxHeight()`, `wrapContentSize()`", "높이 채우기, 내용 크기에 맞추기"],
                  ["`BorderStroke(1.dp, color)`", "테두리"],
                  ["`Brush.verticalGradient(...)`", "그라데이션"],
                  ["`MutableInteractionSource`", "눌림, 포커스 같은 입력 상태를 관찰할 때"],
                  ["`FocusRequester`", "코드로 입력창에 포커스 주기"],
                  ["`LocalInspectionMode.current`", "지금 미리보기 안인지"],
                  ["`WindowSizeClass`", "화면 폭을 구간으로 나눠 폰과 태블릿 배치를 고를 때"],
                  ["`rememberLazyListState()`", "목록의 스크롤 위치(`LazyListState`)"]
                ]
              }
            },
            { h: "화면 끝까지 그리기" },
            {
              list: [
                "`enableEdgeToEdge()`를 부르면 상태 표시줄과 내비게이션 바 뒤까지 그린다. targetSdk 35부터는 기본 동작이다.",
                "가려지지 않게 하려면 Scaffold의 innerPadding이나 `Modifier.safeDrawingPadding()`, `systemBarsPadding()`, 키보드에는 `imePadding()`을 쓴다."
              ]
            }
          ],
          java: `// res/layout/activity_profile.xml
// <LinearLayout android:orientation="vertical" android:padding="16dp">
//   <com.google.android.material.appbar.MaterialToolbar android:id="@+id/toolbar" />
//   <TextView android:id="@+id/name" android:layout_gravity="center_horizontal" />
//   <include layout="@layout/info_row" />
//   <Space android:layout_height="0dp" android:layout_weight="1" />
//   <Button android:id="@+id/save" android:layout_width="match_parent" />
// </LinearLayout>

setContentView(R.layout.activity_profile);
toolbar.setTitle(getString(R.string.profile));
toolbar.setNavigationOnClickListener(v -> finish());
nameView.setText(user.getName());
saveButton.setOnClickListener(v -> save());`,
          kotlin: `@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun ProfileScreen(user: User, onBack: () -> Unit, onSave: () -> Unit) {
    Scaffold(
        topBar = {                                        // 슬롯: 위쪽 바
            TopAppBar(
                title = { Text(stringResource(R.string.profile)) },
                navigationIcon = {
                    IconButton(onClick = onBack) {
                        Icon(
                            painter = painterResource(R.drawable.ic_back),
                            contentDescription = stringResource(R.string.back)
                        )
                    }
                }
            )
        }
    ) { innerPadding ->                                   // 바에 가리지 않을 여백
        Column(
            modifier = Modifier
                .fillMaxSize()
                .padding(innerPadding)
                .padding(16.dp),
            verticalArrangement = Arrangement.spacedBy(8.dp),
            horizontalAlignment = Alignment.CenterHorizontally
        ) {
            Text(user.name, fontSize = 20.sp, fontWeight = FontWeight.Bold)
            InfoRow(label = "이메일") { Text(user.email) }
            Spacer(Modifier.weight(1f))                   // 남은 공간을 차지
            Button(onClick = onSave, modifier = Modifier.fillMaxWidth()) {
                Text(stringResource(R.string.save))
            }
        }
    }
}

// 내용을 슬롯으로 받는 Composable 만들기
@Composable
fun InfoRow(
    label: String,
    modifier: Modifier = Modifier,
    content: @Composable () -> Unit
) {
    Row(modifier, verticalAlignment = Alignment.CenterVertically) {
        Text(label)
        Spacer(Modifier.width(12.dp))
        content()
    }
}`,
          steps: [
            "Scaffold가 위쪽 바와 본문의 자리를 나눔",
            "topBar와 title, navigationIcon에 넘기는 중괄호는 모두 슬롯에 넣을 내용",
            "innerPadding을 본문에 적용해 바 뒤로 내용이 숨지 않게 함",
            "Column이 자식 사이를 8dp씩 띄우고 가로 가운데로 정렬",
            "weight(1f)를 준 Spacer가 남은 높이를 차지해 버튼이 아래로 밀림",
            "InfoRow는 content 슬롯을 받아 자기 Row 안에서 호출"
          ],
          pitfall: "Scaffold의 innerPadding을 쓰지 않으면 첫 줄이 위쪽 바 뒤에 숨는다. Column에 항목이 많아도 저절로 스크롤되지 않는다. verticalScroll을 붙이거나 LazyColumn을 쓴다. Column 안에서는 가로 정렬이 horizontalAlignment, 세로 배치가 verticalArrangement다. Row에서는 반대다.",
          practice: "Composable은 modifier: Modifier = Modifier를 첫 번째 선택 매개변수로 받아 가장 바깥 요소에 적용하는 것이 관례다. 화면에 보이는 문자열은 stringResource로 꺼내 번역할 수 있게 둔다. Icon에는 contentDescription을 쓰고, 옆에 같은 뜻의 글자가 있으면 null을 준다.",
          fill: `@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun ProfileScreen(user: User, onBack: () -> Unit, onSave: () -> Unit) {
    «Scaffold»(
        topBar = {
            TopAppBar(
                title = { Text(«stringResource»(R.string.profile)) },
                navigationIcon = {
                    IconButton(onClick = onBack) {
                        Icon(
                            painter = painterResource(R.drawable.ic_back),
                            contentDescription = stringResource(R.string.back)
                        )
                    }
                }
            )
        }
    ) { innerPadding ->
        Column(
            modifier = Modifier
                .fillMaxSize()
                .padding(«innerPadding»)
                .padding(16.dp),
            verticalArrangement = Arrangement.spacedBy(8.dp),
            «horizontalAlignment» = Alignment.CenterHorizontally
        ) {
            Text(user.name, fontSize = 20.sp, fontWeight = FontWeight.Bold)
            InfoRow(label = "이메일") { Text(user.email) }
            Spacer(Modifier.«weight»(1f))
            Button(onClick = onSave, modifier = Modifier.fillMaxWidth()) {
                Text(stringResource(R.string.save))
            }
        }
    }
}

@Composable
fun InfoRow(
    label: String,
    modifier: Modifier = Modifier,
    content: «@Composable () -> Unit»
) {
    Row(modifier, verticalAlignment = Alignment.CenterVertically) {
        Text(label)
        Spacer(Modifier.width(12.dp))
        content()
    }
}`,
          quiz: [
            {
              q: "Column 안의 자식들을 가로 가운데로 맞추려면?",
              options: [
                "horizontalAlignment에 CenterHorizontally",
                "verticalArrangement에 Center",
                "각 자식의 Modifier.padding을 똑같이 계산"
              ],
              answer: 0,
              explain: "Column은 세로로 쌓으므로 세로는 Arrangement(간격과 배치), 가로는 Alignment(정렬)가 맡는다."
            },
            {
              q: "content: @Composable () -> Unit 매개변수의 뜻은?",
              options: [
                "호출하는 쪽이 넣을 화면 내용을 받는 자리",
                "화면이 그려진 뒤 한 번 실행할 콜백",
                "화면을 문자열로 바꿔 돌려주는 함수"
              ],
              answer: 0,
              explain: "슬롯이라 부른다. 받은 쪽은 원하는 위치에서 content()를 호출해 그 내용을 그린다."
            },
            {
              q: "Scaffold가 넘겨주는 innerPadding을 무시하면?",
              options: [
                "내용 일부가 위쪽 바에 가려진다",
                "컴파일 오류가 나서 실행할 수 없다",
                "위쪽 바가 화면에 나타나지 않는다"
              ],
              answer: 0,
              explain: "innerPadding에는 위아래 바가 차지하는 높이가 들어 있다. 본문의 가장 바깥 요소에 padding으로 적용한다."
            }
          ]
        },
        {
          id: "hoisting-lazycolumn",
          title: "상태 호이스팅, Modifier, LazyColumn",
          level: "core",
          key: "RecyclerView, Adapter, ViewHolder가 LazyColumn { items(list) { } } 하나로 줄어든다. 상태는 부모가 갖고 자식은 값과 콜백만 받는다.",
          syntax: "state · onEvent · Modifier · LazyColumn · items",
          why: "상태 호이스팅은 상태와 이벤트를 상위로 올려 하위 UI를 제어 가능한 함수로 만드는 방식이다. Modifier는 레이아웃, 그리기, 터치 동작 등을 연결하는 객체이며 호출 순서가 의미를 가진다. LazyColumn은 필요한 항목을 지연 구성하는 목록 컴포넌트다.",
          detail: [
            { h: "상태 호이스팅" },
            {
              list: [
                "상태를 내부에 가진 Composable은 재사용하고 테스트하기 어렵다. 상태를 호출하는 쪽으로 올리고, 값과 변경 콜백을 인자로 받게 한다.",
                "형태는 `value: T`와 `onValueChange: (T) -> Unit`의 짝이다."
              ]
            },
            {
              lang: "kotlin",
              code: `@Composable
fun Counter(count: Int, onIncrement: () -> Unit) {      // 상태가 없다
    Button(onClick = onIncrement) { Text("$count") }
}

@Composable
fun CounterScreen(viewModel: CounterViewModel = viewModel()) {   // 상태를 연결하는 껍데기
    val count by viewModel.count.collectAsStateWithLifecycle()
    Counter(count = count, onIncrement = viewModel::increment)
}`
            },
            {
              list: [
                "어디까지 올리는가: 그 상태를 읽거나 바꾸는 Composable들의 가장 가까운 공통 부모까지. 화면 수준의 데이터는 ViewModel에 둔다."
              ]
            },
            { h: "Modifier" },
            {
              table: {
                head: ["범주", "예"],
                rows: [
                  ["크기", "`size`, `width`, `height`, `fillMaxWidth`, `fillMaxSize`, `weight`(Row와 Column 안에서)"],
                  ["여백", "`padding`"],
                  ["그리기", "`background`, `border`, `clip`, `alpha`"],
                  ["입력", "`clickable`, `toggleable`, `pointerInput`"],
                  ["배치", "`align`, `offset`"],
                  ["스크롤", "`verticalScroll(rememberScrollState())`"]
                ]
              }
            },
            {
              list: [
                "적은 순서대로 적용된다. `padding(8.dp).background(Color.Red)`는 여백 바깥이 비고, `background(Color.Red).padding(8.dp)`는 여백까지 빨갛다.",
                "margin은 따로 없다. padding을 어디에 두느냐로 구분한다."
              ]
            },
            { h: "Lazy 목록" },
            {
              table: {
                head: ["함수", "용도"],
                rows: [
                  ["`LazyColumn`, `LazyRow`", "세로, 가로 목록"],
                  ["`LazyVerticalGrid`", "격자"],
                  ["`item { }`", "항목 하나(머리글 등)"],
                  ["`items(list, key = { it.id }) { }`", "리스트의 항목들"],
                  ["`itemsIndexed(list) { index, item -> }`", "인덱스와 함께"],
                  ["`stickyHeader { }`", "스크롤 중 위에 고정되는 머리글"]
                ]
              }
            },
            {
              list: [
                "`key`를 주면 항목이 이동하거나 삭제될 때 각 항목의 상태가 올바른 항목을 따라가고 불필요한 재구성이 줄어든다.",
                "간격과 여백은 `contentPadding`과 `verticalArrangement = Arrangement.spacedBy(8.dp)`로 준다.",
                "스크롤 위치는 `rememberLazyListState()`로 읽고 제어한다.",
                "`verticalScroll`이 붙은 Column 안에 LazyColumn을 넣으면 높이를 정할 수 없어 예외가 난다."
              ]
            }
          ],
          java: `// View 시스템: RecyclerView + Adapter
// onBindViewHolder에서 값 바인딩과 클릭 리스너 설정
holder.label.setText(name);
holder.itemView.setOnClickListener(v -> onSelect(name));`,
          kotlin: `@Composable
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
}`,
          steps: [
            "부모가 이름 목록과 선택 콜백 전달",
            "LazyColumn이 필요한 항목 구성",
            "items 람다에 각 name 전달",
            "Modifier 순서대로 클릭 영역과 여백 적용",
            "클릭하면 상위 콜백 실행"
          ],
          pitfall: "상태를 무조건 모든 Composable에 저장하지 않는다. 변경 가능한 목록을 직접 수정하면 관찰되지 않을 수 있다. 안정적 key와 상태 소유권을 고려한다.",
          practice: "사진 가이드 목록에서 항목 선택 이벤트만 ViewModel에 전달한다.",
          fill: `@Composable
fun NameList(names: List<String>, onSelect: «(String) -> Unit») {
    «LazyColumn»(modifier = Modifier.fillMaxSize()) {
        «items»(names) { name ->
            Text(
                text = name,
                modifier = Modifier
                    .«clickable» { onSelect(name) }
                    .padding(16.dp)
            )
        }
    }
}`,
          quiz: [
            {
              q: "상태 호이스팅의 장점은?",
              options: [
                "재사용 및 테스트 용이",
                "항상 객체 생성 증가",
                "UI가 상태를 가질 수 없게 됨"
              ],
              answer: 0,
              explain: "데이터와 이벤트를 분리해 하위 UI를 제어하고 재사용하기 쉽다."
            },
            {
              q: "Modifier.padding(16.dp).clickable { } 와 Modifier.clickable { }.padding(16.dp) 의 차이는?",
              options: [
                "뒤쪽만 여백까지 클릭 영역이다",
                "앞쪽만 여백까지 클릭 영역이다",
                "둘 다 여백까지 클릭 영역이다"
              ],
              answer: 0,
              explain: "Modifier는 쓴 순서대로 바깥에서 안으로 적용된다. clickable을 먼저 쓰면 그 뒤의 padding까지 클릭 영역에 들어간다."
            }
          ]
        },
        {
          id: "compose-ui-tools",
          title: "테마, Preview, 이미지, 애니메이션",
          level: "core",
          key: "색과 글자는 MaterialTheme에서 꺼내 쓰고, 화면은 @Preview로 실행 없이 확인한다. 서버 이미지는 AsyncImage, 나타나고 사라지는 효과는 AnimatedVisibility를 쓴다.",
          syntax: "MaterialTheme(colorScheme = ...) · @Preview · AsyncImage(model = url, ...) · AnimatedVisibility(visible) { } · animateFloatAsState() · LocalContext.current",
          why: "XML에서는 테마가 styles.xml에, 미리보기가 레이아웃 편집기에, 애니메이션이 별도 API에 흩어져 있었다. Compose에서는 전부 Composable 함수다. 테마는 content를 감싸는 함수이고, 안쪽에서는 매개변수 없이 MaterialTheme.colorScheme으로 값을 읽는다. 이렇게 위에서 제공하고 아래에서 읽는 장치가 CompositionLocal이다. 애니메이션은 목표 상태만 바꾸면 중간 값을 Compose가 계산한다.",
          detail: [
            { h: "MaterialTheme에서 꺼내 쓰는 값" },
            {
              table: {
                head: ["값", "예"],
                rows: [
                  ["색", "`MaterialTheme.colorScheme.primary`, `.surface`, `.error`"],
                  ["글자", "`MaterialTheme.typography.titleMedium`, `.bodyLarge`"],
                  ["모양", "`MaterialTheme.shapes.medium`"]
                ]
              }
            },
            {
              list: [
                "배경색과 글자색은 짝으로 쓴다. `primary` 위에는 `onPrimary`, `surface` 위에는 `onSurface`다. 그래야 다크 모드에서도 읽힌다.",
                "Android 12부터는 `dynamicLightColorScheme(context)`로 배경화면 색을 따를 수 있다."
              ]
            },
            { h: "CompositionLocal" },
            {
              table: {
                head: ["항목", "`compositionLocalOf`", "`staticCompositionLocalOf`"],
                rows: [
                  ["값이 바뀌면", "읽은 곳만 다시 실행", "제공한 블록 전체가 다시 실행"],
                  ["알맞은 값", "바뀔 수 있는 값", "거의 안 바뀌는 값(간격, 테마)"]
                ]
              }
            },
            {
              list: [
                "읽을 때는 `LocalContext.current`처럼 `.current`를 쓴다. 자주 쓰는 것은 `LocalContext`, `LocalDensity`, `LocalFocusManager`다.",
                "어디서 온 값인지 코드에 드러나지 않으므로 화면 데이터나 ViewModel을 넘기는 데 쓰지 않는다. 데이터는 매개변수로 넘긴다."
              ]
            },
            { h: "애니메이션 고르기" },
            {
              table: {
                head: ["하려는 일", "API"],
                rows: [
                  ["나타나고 사라짐", "`AnimatedVisibility(visible) { }`"],
                  ["값 하나를 부드럽게", "`animateFloatAsState`, `animateDpAsState`, `animateColorAsState`"],
                  ["내용이 늘고 줄 때 크기", "`Modifier.animateContentSize()`"],
                  ["화면 상태 전환", "`AnimatedContent`, `Crossfade`"],
                  ["목록 항목의 이동", "`Modifier.animateItem()`(key 필요)"]
                ]
              }
            },
            {
              list: [
                "크기나 투명도, 이동은 `graphicsLayer { }`나 `offset { }`의 람다 안에서 읽는다. 매 프레임 재구성하지 않고 그리기 단계에서만 바뀐다."
              ]
            },
            { h: "@Preview" },
            {
              table: {
                head: ["매개변수", "역할"],
                rows: [
                  ["`showBackground = true`", "흰 배경 표시"],
                  ["`uiMode = Configuration.UI_MODE_NIGHT_YES`", "다크 모드로 보기"],
                  ["`fontScale = 1.5f`", "큰 글자 설정에서 보기"],
                  ["`widthDp`, `heightDp`, `device`", "화면 크기 지정"],
                  ["`@PreviewParameter`", "여러 데이터로 한 번에 보기"]
                ]
              }
            },
            {
              list: [
                "미리보기에서는 ViewModel과 네트워크가 동작하지 않는다. 상태를 매개변수로 받는 Composable로 나눠야 미리보기가 쉽다."
              ]
            }
          ],
          java: `// 테마: res/values/themes.xml, res/values-night/themes.xml
// 이미지: Glide
Glide.with(imageView).load(photo.getUrl()).into(imageView);

// 애니메이션
imageView.animate().scaleX(1f).scaleY(1f).start();

// 나타나고 사라짐
TransitionManager.beginDelayedTransition(container);
description.setVisibility(expanded ? View.VISIBLE : View.GONE);`,
          kotlin: `@Composable
fun AppTheme(
    dark: Boolean = isSystemInDarkTheme(),
    content: @Composable () -> Unit
) {
    val colors = if (dark) darkColorScheme() else lightColorScheme()
    MaterialTheme(colorScheme = colors, content = content)
}

@Composable
fun PhotoCard(photo: Photo) {
    var expanded by rememberSaveable { mutableStateOf(false) }
    val scale by animateFloatAsState(
        targetValue = if (expanded) 1f else 0.9f,
        label = "scale"
    )
    Card(onClick = { expanded = !expanded }) {
        AsyncImage(                                  // Coil
            model = photo.url,
            contentDescription = photo.title,
            modifier = Modifier
                .fillMaxWidth()
                .graphicsLayer { scaleX = scale; scaleY = scale }
        )
        Text(
            text = photo.title,
            style = MaterialTheme.typography.titleMedium,
            color = MaterialTheme.colorScheme.primary
        )
        AnimatedVisibility(visible = expanded) {
            Text(photo.description)
        }
    }
}

@Preview(showBackground = true)
@Preview(uiMode = Configuration.UI_MODE_NIGHT_YES)   // 다크 모드도 함께
@Composable
private fun PhotoCardPreview() {
    AppTheme { PhotoCard(Photo("1", "바다", "", "여름 사진")) }
}`,
          steps: [
            "AppTheme이 시스템 설정에 맞는 색 구성을 골라 content를 감쌈",
            "expanded가 바뀌면 scale의 목표값이 바뀌고 중간 값이 자동으로 계산됨",
            "AsyncImage가 이미지를 백그라운드에서 받아 표시하고 캐시함",
            "graphicsLayer 람다 안에서 scale을 읽어 그리기 단계만 다시 실행",
            "@Preview 두 개가 라이트와 다크 화면을 나란히 보여 줌"
          ],
          pitfall: "색을 Color(0xFF...)로 직접 적으면 다크 모드에서 글자가 안 보이는 화면이 생긴다. MaterialTheme.colorScheme에서 꺼낸다. 또 미리보기에 ViewModel을 받는 화면을 그대로 넣으면 그려지지 않는다. 상태와 콜백만 받는 함수로 나눈 뒤 그 함수를 미리보기한다.",
          practice: "화면마다 라이트와 다크, 큰 글자(fontScale) 미리보기를 붙여 두면 기기 없이도 대부분의 레이아웃 문제를 찾는다. 이미지에는 contentDescription을 쓰고, 장식용이면 null을 명시한다.",
          fill: `@Composable
fun AppTheme(
    dark: Boolean = isSystemInDarkTheme(),
    content: «@Composable () -> Unit»
) {
    val colors = if (dark) darkColorScheme() else lightColorScheme()
    MaterialTheme(colorScheme = colors, content = content)
}

@Composable
fun PhotoCard(photo: Photo) {
    var expanded by rememberSaveable { mutableStateOf(false) }
    val scale by «animateFloatAsState»(
        targetValue = if (expanded) 1f else 0.9f,
        label = "scale"
    )
    Card(onClick = { expanded = !expanded }) {
        AsyncImage(
            model = photo.url,
            contentDescription = photo.title,
            modifier = Modifier
                .fillMaxWidth()
                .graphicsLayer { scaleX = scale; scaleY = scale }
        )
        Text(
            text = photo.title,
            style = «MaterialTheme».typography.titleMedium,
            color = MaterialTheme.colorScheme.primary
        )
        «AnimatedVisibility»(visible = expanded) {
            Text(photo.description)
        }
    }
}

«@Preview»(showBackground = true)
@Preview(uiMode = Configuration.UI_MODE_NIGHT_YES)
@Composable
private fun PhotoCardPreview() {
    AppTheme { PhotoCard(Photo("1", "바다", "", "여름 사진")) }
}`,
          quiz: [
            {
              q: "안쪽 Composable이 매개변수 없이 MaterialTheme.colorScheme을 읽을 수 있는 이유는?",
              options: [
                "바깥에서 CompositionLocal로 제공했기 때문에",
                "모든 색이 전역 상수로 선언되어 있기 때문에",
                "컴파일러가 매개변수를 자동으로 추가하기 때문에"
              ],
              answer: 0,
              explain: "MaterialTheme이 색, 글자, 모양을 CompositionLocal로 제공하고 안쪽에서는 가장 가까운 값을 읽는다."
            },
            {
              q: "애니메이션 값 scale을 graphicsLayer { } 람다 안에서 읽는 이유는?",
              options: [
                "매 프레임 재구성을 피하려고",
                "애니메이션 시간을 늘리려고",
                "람다 밖에서는 값을 읽을 수 없어서"
              ],
              answer: 0,
              explain: "람다 안에서 읽으면 그리기 단계만 다시 실행된다. Composable 본문에서 읽으면 프레임마다 재구성된다."
            },
            {
              q: "Modifier.background(Red).padding(16.dp)의 결과는?",
              options: [
                "빨간 배경 안쪽에 여백이 생긴다",
                "빨간 배경 바깥쪽에 여백이 생긴다",
                "순서와 상관없이 항상 같은 모양이다"
              ],
              answer: 0,
              explain: "Modifier는 앞에서부터 바깥을 감싼다. 배경을 먼저 칠했으므로 여백은 배경 안쪽이다."
            }
          ]
        },
        {
          id: "side-effects",
          title: "rememberSaveable과 Side Effect",
          level: "core",
          key: "회전에도 남아야 하는 화면 상태는 rememberSaveable에 둔다. Composable 안에서 코루틴이나 리스너 등록이 필요하면 LaunchedEffect와 DisposableEffect를 쓴다. 본문에서 직접 부수 효과를 실행하지 않는다.",
          syntax: `rememberSaveable { mutableStateOf("") } · LaunchedEffect(key) { } · DisposableEffect(key) { onDispose { } } · rememberCoroutineScope()`,
          why: "Composable 함수는 상태가 바뀔 때마다, 순서와 횟수를 예측할 수 없게 다시 호출된다. 그래서 본문에서 네트워크 호출이나 리스너 등록을 직접 하면 여러 번 실행된다. LaunchedEffect는 화면 구성에 들어올 때 코루틴을 시작하고, key가 바뀌면 취소한 뒤 다시 시작하며, 구성에서 빠지면 취소한다. DisposableEffect는 등록과 해제가 짝을 이루는 작업에 쓴다. 클릭 같은 이벤트 핸들러에서 코루틴을 시작하려면 rememberCoroutineScope를 쓴다. remember는 구성 변경(회전)에서 값을 잃고, rememberSaveable은 Bundle에 저장했다가 복원한다.",
          detail: [
            { h: "Effect API" },
            {
              table: {
                head: ["API", "실행되는 때", "용도"],
                rows: [
                  ["`LaunchedEffect(key) { }`", "구성에 들어올 때. key가 바뀌면 취소하고 다시", "suspend 작업: 로딩, 스낵바, 애니메이션"],
                  ["`rememberCoroutineScope()`", "–", "클릭 같은 이벤트 핸들러에서 코루틴 시작"],
                  ["`DisposableEffect(key) { onDispose { } }`", "들어올 때와 나갈 때", "리스너와 옵저버의 등록과 해제"],
                  ["`SideEffect { }`", "재구성이 성공할 때마다", "Compose 상태를 외부 객체에 알릴 때"],
                  ["`produceState(초기값) { value = ... }`", "구성에 들어올 때", "suspend로 얻는 값을 State로"],
                  ["`derivedStateOf { }`", "읽는 State가 바뀔 때", "자주 바뀌는 값에서 덜 바뀌는 값을 계산"],
                  ["`snapshotFlow { state }`", "–", "State를 Flow로"],
                  ["`rememberUpdatedState(x)`", "–", "오래 도는 effect 안에서 최신 값이나 람다를 참조"]
                ]
              }
            },
            { h: "key 고르기" },
            {
              table: {
                head: ["key", "뜻"],
                rows: [
                  ["`Unit`", "구성에 들어올 때 한 번. 화면에 다시 들어오면 또 실행된다"],
                  ["값 하나(`photoId`)", "그 값이 바뀌면 취소하고 다시 시작"],
                  ["값 여러 개", "하나라도 바뀌면 다시 시작"]
                ]
              }
            },
            {
              list: [
                "effect 안에서 쓰는 값 중 바뀌었을 때 다시 실행해야 하는 것은 key에 넣는다. 다시 실행할 필요는 없지만 최신 값이 필요하면 `rememberUpdatedState`를 쓴다."
              ]
            },
            { h: "rememberSaveable에 넣을 수 있는 것" },
            {
              list: [
                "기본 타입, String, Parcelable(`@Parcelize`), Serializable, 그리고 이들의 리스트.",
                "`@Serializable` 클래스는 `rememberSerializable`로 저장한다. 그 밖의 타입은 `Saver`를 만들어 넘긴다(`listSaver`, `mapSaver`).",
                "Bundle에는 크기 한도가 있다. 큰 데이터 대신 ID만 저장하고 내용은 다시 조회한다."
              ]
            },
            { h: "상태를 두는 곳" },
            {
              table: {
                head: ["상태", "위치"],
                rows: [
                  ["서버나 DB에서 온 데이터, 화면 로직의 상태", "ViewModel(StateFlow)"],
                  ["입력 중인 텍스트, 선택한 탭, 펼침 여부", "`rememberSaveable`"],
                  ["애니메이션 진행 값 같은 순간 상태", "`remember`"]
                ]
              }
            }
          ],
          java: `// View 시스템에서는 생명주기 콜백에 나눠 썼다.
@Override protected void onCreate(Bundle state) {
    if (state != null) memo = state.getString("memo");   // rememberSaveable
    viewModel.load(photoId);                             // LaunchedEffect
}
@Override protected void onSaveInstanceState(Bundle out) {
    out.putString("memo", memo);
}
@Override protected void onStart() { register(listener); }     // DisposableEffect
@Override protected void onStop() { unregister(listener); }    // onDispose`,
          kotlin: `@Composable
fun DetailScreen(photoId: Long, viewModel: DetailViewModel, snackbar: SnackbarHostState) {
    var memo by rememberSaveable { mutableStateOf("") }    // 회전 후에도 유지
    val scope = rememberCoroutineScope()

    LaunchedEffect(photoId) {            // photoId가 바뀔 때만 다시 실행
        viewModel.load(photoId)
    }

    val lifecycleOwner = LocalLifecycleOwner.current
    DisposableEffect(lifecycleOwner) {
        val observer = LifecycleEventObserver { _, event ->
            if (event == Lifecycle.Event.ON_RESUME) viewModel.refresh()
        }
        lifecycleOwner.lifecycle.addObserver(observer)
        onDispose { lifecycleOwner.lifecycle.removeObserver(observer) }   // 해제
    }

    Column {
        TextField(value = memo, onValueChange = { memo = it })
        Button(onClick = {
            scope.launch { snackbar.showSnackbar("저장됨") }   // 이벤트에서 코루틴 시작
        }) { Text("저장") }
    }
}`,
          steps: [
            "화면이 처음 구성될 때 LaunchedEffect의 코루틴이 시작되어 load를 호출",
            "재구성이 일어나도 photoId가 같으면 다시 실행하지 않음",
            "DisposableEffect가 옵저버를 등록하고 화면이 사라질 때 onDispose에서 해제",
            "버튼 클릭은 Composable 본문 밖이므로 rememberCoroutineScope로 코루틴을 시작",
            "화면을 회전하면 memo가 Bundle에서 복원됨"
          ],
          pitfall: "LaunchedEffect(Unit)은 화면에 들어올 때마다 실행된다. 뒤로 돌아왔을 때 다시 로딩되는 원인이 흔히 이것이다. 한 번만 필요한 로딩은 ViewModel의 init이나 stateIn에 둔다. rememberSaveable에는 Bundle에 들어갈 수 있는 타입(기본형, String, Parcelable)만 넣는다.",
          practice: "입력 중인 텍스트, 스크롤 위치, 선택한 탭은 rememberSaveable에, 서버에서 받은 데이터는 ViewModel에 둔다.",
          fill: `@Composable
fun DetailScreen(photoId: Long, viewModel: DetailViewModel, snackbar: SnackbarHostState) {
    var memo by «rememberSaveable» { mutableStateOf("") }
    val scope = «rememberCoroutineScope»()

    «LaunchedEffect»(photoId) {
        viewModel.load(photoId)
    }

    val lifecycleOwner = LocalLifecycleOwner.current
    «DisposableEffect»(lifecycleOwner) {
        val observer = LifecycleEventObserver { _, event ->
            if (event == Lifecycle.Event.ON_RESUME) viewModel.refresh()
        }
        lifecycleOwner.lifecycle.addObserver(observer)
        «onDispose» { lifecycleOwner.lifecycle.removeObserver(observer) }
    }

    Column {
        TextField(value = memo, onValueChange = { memo = it })
        Button(onClick = {
            scope.launch { snackbar.showSnackbar("저장됨") }
        }) { Text("저장") }
    }
}`,
          quiz: [
            {
              q: "Composable 본문에 viewModel.load()를 직접 쓰면 안 되는 이유는?",
              options: [
                "재구성될 때마다 다시 호출될 수 있어서",
                "suspend 함수라서 호출할 수 없어서",
                "Composable에서는 ViewModel을 참조할 수 없어서"
              ],
              answer: 0,
              explain: "Composable은 몇 번이든 다시 실행될 수 있다. 한 번만 일어나야 하는 일은 Effect나 ViewModel로 옮긴다."
            },
            {
              q: "화면 회전 후에도 입력 중인 텍스트를 유지하려면?",
              options: [
                "rememberSaveable",
                "remember",
                "LaunchedEffect"
              ],
              answer: 0,
              explain: "remember는 Activity가 다시 만들어지면 값을 잃는다. rememberSaveable은 저장된 인스턴스 상태에 값을 넣어 둔다."
            },
            {
              q: "LaunchedEffect(userId) { ... } 의 블록이 다시 실행되는 때는?",
              options: [
                "userId 값이 바뀔 때",
                "재구성될 때마다",
                "한 번 실행된 뒤에는 다시 실행되지 않는다"
              ],
              answer: 0,
              explain: "key가 바뀌면 진행 중이던 코루틴을 취소하고 새로 시작한다. key가 같으면 재구성에도 유지된다."
            }
          ]
        },
        {
          id: "compose-performance",
          title: "Compose 성능: 재구성 건너뛰기와 상태 읽기 위치",
          level: "deep",
          key: "재구성은 상태를 읽은 곳에서 일어난다. 자주 바뀌는 값은 읽는 위치를 아래로, 늦게 옮긴다. 목록에는 key를, 자주 바뀌는 값에서 계산한 조건에는 derivedStateOf를 쓴다.",
          syntax: "items(list, key = { it.id }) · remember { derivedStateOf { } } · Modifier.offset { } · @Immutable",
          why: "Compose는 상태를 읽은 Composable만 다시 실행하고, 다시 실행하더라도 인자가 그대로인 자식은 건너뛴다. Kotlin 2.0.20부터는 모든 재시작 가능한 Composable이 건너뛰기 대상이다(strong skipping). 안정적인 타입은 equals로, 불안정한 타입은 같은 객체인지(===)로 비교한다. 그래서 성능 문제의 대부분은 스크롤 위치처럼 매 프레임 바뀌는 값을 너무 위에서 읽거나, 매번 새 리스트를 만들어 넘기는 데서 나온다.",
          detail: [
            { h: "화면을 그리는 세 단계" },
            {
              table: {
                head: ["단계", "하는 일", "여기서 상태를 읽으면"],
                rows: [
                  ["Composition", "Composable을 실행해 무엇을 그릴지 정한다", "재구성부터 다시"],
                  ["Layout", "크기와 위치를 정한다", "배치부터 다시. 재구성은 건너뛴다"],
                  ["Drawing", "그린다", "그리기만 다시"]
                ]
              }
            },
            {
              list: [
                "자주 바뀌는 값일수록 늦은 단계에서 읽는다. `Modifier.offset { }`은 배치, `Modifier.graphicsLayer { }`와 `drawBehind { }`는 그리기 단계다."
              ]
            },
            { h: "재구성을 건너뛰는 조건" },
            {
              table: {
                head: ["인자의 종류", "비교 방법", "예"],
                rows: [
                  ["안정적(stable)", "`equals`", "기본 타입, String, val만 가진 data class, 람다"],
                  ["불안정(unstable)", "`===`", "`List`, `Map` 같은 컬렉션 인터페이스, var를 가진 클래스, Compose를 쓰지 않는 모듈의 클래스"]
                ]
              }
            },
            {
              list: [
                "Kotlin 2.0.20부터 기본인 strong skipping 덕분에 불안정한 인자가 있어도 같은 객체면 건너뛴다. 람다도 자동으로 기억된다.",
                "그래서 리스트를 화면 본문에서 매번 새로 만들지 않는 것이 중요하다. 정렬과 필터는 ViewModel이나 `remember(list) { }`에서 한다.",
                "`@Immutable`과 `@Stable`은 ===가 아니라 equals로 비교하게 만들고 싶을 때만 붙인다. 사실이 아닌 클래스에 붙이면 화면이 갱신되지 않는다."
              ]
            },
            { h: "상황별 해결" },
            {
              table: {
                head: ["증상", "원인", "고치는 방법"],
                rows: [
                  ["항목 하나를 바꾸면 목록이 통째로 재구성", "key가 없다", "`items(list, key = { it.id })`"],
                  ["스크롤할 때마다 화면 전체가 재구성", "위쪽에서 스크롤 값을 읽는다", "`derivedStateOf`, 또는 값 대신 `() -> Int`를 넘긴다"],
                  ["입력할 때마다 느려진다", "본문에서 정렬, 필터", "`remember(list, query) { }`나 ViewModel로"],
                  ["처음 실행이 느리다", "아직 컴파일되지 않은 코드", "Baseline Profile"]
                ]
              }
            },
            { h: "remember, derivedStateOf 고르기" },
            {
              table: {
                head: ["하려는 일", "쓸 것"],
                rows: [
                  ["입력이 바뀔 때마다 다시 계산하고 저장", "`remember(input) { 계산 }`"],
                  ["자주 바뀌는 상태에서 드물게 바뀌는 결과를 뽑기", "`remember { derivedStateOf { } }`"],
                  ["값의 변화를 코루틴에서 처리", "`snapshotFlow { }`"]
                ]
              }
            },
            { h: "측정하는 순서" },
            {
              list: [
                "릴리스 빌드로 느린지 먼저 확인한다. 디버그 빌드는 원래 느리다.",
                "Layout Inspector에서 재구성 횟수와 건너뛴 횟수를 본다.",
                "숫자로 비교하려면 Macrobenchmark로 프레임 시간을 잰다."
              ]
            }
          ],
          java: `// RecyclerView에서 같은 고민을 하던 자리
class PhotoDiff extends DiffUtil.ItemCallback<Photo> {
    @Override public boolean areItemsTheSame(Photo a, Photo b) {
        return a.getId() == b.getId();          // key = { it.id }
    }
    @Override public boolean areContentsTheSame(Photo a, Photo b) {
        return a.equals(b);                      // 인자가 같으면 건너뛰기
    }
}`,
          kotlin: `@Composable
fun PhotoList(photos: List<Photo>, onClick: (Long) -> Unit) {
    val listState = rememberLazyListState()

    // 스크롤할 때마다 바뀌는 값에서, 드물게 바뀌는 Boolean만 뽑는다
    val showTopButton by remember {
        derivedStateOf { listState.firstVisibleItemIndex > 5 }
    }

    Box {
        LazyColumn(state = listState) {
            items(photos, key = { it.id }) { photo ->     // 항목의 정체성
                PhotoRow(photo, onClick = { onClick(photo.id) })
            }
        }
        if (showTopButton) TopButton(listState)
    }
}

@Composable
fun Parallax(scroll: () -> Int) {                         // 값 대신 람다로 받기
    Image(
        painter = painterResource(R.drawable.header),
        contentDescription = null,
        modifier = Modifier.offset { IntOffset(0, -scroll() / 2) }   // 배치 단계에서 읽기
    )
}`,
          steps: [
            "listState는 스크롤할 때마다 바뀜",
            "derivedStateOf가 조건의 결과가 바뀔 때만 읽는 쪽에 알림",
            "key 덕분에 항목이 이동해도 같은 항목으로 인식",
            "PhotoRow는 photo가 같으면 재구성을 건너뜀",
            "offset 람다 안에서 읽으면 재구성 없이 배치만 다시 수행"
          ],
          pitfall: "derivedStateOf는 입력이 결과보다 자주 바뀔 때만 이득이다. 단순히 두 값을 합치는 데 쓰면 비용만 든다. 디버그 빌드의 느린 화면으로 판단하지 않는다. 릴리스 빌드에서 측정한다.",
          practice: "Layout Inspector의 재구성 횟수로 원인을 찾은 뒤 고친다. 화면이 느릴 때 먼저 볼 것은 목록의 key, 본문에서 하는 정렬과 필터, 스크롤 값을 읽는 위치다.",
          fill: `@Composable
fun PhotoList(photos: List<Photo>, onClick: (Long) -> Unit) {
    val listState = rememberLazyListState()

    val showTopButton by remember {
        «derivedStateOf» { listState.firstVisibleItemIndex > 5 }
    }

    Box {
        LazyColumn(state = listState) {
            items(photos, key = { it.«id» }) { photo ->
                PhotoRow(photo, onClick = { onClick(photo.id) })
            }
        }
        if (showTopButton) TopButton(listState)
    }
}

@Composable
fun Parallax(scroll: () -> Int) {
    Image(
        painter = painterResource(R.drawable.header),
        contentDescription = null,
        modifier = Modifier.offset «{» IntOffset(0, -scroll() / 2) }
    )
}`,
          quiz: [
            {
              q: "Modifier.offset(y = scroll.dp) 대신 Modifier.offset { } 람다를 쓰는 이유는?",
              options: [
                "재구성 없이 배치 단계에서만 값을 읽어서",
                "람다를 쓰면 애니메이션이 자동으로 붙어서",
                "dp를 px로 바꿀 필요가 없어서"
              ],
              answer: 0,
              explain: "람다 버전은 상태를 배치 단계에서 읽는다. 스크롤마다 Composable을 다시 실행하지 않는다."
            },
            {
              q: "derivedStateOf가 맞는 상황은?",
              options: [
                "스크롤 위치에서 버튼 표시 여부를 계산할 때",
                "firstName과 lastName을 이어 붙일 때",
                "서버에서 목록을 불러올 때"
              ],
              answer: 0,
              explain: "입력(스크롤 위치)은 매우 자주 바뀌고 결과(표시 여부)는 드물게 바뀔 때 재구성 횟수가 줄어든다."
            },
            {
              q: "strong skipping에서 List<Photo> 같은 불안정한 인자는 어떻게 비교되나?",
              options: [
                "같은 객체인지(===)로 비교한다",
                "equals로 요소를 전부 비교한다",
                "비교하지 않고 항상 재구성한다"
              ],
              answer: 0,
              explain: "불안정한 타입은 참조로 비교한다. 내용이 같아도 매번 새 리스트를 만들어 넘기면 건너뛰지 못한다."
            }
          ]
        }
      ],
      project: {
        task: "상태 없는 NameList를 작성하고 선택 이벤트를 부모에 전달하도록 구성하세요.",
        solution: `@Composable
fun NameList(names: List<String>, onSelect: (String) -> Unit) {
    LazyColumn {
        items(names) { name ->
            Text(name, modifier = Modifier.clickable { onSelect(name) })
        }
    }
}`
      },
      interview: "Compose 재구성은 전체 Activity를 새로 생성한다는 뜻인가? 아니다. 관찰 상태의 변경에 따른 구성 갱신이다."
    },
    {
      id: "architecture",
      title: "MVVM, UDF, 상태 설계",
      desc: "ViewModel, Repository, UiState가 어떻게 연결되는지와 오류를 화면 상태로 바꾸는 방법을 다룹니다.",
      topics: [
        {
          id: "viewmodel-udf",
          title: "ViewModel과 단방향 데이터 흐름",
          level: "core",
          key: "Activity가 직접 데이터를 가져와 뷰를 고치던 구조를 '상태는 아래로, 이벤트는 위로' 한 방향으로 정리한다. 화면은 UiState 하나만 보고 그린다.",
          syntax: "UiState · ViewModel · StateFlow · Event",
          why: "UI는 상태를 읽고 사용자의 이벤트를 보낸다. ViewModel은 이벤트를 처리하고 상태를 갱신한다. Repository는 데이터 획득의 계약을 추상화한다. UDF는 단방향 흐름인 상태 아래로, 이벤트 위로의 구조다. 화면 책임을 분리하면 테스트와 수명 관리가 쉬워진다.",
          detail: [
            { h: "계층과 책임" },
            {
              table: {
                head: ["계층", "구성 요소", "책임"],
                rows: [
                  ["UI", "Composable, Fragment", "상태를 그리고 사용자 동작을 전달한다"],
                  ["ViewModel", "`StateFlow<UiState>`와 이벤트 함수", "화면 로직을 처리하고 상태를 보관한다"],
                  ["Domain(선택)", "UseCase", "여러 화면이 함께 쓰는 규칙"],
                  ["Data", "Repository, DataSource(Room, Retrofit)", "데이터 출처를 조정하고 캐시한다"]
                ]
              }
            },
            {
              list: [
                "의존은 한 방향이다: UI → ViewModel → (UseCase) → Repository. 아래 계층은 위 계층을 모른다."
              ]
            },
            { h: "단방향 데이터 흐름 한 바퀴" },
            {
              list: [
                "화면이 `uiState`를 수집해 그린다.",
                "사용자가 동작하면 화면이 ViewModel의 함수를 부른다.",
                "ViewModel이 Repository를 호출하고 결과로 상태를 갱신한다.",
                "새 상태가 방출되어 화면이 다시 그려진다."
              ]
            },
            { h: "ViewModel이 하는 것과 하지 않는 것" },
            {
              table: {
                head: ["한다", "하지 않는다"],
                rows: [
                  ["`viewModelScope`에서 코루틴을 시작한다", "Activity, Fragment, View, Context를 필드로 갖는다"],
                  ["읽기 전용 `StateFlow`를 노출한다", "`MutableStateFlow`를 밖에 내보낸다"],
                  ["일반 함수로 사용자 동작을 받는다", "화면에 suspend 함수를 노출한다"],
                  ["의존성을 생성자로 받는다", "안에서 Repository를 직접 만든다"]
                ]
              }
            },
            {
              list: [
                "문자열 리소스가 필요하면 상태에 리소스 ID(`@StringRes Int`)를 담고 화면에서 문자열로 바꾼다."
              ]
            },
            { h: "ViewModel의 수명" },
            {
              list: [
                "화면 회전 같은 구성 변경에서는 유지된다.",
                "화면이 완전히 끝나면(finish, 백스택에서 제거) `onCleared`가 불리고 `viewModelScope`가 취소된다.",
                "프로세스가 종료되면 사라진다. 복원해야 하는 값은 `SavedStateHandle`에 둔다.",
                "범위는 Activity, Fragment, Navigation의 백스택 항목 중 하나다."
              ]
            },
            { h: "용어 정리" },
            {
              table: {
                head: ["용어", "뜻"],
                rows: [
                  ["MVVM", "View, ViewModel, Model로 역할을 나누는 구조"],
                  ["UDF", "상태는 아래로, 이벤트는 위로 흐르게 하는 규칙"],
                  ["MVI", "UDF에 더해 사용자 동작을 sealed 타입으로, 상태를 객체 하나로 다루는 방식"]
                ]
              }
            }
          ],
          java: `// View 기반 Java MVVM
class ProfileViewModel extends ViewModel {
    private final MutableLiveData<UiState> state =
        new MutableLiveData<>();
    LiveData<UiState> getState() { return state; }
}`,
          kotlin: `data class ProfileUiState(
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
}`,
          steps: [
            "화면이 uiState를 수집해 그대로 그림",
            "재시도 같은 이벤트는 viewModel.load() 호출로 올라감",
            "ViewModel이 Repository를 호출하고 결과를 새 UiState로 반영",
            "update와 copy로 필요한 필드만 바꾼 새 객체를 생성",
            "화면을 나가면 viewModelScope가 취소되어 요청이 정리됨"
          ],
          pitfall: "ViewModel에 Activity/Fragment View 참조를 보관하지 않는다. ViewModel도 프로세스 종료 후 자동으로 모든 데이터를 복원하지 않는다.",
          practice: "카메라 사진 목록 앱에서 항목 loading/success/error 상태를 ViewModel로 관리한다.",
          fill: `data class ProfileUiState(
    val isLoading: Boolean = false,
    val user: User? = null,
    val errorMessage: String? = null
)

class ProfileViewModel(
    private val repository: UserRepository
) : ViewModel() {
    private val _uiState = «MutableStateFlow»(ProfileUiState(isLoading = true))
    val uiState: StateFlow<ProfileUiState> = _uiState.«asStateFlow»()

    init { load() }

    fun load() {
        «viewModelScope».launch {
            _uiState.update { it.copy(isLoading = true, errorMessage = null) }
            try {
                val user = repository.getUser()
                _uiState.update { it.copy(isLoading = false, user = user) }
            } catch (e: IOException) {
                _uiState.update { it.copy(isLoading = false, errorMessage = "네트워크 오류") }
            } catch (e: «HttpException») {
                _uiState.update { it.copy(isLoading = false, errorMessage = "서버 오류") }
            }
        }
    }
}`,
          quiz: [
            {
              q: "UI에서 MutableStateFlow를 직접 바꾸도록 노출하는 것이 좋은가?",
              options: [
                "예",
                "일반적으로 아니오",
                "Compose 화면이면 항상 그렇게 해야 한다"
              ],
              answer: 1,
              explain: "이벤트를 ViewModel로 전달하고 상태 변경을 한 곳에서 관리한다."
            },
            {
              q: "ViewModel이 Activity나 View 참조를 필드로 가지면 안 되는 이유는?",
              options: [
                "ViewModel이 화면보다 오래 살아서",
                "Activity가 ViewModel보다 오래 살아서",
                "ViewModel은 메인 스레드에서 쓸 수 없다"
              ],
              answer: 0,
              explain: "회전하면 Activity는 새로 만들어지지만 ViewModel은 유지된다. 옛 Activity를 붙잡고 있으면 메모리에서 해제되지 않는다."
            }
          ]
        },
        {
          id: "repository-usecase-di",
          title: "Repository, UseCase, 의존성 주입",
          level: "core",
          key: "클래스 안에서 new Repository()를 직접 하지 않고 생성자로 받는다. 그래야 테스트에서 Fake로 바꿔 끼울 수 있다.",
          syntax: "interface · constructor injection · DTO · Entity · Domain Model",
          why: "Repository는 데이터 소스의 상세 구현을 호출자와 분리한다. UseCase는 독립적인 비즈니스 로직이 필요할 때 정의한다. DTO는 전송 구조, Entity는 저장 구조, Domain Model은 도메인 표현이다. 생성자 주입은 필요한 의존성을 생성자 매개변수로 받아 준비된 객체를 사용하는 방식이다.",
          detail: [
            { h: "모델의 종류" },
            {
              table: {
                head: ["모델", "계층", "모양", "예"],
                rows: [
                  ["DTO", "네트워크", "서버 JSON 그대로. nullable이 많다", "`PhotoDto(val img_url: String?)`"],
                  ["Entity", "DB", "테이블 그대로", "`@Entity PhotoEntity`"],
                  ["Domain 모델", "앱 전체", "로직과 화면이 쓰기 좋은 모양. non-null", "`Photo`"],
                  ["UI 모델(선택)", "화면", "표시용으로 가공한 값", "`PhotoUi(val priceText: String)`"]
                ]
              }
            },
            {
              list: [
                "변환은 확장 함수로 둔다: `fun PhotoDto.toDomain() = Photo(id = id, url = img_url.orEmpty())`",
                "서버 필드 이름이 바뀌어도 고칠 곳이 변환 함수 하나로 한정된다."
              ]
            },
            { h: "Repository의 역할" },
            {
              list: [
                "데이터가 네트워크에서 오는지 DB에서 오는지 캐시에서 오는지를 감춘다.",
                "어느 스레드에서 불러도 안전하게 만든다.",
                "API 형태: 한 번 조회는 `suspend fun`, 계속 관찰은 `Flow` 반환.",
                "인터페이스, 실제 구현(`...Impl`), 테스트용 Fake의 세 벌로 둔다."
              ]
            },
            { h: "UseCase를 만드는 경우" },
            {
              table: {
                head: ["만든다", "만들지 않는다"],
                rows: [
                  ["여러 ViewModel이 같은 로직을 쓴다", "`repository.get()`을 그대로 넘기기만 한다"],
                  ["여러 Repository를 조합한다", "화면이 하나뿐이고 로직이 단순하다"],
                  ["ViewModel이 너무 커졌다", "–"]
                ]
              }
            },
            {
              list: [
                "이름은 동사로 시작한다(`GetPhotosUseCase`). `operator fun invoke`로 정의해 `getPhotos()`처럼 부른다."
              ]
            },
            { h: "의존성을 넘기는 방법" },
            {
              table: {
                head: ["방법", "코드", "비고"],
                rows: [
                  ["생성자 주입", "`class PhotoViewModel(private val repo: PhotoRepository)`", "기본. 테스트에서 Fake를 넘기기 쉽다"],
                  ["필드 주입", "`@Inject lateinit var analytics: Analytics`", "Activity, Fragment처럼 생성자를 쓸 수 없는 곳"],
                  ["서비스 로케이터", "`ServiceLocator.repo`", "의존 관계가 숨는다. 테스트가 어렵다"],
                  ["DI 프레임워크", "Hilt, Koin", "생성과 수명 관리를 맡긴다"]
                ]
              }
            }
          ],
          java: `interface PhotoRepository {
    List<Photo> list(); // 여기서는 동기식 예시
}
class GetPhotos {
    private final PhotoRepository repository;
    GetPhotos(PhotoRepository repo) { repository = repo; }
    List<Photo> execute() { return repository.list(); }
}`,
          kotlin: `interface PhotoRepository {
    suspend fun list(): List<Photo>
}
class GetPhotos(
    private val repository: PhotoRepository
) {
    suspend operator fun invoke() = repository.list()
}
class FakePhotoRepository : PhotoRepository {
    override suspend fun list(): List<Photo> = emptyList()
}`,
          steps: [
            "계약이 실제 데이터 소스를 감춤",
            "생성자에서 Repository를 전달",
            "operator fun invoke는 객체를 함수처럼 호출하는 규약",
            "테스트에서 Fake를 대신 주입"
          ],
          pitfall: "모든 프로젝트에 UseCase와 멀티모듈이 필요한 것은 아니다. 복잡성과 테스트 필요성에 맞게 분리한다.",
          practice: "네트워크에서 받은 사진 DTO를 Domain Photo로 변환해 UI에서 사용한다.",
          fill: `«interface» PhotoRepository {
    suspend fun list(): List<Photo>
}
class GetPhotos(
    private val repository: PhotoRepository
) {
    suspend «operator fun invoke»() = repository.list()
}
class FakePhotoRepository : «PhotoRepository» {
    override suspend fun list(): List<Photo> = emptyList()
}`,
          quiz: [
            {
              q: "생성자 주입의 장점은?",
              options: [
                "객체가 의존성을 직접 생성",
                "테스트용 구현 교체 가능",
                "모든 API가 정적 메서드가 됨"
              ],
              answer: 1,
              explain: "의존 객체를 외부에서 전달하므로 구현을 바꾸기 쉽다."
            },
            {
              q: "class GetPhotos { suspend operator fun invoke() = ... } 의 인스턴스 getPhotos를 호출하는 코드는?",
              options: [
                "getPhotos()",
                "getPhotos.execute()",
                "invoke getPhotos"
              ],
              answer: 0,
              explain: "operator fun invoke가 있으면 객체를 함수처럼 괄호로 호출한다."
            }
          ]
        },
        {
          id: "uistate-errors",
          title: "UiState 설계와 오류 매핑",
          level: "core",
          key: "화면 상태의 모양은 '동시에 참일 수 있는가'로 정한다. 서로 배타적이면 sealed, 겹칠 수 있으면(목록을 보여 주면서 새로고침 중) data class 하나다. 예외는 Repository 경계에서 결과 값으로 바꾼다.",
          syntax: "sealed interface UiState · data class UiState(items, isRefreshing, userMessage) · Result<T> · fold · update { it.copy(...) }",
          why: "로딩, 성공, 실패가 한 번에 하나만 가능하면 sealed 타입이 불가능한 조합(로딩이면서 실패)을 컴파일 단계에서 없앤다. 반면 기존 목록을 보여 주면서 당겨서 새로고침 중이거나 목록 위에 오류 스낵바를 띄우는 화면은 여러 값이 동시에 유효하므로 data class의 필드로 두는 편이 맞다. 예외를 ViewModel까지 그대로 올리면 화면 계층이 Retrofit과 Room의 예외 타입을 알아야 한다. Repository에서 Result나 전용 오류 타입으로 바꿔 올리면 ViewModel은 fold로 상태만 만들면 된다.",
          detail: [
            { h: "상태의 모양 고르기" },
            {
              table: {
                head: ["화면의 성격", "모델", "이유"],
                rows: [
                  ["로딩, 결과, 실패 중 한 번에 하나", "sealed interface", "있을 수 없는 조합이 타입으로 막힌다"],
                  ["내용, 새로고침, 메시지가 동시에", "data class", "필드가 서로 독립이다"],
                  ["구역마다 따로 로딩하는 큰 화면", "data class 안에 구역별 sealed 타입", "두 방식을 섞는다"]
                ]
              }
            },
            {
              lang: "kotlin",
              code: `data class HomeUiState(
    val feed: FeedState = FeedState.Loading,
    val isRefreshing: Boolean = false,
    val userMessage: String? = null
)
sealed interface FeedState {
    data object Loading : FeedState
    data class Ready(val items: List<Item>) : FeedState
    data object Empty : FeedState
    data class Failed(val canRetry: Boolean) : FeedState
}`
            },
            { h: "UiState를 만드는 규칙" },
            {
              list: [
                "모든 프로퍼티는 val, 컬렉션은 읽기 전용 List다. 바꿀 때는 `copy`로 새 객체를 만든다.",
                "화면이 그대로 그릴 수 있는 값을 담는다. 정렬, 필터, 포맷은 ViewModel에서 끝낸다.",
                "다른 필드에서 계산되는 값은 계산 프로퍼티로 둔다: `val isEmpty get() = items.isEmpty() && !isLoading`",
                "화면 하나에 StateFlow 하나로 노출한다. 여러 개로 나누면 서로 맞지 않는 순간이 화면에 그려진다."
              ]
            },
            { h: "오류가 바뀌어 가는 과정" },
            {
              table: {
                head: ["계층", "받는 것", "내보내는 것"],
                rows: [
                  ["DataSource", "–", "HttpException, IOException, SQLiteException"],
                  ["Repository", "위 예외", "`Result` 또는 앱이 정의한 오류 타입"],
                  ["ViewModel", "오류 타입", "UiState의 오류 정보(메시지 리소스 ID, 재시도 가능 여부)"],
                  ["화면", "UiState", "스낵바, 오류 화면, 재시도 버튼"]
                ]
              }
            },
            { h: "오류 분류의 예" },
            {
              table: {
                head: ["종류", "화면의 대응"],
                rows: [
                  ["네트워크 연결 없음", "안내와 재시도 버튼"],
                  ["서버 오류(5xx)", "안내와 재시도 버튼"],
                  ["인증 만료(401)", "로그인 화면으로"],
                  ["입력 검증 실패", "해당 입력란에 표시"],
                  ["알 수 없는 오류", "로그를 남기고 일반 안내"]
                ]
              }
            }
          ],
          java: `// 콜백 두 개로 성공과 실패를 나누고 뷰를 직접 조작하던 구조
api.getPhotos().enqueue(new Callback<List<PhotoDto>>() {
    @Override public void onResponse(Call<List<PhotoDto>> c, Response<List<PhotoDto>> r) {
        progress.setVisibility(View.GONE);
        adapter.submit(r.body());
    }
    @Override public void onFailure(Call<List<PhotoDto>> c, Throwable t) {
        progress.setVisibility(View.GONE);
        Toast.makeText(ctx, "실패", Toast.LENGTH_SHORT).show();
    }
});`,
          kotlin: `// 1) 겹칠 수 있는 상태 → data class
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
}`,
          steps: [
            "refresh 이벤트가 isRefreshing을 true로 바꿔 인디케이터를 표시",
            "Repository가 네트워크 예외를 Result.failure로 바꿔 반환",
            "fold가 성공이면 null, 실패면 안내 문구를 선택",
            "한 번의 update로 새로고침 종료와 메시지를 함께 반영",
            "화면이 스낵바를 띄운 뒤 messageShown()으로 메시지를 비움"
          ],
          pitfall: "isLoading, isError, isEmpty 같은 Boolean을 여러 개 두면 서로 모순되는 조합이 생긴다. Retrofit의 HttpException은 IOException의 하위 타입이 아니라서 IOException만 잡으면 404나 500 응답에서 앱이 종료된다. 배타적인 것은 sealed 타입이나 enum 하나로 합친다. 예외 메시지(e.message)를 그대로 사용자에게 보여 주지 않고 사용자용 문구로 바꾼다.",
          practice: "목록 화면은 data class, 로그인이나 결제처럼 단계가 분명한 화면은 sealed 타입이 잘 맞는다. Room Flow가 목록을 공급하고 refresh는 성공과 실패만 알리는 구조가 오프라인 우선 앱의 기본형이다.",
          fill: `data class PhotoListUiState(
    val photos: List<Photo> = emptyList(),
    val isRefreshing: Boolean = false,
    val userMessage: String? = null
)

class PhotoRepository(private val api: PhotoApi, private val dao: PhotoDao) {
    suspend fun refresh(): «Result<Unit>» = try {
        dao.replaceAll(api.getPhotos().map { it.toEntity() })
        Result.success(Unit)
    } catch (e: «CancellationException») {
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
        val message = repository.refresh().«fold»(
            onSuccess = { null },
            onFailure = { "새로고침에 실패했습니다. 연결을 확인하세요." }
        )
        _uiState.update { it.copy(isRefreshing = false, userMessage = message) }
    }

    fun messageShown() = _uiState.update { it.«copy»(userMessage = null) }
}`,
          quiz: [
            {
              q: "목록을 보여 주면서 동시에 새로고침 인디케이터를 표시하는 화면에 맞는 상태 모델은?",
              options: [
                "필드 여러 개를 가진 data class",
                "Loading, Success, Error로 나눈 sealed 타입",
                "Boolean 값 하나"
              ],
              answer: 0,
              explain: "목록과 새로고침 여부가 동시에 참일 수 있다. 배타적인 sealed 타입으로는 이 조합을 표현할 수 없다."
            },
            {
              q: "Repository에서 예외를 잡아 Result.failure로 바꿀 때 빠뜨리면 안 되는 것은?",
              options: [
                "취소 예외를 다시 던지기",
                "모든 예외를 로그로 출력하기",
                "finally에서 Result를 반환하기"
              ],
              answer: 0,
              explain: "취소를 실패 결과로 바꿔 버리면 코루틴이 취소되지 않고 계속 진행한다."
            }
          ]
        }
      ],
      project: {
        task: "사진 목록의 UiState, Repository 계약, Fake Repository, ViewModel 간 데이터 흐름을 설계하세요.",
        solution: `data class Photo(val id: Long, val title: String)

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
// 흐름: 화면 → load() → Repository → UiState 갱신 → 화면이 uiState를 수집해 다시 그림`
      },
      interview: "MVVM과 UDF는 동일한 개념이 아니다. 역할 분리와 데이터 흐름의 원칙을 각각 설명하세요."
    },
    {
      id: "android-libraries",
      title: "Hilt, Room, Retrofit, DataStore, Navigation",
      desc: "의존성 주입, 로컬 DB, 네트워크, 설정 저장, 화면 이동과 백그라운드 작업 라이브러리를 Java 시절 방식과 비교합니다.",
      topics: [
        {
          id: "hilt",
          title: "Hilt 의존성 주입",
          level: "core",
          key: "new Repository(new Api(), new Dao())를 손으로 조립하던 코드를 Hilt가 대신한다. 클래스에는 @Inject constructor를 붙이고, 인터페이스와 외부 라이브러리 객체는 @Module로 알려 준다.",
          syntax: "@HiltViewModel · @Inject constructor · @Module · @Provides · @Binds",
          why: "Hilt는 Android 생명주기와 통합된 DI 프레임워크다. @Inject constructor는 해당 클래스 생성 방법을 Dagger/Hilt에 알린다. @HiltViewModel은 Hilt가 관리하는 ViewModel임을 나타낸다. Module의 @Provides는 생성 함수, @Binds는 인터페이스와 구현의 바인딩을 정의한다.",
          detail: [
            { h: "Hilt 어노테이션" },
            {
              table: {
                head: ["어노테이션", "붙는 곳", "역할"],
                rows: [
                  ["`@HiltAndroidApp`", "Application", "앱 수준 컨테이너를 만든다. 반드시 필요하다"],
                  ["`@AndroidEntryPoint`", "Activity, Fragment, Service, View", "주입을 받을 수 있게 한다"],
                  ["`@HiltViewModel`", "ViewModel", "`hiltViewModel()`이나 `by viewModels()`로 만들 수 있게 한다"],
                  ["`@Inject constructor`", "클래스의 생성자", "이 생성자로 객체를 만들라고 알린다"],
                  ["`@Inject lateinit var`", "Android 클래스의 필드", "필드로 주입받는다"],
                  ["`@Module`, `@InstallIn`", "클래스나 object", "바인딩 정의를 모으고 어느 컴포넌트에 넣을지 정한다"],
                  ["`@Binds`", "abstract 함수", "인터페이스를 구현체에 연결한다"],
                  ["`@Provides`", "함수", "객체를 직접 만들어 제공한다"],
                  ["`@Singleton` 등", "클래스, 제공 함수", "컴포넌트가 사는 동안 하나만 만든다"],
                  ["`@Qualifier`, `@Named`", "타입", "같은 타입의 바인딩을 구분한다"],
                  ["`@ApplicationContext`", "매개변수", "앱 Context를 주입받는다"]
                ]
              }
            },
            { h: "컴포넌트와 스코프" },
            {
              table: {
                head: ["컴포넌트", "수명", "스코프 어노테이션"],
                rows: [
                  ["SingletonComponent", "앱 전체", "`@Singleton`"],
                  ["ActivityRetainedComponent", "회전을 넘어 유지되는 Activity", "`@ActivityRetainedScoped`"],
                  ["ViewModelComponent", "ViewModel", "`@ViewModelScoped`"],
                  ["ActivityComponent", "Activity", "`@ActivityScoped`"],
                  ["FragmentComponent", "Fragment", "`@FragmentScoped`"]
                ]
              }
            },
            {
              list: [
                "스코프를 붙이지 않으면 요청할 때마다 새 객체를 만든다.",
                "`@Singleton`은 공유해야 하는 것에만 붙인다. DB, Retrofit, 메모리 캐시를 가진 Repository가 해당한다."
              ]
            },
            { h: "@Binds와 @Provides" },
            {
              table: {
                head: ["항목", "`@Binds`", "`@Provides`"],
                rows: [
                  ["선언", "abstract 함수(abstract class나 interface 모듈)", "본문이 있는 함수(object 모듈)"],
                  ["쓰는 경우", "내 인터페이스와 내 구현체. 구현체에 `@Inject constructor`가 있다", "Retrofit, Room, OkHttp처럼 빌더로 만드는 객체"]
                ]
              }
            },
            { h: "알아 둘 것" },
            {
              list: [
                "빠진 바인딩은 실행이 아니라 컴파일할 때 오류로 나온다.",
                "Compose에서는 `hiltViewModel()`로 ViewModel을 얻는다.",
                "단위 테스트에는 Hilt가 필요 없다. 생성자에 Fake를 직접 넘긴다. 계측 테스트에서 모듈을 바꿀 때는 `@TestInstallIn`을 쓴다."
              ]
            }
          ],
          java: `// DI를 사용하지 않을 때 의존성을 수동 연결
PhotoRepository repo = new PhotoRepositoryImpl(api);
PhotoViewModel vm = new PhotoViewModel(repo);`,
          kotlin: `@HiltAndroidApp
class App : Application()

@AndroidEntryPoint
class MainActivity : ComponentActivity()

@HiltViewModel
class PhotoViewModel @Inject constructor(
    private val repository: PhotoRepository       // 인터페이스
) : ViewModel()

class PhotoRepositoryImpl @Inject constructor(    // 생성 방법을 Hilt에 알림
    private val api: PhotoApi
) : PhotoRepository

@Module
@InstallIn(SingletonComponent::class)
abstract class RepositoryModule {
    @Binds                                        // 인터페이스 → 구현 연결
    abstract fun bindRepository(impl: PhotoRepositoryImpl): PhotoRepository
}

@Module
@InstallIn(SingletonComponent::class)
object NetworkModule {
    @Provides @Singleton                          // 직접 만들 수 없는 외부 객체
    fun providePhotoApi(): PhotoApi = Retrofit.Builder()
        .baseUrl("https://example.com/")
        .addConverterFactory(Json.asConverterFactory("application/json".toMediaType()))
        .build()
        .create(PhotoApi::class.java)
}`,
          steps: [
            "@HiltAndroidApp이 앱 수준의 의존성 컨테이너를 생성",
            "PhotoViewModel이 PhotoRepository를 요구",
            "@Binds를 보고 구현체 PhotoRepositoryImpl을 선택",
            "PhotoRepositoryImpl의 생성자에 필요한 PhotoApi는 @Provides 함수가 제공",
            "@Singleton이라 PhotoApi는 앱 전체에서 하나만 생성"
          ],
          pitfall: "생명주기 범위 어노테이션은 객체 수명에 영향을 준다. 위 예제는 Hilt 플러그인, Application 설정 및 구현 클래스의 생성자 주입 등이 필요하다.",
          practice: "Repository 구현, API, DB를 ViewModel에 생성자 주입한다.",
          fill: `«@HiltAndroidApp»
class App : Application()

«@AndroidEntryPoint»
class MainActivity : ComponentActivity()

«@HiltViewModel»
class PhotoViewModel «@Inject constructor»(
    private val repository: PhotoRepository
) : ViewModel()

class PhotoRepositoryImpl @Inject constructor(
    private val api: PhotoApi
) : PhotoRepository

@Module
@InstallIn(SingletonComponent::class)
abstract class RepositoryModule {
    «@Binds»
    abstract fun bindRepository(impl: PhotoRepositoryImpl): PhotoRepository
}

@Module
@InstallIn(SingletonComponent::class)
object NetworkModule {
    «@Provides» @Singleton
    fun providePhotoApi(): PhotoApi = Retrofit.Builder()
        .baseUrl("https://example.com/")
        .addConverterFactory(Json.asConverterFactory("application/json".toMediaType()))
        .build()
        .create(PhotoApi::class.java)
}`,
          quiz: [
            {
              q: "@Binds의 대표 용도는?",
              options: [
                "인터페이스와 구현 연결",
                "SQL 실행",
                "HTTP 전송"
              ],
              answer: 0,
              explain: "추상 메서드 매개변수의 구현체를 반환 인터페이스 타입에 연결한다."
            },
            {
              q: "Retrofit 인스턴스처럼 생성자에 @Inject를 붙일 수 없는 외부 라이브러리 객체를 제공하는 방법은?",
              options: [
                "@Provides 함수",
                "@Binds 추상 함수",
                "@Inject 생성자"
              ],
              answer: 0,
              explain: "@Provides는 객체를 만드는 코드를 직접 쓴다. @Binds는 이미 주입 가능한 구현체를 인터페이스에 연결할 때만 쓴다."
            }
          ]
        },
        {
          id: "room-retrofit",
          title: "Room과 Retrofit",
          level: "core",
          key: "SQLiteOpenHelper와 Cursor, Call.enqueue 콜백이 인터페이스 선언으로 바뀐다. DAO와 API 함수에 suspend나 Flow를 붙이면 스레드 처리까지 라이브러리가 한다.",
          syntax: "@Entity · @Dao · @Query · @Insert · @GET · @Path · suspend",
          why: "Room은 SQLite 저장소의 타입 안전한 접근 계층을 생성한다. Entity는 테이블 행 모델, DAO는 쿼리 계약이다. Retrofit은 HTTP 호출 인터페이스 구현을 제공한다. @GET은 HTTP 메서드와 경로를, @Path는 경로 매개변수 대체를 의미한다. suspend는 라이브러리의 실제 비동기 구현과 연결된다.",
          detail: [
            { h: "Room의 구성 요소" },
            {
              table: {
                head: ["요소", "어노테이션", "내용"],
                rows: [
                  ["Entity", "`@Entity`, `@PrimaryKey(autoGenerate = true)`, `@ColumnInfo`, `@Ignore`, `@Embedded`", "테이블 하나"],
                  ["DAO", "`@Dao`, `@Query`, `@Insert`, `@Update`, `@Delete`, `@Upsert`, `@Transaction`", "쿼리 모음"],
                  ["Database", "`@Database(entities = [...], version = 1)`", "DAO를 제공하는 진입점"],
                  ["변환기", "`@TypeConverter`", "날짜, enum, 리스트 같은 타입 변환"]
                ]
              }
            },
            { h: "DAO 함수의 선언에 따른 동작" },
            {
              table: {
                head: ["선언", "동작"],
                rows: [
                  ["`suspend fun getAll(): List<T>`", "한 번 조회. Room이 백그라운드에서 실행한다"],
                  ["`fun observe(): Flow<List<T>>`", "테이블이 바뀔 때마다 새 결과를 방출한다"],
                  ["`suspend fun insert(item: T): Long`", "넣고 행 ID를 돌려준다"],
                  ["`fun getAll(): List<T>`(suspend 없음)", "부른 스레드에서 실행한다. Main이면 예외가 난다"]
                ]
              }
            },
            {
              list: [
                "`@Query`의 SQL은 컴파일할 때 검사된다. 없는 컬럼이나 오타가 빌드 오류로 나온다.",
                "스키마를 바꾸면 version을 올리고 Migration을 제공한다."
              ]
            },
            { h: "Retrofit 어노테이션" },
            {
              table: {
                head: ["어노테이션", "용도"],
                rows: [
                  ["`@GET`, `@POST`, `@PUT`, `@PATCH`, `@DELETE`", "HTTP 메서드와 경로"],
                  ["`@Path(\"id\")`", "경로의 `{id}` 자리에 값 넣기"],
                  ["`@Query(\"page\")`", "쿼리 스트링"],
                  ["`@Body`", "요청 본문"],
                  ["`@Header(\"Authorization\")`", "헤더"],
                  ["`@Multipart`와 `@Part`", "파일 업로드"]
                ]
              }
            },
            { h: "suspend 함수의 반환 타입과 오류" },
            {
              table: {
                head: ["반환 타입", "응답이 2xx가 아닐 때", "네트워크 실패"],
                rows: [
                  ["`suspend fun get(): T`", "HttpException", "IOException"],
                  ["`suspend fun get(): Response<T>`", "예외 없음. `isSuccessful`이 false", "IOException"]
                ]
              }
            },
            {
              list: [
                "HttpException은 RuntimeException의 하위 타입이다. `catch (e: IOException)`만으로는 잡히지 않으므로 둘 다 처리한다.",
                "JSON 변환기는 kotlinx.serialization이나 Moshi를 쓴다. kotlinx.serialization은 DTO에 `@Serializable`을 붙인다. Moshi는 Kotlin 클래스에 `@JsonClass(generateAdapter = true)`(코드 생성)나 KotlinJsonAdapterFactory가 필요하다. Gson은 Kotlin의 non-null 타입을 지키지 않아 빠진 필드가 null로 들어간다.",
                "공통 헤더, 로그, 토큰 갱신은 OkHttp의 Interceptor와 Authenticator에 둔다."
              ]
            },
            { h: "Room 2와 Room 3" },
            {
              table: {
                head: ["항목", "Room 2.x", "Room 3.x(2026년 7월 정식)"],
                rows: [
                  ["패키지와 의존성", "`androidx.room`", "`androidx.room3`"],
                  ["코드 생성", "KSP, kapt, Java 어노테이션 프로세서", "KSP만"],
                  ["DAO 함수", "일반 함수도 가능", "suspend 함수이거나 Flow 같은 관찰 타입을 반환해야 한다"],
                  ["대상", "Android 중심", "Kotlin Multiplatform"]
                ]
              }
            },
            {
              list: [
                "Entity, DAO, Database로 나누는 구조와 어노테이션 이름은 같다. suspend와 Flow로만 쓴 DAO는 옮기기 쉽다."
              ]
            },
            { h: "둘을 함께 쓰는 구조" },
            { p: "화면은 Room의 Flow만 관찰한다. 새로고침은 Retrofit으로 받아 Room에 저장할 뿐이다. 저장하면 Flow가 새 목록을 방출하므로 화면이 따로 갱신 코드를 갖지 않는다." }
          ],
          java: `// Java Room DAO / Retrofit 인터페이스
@Query("SELECT * FROM PhotoEntity")
LiveData<List<PhotoEntity>> observe();
@GET("photos/{id}")
Call<PhotoDto> getPhoto(@Path("id") int id);`,
          kotlin: `@Entity
data class PhotoEntity(
    @PrimaryKey val id: Int,
    val name: String
)
@Dao
interface PhotoDao {
    @Query("SELECT * FROM PhotoEntity")
    fun observe(): Flow<List<PhotoEntity>>
    @Insert
    suspend fun insert(photo: PhotoEntity)
}
interface PhotoApi {
    @GET("photos/{id}")
    suspend fun getPhoto(@Path("id") id: Int): PhotoDto
}`,
          steps: [
            "Room이 DAO 구현과 쿼리 코드를 생성",
            "변경된 테이블 데이터를 Flow로 관찰",
            "Retrofit이 annotated interface 기반 요청 생성",
            "Repository에서 DTO/Entity를 Domain Model로 변환"
          ],
          pitfall: "실제 실행에는 Database, Retrofit 인스턴스, 올바른 converter, Gradle 의존성 등이 필요하다. 네트워크 오류, DB migration을 처리한다.",
          practice: "서버 사진 정보를 로컬 DB에 저장하고 Room Flow를 UI로 전달해 오프라인에서도 보여준다.",
          fill: `«@Entity»
data class PhotoEntity(
    «@PrimaryKey» val id: Int,
    val name: String
)
«@Dao»
interface PhotoDao {
    @Query("SELECT * FROM PhotoEntity")
    fun observe(): «Flow<List<PhotoEntity>>»
    @Insert
    «suspend» fun insert(photo: PhotoEntity)
}
interface PhotoApi {
    @GET("photos/{id}")
    suspend fun getPhoto(«@Path»("id") id: Int): PhotoDto
}`,
          quiz: [
            {
              q: "Room DAO에서 Flow를 반환하면 어떤 용도에 적합한가?",
              options: [
                "변경 데이터 관찰",
                "컴파일 소거 방지",
                "네트워크 설정"
              ],
              answer: 0,
              explain: "Room은 관련 테이블 변경에 따른 쿼리 결과를 관찰 가능하게 제공한다."
            },
            {
              q: "메인 스레드에서 시작한 코루틴이 Room DAO의 suspend fun insert(...)를 호출하면?",
              options: [
                "백그라운드 스레드에서 실행된다",
                "끝날 때까지 메인 스레드가 막힌다",
                "예외가 발생한다"
              ],
              answer: 0,
              explain: "Room과 Retrofit의 suspend 함수는 메인 스레드에서 호출해도 안전하게 만들어져 있다. withContext(Dispatchers.IO)로 다시 감쌀 필요가 없다."
            }
          ]
        },
        {
          id: "datastore",
          title: "DataStore로 설정 저장",
          level: "core",
          key: "SharedPreferences의 대체다. 읽기는 Flow, 쓰기는 suspend 함수라서 메인 스레드를 막지 않고 값이 바뀌면 화면이 자동으로 갱신된다.",
          syntax: "preferencesDataStore(name) · booleanPreferencesKey · edit { } · data: Flow<Preferences>",
          why: "DataStore는 키-값 설정을 파일에 비동기로 저장한다. SharedPreferences의 apply()가 감추던 디스크 I/O와 오류를 코루틴과 Flow로 드러낸다. preferencesDataStore는 Context의 확장 프로퍼티로 선언하는 위임이며 앱 전체에서 하나만 만든다. edit 블록은 트랜잭션처럼 동작해 블록 안의 변경이 한 번에 반영된다. 읽을 때는 data Flow를 map으로 원하는 값으로 바꾼다.",
          detail: [
            { h: "저장 수단 고르기" },
            {
              table: {
                head: ["데이터", "수단"],
                rows: [
                  ["설정 값 몇 개(테마, 플래그, 마지막 탭)", "Preferences DataStore"],
                  ["타입이 정해진 설정 객체", "Proto DataStore"],
                  ["목록, 관계, 검색이 필요한 데이터", "Room"],
                  ["이미지 같은 파일", "파일로 저장하고 경로만 DB에"]
                ]
              }
            },
            { h: "SharedPreferences와 비교" },
            {
              table: {
                head: ["항목", "SharedPreferences", "DataStore"],
                rows: [
                  ["읽기", "동기. 처음 읽을 때 Main 스레드를 막을 수 있다", "Flow"],
                  ["쓰기", "`apply()`는 실패를 알 수 없고 `commit()`은 스레드를 막는다", "suspend 함수 `edit { }`. 실패하면 예외"],
                  ["변경 감지", "리스너를 등록", "Flow가 새 값을 방출"],
                  ["키", "문자열. 타입은 호출할 때마다 맞춰야 한다", "타입이 있는 키 객체"]
                ]
              }
            },
            { h: "키 종류" },
            { p: "`booleanPreferencesKey`, `intPreferencesKey`, `longPreferencesKey`, `floatPreferencesKey`, `doublePreferencesKey`, `stringPreferencesKey`, `stringSetPreferencesKey`." },
            { h: "쓰는 방법" },
            {
              table: {
                head: ["하려는 일", "코드"],
                rows: [
                  ["계속 관찰", "`dataStore.data.map { it[KEY] ?: 기본값 }`"],
                  ["한 번만 읽기", "`dataStore.data.first()[KEY]`"],
                  ["쓰기", "`dataStore.edit { it[KEY] = 값 }`"],
                  ["지우기", "`dataStore.edit { it.remove(KEY) }`"],
                  ["읽기 오류 처리", "`.catch { if (it is IOException) emit(emptyPreferences()) else throw it }`"]
                ]
              }
            },
            {
              list: [
                "인스턴스는 파일 하나당 하나만 만든다. 최상위 확장 프로퍼티로 선언하거나 Hilt의 `@Singleton`으로 제공한다.",
                "여러 키는 설정 객체 하나로 묶어 내보낸다: `data.map { Settings(dark = it[DARK] ?: false, lang = it[LANG] ?: \"ko\") }`",
                "값을 동기로 얻으려고 `runBlocking`을 쓰지 않는다. 필요한 값은 화면 상태로 흘려보낸다."
              ]
            }
          ],
          java: `// 예전 설정 저장 방식
SharedPreferences prefs = context.getSharedPreferences(
    "settings", Context.MODE_PRIVATE);
prefs.edit().putBoolean("dark", true).apply();`,
          kotlin: `// 파일 최상위에 한 번만 선언
val Context.dataStore by preferencesDataStore(name = "settings")

class SettingsRepository(private val context: Context) {
    private val darkKey = booleanPreferencesKey("dark")

    val isDark: Flow<Boolean> = context.dataStore.data
        .map { prefs -> prefs[darkKey] ?: false }     // 값이 없으면 기본값

    suspend fun setDark(enabled: Boolean) {
        context.dataStore.edit { prefs -> prefs[darkKey] = enabled }
    }
}`,
          steps: [
            "Context.dataStore 위임이 앱 전체에서 하나의 DataStore를 제공",
            "키 객체가 이름과 타입(Boolean)을 함께 가짐",
            "edit가 변경을 디스크에 원자적으로 기록",
            "data Flow가 새 값을 내보내고 map이 Boolean으로 변환"
          ],
          pitfall: "같은 파일 이름으로 DataStore를 두 번 만들면 예외가 난다. 최상위 확장 프로퍼티 하나로만 접근한다. 관계형 데이터나 큰 목록은 Room에 저장한다. 읽기 중 발생하는 IOException은 data Flow에 catch를 붙여 처리한다.",
          practice: "테마, 온보딩 완료 여부, 마지막으로 선택한 탭 같은 작은 설정에 쓴다. 기존 SharedPreferences 값은 SharedPreferencesMigration으로 옮길 수 있다.",
          fill: `val Context.dataStore by «preferencesDataStore»(name = "settings")

class SettingsRepository(private val context: Context) {
    private val darkKey = «booleanPreferencesKey»("dark")

    val isDark: Flow<Boolean> = context.dataStore.«data»
        .map { prefs -> prefs[darkKey] ?: false }

    suspend fun setDark(enabled: Boolean) {
        context.dataStore.«edit» { prefs -> prefs[darkKey] = enabled }
    }
}`,
          quiz: [
            {
              q: "DataStore 설정 값을 읽는 대표 API는?",
              options: [
                "data Flow",
                "GET annotation",
                "remember"
              ],
              answer: 0,
              explain: "DataStore의 data Flow를 통해 현재 데이터를 관찰한다."
            },
            {
              q: "SharedPreferences와 비교한 DataStore의 차이는?",
              options: [
                "읽기는 Flow, 쓰기는 suspend다",
                "읽기와 쓰기 모두 동기 API다",
                "관계형 쿼리를 지원한다"
              ],
              answer: 0,
              explain: "디스크 I/O가 코루틴으로 드러나 메인 스레드를 막지 않고, 값이 바뀌면 Flow가 새 값을 내보낸다."
            }
          ]
        },
        {
          id: "navigation-workmanager",
          title: "Navigation과 WorkManager",
          level: "deep",
          key: "startActivity와 Intent extra는 NavHost의 route로, 앱이 꺼져도 끝내야 하는 작업(업로드, 동기화)은 Service 대신 WorkManager로 옮긴다.",
          syntax: "NavHost(navController, startDestination) · composable<Route> { } · navController.navigate(Detail(id)) · CoroutineWorker · OneTimeWorkRequestBuilder · Constraints",
          why: "Navigation Compose는 화면 목적지를 그래프로 선언하고 NavController가 백스택을 관리한다. Navigation 2.8부터는 @Serializable 클래스와 객체를 route로 써서 인자를 타입 그대로 넘긴다. WorkManager는 지금 당장은 아니어도 반드시 실행돼야 하는 작업을 위한 API다. 작업 요청을 DB에 저장하므로 앱 프로세스가 죽거나 기기가 재부팅돼도 조건(네트워크 연결, 충전 중)이 맞으면 실행하고, 실패하면 백오프 정책에 따라 재시도한다.",
          detail: [
            { h: "Navigation Compose의 요소" },
            {
              table: {
                head: ["요소", "역할"],
                rows: [
                  ["`rememberNavController()`", "백스택을 관리하는 객체"],
                  ["`NavHost(navController, startDestination)`", "목적지 그래프를 정의하고 현재 화면을 보여 준다"],
                  ["`composable<Route> { }`", "목적지 하나를 등록한다"],
                  ["`navigation<Graph>(startDestination) { }`", "목적지 묶음(로그인 흐름 등)"],
                  ["`navController.navigate(route)`", "이동"],
                  ["`popBackStack()`, `navigateUp()`", "뒤로"],
                  ["`entry.toRoute<T>()`, `savedStateHandle.toRoute<T>()`", "인자 읽기. ViewModel에서도 된다"]
                ]
              }
            },
            {
              list: [
                "이동 옵션은 람다로 준다: `navigate(Home) { popUpTo(Login) { inclusive = true }; launchSingleTop = true }`",
                "화면 Composable은 NavController를 받지 않는다. `onBack: () -> Unit`, `onItemClick: (Long) -> Unit` 같은 콜백만 받는다. 그래야 미리보기와 테스트가 된다."
              ]
            },
            { h: "Navigation 2와 Navigation 3" },
            { p: "위 내용은 Navigation 2(NavHost)다. 2025년 11월에 Compose 전용으로 새로 만든 Navigation 3이 정식으로 나왔고, 공식 문서는 Navigation Compose 사용자에게 이전을 권한다. 가장 큰 차이는 백스택을 개발자가 직접 가진 리스트로 다룬다는 점이다." },
            {
              table: {
                head: ["항목", "Navigation 2", "Navigation 3"],
                rows: [
                  ["백스택", "NavController 안에 있다", "`rememberNavBackStack(Home)`으로 만든 리스트"],
                  ["이동", "`navController.navigate(Detail(1))`", "`backStack.add(Detail(1))`"],
                  ["뒤로", "`popBackStack()`", "`backStack.removeLastOrNull()`"],
                  ["화면 연결", "`NavHost { composable<Detail> { } }`", "`NavDisplay(entryProvider = entryProvider { entry<Detail> { } })`"],
                  ["목적지 선언", "`@Serializable` 클래스", "`@Serializable` 클래스에 `NavKey` 구현"]
                ]
              }
            },
            {
              lang: "kotlin",
              code: `@Serializable data object Home : NavKey
@Serializable data class Detail(val id: Long) : NavKey

@Composable
fun AppNav() {
    val backStack = rememberNavBackStack(Home)
    NavDisplay(
        backStack = backStack,
        onBack = { backStack.removeLastOrNull() },
        entryProvider = entryProvider {
            entry<Home> { HomeScreen(onItemClick = { id -> backStack.add(Detail(id)) }) }
            entry<Detail> { key -> DetailScreen(photoId = key.id) }
        }
    )
}`
            },
            {
              list: [
                "새 Compose 앱이면 Navigation 3부터 검토한다. 기존 코드와 Fragment 앱에서는 Navigation 2를 계속 만나게 된다.",
                "두 버전 모두 `@Serializable`을 쓰려면 Kotlin serialization Gradle 플러그인이 필요하다."
              ]
            },
            { h: "백그라운드 작업 수단 고르기" },
            {
              table: {
                head: ["요구", "수단"],
                rows: [
                  ["화면이 떠 있는 동안만", "코루틴(`viewModelScope`)"],
                  ["앱이 꺼져도 반드시. 조금 늦어도 된다", "WorkManager"],
                  ["사용자가 알고 있는 진행 중 작업(음악 재생, 길 안내)", "Foreground Service"],
                  ["정확한 시각에 실행", "AlarmManager"],
                  ["서버가 시작시키는 작업", "FCM"]
                ]
              }
            },
            { h: "WorkManager의 요소" },
            {
              table: {
                head: ["요소", "내용"],
                rows: [
                  ["`CoroutineWorker.doWork()`", "작업 본문. `Result.success()`, `Result.retry()`, `Result.failure()` 중 하나를 돌려준다"],
                  ["`OneTimeWorkRequestBuilder<W>()`", "한 번 실행"],
                  ["`PeriodicWorkRequestBuilder<W>(15, TimeUnit.MINUTES)`", "주기 실행. 최소 15분"],
                  ["`Constraints`", "네트워크 연결, 충전 중, 배터리 충분 등의 조건"],
                  ["`setInputData(workDataOf(\"id\" to 1L))`", "입력. 작은 값만(약 10KB 한도)"],
                  ["`enqueueUniqueWork(이름, ExistingWorkPolicy.KEEP, 요청)`", "같은 작업의 중복 등록 방지"],
                  ["`getWorkInfoByIdFlow(id)`", "진행 상태 관찰"],
                  ["`beginWith(a).then(b).enqueue()`", "순서대로 실행"]
                ]
              }
            },
            {
              list: [
                "Worker에 Repository를 주입하려면 `@HiltWorker`와 `@AssistedInject`를 쓴다."
              ]
            }
          ],
          java: `// 화면 이동
Intent intent = new Intent(this, PhotoDetailActivity.class);
intent.putExtra("id", id);
startActivity(intent);
long id = getIntent().getLongExtra("id", -1);   // 키 문자열과 타입을 양쪽에서 맞춰야 함

// 백그라운드 작업
startService(new Intent(this, UploadService.class));   // 프로세스가 죽으면 작업이 사라짐`,
          kotlin: `// Navigation (2.8+ 타입 안전 route)
@Serializable object PhotoList
@Serializable data class PhotoDetail(val id: Long)

@Composable
fun AppNavHost(navController: NavHostController = rememberNavController()) {
    NavHost(navController, startDestination = PhotoList) {
        composable<PhotoList> {
            PhotoListScreen(onPhotoClick = { id -> navController.navigate(PhotoDetail(id)) })
        }
        composable<PhotoDetail> { entry ->
            val route: PhotoDetail = entry.toRoute()
            PhotoDetailScreen(photoId = route.id, onBack = { navController.popBackStack() })
        }
    }
}

// WorkManager
class UploadWorker(context: Context, params: WorkerParameters) :
    CoroutineWorker(context, params) {
    override suspend fun doWork(): Result = try {
        upload(inputData.getLong("photoId", -1))   // 직접 구현한 suspend 함수
        Result.success()
    } catch (e: IOException) {
        Result.retry()                             // 백오프 후 재시도
    }
}

fun enqueueUpload(context: Context, photoId: Long) {
    val request = OneTimeWorkRequestBuilder<UploadWorker>()
        .setInputData(workDataOf("photoId" to photoId))
        .setConstraints(
            Constraints.Builder().setRequiredNetworkType(NetworkType.CONNECTED).build()
        )
        .build()
    WorkManager.getInstance(context).enqueue(request)
}`,
          steps: [
            "NavHost가 route 타입과 화면을 연결",
            "navigate(PhotoDetail(id))가 인자를 담아 백스택에 추가",
            "toRoute()가 인자를 타입 그대로 복원",
            "enqueue된 작업 요청은 DB에 저장되어 프로세스가 종료돼도 유지",
            "네트워크가 연결되면 doWork가 실행되고 IOException이면 재시도를 예약"
          ],
          pitfall: "NavController를 하위 Composable이나 ViewModel에 넘기지 않는다. 화면은 onPhotoClick 같은 콜백만 받고 이동은 NavHost가 있는 곳에서 한다. route 인자로 큰 객체를 넘기지 말고 ID만 넘긴 뒤 목적지에서 다시 조회한다. WorkManager는 정확한 시각 실행을 보장하지 않는다(정시 알림은 AlarmManager).",
          practice: "사진 업로드, 로그 전송, 주기적 동기화는 WorkManager로, 사용자가 화면에서 기다리는 요청은 viewModelScope의 코루틴으로 처리한다.",
          fill: `«@Serializable» object PhotoList
@Serializable data class PhotoDetail(val id: Long)

@Composable
fun AppNavHost(navController: NavHostController = rememberNavController()) {
    «NavHost»(navController, startDestination = PhotoList) {
        composable<PhotoList> {
            PhotoListScreen(onPhotoClick = { id -> navController.«navigate»(PhotoDetail(id)) })
        }
        composable<PhotoDetail> { entry ->
            val route: PhotoDetail = entry.«toRoute»()
            PhotoDetailScreen(photoId = route.id, onBack = { navController.popBackStack() })
        }
    }
}

class UploadWorker(context: Context, params: WorkerParameters) :
    «CoroutineWorker»(context, params) {
    override suspend fun doWork(): Result = try {
        upload(inputData.getLong("photoId", -1))
        Result.success()
    } catch (e: IOException) {
        Result.«retry»()
    }
}

fun enqueueUpload(context: Context, photoId: Long) {
    val request = OneTimeWorkRequestBuilder<UploadWorker>()
        .setInputData(workDataOf("photoId" to photoId))
        .setConstraints(
            Constraints.Builder().setRequiredNetworkType(NetworkType.CONNECTED).build()
        )
        .build()
    WorkManager.getInstance(context).enqueue(request)
}`,
          quiz: [
            {
              q: "사용자가 앱을 닫아도 완료돼야 하는 사진 업로드에 맞는 것은?",
              options: [
                "WorkManager",
                "viewModelScope.launch",
                "GlobalScope.launch"
              ],
              answer: 0,
              explain: "코루틴은 프로세스가 죽으면 함께 사라진다. WorkManager는 요청을 저장해 두고 조건이 맞을 때 다시 실행한다."
            },
            {
              q: "Navigation으로 상세 화면에 데이터를 넘길 때 권장되는 방식은?",
              options: [
                "ID만 넘기고 목적지에서 다시 조회한다",
                "객체 전체를 route 인자로 넘긴다",
                "전역 변수에 저장해 둔다"
              ],
              answer: 0,
              explain: "route 인자는 작은 식별자용이다. 데이터의 원본은 Repository에 두고 목적지 ViewModel이 ID로 읽는다."
            }
          ]
        },
        {
          id: "permission-result",
          title: "런타임 권한과 Activity Result",
          level: "core",
          key: "카메라 같은 권한은 기능을 쓰는 순간 확인하고 요청한다. 다른 화면이나 앱에서 결과를 받을 때는 onActivityResult 대신 launcher를 등록하고 launch()를 부른다.",
          syntax: "rememberLauncherForActivityResult(Contract()) { result -> } · registerForActivityResult(...) · launcher.launch(input) · checkSelfPermission()",
          why: "예전에는 요청 코드(숫자)로 결과를 구분하고 onActivityResult 한곳에서 모두 처리했다. 요청과 처리 코드가 떨어져 있고 숫자가 겹치면 엉뚱한 결과를 받았다. Activity Result API는 무엇을 요청하고 무엇을 받는지를 계약(Contract) 객체로 묶는다. 입력과 결과의 타입이 정해져 있어 잘못 쓰면 컴파일되지 않는다. 권한 요청도 같은 방식이다.",
          detail: [
            { h: "자주 쓰는 계약(Contract)" },
            {
              table: {
                head: ["계약", "하는 일", "결과"],
                rows: [
                  ["`RequestPermission()`", "권한 하나 요청", "Boolean"],
                  ["`RequestMultiplePermissions()`", "권한 여러 개 요청", "`Map<String, Boolean>`"],
                  ["`PickVisualMedia()`", "사진 선택기. 권한이 필요 없다", "`Uri?`"],
                  ["`TakePicture()`", "카메라 앱으로 촬영해 지정한 Uri에 저장", "Boolean"],
                  ["`OpenDocument()`", "파일 선택", "`Uri?`"],
                  ["`StartActivityForResult()`", "임의의 Activity 실행", "`ActivityResult`"]
                ]
              }
            },
            { h: "권한 요청 순서" },
            {
              list: [
                "매니페스트에 `<uses-permission>`을 선언한다. 빠뜨리면 대화상자 없이 바로 거부된다.",
                "기능을 쓰려는 순간에 `checkSelfPermission`으로 확인한다. 앱을 켜자마자 묻지 않는다.",
                "한 번 거부한 사용자에게는 이유를 먼저 설명한다(`shouldShowRequestPermissionRationale`이 true일 때).",
                "거부해도 나머지 기능은 쓸 수 있게 둔다."
              ]
            },
            { h: "거부의 단계" },
            {
              table: {
                head: ["상태", "shouldShow... 값", "launch()의 결과"],
                rows: [
                  ["아직 묻지 않음", "false", "대화상자가 뜬다"],
                  ["한 번 거부", "true", "대화상자가 뜬다"],
                  ["두 번 거부(영구 거부)", "false", "대화상자 없이 거부된다"]
                ]
              }
            },
            {
              list: [
                "처음 상태와 영구 거부가 둘 다 false라서 이 값만으로는 구분할 수 없다. 결과 콜백에서 거부된 뒤 다시 확인한다.",
                "카메라, 마이크, 위치는 \"이번만 허용\"이 있다. 다음에 다시 없어질 수 있으므로 쓸 때마다 확인한다."
              ]
            },
            { h: "권한이 필요 없는 방법부터" },
            {
              table: {
                head: ["하려는 일", "권한 없이"],
                rows: [
                  ["사진 고르기", "`PickVisualMedia`"],
                  ["카메라 앱으로 한 장 찍기", "`TakePicture`(앱이 CAMERA를 선언하지 않은 경우)"],
                  ["연락처 하나 고르기", "`PickContact`"],
                  ["전화번호 눌러 주기", "`ACTION_DIAL` Intent"]
                ]
              }
            },
            { h: "launcher 규칙" },
            {
              list: [
                "`registerForActivityResult`는 Activity나 Fragment가 시작되기 전에, 보통 프로퍼티로 등록한다. 버튼을 누를 때 등록하면 예외가 난다.",
                "Compose에서는 `rememberLauncherForActivityResult`를 쓰고, `launch()`는 클릭 같은 이벤트에서 부른다. 구성 중에 바로 부르지 않는다."
              ]
            }
          ],
          java: `private static final int REQ_CAMERA = 100;

void onCameraClick() {
    if (ContextCompat.checkSelfPermission(this, Manifest.permission.CAMERA)
            == PackageManager.PERMISSION_GRANTED) {
        openCamera();
    } else {
        ActivityCompat.requestPermissions(this,
            new String[]{ Manifest.permission.CAMERA }, REQ_CAMERA);
    }
}

@Override
public void onRequestPermissionsResult(int code, String[] perms, int[] results) {
    super.onRequestPermissionsResult(code, perms, results);
    if (code == REQ_CAMERA && results.length > 0
            && results[0] == PackageManager.PERMISSION_GRANTED) openCamera();
}`,
          kotlin: `@Composable
fun CameraButton(onOpenCamera: () -> Unit, onDenied: () -> Unit) {
    val context = LocalContext.current
    val activity = LocalActivity.current
    var showReason by rememberSaveable { mutableStateOf(false) }

    val launcher = rememberLauncherForActivityResult(
        ActivityResultContracts.RequestPermission()
    ) { granted ->                                   // 사용자가 고른 결과
        if (granted) onOpenCamera() else onDenied()
    }

    Button(onClick = {
        val permission = Manifest.permission.CAMERA
        when {
            ContextCompat.checkSelfPermission(context, permission) ==
                PackageManager.PERMISSION_GRANTED -> onOpenCamera()
            activity != null &&
                ActivityCompat.shouldShowRequestPermissionRationale(activity, permission) ->
                showReason = true                    // 한 번 거부했다면 이유부터 설명
            else -> launcher.launch(permission)
        }
    }) { Text("촬영") }

    if (showReason) {
        ReasonDialog(
            onConfirm = {
                showReason = false
                launcher.launch(Manifest.permission.CAMERA)
            },
            onDismiss = { showReason = false }
        )
    }
}`,
          steps: [
            "launcher에 계약과 결과를 받을 람다를 등록",
            "클릭하면 먼저 이미 허용됐는지 확인",
            "한 번 거부한 적이 있으면 이유를 설명하는 대화상자를 먼저 표시",
            "그 밖에는 launch()가 시스템 권한 대화상자를 띄움",
            "결과가 Boolean으로 돌아와 카메라를 열거나 거부 처리를 함"
          ],
          pitfall: "매니페스트에 uses-permission을 선언하지 않으면 대화상자가 뜨지 않고 바로 거부된다. 두 번 거부한 뒤에도 대화상자가 뜨지 않는다. 그때는 launch()를 반복하지 말고 기능을 쓸 수 없는 이유를 화면에 보여 준다.",
          practice: "권한이 정말 필요한지부터 본다. 사진을 고르는 기능은 PickVisualMedia로 권한 없이 만들 수 있다. 허용 여부를 저장해 두지 말고 기능을 쓸 때마다 확인한다. 사용자가 설정에서 언제든 끌 수 있다.",
          fill: `@Composable
fun CameraButton(onOpenCamera: () -> Unit, onDenied: () -> Unit) {
    val context = LocalContext.current
    val activity = LocalActivity.current
    var showReason by rememberSaveable { mutableStateOf(false) }

    val launcher = «rememberLauncherForActivityResult»(
        ActivityResultContracts.«RequestPermission»()
    ) { granted ->
        if (granted) onOpenCamera() else onDenied()
    }

    Button(onClick = {
        val permission = Manifest.permission.CAMERA
        when {
            ContextCompat.«checkSelfPermission»(context, permission) ==
                PackageManager.PERMISSION_GRANTED -> onOpenCamera()
            activity != null &&
                ActivityCompat.shouldShowRequestPermissionRationale(activity, permission) ->
                showReason = true
            else -> launcher.«launch»(permission)
        }
    }) { Text("촬영") }

    if (showReason) {
        ReasonDialog(
            onConfirm = {
                showReason = false
                launcher.launch(Manifest.permission.CAMERA)
            },
            onDismiss = { showReason = false }
        )
    }
}`,
          quiz: [
            {
              q: "launch()를 불렀는데 대화상자 없이 바로 거부 결과가 왔다. 가능한 원인은?",
              options: [
                "매니페스트 선언 누락이나 영구 거부",
                "람다의 결과 타입을 잘못 적은 것",
                "권한이 이미 허용된 것"
              ],
              answer: 0,
              explain: "선언하지 않은 권한은 요청할 수 없고, 두 번 거부한 권한은 시스템이 더 묻지 않는다. 이미 허용됐다면 true가 돌아온다."
            },
            {
              q: "갤러리에서 사진 한 장을 고르는 기능에 필요한 권한은?",
              options: [
                "사진 선택기를 쓰면 필요 없다",
                "READ_MEDIA_IMAGES 권한이 반드시 필요하다",
                "CAMERA 권한이 반드시 필요하다"
              ],
              answer: 0,
              explain: "PickVisualMedia 계약은 사용자가 고른 사진에만 접근을 준다. 저장소 전체를 읽는 권한을 요청하지 않아도 된다."
            },
            {
              q: "registerForActivityResult를 버튼 클릭 안에서 호출하면?",
              options: [
                "등록 시점이 늦어 예외가 난다",
                "클릭할 때마다 정상 동작한다",
                "결과가 두 번씩 전달된다"
              ],
              answer: 0,
              explain: "Activity가 시작되기 전에 등록해야 한다. 보통 프로퍼티로 선언하고 클릭에서는 launch()만 부른다."
            }
          ]
        },
        {
          id: "paging",
          title: "Paging 3: 목록을 나눠 불러오기",
          level: "deep",
          key: "PagingSource가 한 페이지를 불러오는 방법을, Pager가 그것을 Flow로 만드는 일을 맡는다. 화면은 collectAsLazyPagingItems로 받아 LazyColumn에 그리기만 한다.",
          syntax: "PagingSource<Key, Value> · Pager(PagingConfig(pageSize)) { source } · .flow.cachedIn(viewModelScope) · collectAsLazyPagingItems()",
          why: "스크롤이 끝에 닿았는지 감지해 다음 페이지를 부르는 코드를 직접 쓰면 중복 요청, 실패한 페이지 재시도, 새로고침과의 충돌을 모두 처리해야 한다. Paging 라이브러리는 이 부분을 맡고, 개발자는 페이지 하나를 가져오는 함수만 작성한다. 로딩과 오류 상태도 함께 나와 화면에서 바로 쓸 수 있다.",
          detail: [
            { h: "구성 요소" },
            {
              table: {
                head: ["이름", "계층", "하는 일"],
                rows: [
                  ["`PagingSource`", "Repository", "한 페이지를 불러오는 방법"],
                  ["`PagingConfig`", "ViewModel/Repository", "페이지 크기, 미리 불러올 거리"],
                  ["`Pager`", "ViewModel/Repository", "위 둘로 `Flow<PagingData>`를 만든다"],
                  ["`PagingData`", "전달", "불러온 항목들의 묶음"],
                  ["`LazyPagingItems`", "화면", "LazyColumn에서 읽는 형태"],
                  ["`RemoteMediator`", "Repository", "서버에서 받아 Room에 저장하며 페이징"]
                ]
              }
            },
            { h: "PagingConfig" },
            {
              table: {
                head: ["옵션", "의미", "기본값"],
                rows: [
                  ["`pageSize`", "한 번에 불러올 개수", "필수"],
                  ["`initialLoadSize`", "처음에 불러올 개수", "pageSize의 3배"],
                  ["`prefetchDistance`", "끝에서 몇 개 남았을 때 미리 부를지", "pageSize"],
                  ["`enablePlaceholders`", "아직 없는 항목을 null로 채울지", "true"]
                ]
              }
            },
            {
              list: [
                "페이지 번호 방식의 API에서는 `initialLoadSize`를 pageSize와 같게 둔다. 기본값이면 첫 요청만 3배 크기가 되어 2페이지에서 같은 항목이 다시 나온다."
              ]
            },
            { h: "화면의 상태" },
            {
              table: {
                head: ["위치", "의미"],
                rows: [
                  ["`items.loadState.refresh`", "처음 불러오기와 새로고침"],
                  ["`items.loadState.append`", "아래로 더 불러오기"],
                  ["`items.loadState.prepend`", "위로 더 불러오기"]
                ]
              }
            },
            {
              list: [
                "값은 `LoadState.Loading`, `LoadState.Error`, `LoadState.NotLoading` 중 하나다. 첫 로딩은 화면 전체에, append 로딩은 목록 맨 아래에 보여 준다.",
                "`items.retry()`는 실패한 요청만 다시 하고, `items.refresh()`는 처음부터 다시 불러온다."
              ]
            },
            { h: "데이터 출처별 선택" },
            {
              table: {
                head: ["출처", "방법"],
                rows: [
                  ["서버만", "PagingSource를 직접 작성"],
                  ["Room만", "DAO가 `PagingSource<Int, T>`를 반환하게 선언. Room이 구현"],
                  ["서버 + Room 캐시", "Room의 PagingSource와 `RemoteMediator`"]
                ]
              }
            },
            { h: "쓸지 말지" },
            {
              list: [
                "전체가 수백 개 이하이면 Paging 없이 `List`와 LazyColumn으로 충분하다. LazyColumn은 보이는 것만 그린다.",
                "PagingData는 UiState의 필드로 넣지 않고 따로 둔 Flow로 노출한다."
              ]
            }
          ],
          java: `recyclerView.addOnScrollListener(new RecyclerView.OnScrollListener() {
    @Override
    public void onScrolled(RecyclerView rv, int dx, int dy) {
        LinearLayoutManager lm = (LinearLayoutManager) rv.getLayoutManager();
        boolean nearEnd = lm.findLastVisibleItemPosition() >= adapter.getItemCount() - 5;
        if (nearEnd && !loading && !finished) {      // 상태를 직접 관리
            loading = true;
            api.list(++page, 20).enqueue(callback);  // 실패하면 page도 되돌려야 한다
        }
    }
});`,
          kotlin: `class PhotoPagingSource(private val api: PhotoApi) : PagingSource<Int, Photo>() {

    override suspend fun load(params: LoadParams<Int>): LoadResult<Int, Photo> {
        val page = params.key ?: 1                   // 첫 요청은 key가 null
        return try {
            val photos = api.list(page, params.loadSize)
            LoadResult.Page(
                data = photos,
                prevKey = if (page == 1) null else page - 1,
                nextKey = if (photos.isEmpty()) null else page + 1   // null이면 끝
            )
        } catch (e: IOException) {
            LoadResult.Error(e)
        } catch (e: HttpException) {
            LoadResult.Error(e)
        }
    }

    // 새로고침할 때 지금 보던 위치의 페이지부터 다시 불러온다
    override fun getRefreshKey(state: PagingState<Int, Photo>): Int? {
        val position = state.anchorPosition ?: return null
        val page = state.closestPageToPosition(position) ?: return null
        return page.prevKey?.plus(1) ?: page.nextKey?.minus(1)
    }
}

class PhotoViewModel(private val api: PhotoApi) : ViewModel() {
    val photos: Flow<PagingData<Photo>> =
        Pager(PagingConfig(pageSize = 20, initialLoadSize = 20)) { PhotoPagingSource(api) }
            .flow
            .cachedIn(viewModelScope)                // 화면 회전 뒤에도 유지
}

@Composable
fun PhotoList(viewModel: PhotoViewModel) {
    val photos = viewModel.photos.collectAsLazyPagingItems()
    LazyColumn {
        items(count = photos.itemCount, key = photos.itemKey { it.id }) { index ->
            photos[index]?.let { PhotoRow(it) }      // 읽는 순간 다음 페이지를 준비
        }
        when (photos.loadState.append) {
            is LoadState.Loading -> item { CircularProgressIndicator() }
            is LoadState.Error -> item { RetryButton(onClick = { photos.retry() }) }
            else -> Unit
        }
    }
}`,
          steps: [
            "load가 key로 받은 페이지를 불러와 LoadResult로 반환",
            "nextKey가 null이면 마지막 페이지로 판단",
            "Pager가 PagingSource를 Flow<PagingData>로 바꿈",
            "cachedIn이 불러온 페이지를 ViewModel 범위에 보관",
            "LazyColumn이 항목을 읽으면 끝에 가까워질 때 다음 load가 자동 실행",
            "append 상태로 목록 아래의 로딩과 재시도 표시"
          ],
          pitfall: "PagingSource는 한 번 무효화되면 다시 쓸 수 없다. Pager의 람다에서 매번 새로 만들고, 같은 인스턴스를 돌려주지 않는다. cachedIn을 빠뜨리면 화면을 돌릴 때마다 처음부터 다시 불러온다.",
          practice: "Room에 저장된 목록은 DAO가 PagingSource<Int, Photo>를 반환하도록 선언하면 구현이 만들어진다. 수백 개 이하의 목록에는 Paging을 쓰지 않는다. 코드가 늘어나는 만큼 얻는 것이 없다.",
          fill: `class PhotoPagingSource(private val api: PhotoApi) : «PagingSource»<Int, Photo>() {
    override suspend fun load(params: LoadParams<Int>): LoadResult<Int, Photo> {
        val page = params.key ?: 1
        «return try» {
            val photos = api.list(page, params.loadSize)
            LoadResult.«Page»(
                data = photos,
                prevKey = if (page == 1) null else page - 1,
                nextKey = if (photos.isEmpty()) null else page + 1
            )
        } catch (e: IOException) {
            LoadResult.Error(e)
        } catch (e: HttpException) {
            LoadResult.Error(e)
        }
    }

    override fun getRefreshKey(state: PagingState<Int, Photo>): Int? {
        val position = state.anchorPosition ?: return null
        val page = state.closestPageToPosition(position) ?: return null
        return page.prevKey?.plus(1) ?: page.nextKey?.minus(1)
    }
}

class PhotoViewModel(private val api: PhotoApi) : ViewModel() {
    val photos: Flow<PagingData<Photo>> =
        Pager(PagingConfig(pageSize = 20, initialLoadSize = 20)) { PhotoPagingSource(api) }
            .flow
            .«cachedIn»(viewModelScope)
}

@Composable
fun PhotoList(viewModel: PhotoViewModel) {
    val photos = viewModel.photos.«collectAsLazyPagingItems»()
    LazyColumn {
        items(count = photos.itemCount, key = photos.itemKey { it.id }) { index ->
            photos[index]?.let { PhotoRow(it) }
        }
        when (photos.loadState.append) {
            is LoadState.Loading -> item { CircularProgressIndicator() }
            is LoadState.Error -> item { RetryButton(onClick = { photos.retry() }) }
            else -> Unit
        }
    }
}`,
          quiz: [
            {
              q: "load가 nextKey = null을 반환하면?",
              options: [
                "더 불러올 페이지가 없다고 본다",
                "같은 페이지를 다시 요청한다",
                "오류로 처리해 재시도 버튼을 띄운다"
              ],
              answer: 0,
              explain: "nextKey는 다음 요청에 쓸 key다. null은 목록의 끝을 뜻한다."
            },
            {
              q: "페이지 번호 방식의 API에서 initialLoadSize를 pageSize와 같게 두는 이유는?",
              options: [
                "첫 요청만 커지면 항목이 겹치기 때문에",
                "두 값이 다르면 컴파일되지 않기 때문에",
                "첫 화면을 더 느리게 불러오려고"
              ],
              answer: 0,
              explain: "기본값은 pageSize의 3배다. 1페이지를 60개로 받은 뒤 2페이지를 20개로 요청하면 21~40번째 항목이 다시 나온다."
            }
          ]
        }
      ],
      project: {
        task: "설정 저장, 사진 DB, 서버 API의 역할을 구분하고 Repository에 필요한 의존성을 설계하세요.",
        solution: `// 역할: Retrofit = 서버, Room = 로컬 DB(화면이 보는 유일한 원본), DataStore = 설정
class PhotoRepositoryImpl @Inject constructor(
    private val api: PhotoApi,
    private val dao: PhotoDao,
    private val settings: SettingsRepository
) : PhotoRepository {

    // 화면은 항상 DB를 관찰한다
    override fun observePhotos(): Flow<List<Photo>> =
        dao.observe().map { entities -> entities.map { it.toDomain() } }

    // 서버 → DB. 성공하면 위 Flow가 새 목록을 자동으로 내보낸다
    override suspend fun refresh() {
        val remote = api.getPhotos()
        dao.upsertAll(remote.map { it.toEntity() })
    }

    override val isDark: Flow<Boolean> = settings.isDark
}`
      },
      interview: "Room vs DataStore, Retrofit의 역할, Hilt 생성자 주입 방법을 비교하세요."
    },
    {
      id: "testing",
      title: "테스트",
      desc: "Fake를 주입하는 단위 테스트와 코루틴, Flow, ViewModel을 가상 시간으로 검증하는 방법을 다룹니다.",
      topics: [
        {
          id: "unit-test-fake",
          title: "단위 테스트와 Fake",
          level: "core",
          key: "JUnit 사용법은 같다. 달라지는 것은 직접 만든 Fake를 생성자로 주입하는 방식과 테스트 이름을 백틱으로 문장처럼 쓸 수 있다는 점이다.",
          syntax: "@Test · fun `테스트 이름`() = runTest { } · assertEquals · Fake",
          why: "단위 테스트는 격리된 함수나 클래스의 행동을 확인한다. @Test는 테스트 러너에게 테스트 메서드를 표시한다. assertEquals는 기대값과 실제 값을 비교한다. runTest는 코루틴 테스트를 위해 테스트 스코프와 가상 시간 지원을 제공한다. Fake는 테스트 목적의 단순한 구현체다.",
          detail: [
            { h: "테스트 종류" },
            {
              table: {
                head: ["종류", "소스 위치", "실행 환경", "대상"],
                rows: [
                  ["단위(로컬) 테스트", "`src/test`", "JVM. 빠르다", "ViewModel, UseCase, Repository, 변환 함수"],
                  ["계측 테스트", "`src/androidTest`", "기기나 에뮬레이터", "Room DAO, 화면(Compose, Espresso)"],
                  ["Robolectric", "`src/test`", "JVM에서 Android를 흉내", "Context가 필요한 로직"]
                ]
              }
            },
            { h: "테스트 대역" },
            {
              table: {
                head: ["대역", "정의", "쓰는 경우"],
                rows: [
                  ["Fake", "실제로 동작하는 단순한 구현(메모리에 저장)", "기본 선택"],
                  ["Stub", "정해 둔 값만 돌려준다", "값만 필요할 때"],
                  ["Mock", "어떤 호출이 있었는지 검증한다(MockK, Mockito)", "호출 자체가 검증 대상일 때"]
                ]
              }
            },
            {
              list: [
                "Fake를 먼저 쓰는 이유: 어떤 메서드를 몇 번 불렀는지가 아니라 결과 상태를 검증하게 되어 구현을 고쳐도 테스트가 깨지지 않는다.",
                "Kotlin 문법(suspend, 기본 인자, object)에는 MockK가 Mockito보다 잘 맞는다."
              ]
            },
            { h: "JUnit 4 어노테이션(Android 기본 설정)" },
            {
              table: {
                head: ["어노테이션", "역할"],
                rows: [
                  ["`@Test`", "테스트 함수"],
                  ["`@Before`, `@After`", "각 테스트의 앞뒤에 실행"],
                  ["`@get:Rule`", "Rule. Kotlin에서는 getter에 붙도록 `@get:`을 써야 한다"],
                  ["`@Ignore`", "건너뛰기"]
                ]
              }
            },
            { h: "단언 함수" },
            {
              table: {
                head: ["함수", "용도"],
                rows: [
                  ["`assertEquals(expected, actual)`", "값 비교. 순서가 기대값 먼저다"],
                  ["`assertTrue(조건)`, `assertFalse(조건)`", "조건"],
                  ["`assertNull(x)`, `assertNotNull(x)`", "null 여부"],
                  ["`assertFailsWith<E> { }`", "예외 발생 확인(kotlin.test)"],
                  ["`assertIs<T>(x)`", "타입 확인(kotlin.test)"]
                ]
              }
            },
            { h: "테스트를 쓰는 방식" },
            {
              list: [
                "준비 → 실행 → 검증의 세 단락으로 쓴다.",
                "테스트 하나는 동작 하나를 검증한다.",
                "이름은 백틱으로 감싼 문장으로 쓸 수 있다. 조건과 기대 결과를 적는다. 계측 테스트에서는 minSdk가 30보다 낮으면 이름에 공백을 쓸 수 없다.",
                "상태가 data class면 `assertEquals(기대상태, 실제상태)` 한 줄로 전체를 비교한다."
              ]
            }
          ],
          java: `@Test
public void loadPhotos() {
    PhotoRepository fake = new FakePhotoRepository();
    assertEquals(Collections.emptyList(), new GetPhotos(fake).execute());
}`,
          kotlin: `class FakePhotoRepository(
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
    fun \`저장소의 사진 목록을 그대로 반환한다\`() = runTest {
        val fake = FakePhotoRepository(listOf(Photo(1, "a.jpg")))
        val getPhotos = GetPhotos(fake)

        val result = getPhotos()            // suspend 함수 호출

        assertEquals(1, result.size)
        assertEquals(1, fake.callCount)
    }
}`,
          steps: [
            "Fake에 테스트용 데이터를 미리 넣어 준비",
            "runTest가 suspend 함수를 호출할 수 있는 테스트 코루틴을 제공",
            "테스트 대상을 실행",
            "결과 값과 Fake에 기록된 호출 횟수를 검증"
          ],
          pitfall: "runTest는 실제 Dispatcher.IO의 블로킹 작업까지 자동 가상화하지 않는다. 테스트 dispatcher를 주입하고 실행 환경을 맞춘다.",
          practice: "Repository/UseCase/ViewModel 상태 변화, 실패, 취소 케이스를 검증한다.",
          fill: `class FakePhotoRepository(
    private val photos: List<Photo> = emptyList()
) : PhotoRepository {
    var callCount = 0
    «override suspend fun» list(): List<Photo> {
        callCount++
        return photos
    }
}

class GetPhotosTest {
    «@Test»
    fun \`저장소의 사진 목록을 그대로 반환한다\`() = «runTest» {
        val fake = FakePhotoRepository(listOf(Photo(1, "a.jpg")))
        val getPhotos = GetPhotos(fake)

        val result = getPhotos()

        «assertEquals»(1, result.size)
        assertEquals(1, fake.callCount)
    }
}`,
          quiz: [
            {
              q: "Fake를 생성자 주입하는 주된 이점은?",
              options: [
                "실제 네트워크 없이 테스트",
                "실제 기기 필수",
                "항상 프로덕션 데이터"
              ],
              answer: 0,
              explain: "의존성을 격리하여 예측 가능한 테스트를 작성할 수 있다."
            },
            {
              q: "테스트 함수 이름을 fun `빈 목록이면 Empty 상태`() 처럼 쓸 수 있게 하는 문법은?",
              options: [
                "백틱으로 감싼 식별자",
                "문자열 템플릿",
                "어노테이션"
              ],
              answer: 0,
              explain: "백틱 안에는 공백을 포함한 이름을 쓸 수 있다. JVM 테스트 코드에서 테스트 의도를 문장으로 적는 데 쓴다."
            }
          ]
        },
        {
          id: "coroutine-test",
          title: "코루틴, Flow, ViewModel 테스트",
          level: "core",
          key: "runTest는 delay를 실제로 기다리지 않고 가상 시간으로 건너뛴다. ViewModel 테스트는 Dispatchers.Main을 테스트용으로 바꾸는 Rule이 먼저 필요하다.",
          syntax: "runTest { } · StandardTestDispatcher · advanceUntilIdle() · Dispatchers.setMain / resetMain · flow.first() · toList()",
          why: "runTest 안의 delay(10_000)은 즉시 끝난다. 테스트 스케줄러가 가상 시계를 관리하기 때문이다. viewModelScope는 Dispatchers.Main을 쓰는데 JVM 단위 테스트에는 Main 루퍼가 없으므로 Dispatchers.setMain으로 테스트 디스패처를 넣어야 한다. StandardTestDispatcher는 코루틴을 바로 실행하지 않고 대기열에 넣어 두므로 advanceUntilIdle()로 실행시킨 뒤 검증한다. UnconfinedTestDispatcher는 바로 실행한다. Flow는 first()나 take(n).toList()로 필요한 만큼만 수집해 검증하고, 값이 나오는 순서를 세밀하게 볼 때는 Turbine 라이브러리를 쓴다.",
          detail: [
            { h: "테스트 도구" },
            {
              table: {
                head: ["도구", "역할"],
                rows: [
                  ["`runTest { }`", "테스트용 코루틴. delay를 기다리지 않는다"],
                  ["`StandardTestDispatcher`", "코루틴을 대기열에 넣고 직접 진행시킨다. runTest의 기본"],
                  ["`UnconfinedTestDispatcher`", "코루틴을 바로 실행한다"],
                  ["`advanceUntilIdle()`", "대기 중인 작업을 모두 실행한다"],
                  ["`advanceTimeBy(ms)`", "가상 시간을 그만큼 진행한다"],
                  ["`runCurrent()`", "지금 실행할 수 있는 것만 실행한다"],
                  ["`Dispatchers.setMain(d)`, `resetMain()`", "Main을 테스트용으로 바꾸고 되돌린다"],
                  ["`backgroundScope`", "테스트가 끝나면 취소되는 스코프. 끝나지 않는 수집에 쓴다"],
                  ["Turbine의 `flow.test { awaitItem() }`", "Flow가 낸 값을 순서대로 검증한다"]
                ]
              }
            },
            { h: "StateFlow를 검증하는 방법" },
            {
              table: {
                head: ["검증할 것", "코드"],
                rows: [
                  ["최종 값", "`advanceUntilIdle()` 뒤 `assertEquals(기대값, vm.uiState.value)`"],
                  ["값의 순서", "Turbine: `vm.uiState.test { assertEquals(Loading, awaitItem()); assertEquals(Success, awaitItem()) }`"],
                  ["값의 순서(라이브러리 없이)", "`backgroundScope.launch(UnconfinedTestDispatcher(testScheduler)) { vm.uiState.toList(values) }`"]
                ]
              }
            },
            {
              list: [
                "StateFlow는 최신 값만 유지하므로 Loading 같은 중간 상태를 놓칠 수 있다. 순서를 봐야 하면 수집하면서 검증한다.",
                "`stateIn(WhileSubscribed)`로 만든 상태는 수집자가 있어야 갱신된다. 테스트에서 `backgroundScope`로 수집을 시작해 둔다."
              ]
            },
            { h: "Dispatcher를 주입받는 코드" },
            {
              lang: "kotlin",
              code: `class PhotoRepository(
    private val api: PhotoApi,
    private val io: CoroutineDispatcher = Dispatchers.IO
) {
    suspend fun load() = withContext(io) { api.getPhotos() }
}

// 테스트
val repo = PhotoRepository(fakeApi, StandardTestDispatcher(testScheduler))`
            },
            {
              list: [
                "테스트 디스패처들은 같은 `testScheduler`를 써야 가상 시간이 함께 움직인다."
              ]
            },
            { h: "자주 만나는 실패" },
            {
              table: {
                head: ["증상", "원인"],
                rows: [
                  ["Main dispatcher 초기화 실패 예외", "`Dispatchers.setMain`을 하지 않았다"],
                  ["테스트가 끝나지 않는다", "끝나지 않는 Flow를 `collect`나 `toList()`로 수집했다"],
                  ["상태가 바뀌지 않는다", "`advanceUntilIdle()`을 부르지 않았거나 코드가 실제 `Dispatchers.IO`를 쓴다"],
                  ["간헐적으로 실패한다", "실제 시간이나 실제 스레드에 의존한다"]
                ]
              }
            }
          ],
          java: `// Java + LiveData 테스트
@Rule public InstantTaskExecutorRule rule = new InstantTaskExecutorRule();

@Test public void loadSuccess() {
    PhotoViewModel vm = new PhotoViewModel(new FakePhotoRepository());
    vm.load();
    assertEquals(State.SUCCESS, vm.getState().getValue());
}
// 비동기 콜백은 CountDownLatch로 기다리거나 Executor를 동기 실행으로 바꿨다.`,
          kotlin: `// 모든 ViewModel 테스트에서 재사용하는 Rule
class MainDispatcherRule(
    val dispatcher: TestDispatcher = StandardTestDispatcher()
) : TestWatcher() {
    override fun starting(description: Description) = Dispatchers.setMain(dispatcher)
    override fun finished(description: Description) = Dispatchers.resetMain()
}

class PhotoViewModelTest {
    @get:Rule val mainRule = MainDispatcherRule()

    @Test
    fun \`load가 성공하면 Success 상태가 된다\`() = runTest {
        val viewModel = PhotoViewModel(FakePhotoRepository(listOf(Photo(1, "a"))))

        viewModel.load()
        assertEquals(PhotoUiState.Loading, viewModel.uiState.value)   // 아직 실행 전
        advanceUntilIdle()                                            // 대기 중인 코루틴 실행

        assertEquals(PhotoUiState.Success(listOf(Photo(1, "a"))), viewModel.uiState.value)
    }

    @Test
    fun \`delay가 있는 Flow도 바로 끝난다\`() = runTest {
        val flow = flow { emit(1); delay(1_000); emit(2) }   // 가상 시간
        assertEquals(listOf(1, 2), flow.toList())
    }
}`,
          steps: [
            "Rule이 테스트 시작 전에 Dispatchers.Main을 테스트 디스패처로 교체",
            "load()가 viewModelScope에 코루틴을 등록하지만 아직 실행되지 않음",
            "advanceUntilIdle()이 대기 중인 코루틴을 끝까지 실행",
            "StateFlow.value로 최종 상태를 검증",
            "delay가 있는 Flow도 가상 시간으로 즉시 완료"
          ],
          pitfall: "코드 안에서 Dispatchers.IO를 직접 쓰면 테스트에서 바꿀 수 없어 가상 시간이 적용되지 않는다. Dispatcher를 생성자로 주입받고(기본값 Dispatchers.IO) 테스트에서는 테스트 디스패처를 넘긴다. 끝나지 않는 StateFlow를 toList()로 수집하면 테스트가 멈춘다. first()나 take(n)을 쓴다.",
          practice: "의존성은 kotlinx-coroutines-test다. ViewModel마다 성공, 실패, 빈 목록 세 가지 상태 전환 테스트부터 작성한다.",
          fill: `class MainDispatcherRule(
    val dispatcher: TestDispatcher = StandardTestDispatcher()
) : TestWatcher() {
    override fun starting(description: Description) = Dispatchers.«setMain»(dispatcher)
    override fun finished(description: Description) = Dispatchers.«resetMain»()
}

class PhotoViewModelTest {
    «@get:Rule» val mainRule = MainDispatcherRule()

    @Test
    fun \`load가 성공하면 Success 상태가 된다\`() = runTest {
        val viewModel = PhotoViewModel(FakePhotoRepository(listOf(Photo(1, "a"))))

        viewModel.load()
        assertEquals(PhotoUiState.Loading, viewModel.uiState.value)
        «advanceUntilIdle»()

        assertEquals(PhotoUiState.Success(listOf(Photo(1, "a"))), viewModel.uiState.value)
    }

    @Test
    fun \`delay가 있는 Flow도 바로 끝난다\`() = runTest {
        val flow = flow { emit(1); delay(1_000); emit(2) }
        assertEquals(listOf(1, 2), flow.toList())
    }
}`,
          quiz: [
            {
              q: "runTest 안에서 delay(60_000)을 호출하면 테스트는?",
              options: [
                "가상 시간으로 바로 진행된다",
                "실제로 60초를 기다린다",
                "예외가 발생한다"
              ],
              answer: 0,
              explain: "runTest의 스케줄러가 시계를 가상으로 돌린다. 그래서 타임아웃이나 debounce 로직도 빠르게 검증할 수 있다."
            },
            {
              q: "ViewModel 단위 테스트에서 Dispatchers.setMain이 필요한 이유는?",
              options: [
                "JVM에는 Android의 Main 루퍼가 없어서",
                "여러 테스트를 병렬로 실행하기 위해서",
                "Room을 메모리 DB로 바꾸기 위해서"
              ],
              answer: 0,
              explain: "Main 디스패처가 없으면 viewModelScope.launch에서 예외가 난다. 테스트용 디스패처로 바꿔 준다."
            },
            {
              q: "StandardTestDispatcher에서 launch한 코루틴을 실행시키려면?",
              options: [
                "advanceUntilIdle()을 호출한다",
                "Thread.sleep으로 기다린다",
                "아무것도 하지 않아도 바로 실행된다"
              ],
              answer: 0,
              explain: "StandardTestDispatcher는 코루틴을 대기열에 넣기만 한다. 스케줄러를 진행시켜야 실행된다."
            }
          ]
        },
        {
          id: "compose-ui-test",
          title: "Compose UI 테스트",
          level: "deep",
          key: "Espresso의 onView(withId())가 onNodeWithText()로 바뀐다. 화면을 뷰 ID가 아니라 사용자에게 보이는 글자와 의미(semantics)로 찾는다.",
          syntax: `createComposeRule() · setContent { } · onNodeWithText("저장") · performClick() · assertIsDisplayed() · Modifier.testTag("title")`,
          why: "Compose에는 뷰 객체도 ID도 없다. 대신 화면의 의미를 담은 semantics 트리가 있고, 테스트와 접근성 서비스가 같은 트리를 읽는다. 테스트 규칙이 화면을 띄우고, onNode로 노드를 찾고, perform으로 동작하고, assert로 검증한다. 각 동작 뒤에는 화면이 안정될 때까지 자동으로 기다린다. 상태를 인자로 받는 화면이면 ViewModel 없이 상태만 넣어 테스트할 수 있다.",
          detail: [
            { h: "테스트의 구성" },
            {
              table: {
                head: ["단계", "API"],
                rows: [
                  ["준비", "`createComposeRule()`, `setContent { }`"],
                  ["찾기", "`onNodeWithText`, `onNodeWithContentDescription`, `onNodeWithTag`, `onAllNodesWithText`"],
                  ["동작", "`performClick`, `performTextInput`, `performScrollTo`, `performScrollToIndex`"],
                  ["검증", "`assertIsDisplayed`, `assertDoesNotExist`, `assertIsEnabled`, `assertTextEquals`"]
                ]
              }
            },
            {
              list: [
                "Activity가 필요하면(문자열 리소스, 화면 전환) `createAndroidComposeRule<MainActivity>()`를 쓴다.",
                "찾은 노드가 없거나 둘 이상이면 실패한다. 여러 개면 `onAllNodes...`로 찾아 `[0]`으로 고른다."
              ]
            },
            { h: "Espresso와 비교" },
            {
              table: {
                head: ["Espresso", "Compose"],
                rows: [
                  ["`onView(withId(R.id.x))`", "`onNodeWithTag(\"x\")`"],
                  ["`onView(withText(\"저장\"))`", "`onNodeWithText(\"저장\")`"],
                  ["`perform(click())`", "`performClick()`"],
                  ["`perform(typeText(\"a\"))`", "`performTextInput(\"a\")`"],
                  ["`check(matches(isDisplayed()))`", "`assertIsDisplayed()`"],
                  ["`check(doesNotExist())`", "`assertDoesNotExist()`"],
                  ["IdlingResource", "대부분 자동. 필요하면 `waitUntil { }`"]
                ]
              }
            },
            { h: "시간과 코루틴" },
            {
              table: {
                head: ["도구", "용도"],
                rows: [
                  ["`waitForIdle()`", "재구성과 애니메이션이 끝날 때까지"],
                  ["`waitUntil(timeout) { 조건 }`", "조건이 참이 될 때까지. 비동기 결과"],
                  ["`mainClock.autoAdvance = false`", "애니메이션 중간 상태 검증"],
                  ["`runOnIdle { }`", "안정된 뒤 UI 스레드에서 값 확인"]
                ]
              }
            },
            {
              list: [
                "Compose 1.11부터 `androidx.compose.ui.test.junit4.v2`의 규칙이 기본이고 이전 것은 지원 중단됐다. v2는 `StandardTestDispatcher`를 쓰므로 시작한 코루틴이 대기열에 들어간다."
              ]
            },
            { h: "찾지 못할 때" },
            {
              list: [
                "`composeRule.onRoot().printToLog(\"TREE\")`로 semantics 트리를 출력해 본다.",
                "버튼 안의 Text는 버튼과 하나로 합쳐진다. 따로 찾으려면 `useUnmergedTree = true`를 준다."
              ]
            },
            { h: "무엇을 어디서 테스트하나" },
            {
              table: {
                head: ["대상", "종류"],
                rows: [
                  ["상태 계산, 오류 처리", "ViewModel 단위 테스트(JVM)"],
                  ["상태별로 보이는 것, 버튼 활성 여부", "Compose UI 테스트"],
                  ["DAO 쿼리", "메모리 DB(`Room.inMemoryDatabaseBuilder`)로 계측 테스트"],
                  ["핵심 흐름 전체", "몇 개만. 느리고 깨지기 쉽다"]
                ]
              }
            },
            { h: "테스트 파일의 머리 부분 읽기" },
            {
              table: {
                head: ["코드", "의미"],
                rows: [
                  ["`@RunWith(AndroidJUnit4::class)`", "Android 환경이 필요한 테스트"],
                  ["`@RunWith(RobolectricTestRunner::class)`", "기기 없이 JVM에서 Android를 흉내 내어 실행"],
                  ["`@HiltAndroidTest` + `HiltAndroidRule(this)`", "테스트에서 Hilt 주입 사용. `hiltRule.inject()`로 채운다"],
                  ["`@get:Rule(order = 0)`", "규칙이 여럿일 때 적용 순서"],
                  ["`@Before`, `@After`", "테스트마다 앞뒤로 실행"],
                  ["`assertThat(x).isEqualTo(y)`", "Truth 라이브러리의 검증 문장"]
                ]
              }
            }
          ],
          java: `// Espresso
onView(withId(R.id.save)).check(matches(not(isEnabled())));
onView(withId(R.id.title)).perform(typeText("제목"));
onView(withId(R.id.save)).perform(click());`,
          kotlin: `// 테스트 대상: 상태를 인자로 받는 화면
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
}`,
          steps: [
            "createComposeRule이 테스트용 화면을 준비",
            "setContent로 상태를 가진 작은 껍데기를 만들어 화면을 띄움",
            "입력 전에는 저장 버튼이 비활성인지 검증",
            "testTag로 입력란을 찾아 글자를 입력",
            "활성화된 버튼을 누르고 콜백이 불렸는지 검증"
          ],
          pitfall: "testTag만 잔뜩 붙이기보다 보이는 글자나 contentDescription으로 찾는다. 사용자가 못 찾는 화면은 테스트도 못 찾게 된다. Compose 1.11부터는 v2 패키지의 createComposeRule이 기본이고 코루틴이 바로 실행되지 않는다. 직접 시작한 코루틴의 결과는 waitForIdle()이나 waitUntil { } 뒤에 확인한다.",
          practice: "화면마다 로딩, 빈 목록, 오류, 정상 네 가지 상태를 인자로 넣어 무엇이 보이는지 검증한다. ViewModel의 로직은 JVM 단위 테스트로 따로 검증한다.",
          fill: `@Composable
fun EditScreen(title: String, onTitleChange: (String) -> Unit, onSave: () -> Unit) {
    Column {
        TextField(title, onTitleChange, Modifier.testTag("title"))
        Button(onClick = onSave, enabled = title.isNotBlank()) { Text("저장") }
    }
}

class EditScreenTest {
    @get:Rule val composeRule = «createComposeRule»()

    @Test
    fun enables_save_after_typing() {
        var saved = false
        composeRule.«setContent» {
            var title by remember { mutableStateOf("") }
            EditScreen(title, { title = it }, { saved = true })
        }

        composeRule.«onNodeWithText»("저장").«assertIsNotEnabled»()
        composeRule.«onNodeWithTag»("title").«performTextInput»("제목")
        composeRule.onNodeWithText("저장").assertIsEnabled().performClick()

        composeRule.runOnIdle { assertTrue(saved) }
    }
}`,
          quiz: [
            {
              q: "Compose 테스트에서 화면의 요소를 찾는 기준은?",
              options: [
                "semantics 트리의 글자, 설명, 태그",
                "XML에 선언한 뷰 ID",
                "Composable 함수의 이름"
              ],
              answer: 0,
              explain: "Compose에는 뷰 ID가 없다. 접근성 서비스가 읽는 것과 같은 semantics 정보로 노드를 찾는다."
            },
            {
              q: "ViewModel 없이 화면만 테스트하기 쉬운 Composable은?",
              options: [
                "상태와 콜백을 인자로 받는 것",
                "안에서 hiltViewModel()을 부르는 것",
                "전역 object에서 상태를 읽는 것"
              ],
              answer: 0,
              explain: "상태를 끌어올린 화면은 원하는 상태를 인자로 넣기만 하면 된다. 호이스팅의 이득이 테스트에서 드러난다."
            }
          ]
        }
      ],
      project: {
        task: "FakePhotoRepository를 주입해 PhotoViewModel의 Loading → Success, Loading → Error 전환을 검증하는 테스트 두 개를 작성하세요.",
        solution: `class PhotoViewModelTest {
    @get:Rule val mainRule = MainDispatcherRule()   // Dispatchers.Main 교체

    @Test
    fun \`성공하면 Success 상태가 된다\`() = runTest {
        val photos = listOf(Photo(1, "a"))
        val viewModel = PhotoViewModel(FakePhotoRepository(photos))

        viewModel.load()
        advanceUntilIdle()

        assertEquals(PhotoUiState.Success(photos), viewModel.uiState.value)
    }

    @Test
    fun \`실패하면 Error 상태가 된다\`() = runTest {
        val viewModel = PhotoViewModel(FakePhotoRepository(fail = true))

        viewModel.load()
        advanceUntilIdle()

        assertTrue(viewModel.uiState.value is PhotoUiState.Error)
    }
}`
      },
      interview: "Fake와 Mock의 차이, runTest의 가상 시간, Dispatcher를 생성자로 주입받아야 하는 이유를 설명하세요."
    }
  ]
});
