# 19강. Hilt, Room, Retrofit, DataStore

> Android에서 의존성, 저장소, 네트워크의 연결을 학습합니다.

[목차](../CURRICULUM.md) · [학습실 안내](../README.md)

## 1. Hilt 의존성 주입

### 문법 해부

~~~kotlin
@HiltViewModel · @Inject constructor · @Module · @Provides · @Binds
~~~

### 왜 그렇게 동작할까?

Hilt는 Android 생명주기와 통합된 DI 프레임워크다. @Inject constructor는 해당 클래스 생성 방법을 Dagger/Hilt에 알린다. @HiltViewModel은 Hilt가 관리하는 ViewModel임을 나타낸다. Module의 @Provides는 생성 함수, @Binds는 인터페이스와 구현의 바인딩을 정의한다.

### Kotlin 예제

~~~kotlin
@HiltViewModel
class PhotoViewModel @Inject constructor(
    private val repository: PhotoRepository
) : ViewModel()
@Module
@InstallIn(SingletonComponent::class)
abstract class RepositoryModule {
    @Binds
    abstract fun bind(impl: PhotoRepositoryImpl): PhotoRepository
}
~~~

### Java 비교 (개념 또는 실무 대응 예시)

~~~java
// DI를 사용하지 않을 때 의존성을 수동 연결
PhotoRepository repo = new PhotoRepositoryImpl(api);
PhotoViewModel vm = new PhotoViewModel(repo);
~~~

### 실행 순서와 내부 동작

1. Hilt가 생성자 의존성 그래프를 분석
2. 인터페이스 바인딩으로 구현 결정
3. 필요한 범위에서 객체 생성
4. ViewModel에 생성자 주입

<details>
<summary>코드 속 기호와 키워드 (7개)</summary>

- **val**: 읽기 전용 변수 선언. 초기화한 참조를 재대입할 수 없다.
  ~~~kotlin
  val n = 10
  ~~~

- **:**: 변수·매개변수·반환 타입을 명시하거나 상위 타입과 타입 상한을 지정한다.
  ~~~kotlin
  val n: Int = 10
  ~~~

- **()**: 함수 호출 인자 목록·매개변수 목록 또는 연산 그룹을 표현한다.
  ~~~kotlin
  println(10)
  ~~~

- **{}**: 블록, 람다, 클래스 본문 등의 범위를 표시한다. 모든 블록이 마지막 표현식을 반환하는 것은 아니다.
  ~~~kotlin
  if (ok) { 1 } else { 0 }
  ~~~

- **fun**: 함수를 선언한다. 매개변수 이름과 타입, 반환 타입을 지정할 수 있다.
  ~~~kotlin
  fun sum(a: Int): Int = a + 1
  ~~~

- **::**: 함수·프로퍼티·클래스 참조 문법이다. 클래스 리터럴 T::class는 KClass를 제공한다.
  ~~~kotlin
  list.map(::twice)
  ~~~

- **@Annotation**: 컴파일러 또는 프레임워크가 이용하는 메타데이터. 어노테이션마다 효과가 다르다.
  ~~~kotlin
  @Composable
  ~~~

</details>

### 주의할 점

생명주기 범위 어노테이션은 객체 수명에 영향을 준다. 위 예제는 Hilt 플러그인, Application 설정 및 구현 클래스의 생성자 주입 등이 필요하다.

### Android 실무

Repository 구현, API, DB를 ViewModel에 생성자 주입한다.

### 이해도 확인

@Binds의 대표 용도는?

- A. 인터페이스와 구현 연결
- B. SQL 실행
- C. HTTP 전송

<details><summary>정답과 해설</summary>

**정답: A. 인터페이스와 구현 연결**

추상 메서드 매개변수의 구현체를 반환 인터페이스 타입에 연결한다.

</details>

## 2. Room과 Retrofit

### 문법 해부

~~~kotlin
@Entity · @Dao · @Query · @Insert · @GET · @Path · suspend
~~~

### 왜 그렇게 동작할까?

Room은 SQLite 저장소의 타입 안전한 접근 계층을 생성한다. Entity는 테이블 행 모델, DAO는 쿼리 계약이다. Retrofit은 HTTP 호출 인터페이스 구현을 제공한다. @GET은 HTTP 메서드와 경로를, @Path는 경로 매개변수 대체를 의미한다. suspend는 라이브러리의 실제 비동기 구현과 연결된다.

### Kotlin 예제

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

### Java 비교 (개념 또는 실무 대응 예시)

~~~java
// Java Room DAO / Retrofit 인터페이스
@Query("SELECT * FROM PhotoEntity")
LiveData<List<PhotoEntity>> observe();
@GET("photos/{id}")
Call<PhotoDto> getPhoto(@Path("id") int id);
~~~

### 실행 순서와 내부 동작

1. Room이 DAO 구현과 쿼리 코드를 생성
2. 변경된 테이블 데이터를 Flow로 관찰
3. Retrofit이 annotated interface 기반 요청 생성
4. Repository에서 DTO/Entity를 Domain Model로 변환

<details>
<summary>코드 속 기호와 키워드 (10개)</summary>

- **val**: 읽기 전용 변수 선언. 초기화한 참조를 재대입할 수 없다.
  ~~~kotlin
  val n = 10
  ~~~

- **:**: 변수·매개변수·반환 타입을 명시하거나 상위 타입과 타입 상한을 지정한다.
  ~~~kotlin
  val n: Int = 10
  ~~~

- **()**: 함수 호출 인자 목록·매개변수 목록 또는 연산 그룹을 표현한다.
  ~~~kotlin
  println(10)
  ~~~

- **{}**: 블록, 람다, 클래스 본문 등의 범위를 표시한다. 모든 블록이 마지막 표현식을 반환하는 것은 아니다.
  ~~~kotlin
  if (ok) { 1 } else { 0 }
  ~~~

- **+, -, *, /, %**: 덧셈·뺄셈·곱셈·나눗셈·나머지. Int끼리 나누면 정수 몫을 얻는다.
  ~~~kotlin
  n % 2 == 0
  ~~~

- **fun**: 함수를 선언한다. 매개변수 이름과 타입, 반환 타입을 지정할 수 있다.
  ~~~kotlin
  fun sum(a: Int): Int = a + 1
  ~~~

- **<>**: 제네릭 타입 매개변수 또는 실제 타입 인자를 표시한다.
  ~~~kotlin
  List<String>
  ~~~

- **@Annotation**: 컴파일러 또는 프레임워크가 이용하는 메타데이터. 어노테이션마다 효과가 다르다.
  ~~~kotlin
  @Composable
  ~~~

- **data / sealed / enum**: 데이터 클래스, 제한된 타입 계층, 고정 상수 집합을 정의하는 키워드다.
  ~~~kotlin
  sealed interface UiState
  ~~~

- **suspend**: 일시 중단 가능한 함수. 스레드의 자동 변경이나 새 코루틴 생성을 의미하지 않는다.
  ~~~kotlin
  suspend fun load()
  ~~~

</details>

### 주의할 점

실제 실행에는 Database, Retrofit 인스턴스, 올바른 converter, Gradle 의존성 등이 필요하다. 네트워크 오류, DB migration을 처리한다.

### Android 실무

서버 사진 정보를 로컬 DB에 저장하고 Room Flow를 UI로 전달해 오프라인에서도 보여준다.

### 이해도 확인

Room DAO에서 Flow를 반환하면 어떤 용도에 적합한가?

- A. 변경 데이터 관찰
- B. 컴파일 소거 방지
- C. 네트워크 설정

<details><summary>정답과 해설</summary>

**정답: A. 변경 데이터 관찰**

Room은 관련 테이블 변경에 따른 쿼리 결과를 관찰 가능하게 제공한다.

</details>

## 3. DataStore, Navigation, WorkManager

### 문법 해부

~~~kotlin
preferencesDataStore · edit · NavController · Worker
~~~

### 왜 그렇게 동작할까?

DataStore는 설정 등의 작은 데이터를 안전하게 비동기 저장/조회하는 API다. Navigation은 화면 전환과 백스택을 관리한다. WorkManager는 지연 가능하고 지속성이 요구되는 백그라운드 작업을 등록하기에 적합하다. 각 API는 상태, 화면, 작업이라는 서로 다른 책임을 갖는다.

### Kotlin 예제

~~~kotlin
// Context 확장 프로퍼티
val Context.dataStore by preferencesDataStore("settings")
val DARK = booleanPreferencesKey("dark")
suspend fun saveDark(context: Context, enabled: Boolean) {
    context.dataStore.edit { prefs ->
        prefs[DARK] = enabled
    }
}
val darkFlow = context.dataStore.data.map { it[DARK] ?: false }
~~~

### Java 비교 (개념 또는 실무 대응 예시)

~~~java
// 예전 설정 저장 방식
SharedPreferences prefs = context.getSharedPreferences(
    "settings", Context.MODE_PRIVATE);
prefs.edit().putBoolean("dark", true).apply();
~~~

### 실행 순서와 내부 동작

1. 확장 위임 프로퍼티로 DataStore 제공
2. 키의 타입 Boolean 지정
3. edit가 트랜잭션 형태의 변경 처리
4. data Flow에서 값이나 기본값 읽기

<details>
<summary>코드 속 기호와 키워드 (15개)</summary>

- **val**: 읽기 전용 변수 선언. 초기화한 참조를 재대입할 수 없다.
  ~~~kotlin
  val n = 10
  ~~~

- **:**: 변수·매개변수·반환 타입을 명시하거나 상위 타입과 타입 상한을 지정한다.
  ~~~kotlin
  val n: Int = 10
  ~~~

- **=**: 초기화·대입 또는 표현식 본문에 쓰인다. == 비교 연산자와 다르다.
  ~~~kotlin
  fun sum() = 1 + 2
  ~~~

- **()**: 함수 호출 인자 목록·매개변수 목록 또는 연산 그룹을 표현한다.
  ~~~kotlin
  println(10)
  ~~~

- **{}**: 블록, 람다, 클래스 본문 등의 범위를 표시한다. 모든 블록이 마지막 표현식을 반환하는 것은 아니다.
  ~~~kotlin
  if (ok) { 1 } else { 0 }
  ~~~

- **.**: 객체의 멤버나 확장 함수 접근, 패키지 경로 구분 등에 사용한다.
  ~~~kotlin
  name.length
  ~~~

- **?:**: Elvis. 왼쪽이 null일 때만 오른쪽 표현식을 평가한다.
  ~~~kotlin
  name ?: "Unknown"
  ~~~

- **->**: when 분기에서 조건과 실행을 구분하고 람다에서 매개변수와 본문 또는 함수 타입의 반환 타입을 구분한다.
  ~~~kotlin
  { n -> n * 2 }
  ~~~

- **fun**: 함수를 선언한다. 매개변수 이름과 타입, 반환 타입을 지정할 수 있다.
  ~~~kotlin
  fun sum(a: Int): Int = a + 1
  ~~~

- **it**: 람다 인자가 하나이고 이름이 생략되면 자동 제공되는 인자 이름이다.
  ~~~kotlin
  list.map { it * 2 }
  ~~~

- **[]**: 인덱스 접근·대입. operator get/set 규약이 구현된 객체에 사용할 수 있다.
  ~~~kotlin
  names[0]
  ~~~

- **// / /* */**: 한 줄 주석과 블록 주석. 설명 텍스트는 실행되지 않는다.
  ~~~kotlin
  // 설명
  ~~~

- **by**: 프로퍼티 접근이나 인터페이스 구현을 다른 객체에 위임한다.
  ~~~kotlin
  val x by lazy { 10 }
  ~~~

- **data / sealed / enum**: 데이터 클래스, 제한된 타입 계층, 고정 상수 집합을 정의하는 키워드다.
  ~~~kotlin
  sealed interface UiState
  ~~~

- **suspend**: 일시 중단 가능한 함수. 스레드의 자동 변경이나 새 코루틴 생성을 의미하지 않는다.
  ~~~kotlin
  suspend fun load()
  ~~~

</details>

### 주의할 점

DataStore는 대량 관계형 데이터 대신 Room을 고려한다. WorkManager는 정확한 시각 실행을 보장하는 용도가 아니다. 실제 앱에서는 Context·Navigation 그래프·Worker 구성 필요.

### Android 실무

테마 설정은 DataStore, 상세 화면 전환은 Navigation, 사진 업로드 재시도는 WorkManager로 분리한다.

### 이해도 확인

DataStore 설정 값을 읽는 대표 API는?

- A. data Flow
- B. GET annotation
- C. remember

<details><summary>정답과 해설</summary>

**정답: A. data Flow**

DataStore의 data Flow를 통해 현재 데이터를 관찰한다.

</details>

## 종합 코딩 실습

설정 저장, 사진 DB, 서버 API의 역할을 구분하고 Repository에 필요한 의존성을 설계하세요.

<details><summary>예시 답안</summary>

~~~kotlin
// 모듈별 저장 책임
interface PhotoRepository {
    fun observePhotos(): Flow<List<Photo>>
    suspend fun refresh()
}
// Room: PhotoDao.observe() / insert()
// Retrofit: PhotoApi.getPhoto(id)
// DataStore: 테마·사용자 설정의 Flow와 edit
~~~

</details>

## 기술 면접 정리

Room vs DataStore, Retrofit의 역할, Hilt 생성자 주입 방법을 비교하세요.

---

> 예제는 문법과 구조를 설명하는 발췌 코드일 수 있습니다. Android 예제는 적절한 Gradle 의존성, import, 클래스와 실행 환경이 필요합니다. 모든 코드가 개별 컴파일 검증된 것은 아닙니다.
