// Android 실무 — 강의·주제·퀴즈 데이터. 이 파일을 직접 고친 뒤 scripts/export-lessons.mjs 를 실행하세요.
// 주제 id는 진도 저장 키입니다. 한 번 정한 id는 바꾸지 마세요(순서 변경·추가는 자유).
KA.addPart({
  id: "android",
  title: "Android 실무",
  lessons: [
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
                "화면이 갱신되지 않는다. Compose가 관찰하는 State가 아니다",
                "정상적으로 갱신된다",
                "컴파일 오류가 난다"
              ],
              answer: 0,
              explain: "일반 변수는 변경을 알릴 방법이 없고, 재구성될 때마다 0으로 다시 초기화된다. remember { mutableStateOf(0) } 을 쓴다."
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
                "앞은 여백 안쪽만, 뒤는 여백까지 클릭 영역이다",
                "차이가 없다",
                "앞의 코드는 컴파일되지 않는다"
              ],
              answer: 0,
              explain: "Modifier는 쓴 순서대로 바깥에서 안으로 적용된다. clickable을 먼저 쓰면 그 뒤의 padding까지 클릭 영역에 들어간다."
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
                "일반 var"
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
                "ViewModel이 화면 재생성보다 오래 살아서 누수와 파괴된 뷰 접근이 생긴다",
                "컴파일 오류가 난다",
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
                "CancellationException은 다시 던지기",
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
                "@Module 안의 @Provides 함수",
                "@Binds",
                "@HiltViewModel"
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
                "Room이 알아서 백그라운드 스레드에서 실행한다",
                "메인 스레드가 막힌다",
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
                "읽기는 Flow, 쓰기는 suspend 함수로 제공된다",
                "동기 API만 제공한다",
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
                "JVM 테스트에는 Android의 Main 루퍼가 없는데 viewModelScope가 Main을 쓰기 때문",
                "테스트를 병렬로 실행하기 위해",
                "Room을 사용하기 위해"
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
