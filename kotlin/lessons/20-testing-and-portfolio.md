# 20강. 테스트, 실전 앱, 면접 대비

> 학습 내용을 Android 포트폴리오와 기술 면접으로 연결합니다.

[목차](../CURRICULUM.md) · [학습실 안내](../README.md)

## 1. 단위 테스트와 Fake

### 문법 해부

~~~kotlin
@Test · assertEquals · runTest · Fake
~~~

### 왜 그렇게 동작할까?

단위 테스트는 격리된 함수나 클래스의 행동을 확인한다. @Test는 테스트 러너에게 테스트 메서드를 표시한다. assertEquals는 기대값과 실제 값을 비교한다. runTest는 코루틴 테스트를 위해 테스트 스코프와 가상 시간 지원을 제공한다. Fake는 테스트 목적의 단순한 구현체다.

### Kotlin 예제

~~~kotlin
@Test
fun loadPhotos() = runTest {
    val fake = FakePhotoRepository()
    val getPhotos = GetPhotos(fake)
    val result = getPhotos()
    assertEquals(emptyList<Photo>(), result)
}
~~~

### Java 비교 (개념 또는 실무 대응 예시)

~~~java
@Test
public void loadPhotos() {
    PhotoRepository fake = new FakePhotoRepository();
    assertEquals(Collections.emptyList(), new GetPhotos(fake).execute());
}
~~~

### 실행 순서와 내부 동작

1. 테스트용 의존성을 준비
2. 테스트 대상 호출
3. 기대 결과와 실제 비교
4. 실패가 회귀를 감지

<details>
<summary>코드 속 기호와 키워드 (7개)</summary>

- **val**: 읽기 전용 변수 선언. 초기화한 참조를 재대입할 수 없다.
  ~~~kotlin
  val n = 10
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

</details>

### 주의할 점

runTest는 실제 Dispatcher.IO의 블로킹 작업까지 자동 가상화하지 않는다. 테스트 dispatcher를 주입하고 실행 환경을 맞춘다.

### Android 실무

Repository/UseCase/ViewModel 상태 변화, 실패, 취소 케이스를 검증한다.

### 이해도 확인

Fake를 생성자 주입하는 주된 이점은?

- A. 실제 네트워크 없이 테스트
- B. 실제 기기 필수
- C. 항상 프로덕션 데이터

<details><summary>정답과 해설</summary>

**정답: A. 실제 네트워크 없이 테스트**

의존성을 격리하여 예측 가능한 테스트를 작성할 수 있다.

</details>

## 2. 실전 포트폴리오와 면접

### 문법 해부

~~~kotlin
CameraX · 상태 모델 · 권한 · Persistence · CI
~~~

### 왜 그렇게 동작할까?

사진 가이드 앱을 만들며 기술을 증명한다. CameraX는 카메라 수명과 촬영 흐름에 맞춰 연결하고 권한 상태를 분리한다. 화면 상태는 sealed interface, 데이터는 data class, 비동기는 Coroutine/Flow, 저장은 Room 또는 DataStore로 관리한다. 작은 기능부터 테스트와 배포 흐름까지 구축한다.

### Kotlin 예제

~~~kotlin
data class Photo(val id: Long, val path: String)
sealed interface CameraUiState {
    data object NeedPermission : CameraUiState
    data object Ready : CameraUiState
    data class Captured(val photo: Photo) : CameraUiState
}
fun message(state: CameraUiState) = when (state) {
    CameraUiState.NeedPermission -> "권한 필요"
    CameraUiState.Ready -> "촬영 준비"
    is CameraUiState.Captured -> state.photo.path
}
~~~

### Java 비교 (개념 또는 실무 대응 예시)

~~~java
// Java에서는 상태별 클래스/enum과
// ViewModel + LiveData 등을 조합하여 설계할 수 있다.
~~~

### 실행 순서와 내부 동작

1. 권한 필요/준비/촬영 완료 상태를 정의
2. 필요한 상태에만 Photo 데이터 포함
3. when으로 모든 상태 렌더링
4. Repository에서 저장/동기화 관리
5. 테스트로 각 상태 전환 검증

<details>
<summary>코드 속 기호와 키워드 (11개)</summary>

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

- **is / !is**: 런타임 타입을 검사한다. !is는 해당 타입이 아님을 확인한다.
  ~~~kotlin
  value is String
  ~~~

- **->**: when 분기에서 조건과 실행을 구분하고 람다에서 매개변수와 본문 또는 함수 타입의 반환 타입을 구분한다.
  ~~~kotlin
  { n -> n * 2 }
  ~~~

- **fun**: 함수를 선언한다. 매개변수 이름과 타입, 반환 타입을 지정할 수 있다.
  ~~~kotlin
  fun sum(a: Int): Int = a + 1
  ~~~

- **object**: 싱글턴 선언 또는 익명 객체 표현식을 만드는 키워드다.
  ~~~kotlin
  object Session
  ~~~

- **data / sealed / enum**: 데이터 클래스, 제한된 타입 계층, 고정 상수 집합을 정의하는 키워드다.
  ~~~kotlin
  sealed interface UiState
  ~~~

</details>

### 주의할 점

예제는 완성된 CameraX 앱이 아니라 상태 모델 샘플이다. 실제 카메라에는 권한 처리, use case 바인딩, 파일 처리, lifecycle, 보안과 예외 처리가 필요하다.

### Android 실무

포즈 가이드 + 타임캡슐 사진 앱: 먼저 촬영/갤러리/저장, 이후 Room/지도/알림 및 CI를 단계적으로 추가한다.

### 이해도 확인

상태를 sealed 타입으로 표현하는 장점은?

- A. 상태별 데이터와 분기 누락 확인
- B. 권한 자동 부여
- C. 모든 UI가 무조건 빠름

<details><summary>정답과 해설</summary>

**정답: A. 상태별 데이터와 분기 누락 확인**

상태별로 필요한 데이터가 달라질 수 있으며 exhaustive when으로 누락을 확인한다.

</details>

## 종합 코딩 실습

카메라 가이드 앱의 최소 기능을 하나의 세로 흐름(권한→촬영→저장→목록 표시)으로 구현하고 테스트 계획을 작성하세요.

<details><summary>예시 답안</summary>

~~~kotlin
sealed interface CameraState {
    data object PermissionRequired : CameraState
    data object Ready : CameraState
    data class Captured(val path: String) : CameraState
}
// 테스트: 권한 없음 → PermissionRequired
// 승인 → Ready
// 촬영 성공 → Captured
// 저장 실패 → 오류 상태 및 재시도 정책 추가
~~~

</details>

## 기술 면접 정리

경력직 면접: Java→Kotlin 전환 시 Null Safety, 불변성, Coroutine 취소, UI 상태 관리의 선택 근거를 실제 사례와 연결해 설명하세요.

---

> 예제는 문법과 구조를 설명하는 발췌 코드일 수 있습니다. Android 예제는 적절한 Gradle 의존성, import, 클래스와 실행 환경이 필요합니다. 모든 코드가 개별 컴파일 검증된 것은 아닙니다.
