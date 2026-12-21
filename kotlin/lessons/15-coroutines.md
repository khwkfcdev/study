# 15강. Coroutine과 suspend

> 비동기 작업과 Android 생명주기의 연결을 이해합니다.

[목차](../CURRICULUM.md) · [학습실 안내](../README.md)

## 1. suspend와 CoroutineScope

### 문법 해부

~~~kotlin
suspend fun · launch · delay · CoroutineScope
~~~

### 왜 그렇게 동작할까?

suspend 함수는 실행을 일시 중단할 수 있는 함수다. suspend 자체는 새 스레드를 만들거나 자동으로 백그라운드에서 실행하지 않는다. launch는 CoroutineScope 안에서 코루틴을 시작하고 Job을 반환한다. delay는 스레드를 점유하며 기다리는 대신 코루틴을 일시 중단한다. 컴파일러는 suspend 함수를 상태 머신과 Continuation을 이용해 재개할 수 있게 변환한다.

### Kotlin 예제

~~~kotlin
// kotlinx.coroutines 라이브러리 필요
suspend fun fetchName(): String {
    delay(1000)
    return "Kim"
}
viewModelScope.launch {
    val name = fetchName()
    println(name)
}
~~~

### Java 비교 (개념 또는 실무 대응 예시)

~~~java
// 개념적으로 Executor / callback으로 구현
executor.execute(() -> {
    String name = fetchNameBlocking();
    mainHandler.post(() -> showName(name));
});
~~~

### 실행 순서와 내부 동작

1. launch가 Scope의 자식 Job 생성
2. fetchName 호출
3. delay에서 코루틴 상태를 보관하고 스레드를 양보
4. 이후 재개되어 name 획득
5. ViewModel cleared 시 viewModelScope 자식 취소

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

- **return / return@label**: 함수를 종료하여 값을 반환하거나 지정한 라벨의 람다 실행을 종료한다.
  ~~~kotlin
  return@forEach
  ~~~

- **fun**: 함수를 선언한다. 매개변수 이름과 타입, 반환 타입을 지정할 수 있다.
  ~~~kotlin
  fun sum(a: Int): Int = a + 1
  ~~~

- **// / /* */**: 한 줄 주석과 블록 주석. 설명 텍스트는 실행되지 않는다.
  ~~~kotlin
  // 설명
  ~~~

- **suspend**: 일시 중단 가능한 함수. 스레드의 자동 변경이나 새 코루틴 생성을 의미하지 않는다.
  ~~~kotlin
  suspend fun load()
  ~~~

</details>

### 주의할 점

suspend 함수 안에서 Thread.sleep이나 블로킹 I/O를 수행하면 스레드를 막을 수 있다. 제목만 suspend라고 안전해지는 것은 아니다.

### Android 실무

viewModelScope.launch에서 Repository의 suspend 데이터 요청을 실행한다.

### 이해도 확인

suspend 함수는 자동으로 IO 스레드에서 실행되는가?

- A. 예
- B. 아니오

<details><summary>정답과 해설</summary>

**정답: B. 아니오**

실행 스레드는 코루틴 컨텍스트/Dispatcher와 내부 구현에 따라 달라진다.

</details>

## 2. Dispatcher, withContext, async/await

### 문법 해부

~~~kotlin
Dispatchers.Main · IO · Default · withContext · async · await
~~~

### 왜 그렇게 동작할까?

Dispatcher는 코루틴이 작업을 실행할 스레드 또는 실행 정책을 결정한다. Main은 UI, IO는 블로킹 I/O, Default는 CPU 작업에 주로 쓴다. withContext는 컨텍스트를 바꿔 블록을 실행하고 결과를 기다린다. async는 Deferred<T>를 반환하며 await로 결과를 기다린다.

### Kotlin 예제

~~~kotlin
suspend fun loadFile(): String =
    withContext(Dispatchers.IO) {
        readFileBlocking()
    }
viewModelScope.launch {
    val a = async { loadUser() }
    val b = async { loadPosts() }
    render(a.await(), b.await())
}
~~~

### Java 비교 (개념 또는 실무 대응 예시)

~~~java
CompletableFuture<User> a =
    CompletableFuture.supplyAsync(() -> loadUser());
CompletableFuture<List<Post>> b =
    CompletableFuture.supplyAsync(() -> loadPosts());
a.thenCombine(b, (user, posts) -> combine(user, posts));
~~~

### 실행 순서와 내부 동작

1. withContext가 IO에서 블로킹 작업 수행
2. 완료 후 기존 호출 컨텍스트로 복귀
3. 두 async가 자식 코루틴 시작
4. await가 각각 결과를 얻을 때까지 suspend
5. 동시성은 병렬 실행과 동일하지 않음

<details>
<summary>코드 속 기호와 키워드 (8개)</summary>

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

- **fun**: 함수를 선언한다. 매개변수 이름과 타입, 반환 타입을 지정할 수 있다.
  ~~~kotlin
  fun sum(a: Int): Int = a + 1
  ~~~

- **suspend**: 일시 중단 가능한 함수. 스레드의 자동 변경이나 새 코루틴 생성을 의미하지 않는다.
  ~~~kotlin
  suspend fun load()
  ~~~

</details>

### 주의할 점

이미 메인 안전하게 구현된 Retrofit suspend 호출을 무조건 IO로 감싸야 하는 것은 아니다. CPU 작업의 dispatcher를 고려한다.

### Android 실무

독립인 사용자 정보와 게시글 요청을 동시에 수행하고 결과를 합친다.

### 이해도 확인

async의 반환 타입은?

- A. Job만
- B. Deferred<T>
- C. 항상 T

<details><summary>정답과 해설</summary>

**정답: B. Deferred<T>**

Deferred는 결과를 가진 Job이며 await로 값을 얻을 수 있다.

</details>

## 3. 취소, 예외, 구조적 동시성

### 문법 해부

~~~kotlin
Job · cancel() · coroutineScope · supervisorScope · CancellationException
~~~

### 왜 그렇게 동작할까?

구조적 동시성은 작업을 Scope의 생명주기와 부모-자식 관계에 연결하는 원칙이다. coroutineScope는 자식 완료를 기다리고 자식 실패가 범위에 전파될 수 있다. supervisorScope는 자식 하나의 실패가 다른 자식으로 자동 전파되지 않게 하지만 오류 처리는 여전히 필요하다. 취소는 협력적으로 이루어진다.

### Kotlin 예제

~~~kotlin
suspend fun refresh() = coroutineScope {
    launch { loadUser() }
    launch { loadPosts() }
}
viewModelScope.launch {
    try {
        refresh()
    } catch (e: CancellationException) {
        throw e
    } catch (e: Exception) {
        showError(e)
    }
}
~~~

### Java 비교 (개념 또는 실무 대응 예시)

~~~java
// Java에서 유사한 생명주기 관리는
// Future 취소, executor 종료, 콜백 해제 등을
// 직접 조합해야 함.
~~~

### 실행 순서와 내부 동작

1. 부모 Scope에 자식 작업 연결
2. 자식 실행 및 완료 대기
3. 취소 시 취소 가능한 중단 지점에서 예외 발생
4. CancellationException은 다시 던져 취소 전파

<details>
<summary>코드 속 기호와 키워드 (7개)</summary>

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

- **fun**: 함수를 선언한다. 매개변수 이름과 타입, 반환 타입을 지정할 수 있다.
  ~~~kotlin
  fun sum(a: Int): Int = a + 1
  ~~~

- **suspend**: 일시 중단 가능한 함수. 스레드의 자동 변경이나 새 코루틴 생성을 의미하지 않는다.
  ~~~kotlin
  suspend fun load()
  ~~~

</details>

### 주의할 점

GlobalScope로 화면 작업을 시작하면 수명 관리가 어려워진다. CancellationException을 일반 오류처럼 삼키지 않는다.

### Android 실무

검색어가 바뀌면 이전 요청을 취소하고 화면이 닫히면 관련 작업을 정리한다.

### 이해도 확인

cancel()의 의미는 모든 CPU 명령을 즉시 강제 종료하는가?

- A. 예
- B. 아니오

<details><summary>정답과 해설</summary>

**정답: B. 아니오**

코루틴 취소는 협력적이다. 긴 CPU 루프는 취소 확인이 필요하다.

</details>

## 종합 코딩 실습

viewModelScope에서 독립된 두 suspend 함수를 async로 호출하고 실패와 취소를 구분해 처리하세요.

<details><summary>예시 답안</summary>

~~~kotlin
viewModelScope.launch {
    try {
        val user = async { repository.loadUser() }
        val posts = async { repository.loadPosts() }
        render(user.await(), posts.await())
    } catch (e: CancellationException) {
        throw e
    } catch (e: Exception) {
        showError(e)
    }
}
~~~

</details>

## 기술 면접 정리

suspend와 Thread blocking의 차이, 구조적 동시성, launch와 async 차이를 설명하세요.

---

> 예제는 문법과 구조를 설명하는 발췌 코드일 수 있습니다. Android 예제는 적절한 Gradle 의존성, import, 클래스와 실행 환경이 필요합니다. 모든 코드가 개별 컴파일 검증된 것은 아닙니다.
