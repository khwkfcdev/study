# 21강. Hilt, Room, Retrofit, DataStore, Navigation

> 의존성 주입, 로컬 DB, 네트워크, 설정 저장, 화면 이동과 백그라운드 작업 라이브러리를 Java 시절 방식과 비교합니다.

[목차](../CURRICULUM.md) · [학습실 안내](../README.md)

## 1. Hilt 의존성 주입

**한 줄 요약:** new Repository(new Api(), new Dao())를 손으로 조립하던 코드를 Hilt가 대신한다. 클래스에는 @Inject constructor를 붙이고, 인터페이스와 외부 라이브러리 객체는 @Module로 알려 준다.

~~~text
@HiltViewModel · @Inject constructor · @Module · @Provides · @Binds
~~~

### Java

~~~java
// DI를 사용하지 않을 때 의존성을 수동 연결
PhotoRepository repo = new PhotoRepositoryImpl(api);
PhotoViewModel vm = new PhotoViewModel(repo);
~~~

### Kotlin

~~~kotlin
@HiltAndroidApp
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
}
~~~

### 코드 따라가기

1. @HiltAndroidApp이 앱 수준의 의존성 컨테이너를 생성
2. PhotoViewModel이 PhotoRepository를 요구
3. @Binds를 보고 구현체 PhotoRepositoryImpl을 선택
4. PhotoRepositoryImpl의 생성자에 필요한 PhotoApi는 @Provides 함수가 제공
5. @Singleton이라 PhotoApi는 앱 전체에서 하나만 생성

### 개념 정리

Hilt는 Android 생명주기와 통합된 DI 프레임워크다. @Inject constructor는 해당 클래스 생성 방법을 Dagger/Hilt에 알린다. @HiltViewModel은 Hilt가 관리하는 ViewModel임을 나타낸다. Module의 @Provides는 생성 함수, @Binds는 인터페이스와 구현의 바인딩을 정의한다.

#### Hilt 어노테이션

| 어노테이션 | 붙는 곳 | 역할 |
| --- | --- | --- |
| `@HiltAndroidApp` | Application | 앱 수준 컨테이너를 만든다. 반드시 필요하다 |
| `@AndroidEntryPoint` | Activity, Fragment, Service, View | 주입을 받을 수 있게 한다 |
| `@HiltViewModel` | ViewModel | `hiltViewModel()`이나 `by viewModels()`로 만들 수 있게 한다 |
| `@Inject constructor` | 클래스의 생성자 | 이 생성자로 객체를 만들라고 알린다 |
| `@Inject lateinit var` | Android 클래스의 필드 | 필드로 주입받는다 |
| `@Module`, `@InstallIn` | 클래스나 object | 바인딩 정의를 모으고 어느 컴포넌트에 넣을지 정한다 |
| `@Binds` | abstract 함수 | 인터페이스를 구현체에 연결한다 |
| `@Provides` | 함수 | 객체를 직접 만들어 제공한다 |
| `@Singleton` 등 | 클래스, 제공 함수 | 컴포넌트가 사는 동안 하나만 만든다 |
| `@Qualifier`, `@Named` | 타입 | 같은 타입의 바인딩을 구분한다 |
| `@ApplicationContext` | 매개변수 | 앱 Context를 주입받는다 |

#### 컴포넌트와 스코프

| 컴포넌트 | 수명 | 스코프 어노테이션 |
| --- | --- | --- |
| SingletonComponent | 앱 전체 | `@Singleton` |
| ActivityRetainedComponent | 회전을 넘어 유지되는 Activity | `@ActivityRetainedScoped` |
| ViewModelComponent | ViewModel | `@ViewModelScoped` |
| ActivityComponent | Activity | `@ActivityScoped` |
| FragmentComponent | Fragment | `@FragmentScoped` |

- 스코프를 붙이지 않으면 요청할 때마다 새 객체를 만든다.
- `@Singleton`은 공유해야 하는 것에만 붙인다. DB, Retrofit, 메모리 캐시를 가진 Repository가 해당한다.

#### @Binds와 @Provides

| 항목 | `@Binds` | `@Provides` |
| --- | --- | --- |
| 선언 | abstract 함수(abstract class나 interface 모듈) | 본문이 있는 함수(object 모듈) |
| 쓰는 경우 | 내 인터페이스와 내 구현체. 구현체에 `@Inject constructor`가 있다 | Retrofit, Room, OkHttp처럼 빌더로 만드는 객체 |

#### 알아 둘 것

- 빠진 바인딩은 실행이 아니라 컴파일할 때 오류로 나온다.
- Compose에서는 `hiltViewModel()`로 ViewModel을 얻는다.
- 단위 테스트에는 Hilt가 필요 없다. 생성자에 Fake를 직접 넘긴다. 계측 테스트에서 모듈을 바꿀 때는 `@TestInstallIn`을 쓴다.

### 주의할 점

생명주기 범위 어노테이션은 객체 수명에 영향을 준다. 위 예제는 Hilt 플러그인, Application 설정 및 구현 클래스의 생성자 주입 등이 필요하다.

### Android 실무에서는

Repository 구현, API, DB를 ViewModel에 생성자 주입한다.

### 직접 써 보기

~~~kotlin
____
class App : Application()

____
class MainActivity : ComponentActivity()

____
class PhotoViewModel ____(
    private val repository: PhotoRepository
) : ViewModel()

class PhotoRepositoryImpl @Inject constructor(
    private val api: PhotoApi
) : PhotoRepository

@Module
@InstallIn(SingletonComponent::class)
abstract class RepositoryModule {
    ____
    abstract fun bindRepository(impl: PhotoRepositoryImpl): PhotoRepository
}

@Module
@InstallIn(SingletonComponent::class)
object NetworkModule {
    ____ @Singleton
    fun providePhotoApi(): PhotoApi = Retrofit.Builder()
        .baseUrl("https://example.com/")
        .addConverterFactory(Json.asConverterFactory("application/json".toMediaType()))
        .build()
        .create(PhotoApi::class.java)
}
~~~

<details><summary>빈칸 정답</summary>

1. `@HiltAndroidApp`
2. `@AndroidEntryPoint`
3. `@HiltViewModel`
4. `@Inject constructor`
5. `@Binds`
6. `@Provides`

</details>

### 확인 문제

**문제 1.** @Binds의 대표 용도는?

- 인터페이스와 구현 연결
- SQL 실행
- HTTP 전송

<details><summary>정답과 해설</summary>

**인터페이스와 구현 연결**

추상 메서드 매개변수의 구현체를 반환 인터페이스 타입에 연결한다.

</details>

**문제 2.** Retrofit 인스턴스처럼 생성자에 @Inject를 붙일 수 없는 외부 라이브러리 객체를 제공하는 방법은?

- @Provides 함수
- @Binds 추상 함수
- @Inject 생성자

<details><summary>정답과 해설</summary>

**@Provides 함수**

@Provides는 객체를 만드는 코드를 직접 쓴다. @Binds는 이미 주입 가능한 구현체를 인터페이스에 연결할 때만 쓴다.

</details>

## 2. Room과 Retrofit

**한 줄 요약:** SQLiteOpenHelper와 Cursor, Call.enqueue 콜백이 인터페이스 선언으로 바뀐다. DAO와 API 함수에 suspend나 Flow를 붙이면 스레드 처리까지 라이브러리가 한다.

~~~text
@Entity · @Dao · @Query · @Insert · @GET · @Path · suspend
~~~

### Java

~~~java
// Java Room DAO / Retrofit 인터페이스
@Query("SELECT * FROM PhotoEntity")
LiveData<List<PhotoEntity>> observe();
@GET("photos/{id}")
Call<PhotoDto> getPhoto(@Path("id") int id);
~~~

### Kotlin

~~~kotlin
@Entity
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
}
~~~

### 코드 따라가기

1. Room이 DAO 구현과 쿼리 코드를 생성
2. 변경된 테이블 데이터를 Flow로 관찰
3. Retrofit이 annotated interface 기반 요청 생성
4. Repository에서 DTO/Entity를 Domain Model로 변환

### 개념 정리

Room은 SQLite 저장소의 타입 안전한 접근 계층을 생성한다. Entity는 테이블 행 모델, DAO는 쿼리 계약이다. Retrofit은 HTTP 호출 인터페이스 구현을 제공한다. @GET은 HTTP 메서드와 경로를, @Path는 경로 매개변수 대체를 의미한다. suspend는 라이브러리의 실제 비동기 구현과 연결된다.

#### Room의 구성 요소

| 요소 | 어노테이션 | 내용 |
| --- | --- | --- |
| Entity | `@Entity`, `@PrimaryKey(autoGenerate = true)`, `@ColumnInfo`, `@Ignore`, `@Embedded` | 테이블 하나 |
| DAO | `@Dao`, `@Query`, `@Insert`, `@Update`, `@Delete`, `@Upsert`, `@Transaction` | 쿼리 모음 |
| Database | `@Database(entities = [...], version = 1)` | DAO를 제공하는 진입점 |
| 변환기 | `@TypeConverter` | 날짜, enum, 리스트 같은 타입 변환 |

#### DAO 함수의 선언에 따른 동작

| 선언 | 동작 |
| --- | --- |
| `suspend fun getAll(): List<T>` | 한 번 조회. Room이 백그라운드에서 실행한다 |
| `fun observe(): Flow<List<T>>` | 테이블이 바뀔 때마다 새 결과를 방출한다 |
| `suspend fun insert(item: T): Long` | 넣고 행 ID를 돌려준다 |
| `fun getAll(): List<T>`(suspend 없음) | 부른 스레드에서 실행한다. Main이면 예외가 난다 |

- `@Query`의 SQL은 컴파일할 때 검사된다. 없는 컬럼이나 오타가 빌드 오류로 나온다.
- 스키마를 바꾸면 version을 올리고 Migration을 제공한다.

#### Retrofit 어노테이션

| 어노테이션 | 용도 |
| --- | --- |
| `@GET`, `@POST`, `@PUT`, `@PATCH`, `@DELETE` | HTTP 메서드와 경로 |
| `@Path("id")` | 경로의 `{id}` 자리에 값 넣기 |
| `@Query("page")` | 쿼리 스트링 |
| `@Body` | 요청 본문 |
| `@Header("Authorization")` | 헤더 |
| `@Multipart`와 `@Part` | 파일 업로드 |

#### suspend 함수의 반환 타입과 오류

| 반환 타입 | 응답이 2xx가 아닐 때 | 네트워크 실패 |
| --- | --- | --- |
| `suspend fun get(): T` | HttpException | IOException |
| `suspend fun get(): Response<T>` | 예외 없음. `isSuccessful`이 false | IOException |

- HttpException은 RuntimeException의 하위 타입이다. `catch (e: IOException)`만으로는 잡히지 않으므로 둘 다 처리한다.
- JSON 변환기는 kotlinx.serialization이나 Moshi를 쓴다. kotlinx.serialization은 DTO에 `@Serializable`을 붙인다. Moshi는 Kotlin 클래스에 `@JsonClass(generateAdapter = true)`(코드 생성)나 KotlinJsonAdapterFactory가 필요하다. Gson은 Kotlin의 non-null 타입을 지키지 않아 빠진 필드가 null로 들어간다.
- 공통 헤더, 로그, 토큰 갱신은 OkHttp의 Interceptor와 Authenticator에 둔다.

#### Room 2와 Room 3

| 항목 | Room 2.x | Room 3.x(2026년 7월 정식) |
| --- | --- | --- |
| 패키지와 의존성 | `androidx.room` | `androidx.room3` |
| 코드 생성 | KSP, kapt, Java 어노테이션 프로세서 | KSP만 |
| DAO 함수 | 일반 함수도 가능 | suspend 함수이거나 Flow 같은 관찰 타입을 반환해야 한다 |
| 대상 | Android 중심 | Kotlin Multiplatform |

- Entity, DAO, Database로 나누는 구조와 어노테이션 이름은 같다. suspend와 Flow로만 쓴 DAO는 옮기기 쉽다.

#### 둘을 함께 쓰는 구조

화면은 Room의 Flow만 관찰한다. 새로고침은 Retrofit으로 받아 Room에 저장할 뿐이다. 저장하면 Flow가 새 목록을 방출하므로 화면이 따로 갱신 코드를 갖지 않는다.

### 주의할 점

실제 실행에는 Database, Retrofit 인스턴스, 올바른 converter, Gradle 의존성 등이 필요하다. 네트워크 오류, DB migration을 처리한다.

### Android 실무에서는

서버 사진 정보를 로컬 DB에 저장하고 Room Flow를 UI로 전달해 오프라인에서도 보여준다.

### 직접 써 보기

~~~kotlin
____
data class PhotoEntity(
    ____ val id: Int,
    val name: String
)
____
interface PhotoDao {
    @Query("SELECT * FROM PhotoEntity")
    fun observe(): ____
    @Insert
    ____ fun insert(photo: PhotoEntity)
}
interface PhotoApi {
    @GET("photos/{id}")
    suspend fun getPhoto(____("id") id: Int): PhotoDto
}
~~~

<details><summary>빈칸 정답</summary>

1. `@Entity`
2. `@PrimaryKey`
3. `@Dao`
4. `Flow<List<PhotoEntity>>`
5. `suspend`
6. `@Path`

</details>

### 확인 문제

**문제 1.** Room DAO에서 Flow를 반환하면 어떤 용도에 적합한가?

- 변경 데이터 관찰
- 컴파일 소거 방지
- 네트워크 설정

<details><summary>정답과 해설</summary>

**변경 데이터 관찰**

Room은 관련 테이블 변경에 따른 쿼리 결과를 관찰 가능하게 제공한다.

</details>

**문제 2.** 메인 스레드에서 시작한 코루틴이 Room DAO의 suspend fun insert(...)를 호출하면?

- 백그라운드 스레드에서 실행된다
- 끝날 때까지 메인 스레드가 막힌다
- 예외가 발생한다

<details><summary>정답과 해설</summary>

**백그라운드 스레드에서 실행된다**

Room과 Retrofit의 suspend 함수는 메인 스레드에서 호출해도 안전하게 만들어져 있다. withContext(Dispatchers.IO)로 다시 감쌀 필요가 없다.

</details>

## 3. DataStore로 설정 저장

**한 줄 요약:** SharedPreferences의 대체다. 읽기는 Flow, 쓰기는 suspend 함수라서 메인 스레드를 막지 않고 값이 바뀌면 화면이 자동으로 갱신된다.

~~~text
preferencesDataStore(name) · booleanPreferencesKey · edit { } · data: Flow<Preferences>
~~~

### Java

~~~java
// 예전 설정 저장 방식
SharedPreferences prefs = context.getSharedPreferences(
    "settings", Context.MODE_PRIVATE);
prefs.edit().putBoolean("dark", true).apply();
~~~

### Kotlin

~~~kotlin
// 파일 최상위에 한 번만 선언
val Context.dataStore by preferencesDataStore(name = "settings")

class SettingsRepository(private val context: Context) {
    private val darkKey = booleanPreferencesKey("dark")

    val isDark: Flow<Boolean> = context.dataStore.data
        .map { prefs -> prefs[darkKey] ?: false }     // 값이 없으면 기본값

    suspend fun setDark(enabled: Boolean) {
        context.dataStore.edit { prefs -> prefs[darkKey] = enabled }
    }
}
~~~

### 코드 따라가기

1. Context.dataStore 위임이 앱 전체에서 하나의 DataStore를 제공
2. 키 객체가 이름과 타입(Boolean)을 함께 가짐
3. edit가 변경을 디스크에 원자적으로 기록
4. data Flow가 새 값을 내보내고 map이 Boolean으로 변환

### 개념 정리

DataStore는 키-값 설정을 파일에 비동기로 저장한다. SharedPreferences의 apply()가 감추던 디스크 I/O와 오류를 코루틴과 Flow로 드러낸다. preferencesDataStore는 Context의 확장 프로퍼티로 선언하는 위임이며 앱 전체에서 하나만 만든다. edit 블록은 트랜잭션처럼 동작해 블록 안의 변경이 한 번에 반영된다. 읽을 때는 data Flow를 map으로 원하는 값으로 바꾼다.

#### 저장 수단 고르기

| 데이터 | 수단 |
| --- | --- |
| 설정 값 몇 개(테마, 플래그, 마지막 탭) | Preferences DataStore |
| 타입이 정해진 설정 객체 | Proto DataStore |
| 목록, 관계, 검색이 필요한 데이터 | Room |
| 이미지 같은 파일 | 파일로 저장하고 경로만 DB에 |

#### SharedPreferences와 비교

| 항목 | SharedPreferences | DataStore |
| --- | --- | --- |
| 읽기 | 동기. 처음 읽을 때 Main 스레드를 막을 수 있다 | Flow |
| 쓰기 | `apply()`는 실패를 알 수 없고 `commit()`은 스레드를 막는다 | suspend 함수 `edit { }`. 실패하면 예외 |
| 변경 감지 | 리스너를 등록 | Flow가 새 값을 방출 |
| 키 | 문자열. 타입은 호출할 때마다 맞춰야 한다 | 타입이 있는 키 객체 |

#### 키 종류

`booleanPreferencesKey`, `intPreferencesKey`, `longPreferencesKey`, `floatPreferencesKey`, `doublePreferencesKey`, `stringPreferencesKey`, `stringSetPreferencesKey`.

#### 쓰는 방법

| 하려는 일 | 코드 |
| --- | --- |
| 계속 관찰 | `dataStore.data.map { it[KEY] ?: 기본값 }` |
| 한 번만 읽기 | `dataStore.data.first()[KEY]` |
| 쓰기 | `dataStore.edit { it[KEY] = 값 }` |
| 지우기 | `dataStore.edit { it.remove(KEY) }` |
| 읽기 오류 처리 | `.catch { if (it is IOException) emit(emptyPreferences()) else throw it }` |

- 인스턴스는 파일 하나당 하나만 만든다. 최상위 확장 프로퍼티로 선언하거나 Hilt의 `@Singleton`으로 제공한다.
- 여러 키는 설정 객체 하나로 묶어 내보낸다: `data.map { Settings(dark = it[DARK] ?: false, lang = it[LANG] ?: "ko") }`
- 값을 동기로 얻으려고 `runBlocking`을 쓰지 않는다. 필요한 값은 화면 상태로 흘려보낸다.

### 주의할 점

같은 파일 이름으로 DataStore를 두 번 만들면 예외가 난다. 최상위 확장 프로퍼티 하나로만 접근한다. 관계형 데이터나 큰 목록은 Room에 저장한다. 읽기 중 발생하는 IOException은 data Flow에 catch를 붙여 처리한다.

### Android 실무에서는

테마, 온보딩 완료 여부, 마지막으로 선택한 탭 같은 작은 설정에 쓴다. 기존 SharedPreferences 값은 SharedPreferencesMigration으로 옮길 수 있다.

### 직접 써 보기

~~~kotlin
val Context.dataStore by ____(name = "settings")

class SettingsRepository(private val context: Context) {
    private val darkKey = ____("dark")

    val isDark: Flow<Boolean> = context.dataStore.____
        .map { prefs -> prefs[darkKey] ?: false }

    suspend fun setDark(enabled: Boolean) {
        context.dataStore.____ { prefs -> prefs[darkKey] = enabled }
    }
}
~~~

<details><summary>빈칸 정답</summary>

1. `preferencesDataStore`
2. `booleanPreferencesKey`
3. `data`
4. `edit`

</details>

### 확인 문제

**문제 1.** DataStore 설정 값을 읽는 대표 API는?

- data Flow
- GET annotation
- remember

<details><summary>정답과 해설</summary>

**data Flow**

DataStore의 data Flow를 통해 현재 데이터를 관찰한다.

</details>

**문제 2.** SharedPreferences와 비교한 DataStore의 차이는?

- 읽기는 Flow, 쓰기는 suspend다
- 읽기와 쓰기 모두 동기 API다
- 관계형 쿼리를 지원한다

<details><summary>정답과 해설</summary>

**읽기는 Flow, 쓰기는 suspend다**

디스크 I/O가 코루틴으로 드러나 메인 스레드를 막지 않고, 값이 바뀌면 Flow가 새 값을 내보낸다.

</details>

## 4. Navigation과 WorkManager (심화)

**한 줄 요약:** startActivity와 Intent extra는 NavHost의 route로, 앱이 꺼져도 끝내야 하는 작업(업로드, 동기화)은 Service 대신 WorkManager로 옮긴다.

~~~text
NavHost(navController, startDestination) · composable<Route> { } · navController.navigate(Detail(id)) · CoroutineWorker · OneTimeWorkRequestBuilder · Constraints
~~~

### Java

~~~java
// 화면 이동
Intent intent = new Intent(this, PhotoDetailActivity.class);
intent.putExtra("id", id);
startActivity(intent);
long id = getIntent().getLongExtra("id", -1);   // 키 문자열과 타입을 양쪽에서 맞춰야 함

// 백그라운드 작업
startService(new Intent(this, UploadService.class));   // 프로세스가 죽으면 작업이 사라짐
~~~

### Kotlin

~~~kotlin
// Navigation (2.8+ 타입 안전 route)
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
}
~~~

### 코드 따라가기

1. NavHost가 route 타입과 화면을 연결
2. navigate(PhotoDetail(id))가 인자를 담아 백스택에 추가
3. toRoute()가 인자를 타입 그대로 복원
4. enqueue된 작업 요청은 DB에 저장되어 프로세스가 종료돼도 유지
5. 네트워크가 연결되면 doWork가 실행되고 IOException이면 재시도를 예약

### 개념 정리

Navigation Compose는 화면 목적지를 그래프로 선언하고 NavController가 백스택을 관리한다. Navigation 2.8부터는 @Serializable 클래스와 객체를 route로 써서 인자를 타입 그대로 넘긴다. WorkManager는 지금 당장은 아니어도 반드시 실행돼야 하는 작업을 위한 API다. 작업 요청을 DB에 저장하므로 앱 프로세스가 죽거나 기기가 재부팅돼도 조건(네트워크 연결, 충전 중)이 맞으면 실행하고, 실패하면 백오프 정책에 따라 재시도한다.

#### Navigation Compose의 요소

| 요소 | 역할 |
| --- | --- |
| `rememberNavController()` | 백스택을 관리하는 객체 |
| `NavHost(navController, startDestination)` | 목적지 그래프를 정의하고 현재 화면을 보여 준다 |
| `composable<Route> { }` | 목적지 하나를 등록한다 |
| `navigation<Graph>(startDestination) { }` | 목적지 묶음(로그인 흐름 등) |
| `navController.navigate(route)` | 이동 |
| `popBackStack()`, `navigateUp()` | 뒤로 |
| `entry.toRoute<T>()`, `savedStateHandle.toRoute<T>()` | 인자 읽기. ViewModel에서도 된다 |

- 이동 옵션은 람다로 준다: `navigate(Home) { popUpTo(Login) { inclusive = true }; launchSingleTop = true }`
- 화면 Composable은 NavController를 받지 않는다. `onBack: () -> Unit`, `onItemClick: (Long) -> Unit` 같은 콜백만 받는다. 그래야 미리보기와 테스트가 된다.

#### Navigation 2와 Navigation 3

위 내용은 Navigation 2(NavHost)다. 2025년 11월에 Compose 전용으로 새로 만든 Navigation 3이 정식으로 나왔고, 공식 문서는 Navigation Compose 사용자에게 이전을 권한다. 가장 큰 차이는 백스택을 개발자가 직접 가진 리스트로 다룬다는 점이다.

| 항목 | Navigation 2 | Navigation 3 |
| --- | --- | --- |
| 백스택 | NavController 안에 있다 | `rememberNavBackStack(Home)`으로 만든 리스트 |
| 이동 | `navController.navigate(Detail(1))` | `backStack.add(Detail(1))` |
| 뒤로 | `popBackStack()` | `backStack.removeLastOrNull()` |
| 화면 연결 | `NavHost { composable<Detail> { } }` | `NavDisplay(entryProvider = entryProvider { entry<Detail> { } })` |
| 목적지 선언 | `@Serializable` 클래스 | `@Serializable` 클래스에 `NavKey` 구현 |

~~~kotlin
@Serializable data object Home : NavKey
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
}
~~~

- 새 Compose 앱이면 Navigation 3부터 검토한다. 기존 코드와 Fragment 앱에서는 Navigation 2를 계속 만나게 된다.
- 두 버전 모두 `@Serializable`을 쓰려면 Kotlin serialization Gradle 플러그인이 필요하다.

#### 백그라운드 작업 수단 고르기

| 요구 | 수단 |
| --- | --- |
| 화면이 떠 있는 동안만 | 코루틴(`viewModelScope`) |
| 앱이 꺼져도 반드시. 조금 늦어도 된다 | WorkManager |
| 사용자가 알고 있는 진행 중 작업(음악 재생, 길 안내) | Foreground Service |
| 정확한 시각에 실행 | AlarmManager |
| 서버가 시작시키는 작업 | FCM |

#### WorkManager의 요소

| 요소 | 내용 |
| --- | --- |
| `CoroutineWorker.doWork()` | 작업 본문. `Result.success()`, `Result.retry()`, `Result.failure()` 중 하나를 돌려준다 |
| `OneTimeWorkRequestBuilder<W>()` | 한 번 실행 |
| `PeriodicWorkRequestBuilder<W>(15, TimeUnit.MINUTES)` | 주기 실행. 최소 15분 |
| `Constraints` | 네트워크 연결, 충전 중, 배터리 충분 등의 조건 |
| `setInputData(workDataOf("id" to 1L))` | 입력. 작은 값만(약 10KB 한도) |
| `enqueueUniqueWork(이름, ExistingWorkPolicy.KEEP, 요청)` | 같은 작업의 중복 등록 방지 |
| `getWorkInfoByIdFlow(id)` | 진행 상태 관찰 |
| `beginWith(a).then(b).enqueue()` | 순서대로 실행 |

- Worker에 Repository를 주입하려면 `@HiltWorker`와 `@AssistedInject`를 쓴다.

### 주의할 점

NavController를 하위 Composable이나 ViewModel에 넘기지 않는다. 화면은 onPhotoClick 같은 콜백만 받고 이동은 NavHost가 있는 곳에서 한다. route 인자로 큰 객체를 넘기지 말고 ID만 넘긴 뒤 목적지에서 다시 조회한다. WorkManager는 정확한 시각 실행을 보장하지 않는다(정시 알림은 AlarmManager).

### Android 실무에서는

사진 업로드, 로그 전송, 주기적 동기화는 WorkManager로, 사용자가 화면에서 기다리는 요청은 viewModelScope의 코루틴으로 처리한다.

### 직접 써 보기

~~~kotlin
____ object PhotoList
@Serializable data class PhotoDetail(val id: Long)

@Composable
fun AppNavHost(navController: NavHostController = rememberNavController()) {
    ____(navController, startDestination = PhotoList) {
        composable<PhotoList> {
            PhotoListScreen(onPhotoClick = { id -> navController.____(PhotoDetail(id)) })
        }
        composable<PhotoDetail> { entry ->
            val route: PhotoDetail = entry.____()
            PhotoDetailScreen(photoId = route.id, onBack = { navController.popBackStack() })
        }
    }
}

class UploadWorker(context: Context, params: WorkerParameters) :
    ____(context, params) {
    override suspend fun doWork(): Result = try {
        upload(inputData.getLong("photoId", -1))
        Result.success()
    } catch (e: IOException) {
        Result.____()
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
}
~~~

<details><summary>빈칸 정답</summary>

1. `@Serializable`
2. `NavHost`
3. `navigate`
4. `toRoute`
5. `CoroutineWorker`
6. `retry`

</details>

### 확인 문제

**문제 1.** 사용자가 앱을 닫아도 완료돼야 하는 사진 업로드에 맞는 것은?

- WorkManager
- viewModelScope.launch
- GlobalScope.launch

<details><summary>정답과 해설</summary>

**WorkManager**

코루틴은 프로세스가 죽으면 함께 사라진다. WorkManager는 요청을 저장해 두고 조건이 맞을 때 다시 실행한다.

</details>

**문제 2.** Navigation으로 상세 화면에 데이터를 넘길 때 권장되는 방식은?

- ID만 넘기고 목적지에서 다시 조회한다
- 객체 전체를 route 인자로 넘긴다
- 전역 변수에 저장해 둔다

<details><summary>정답과 해설</summary>

**ID만 넘기고 목적지에서 다시 조회한다**

route 인자는 작은 식별자용이다. 데이터의 원본은 Repository에 두고 목적지 ViewModel이 ID로 읽는다.

</details>

## 종합 실습

설정 저장, 사진 DB, 서버 API의 역할을 구분하고 Repository에 필요한 의존성을 설계하세요.

<details><summary>예시 답안</summary>

~~~kotlin
// 역할: Retrofit = 서버, Room = 로컬 DB(화면이 보는 유일한 원본), DataStore = 설정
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
}
~~~

</details>

## 면접에서 설명해 보기

Room vs DataStore, Retrofit의 역할, Hilt 생성자 주입 방법을 비교하세요.

---

> fun main이 있는 예제는 Kotlin Playground에서 그대로 실행할 수 있습니다. Android 예제는 발췌 코드이며 Gradle 의존성과 import가 필요합니다.
