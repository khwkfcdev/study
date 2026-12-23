# 19강. 프로젝트 설정과 JSON

> Android 프로젝트의 Gradle 설정을 읽고 고치는 방법과, 서버 JSON을 Kotlin 객체로 바꾸는 kotlinx.serialization을 다룹니다.

[목차](../CURRICULUM.md) · [학습실 안내](../README.md)

## 1. Gradle 설정: 플러그인, 버전 카탈로그, KSP

**한 줄 요약:** Compose, Hilt, Room은 라이브러리 추가만으로 동작하지 않고 Gradle 플러그인이 함께 필요하다. 버전은 libs.versions.toml 한 곳에 모으고, 코드 생성은 kapt 대신 KSP를 쓴다.

~~~text
plugins { alias(libs.plugins.ksp) } · implementation(libs.xxx) · ksp(libs.xxx) · testImplementation · libs.versions.toml
~~~

### Java

~~~java
// 예전 Java 프로젝트의 build.gradle (Groovy)
apply plugin: 'com.android.application'

android {
    compileSdkVersion 30
    defaultConfig { minSdkVersion 21 }
}
dependencies {
    implementation 'androidx.room:room-runtime:2.3.0'      // 버전을 줄마다 직접 적음
    annotationProcessor 'androidx.room:room-compiler:2.3.0'
}
~~~

### Kotlin

~~~kotlin
// gradle/libs.versions.toml에 이름과 버전을 정의해 두고 libs.xxx로 쓴다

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
}
~~~

### 코드 따라가기

1. plugins 블록이 컴파일 과정을 바꿀 플러그인을 적용
2. libs.xxx는 libs.versions.toml에 정의한 이름을 가리킴
3. android 블록이 SDK 버전과 앱 ID를 정함
4. implementation은 라이브러리를, ksp는 코드 생성기를 추가
5. BOM이 Compose 라이브러리들의 버전을 서로 맞는 조합으로 고정

### 개념 정리

Android 빌드는 플러그인이 하는 일과 의존성이 하는 일로 나뉜다. 플러그인은 컴파일 과정 자체를 바꾼다. Compose 컴파일러 플러그인은 @Composable 함수를 변환하고, KSP는 어노테이션을 읽어 Room과 Hilt의 구현 코드를 만든다. 의존성은 컴파일하고 실행할 때 쓸 라이브러리다. 라이브러리만 추가하고 플러그인이나 ksp 줄을 빠뜨리면 구현체를 찾지 못하는 오류가 난다. 버전 카탈로그는 버전과 좌표를 파일 하나에 모아 여러 모듈이 같은 버전을 쓰게 한다.

#### 자주 쓰는 플러그인

| 플러그인 | 하는 일 | 필요한 때 |
| --- | --- | --- |
| `com.android.application` | 앱 모듈을 빌드한다 | 앱 모듈 |
| `com.android.library` | 라이브러리 모듈을 빌드한다 | 나눈 모듈 |
| `org.jetbrains.kotlin.android` | Kotlin 컴파일 | AGP 8까지. AGP 9부터는 내장이라 제거한다 |
| `org.jetbrains.kotlin.plugin.compose` | @Composable 함수 변환 | Compose를 쓸 때(Kotlin 2.0부터) |
| `org.jetbrains.kotlin.plugin.serialization` | @Serializable 변환 코드 생성 | JSON, Navigation route |
| `com.google.devtools.ksp` | 어노테이션 기반 코드 생성 | Room, Hilt, Moshi |
| `com.google.dagger.hilt.android` | Hilt 컴포넌트 연결 | Hilt를 쓸 때 |

- AGP 9에서 `org.jetbrains.kotlin.android`를 그대로 적용하면 빌드가 실패한다. 인터넷 예제의 상당수가 AGP 8 기준이라 이 줄이 남아 있다.
- Compose 컴파일러와 serialization 플러그인의 버전은 Kotlin 버전과 같다.

#### 의존성 설정의 종류

| 설정 | 의미 |
| --- | --- |
| `implementation` | 이 모듈에서만 쓴다. 기본 선택 |
| `api` | 이 모듈을 쓰는 다른 모듈에도 노출한다 |
| `ksp` | 코드 생성기. 앱에는 들어가지 않는다 |
| `testImplementation` | JVM 단위 테스트용 |
| `androidTestImplementation` | 기기에서 도는 계측 테스트용 |
| `debugImplementation` | 디버그 빌드에만 포함 |
| `platform(...)` | BOM. 여러 라이브러리의 버전을 한 번에 맞춘다 |

#### 버전 카탈로그

`gradle/libs.versions.toml` 파일에 적는다. 이름의 `-`는 코드에서 `.`으로 바뀐다(`room-runtime` → `libs.room.runtime`).

| 구역 | 내용 | 예 |
| --- | --- | --- |
| `[versions]` | 버전 이름과 값 | `kotlin = "2.4.21"` |
| `[libraries]` | 라이브러리 좌표 | `junit = { module = "junit:junit", version.ref = "junit" }` |
| `[plugins]` | 플러그인 ID | `ksp = { id = "com.google.devtools.ksp", version.ref = "ksp" }` |
| `[bundles]` | 함께 쓰는 라이브러리 묶음 | `compose = ["ui", "material3"]` |

#### SDK 버전 세 가지

| 설정 | 의미 |
| --- | --- |
| `minSdk` | 설치할 수 있는 가장 낮은 Android 버전 |
| `targetSdk` | 동작을 맞춰 검증한 버전. 올리면 새 제한이 적용된다 |
| `compileSdk` | 컴파일할 때 쓸 수 있는 API의 버전. 실행 동작은 바꾸지 않는다 |

#### kapt와 KSP

| 항목 | kapt | KSP |
| --- | --- | --- |
| 방식 | Java 스텁을 만든 뒤 Java 프로세서 실행 | Kotlin 코드를 직접 읽는다 |
| 속도 | 느리다 | 빠르다 |
| 상태 | AGP 9의 내장 Kotlin과 함께 쓸 수 없다. KSP로 옮긴다 | 권장 |

#### 오류 메시지로 원인 찾기

| 증상 | 먼저 볼 곳 |
| --- | --- |
| 구현 클래스(`..._Impl`)를 찾을 수 없다 | `ksp(room-compiler)` 줄 |
| Unresolved reference: libs.xxx | toml의 이름, `-`와 `.`의 변환 |
| Serializer for class is not found | serialization 플러그인 |
| plugin is no longer required | AGP 9에 남아 있는 kotlin-android 플러그인 |

#### 릴리스 빌드와 R8

R8은 릴리스 빌드에서 쓰지 않는 코드와 리소스를 지우고, 이름을 짧게 바꾼다. AGP 9.2까지는 아래처럼 켠다.

~~~kotlin
buildTypes {
    release {
        isMinifyEnabled = true
        isShrinkResources = true
        proguardFiles(
            getDefaultProguardFile("proguard-android-optimize.txt"),
            "proguard-rules.pro"          // 남길 코드를 적는 파일
        )
    }
}
~~~

- 디버그에서는 되는데 릴리스에서만 깨지면 R8부터 의심한다. 리플렉션으로 찾는 클래스가 지워지거나 이름이 바뀐 경우가 많다.
- Gson으로 읽는 클래스처럼 이름이 필요한 것은 `-keep` 규칙으로 남긴다. kotlinx.serialization, Room, Hilt는 필요한 규칙을 라이브러리가 함께 제공한다.
- `proguard-android.txt`는 AGP 9부터 지원하지 않는다. `-optimize`가 붙은 파일을 쓴다.
- 출시한 앱의 오류 로그는 이름이 바뀌어 있다. 빌드할 때 나온 `mapping.txt`가 있어야 원래 이름으로 되돌릴 수 있다.

### 주의할 점

ksp(...) 줄을 빠뜨리면 컴파일은 되는데 실행 중 Room 구현 클래스를 찾지 못하거나 Hilt 컴포넌트가 만들어지지 않는다. Kotlin과 KSP, Compose 컴파일러 플러그인은 버전이 서로 맞아야 한다. Kotlin을 올릴 때 함께 확인한다.

### Android 실무에서는

새 프로젝트는 Android Studio 템플릿이 만든 설정에서 시작하고, 라이브러리를 추가할 때 카탈로그에 먼저 등록한다. 기존 프로젝트라면 plugins 블록과 카탈로그부터 읽으면 무엇을 쓰는 프로젝트인지 바로 보인다.

### 직접 써 보기

~~~kotlin
plugins {
    alias(libs.plugins.android.application)
    alias(libs.plugins.____)
    alias(libs.plugins.kotlin.serialization)
    alias(libs.plugins.____)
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
    ____(libs.androidx.room.runtime)
    ____(libs.androidx.room.compiler)
    implementation(libs.hilt.android)
    ksp(libs.hilt.compiler)
    ____(libs.junit)
    debugImplementation(libs.androidx.compose.ui.tooling)
}
~~~

<details><summary>빈칸 정답</summary>

1. `compose.compiler`
2. `ksp`
3. `implementation`
4. `ksp`
5. `testImplementation`

</details>

### 확인 문제

**문제 1.** Room 라이브러리는 추가했는데 DAO 구현이 만들어지지 않는다. 빠뜨렸을 가능성이 큰 것은?

- ksp(room-compiler) 줄
- buildFeatures의 compose = true
- testImplementation 줄

<details><summary>정답과 해설</summary>

**ksp(room-compiler) 줄**

DAO의 구현 코드는 KSP가 room-compiler를 실행해 만든다. runtime만 있으면 인터페이스만 있고 구현이 없다.

</details>

**문제 2.** implementation과 plugins의 차이로 맞는 것은?

- 플러그인은 컴파일 과정을 바꾸고, implementation은 라이브러리를 더한다
- 플러그인은 테스트에만, implementation은 앱에만 적용된다
- 둘은 같은 일을 하고 적는 위치만 다르다

<details><summary>정답과 해설</summary>

**플러그인은 컴파일 과정을 바꾸고, implementation은 라이브러리를 더한다**

Compose나 serialization처럼 코드를 변환해야 하는 기능은 라이브러리와 플러그인이 둘 다 필요하다.

</details>

## 2. kotlinx.serialization으로 JSON 다루기

**한 줄 요약:** Gson의 자리를 @Serializable data class가 대신한다. 필드가 없으면 기본값을 쓰고, 기본값도 없으면 조용히 null을 넣는 대신 예외를 던진다.

~~~text
@Serializable · @SerialName("user_id") · Json { ignoreUnknownKeys = true } · decodeFromString<T>() · encodeToString()
~~~

### Java

~~~java
// Gson
class User {
    @SerializedName("user_id") long id;
    String name;
    String nickname;
    List<String> tags = new ArrayList<>();
}
User user = new Gson().fromJson(text, User.class);
// name이 JSON에 없어도 오류 없이 null이 들어간다.
String out = new Gson().toJson(user);
~~~

### Kotlin

~~~kotlin
import kotlinx.serialization.SerialName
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
}
~~~

<details><summary>실행 결과</summary>

~~~text
User(id=7, name=Kim, nickname=null, tags=[])
{"user_id":7,"name":"Kim"}
name이 없어 실패
~~~

</details>

### 코드 따라가기

1. 컴파일러 플러그인이 @Serializable 클래스의 변환 코드를 생성
2. @SerialName이 JSON의 user_id를 id 프로퍼티에 연결
3. 모르는 필드 grade는 ignoreUnknownKeys 덕분에 무시
4. nickname과 tags는 JSON에 없으므로 기본값을 사용
5. 필수 필드 name이 없는 JSON은 SerializationException으로 실패

### 개념 정리

Gson은 리플렉션으로 객체를 만들기 때문에 Kotlin의 규칙을 모른다. non-null 필드가 JSON에 없으면 null이 들어가고 기본값도 무시된다. kotlinx.serialization은 컴파일러 플러그인이 클래스마다 변환 코드를 만들어 생성자를 정상적으로 호출한다. 그래서 non-null과 기본값이 지켜지고, 잘못된 응답은 받는 자리에서 바로 드러난다.

#### 어노테이션

| 어노테이션 | 역할 |
| --- | --- |
| `@Serializable` | 변환 대상 클래스 표시. 필수 |
| `@SerialName("user_id")` | JSON의 필드 이름이나 enum 값, sealed 하위 타입의 이름 지정 |
| `@Transient` | 변환에서 제외. 기본값이 있어야 한다(kotlinx.serialization의 것을 import) |
| `@EncodeDefault` | 기본값과 같아도 항상 출력 |

#### Json 설정

| 옵션 | 기본값 | 켜면 |
| --- | --- | --- |
| `ignoreUnknownKeys` | false | 클래스에 없는 필드를 무시 |
| `encodeDefaults` | false | 기본값과 같은 프로퍼티도 출력 |
| `explicitNulls` | true | (끄면) null 필드를 생략하고, 없는 nullable 필드를 null로 읽음 |
| `coerceInputValues` | false | 모르는 enum 값이나 non-null 자리의 null을 기본값으로 |
| `prettyPrint` | false | 들여쓰기해서 출력 |

- 인스턴스를 만드는 비용이 있으므로 호출할 때마다 `Json { }`을 만들지 않고 하나를 공유한다.

#### 필드가 없거나 null일 때

| 선언 | JSON에 없음 | JSON이 null |
| --- | --- | --- |
| `val a: String` | 예외 | 예외 |
| `val a: String = "x"` | "x" | 예외. `coerceInputValues`면 "x" |
| `val a: String?` | 예외. `explicitNulls = false`면 null | null |
| `val a: String? = null` | null | null |

- nullable이라고 해서 자동으로 선택 필드가 되지 않는다. 없을 수 있는 필드에는 기본값을 준다.

#### 변환할 수 있는 타입

- 기본 타입, String, enum, List, Set, Map, Pair, nullable, 그리고 `@Serializable`이 붙은 클래스와 object.
- sealed 타입은 어느 하위 타입인지를 `type` 필드로 구분한다.
- 날짜처럼 어노테이션을 붙일 수 없는 타입은 `KSerializer<T>`를 직접 만들어 `@Serializable(with = ...)`로 지정한다.

#### 라이브러리 비교

| 항목 | Gson | Moshi | kotlinx.serialization |
| --- | --- | --- | --- |
| 방식 | 리플렉션 | 코드 생성 또는 리플렉션 | 컴파일러 플러그인 |
| non-null 지킴 | 아니다 | 그렇다 | 그렇다 |
| 기본값 지킴 | 아니다 | 그렇다 | 그렇다 |
| 제네릭 | TypeToken | Types | `decodeFromString<List<User>>` |

### 주의할 점

ignoreUnknownKeys의 기본값은 false다. 켜지 않으면 서버가 필드를 하나 추가하는 순간 앱의 파싱이 실패한다. 반대로 서버가 뺄 수 있는 필드에는 기본값을 준다. Gradle에 serialization 플러그인을 추가하지 않으면 실행 중 serializer를 찾지 못한다는 예외가 난다.

### Android 실무에서는

Retrofit에는 converter-kotlinx-serialization을 붙이고, Navigation의 route도 @Serializable로 선언한다. Json 인스턴스는 앱에서 하나를 만들어 Hilt로 공유한다.

### 직접 써 보기

~~~kotlin
import kotlinx.serialization.SerialName
import kotlinx.serialization.Serializable
import kotlinx.serialization.SerializationException
import kotlinx.serialization.json.Json

____
data class User(
    ____("user_id") val id: Long,
    val name: String,
    val nickname: String? = null,
    val tags: List<String> = emptyList()
)

val json = Json { ____ = true }

fun main() {
    val text = """{"user_id": 7, "name": "Kim", "grade": "A"}"""
    val user = json.____<User>(text)
    println(user)
    println(json.____(user))
    try {
        json.decodeFromString<User>("""{"user_id": 8}""")
    } catch (e: SerializationException) {
        println("name이 없어 실패")
    }
}
~~~

<details><summary>빈칸 정답</summary>

1. `@Serializable`
2. `@SerialName`
3. `ignoreUnknownKeys`
4. `decodeFromString`
5. `encodeToString`

</details>

### 확인 문제

**문제 1.** Json 기본 설정에서 클래스에 없는 필드가 JSON에 있으면?

- 예외가 발생한다
- 무시하고 계속 읽는다
- null로 채워진다

<details><summary>정답과 해설</summary>

**예외가 발생한다**

기본값은 엄격한 모드다. 서버 응답을 읽을 때는 Json { ignoreUnknownKeys = true }로 만든다.

</details>

**문제 2.** val name: String 필드가 JSON에 없을 때 Gson과 kotlinx.serialization의 차이는?

- Gson은 null을 넣고, serialization은 예외를 던진다
- Gson은 예외를 던지고, serialization은 null을 넣는다
- 둘 다 빈 문자열을 넣는다

<details><summary>정답과 해설</summary>

**Gson은 null을 넣고, serialization은 예외를 던진다**

Gson은 생성자를 거치지 않고 필드를 채워 non-null 타입에도 null이 들어간다. 문제가 한참 뒤에 NPE로 나타난다.

</details>

**문제 3.** 출력은?

~~~kotlin
@Serializable
data class P(val a: Int, val b: Int = 0)

fun main() {
    println(Json.encodeToString(P(1)))
}
~~~

- {"a":1}
- {"a":1,"b":0}
- P(a=1, b=0)

<details><summary>정답과 해설</summary>

**{"a":1}**

기본값과 같은 프로퍼티는 출력에서 빠진다. 항상 넣으려면 Json { encodeDefaults = true }를 쓴다.

</details>

## 종합 실습

서버가 주는 사용자 목록 JSON을 읽어 활성 사용자의 이름만 출력하세요. 응답에는 앱이 모르는 필드가 있고, nickname은 없을 수 있습니다.

<details><summary>예시 답안</summary>

~~~kotlin
import kotlinx.serialization.SerialName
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
}
~~~

</details>

## 면접에서 설명해 보기

KSP와 kapt의 차이, 버전 카탈로그를 쓰는 이유, Gson 대신 kotlinx.serialization을 고르는 이유를 설명하세요.

---

> fun main이 있는 예제는 Kotlin Playground에서 그대로 실행할 수 있습니다. Android 예제는 발췌 코드이며 Gradle 의존성과 import가 필요합니다.
