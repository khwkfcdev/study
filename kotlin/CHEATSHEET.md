# Java → Kotlin 대응표

| Java | Kotlin | 자세한 주제 |
| --- | --- | --- |
| `` final String s = "a"; `` | `` val s = "a" `` | val과 var |
| `` int count = 0; `` | `` var count = 0 `` | val과 var |
| `` long big = count;  // 자동 확장 `` | `` val big: Long = count.toLong() `` | 숫자 타입과 변환 |
| `` "이름: " + name `` | `` "이름: $name" `` | 문자열 템플릿과 Raw String |
| `` String s = null; `` | `` val s: String? = null `` | Nullable 타입과 Safe Call |
| `` if (s != null) s.length() `` | `` s?.length `` | Nullable 타입과 Safe Call |
| `` s != null ? s : "x" `` | `` s ?: "x" `` | Nullable 타입과 Safe Call |
| `` Objects.requireNonNull(x) `` | `` requireNotNull(x)  // 또는 x!! `` | 최상위 함수, 지역 함수, require와 check |
| `` x instanceof String + (String) x `` | `` x is String  // 이후 스마트 캐스트 `` | Smart Cast와 as? |
| `` (String) obj `` | `` obj as String  /  obj as? String `` | Smart Cast와 as? |
| `` cond ? a : b `` | `` if (cond) a else b `` | if의 마지막 표현식 |
| `` switch (x) { case 1: ... } `` | `` when (x) { 1 -> ... } `` | when: 값·범위·타입 분기 |
| `` for (int i = 0; i < n; i++) `` | `` for (i in 0 until n) `` | Range, in, for, step |
| `` for (T item : list) `` | `` for (item in list) `` | 컬렉션 순회와 forEach |
| `` switch (x) { case 1: return a; default: return b; } `` | `` return when (x) { 1 -> a; else -> b } `` | when: 값·범위·타입 분기 |
| `` void f() { } `` | `` fun f() { }  // 반환 타입 Unit `` | fun, 반환 타입과 표현식 본문 |
| `` 오버로딩 여러 개 `` | `` 기본 인자: fun f(a: Int = 0) `` | 기본 인자, Named Argument, vararg |
| `` static 유틸 메서드 `` | `` 최상위 함수 / 확장 함수 `` | 최상위 함수, 지역 함수, require와 check |
| `` new User("a") `` | `` User("a") `` | 클래스와 주 생성자 |
| `` 필드 + getter/setter `` | `` 프로퍼티: val name / var age `` | getter / setter와 field |
| `` static class Nested `` | `` class Nested  // 기본이 static `` | 중첩 클래스, inner, 객체 식 |
| `` Outer.this `` | `` this@Outer `` | 중첩 클래스, inner, 객체 식 |
| `` POJO + equals/hashCode/toString `` | `` data class `` | data class와 구조 분해 |
| `` a.equals(b)  /  a == b `` | `` a == b  /  a === b `` | 연산자 오버로딩과 비교 |
| `` enum + switch `` | `` enum class + when (else 없음) `` | enum class |
| `` 싱글턴 (getInstance) `` | `` object `` | object와 companion object |
| `` static final int MAX = 10; `` | `` companion object { const val MAX = 10 } `` | object와 companion object |
| `` class A extends B implements C `` | `` class A : B(), C `` | interface, abstract, 다중 구현 |
| `` @Override `` | `` override  // 키워드, 필수 `` | open, override, super |
| `` new Listener() { ... } `` | `` Listener { ... }  /  object : Listener { } `` | fun interface와 SAM 변환 |
| `` Function<A, B>, Runnable `` | `` (A) -> B, () -> Unit `` | 함수 타입과 람다 |
| `` new ArrayList<>()  /  List.of(1, 2) `` | `` mutableListOf()  /  listOf(1, 2) `` | List, Set, Map과 가변성 |
| `` map.get(k)  /  map.put(k, v) `` | `` map[k]  /  map[k] = v `` | List, Set, Map과 가변성 |
| `` list.stream().filter().map().collect() `` | `` list.filter { }.map { } `` | map, filter, flatMap, reduce, fold |
| `` Collectors.toMap / groupingBy `` | `` associateBy { }  /  groupBy { } `` | Map 만들기와 자주 쓰는 변환 |
| `` Builder 패턴 / setter 나열 `` | `` apply { }  /  이름 붙인 인자 `` | apply, run, with: this |
| `` Optional<T> `` | `` T? `` | 스코프 함수 고르기와 takeIf |
| `` ? extends T  /  ? super T `` | `` out T  /  in T `` | out, in, star projection |
| `` Class<T> 인자 `` | `` inline fun <reified T> `` | 타입 소거와 reified |
| `` try (r) { ... } `` | `` r.use { ... } `` | runCatching, Result, use |
| `` throws IOException `` | `` 선언 없음 (Java 호출용은 @Throws) `` | try Expression, catch, finally, throw |
| `` Thread / Executor / Callback `` | `` suspend fun + launch `` | suspend와 CoroutineScope |
| `` CompletableFuture.supplyAsync `` | `` async { } / await() `` | Dispatcher, withContext, async/await |
| `` future.cancel(true) `` | `` job.cancel()  // 협력적 취소 `` | 취소는 협력적이다 |
| `` synchronized `` | `` Mutex.withLock { }  /  StateFlow.update { } `` | 공유 상태와 동시성 안전 |
| `` RxJava Observable `` | `` Flow `` | Flow와 collect |
| `` LiveData / MutableLiveData `` | `` StateFlow / MutableStateFlow `` | StateFlow, SharedFlow, 생명주기 |
| `` SingleLiveEvent `` | `` Channel + receiveAsFlow() / 상태 필드 `` | 일회성 이벤트 다루기 |
| `` findViewById + setText `` | `` @Composable + State `` | @Composable, remember, mutableStateOf |
| `` LinearLayout / FrameLayout `` | `` Column, Row / Box `` | 화면 배치: Column, Row, Scaffold와 슬롯 |
| `` getString(R.string.x) `` | `` stringResource(R.string.x) `` | 화면 배치: Column, Row, Scaffold와 슬롯 |
| `` RecyclerView + Adapter `` | `` LazyColumn { items(list) { } } `` | 상태 호이스팅, Modifier, LazyColumn |
| `` onSaveInstanceState `` | `` rememberSaveable `` | rememberSaveable과 Side Effect |
| `` SharedPreferences `` | `` DataStore `` | DataStore로 설정 저장 |
| `` startActivity + Intent extra `` | `` navController.navigate(Route(id)) `` | Navigation과 WorkManager |
| `` @interface Route { String path(); } `` | `` annotation class Route(val path: String) `` | 어노테이션 만들기, 붙이는 위치, @OptIn |
| `` onRequestPermissionsResult / onActivityResult `` | `` rememberLauncherForActivityResult(...) { } `` | 런타임 권한과 Activity Result |
| `` Glide.with(v).load(url).into(v) `` | `` AsyncImage(model = url, contentDescription = ...) `` | 테마, Preview, 이미지, 애니메이션 |
| `` InstantTaskExecutorRule + CountDownLatch `` | `` runTest + MainDispatcherRule `` | 코루틴, Flow, ViewModel 테스트 |
