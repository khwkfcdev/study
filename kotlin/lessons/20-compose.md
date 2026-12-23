# 20강. Compose와 상태 관리

> 선언형 UI의 기본 문법, 상태 호이스팅, 부수 효과 처리를 View 시스템과 비교합니다.

[목차](../CURRICULUM.md) · [학습실 안내](../README.md)

## 1. @Composable, remember, mutableStateOf

**한 줄 요약:** findViewById로 뷰를 찾아 setText하던 방식이 사라진다. 상태(State)를 바꾸면 그 상태를 읽는 Composable이 다시 호출되어 화면이 갱신된다.

~~~text
@Composable · remember { mutableStateOf(...) } · by · recomposition
~~~

### Java

~~~java
// 기존 View 기반 Java
int count = 0;
button.setOnClickListener(v -> {
    count++;
    label.setText("Count: " + count);
});
~~~

### Kotlin

~~~kotlin
@Composable
fun Counter() {
    var count by remember { mutableStateOf(0) }
    Button(onClick = { count++ }) {
        Text("Count: $count")
    }
}
~~~

### 코드 따라가기

1. Composable이 상태를 읽음
2. remember가 Composition에 값 보존
3. 클릭 람다가 상태를 수정
4. Compose가 변경을 관찰하고 UI 재구성
5. 필요한 Group을 갱신

### 개념 정리

@Composable은 Compose 컴파일러가 특별하게 처리하는 함수 어노테이션이다. 선언형 UI는 현재 상태에 맞는 UI를 기술한다. remember는 Composition 안에서 값을 기억하고 mutableStateOf는 Compose가 관찰 가능한 상태를 만든다. by는 프로퍼티 위임으로 .value 접근을 간소화한다. 관찰된 값이 바뀌면 영향받는 Composable의 재구성이 예약된다.

#### Compose의 기본 개념

| 개념 | 설명 |
| --- | --- |
| Composable 함수 | `@Composable`이 붙은 함수. UI를 반환하지 않고 호출 자체가 화면을 구성한다 |
| Composition | Composable 호출로 만들어진 UI 트리 |
| Recomposition(재구성) | 읽고 있던 State가 바뀌면 그것을 읽는 Composable만 다시 호출된다 |
| `State<T>` | 값이 바뀌면 읽는 쪽을 재구성시키는 값 보관함 |
| `remember { }` | 재구성 사이에 값을 유지한다 |

#### 상태를 선언하는 표기

~~~kotlin
val count = remember { mutableStateOf(0) }              // count.value로 읽고 쓴다
var count by remember { mutableStateOf(0) }             // count로 바로 읽고 쓴다
val (count, setCount) = remember { mutableStateOf(0) }  // 값과 변경 함수로 나눈다
~~~

- `by`를 쓰려면 `androidx.compose.runtime.getValue`와 `setValue`를 import해야 한다.
- 기본 타입 전용: `mutableIntStateOf(0)`, `mutableFloatStateOf(0f)`. 박싱이 없다.
- 리스트와 맵: `mutableStateListOf()`, `mutableStateMapOf()`. 일반 MutableList를 `mutableStateOf`에 넣고 add하면 변경이 감지되지 않는다.

#### 값이 유지되는 범위

| 선언 | 재구성 | 화면 회전 | 프로세스 종료 |
| --- | --- | --- | --- |
| 일반 지역 변수 | 사라진다 | 사라진다 | 사라진다 |
| `remember` | 유지 | 사라진다 | 사라진다 |
| `rememberSaveable` | 유지 | 유지 | 유지(Bundle에 저장) |
| `retain` | 유지 | 유지 | 사라진다. 직렬화할 수 없는 객체(플레이어, 캐시)용. Compose 1.10부터 |
| ViewModel | 유지 | 유지 | 사라진다. SavedStateHandle을 쓰면 유지 |

#### Composable을 쓸 때의 규칙

- 몇 번, 어떤 순서로 불릴지 정해져 있지 않고 자주 불린다. 본문은 가볍고 부수 효과가 없어야 한다.
- 다른 Composable 안에서만 호출할 수 있다.
- 이름은 대문자로 시작하는 명사(`UserCard`)로 짓는다.
- 데이터는 매개변수로 받고 이벤트는 람다로 올려 보낸다. `modifier: Modifier = Modifier`를 받아 최상위 요소에 넘긴다.

#### View 시스템과 대응

| View | Compose |
| --- | --- |
| XML 레이아웃 | Composable 함수 |
| `findViewById`, ViewBinding | 없다. 뷰를 찾아 고치지 않는다 |
| `setText`, `setVisibility` | 상태를 바꾼다 |
| LinearLayout | `Column`, `Row` |
| FrameLayout | `Box` |
| RecyclerView | `LazyColumn` |
| 커스텀 View | Composable과 `Canvas` |

### 주의할 점

일반 var만 변경하면 Compose가 자동 관찰하지 않는다. remember는 프로세스 종료 또는 Composition 제거를 버티는 저장소가 아니다. import getValue/setValue 필요.

### Android 실무에서는

카운터, 입력폼, 접힘 여부 등 화면 내부 일시적 상태를 다룬다.

### 직접 써 보기

~~~kotlin
____
fun Counter() {
    var count ____ ____ { ____(0) }
    Button(onClick = { count++ }) {
        Text("Count: $count")
    }
}
~~~

<details><summary>빈칸 정답</summary>

1. `@Composable`
2. `by`
3. `remember`
4. `mutableStateOf`

</details>

### 확인 문제

**문제 1.** remember만 사용한 값이 프로세스 종료 뒤 반드시 보존되나?

- 예
- 아니오
- Int 같은 기본형 값만 보존된다

<details><summary>정답과 해설</summary>

**아니오**

remember는 Composition 수명 내에서 값을 기억한다.

</details>

**문제 2.** @Composable 함수 안에서 var count = 0 으로 선언하고 클릭할 때 count++ 하면?

- 화면이 갱신되지 않는다
- 클릭할 때마다 갱신된다
- 컴파일 오류가 난다

<details><summary>정답과 해설</summary>

**화면이 갱신되지 않는다**

일반 변수는 변경을 알릴 방법이 없고, 재구성될 때마다 0으로 다시 초기화된다. remember { mutableStateOf(0) } 을 쓴다.

</details>

## 2. 화면 배치: Column, Row, Scaffold와 슬롯

**한 줄 요약:** LinearLayout은 Column과 Row, FrameLayout은 Box가 대신한다. 화면의 뼈대는 Scaffold가 잡고, 내용은 @Composable () -> Unit 타입의 람다(슬롯)로 끼워 넣는다.

~~~text
Column(verticalArrangement, horizontalAlignment) { } · Row { } · Box { } · Spacer · Scaffold(topBar = { }) { innerPadding -> } · stringResource(R.string.x) · 16.dp / 14.sp
~~~

### Java

~~~java
// res/layout/activity_profile.xml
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
saveButton.setOnClickListener(v -> save());
~~~

### Kotlin

~~~kotlin
@OptIn(ExperimentalMaterial3Api::class)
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
}
~~~

### 코드 따라가기

1. Scaffold가 위쪽 바와 본문의 자리를 나눔
2. topBar와 title, navigationIcon에 넘기는 중괄호는 모두 슬롯에 넣을 내용
3. innerPadding을 본문에 적용해 바 뒤로 내용이 숨지 않게 함
4. Column이 자식 사이를 8dp씩 띄우고 가로 가운데로 정렬
5. weight(1f)를 준 Spacer가 남은 높이를 차지해 버튼이 아래로 밀림
6. InfoRow는 content 슬롯을 받아 자기 Row 안에서 호출

### 개념 정리

XML에서는 부모 레이아웃과 속성으로 자리를 정했다. Compose에서는 부모 Composable이 자식을 어떻게 늘어놓을지 정하고, 자식은 Modifier로 크기와 여백을 정한다. TopAppBar의 title처럼 내용이 들어갈 자리는 문자열이 아니라 Composable 람다를 받는다. 이것을 슬롯이라 부른다. 그래서 Compose 코드에는 중괄호가 여러 겹 겹치는데, 각각이 어느 매개변수에 들어가는 내용인지 보면 읽힌다.

#### 배치 컨테이너

| Composable | View 시절 | 자식 배치 |
| --- | --- | --- |
| `Column` | 세로 LinearLayout | 위에서 아래로 |
| `Row` | 가로 LinearLayout | 왼쪽에서 오른쪽으로 |
| `Box` | FrameLayout | 겹쳐서 |
| `LazyColumn`, `LazyRow` | RecyclerView | 보이는 것만 |
| `LazyVerticalGrid(GridCells.Fixed(2))` | GridLayoutManager | 격자 |
| `FlowRow` | FlexboxLayout | 넘치면 다음 줄로 |

#### 배치와 정렬

| 컨테이너 | 쌓는 방향(Arrangement) | 반대 방향(Alignment) |
| --- | --- | --- |
| `Column` | `verticalArrangement` | `horizontalAlignment` |
| `Row` | `horizontalArrangement` | `verticalAlignment` |
| `Box` | – | `contentAlignment`, 자식의 `Modifier.align` |

- Arrangement의 값: `spacedBy(8.dp)`, `Center`, `SpaceBetween`, `Top`, `End`
- 남은 공간 나누기: 자식에 `Modifier.weight(1f)`. Column과 Row 안에서만 쓸 수 있다.

#### 자주 쓰는 Material 3 요소

| 요소 | 용도 |
| --- | --- |
| `Surface` | 배경색, 모양, 그림자를 가진 바탕. 글자색도 맞춰 준다 |
| `Card` | 묶음 하나 |
| `Button`, `OutlinedButton`, `TextButton` | 강조 정도가 다른 버튼 |
| `IconButton` + `Icon` | 아이콘 버튼 |
| `OutlinedTextField` | 입력창 |
| `AlertDialog`, `ModalBottomSheet` | 대화상자, 아래에서 올라오는 창 |
| `SnackbarHost` | 잠깐 보이는 안내. Scaffold의 `snackbarHost` 자리에 둔다 |
| `NavigationBar` | 아래쪽 탭 |

#### 리소스와 단위

| 코드 | 의미 |
| --- | --- |
| `stringResource(R.string.x, arg)` | 문자열. Composable 안에서만 호출 |
| `painterResource(R.drawable.x)` | 이미지 |
| `dimensionResource`, `colorResource` | 크기, 색 |
| `16.dp` | 크기와 여백 |
| `14.sp` | 글자 크기. 사용자의 글자 크기 설정을 따른다 |
| `with(LocalDensity.current) { 16.dp.toPx() }` | 픽셀로 변환 |

- 함수의 매개변수에 붙은 `@StringRes id: Int`, `@DrawableRes id: Int`는 그 종류의 리소스 ID만 받는다는 표시다.

#### 슬롯 타입 읽기

| 매개변수 타입 | 뜻 |
| --- | --- |
| `@Composable () -> Unit` | 아무 화면 내용 |
| `(@Composable () -> Unit)?` | 없어도 되는 내용 |
| `@Composable RowScope.() -> Unit` | Row 안에 놓일 내용. `weight`를 쓸 수 있다 |
| `@Composable (PaddingValues) -> Unit` | 여백을 받아 그리는 내용(Scaffold의 본문) |
| `LazyListScope.() -> Unit` | 화면 내용이 아니라 항목을 등록하는 블록. `item`, `items`를 부른다 |

#### 꾸밀 때 자주 보이는 이름

| 코드 | 의미 |
| --- | --- |
| `RoundedCornerShape(8.dp)`, `CircleShape` | 모서리 모양. `clip`이나 `shape =`에 준다 |
| `ContentScale.Crop`, `.Fit` | 이미지를 채워 자르기, 전체가 보이게 맞추기 |
| `TextAlign.Center` | 글자 정렬 |
| `maxLines = 1, overflow = TextOverflow.Ellipsis` | 한 줄로 자르고 … 표시 |
| `style = MaterialTheme.typography.bodyLarge` | 글자 크기와 굵기 묶음(`TextStyle`) |
| `ButtonDefaults`, `CardDefaults`, `TopAppBarDefaults` | 요소의 기본 색과 크기. 일부만 바꿀 때 쓴다 |
| `heightIn(min = 48.dp)`, `widthIn`, `sizeIn` | 최소, 최대 크기 |
| `fillMaxHeight()`, `wrapContentSize()` | 높이 채우기, 내용 크기에 맞추기 |
| `BorderStroke(1.dp, color)` | 테두리 |
| `Brush.verticalGradient(...)` | 그라데이션 |
| `MutableInteractionSource` | 눌림, 포커스 같은 입력 상태를 관찰할 때 |
| `FocusRequester` | 코드로 입력창에 포커스 주기 |
| `LocalInspectionMode.current` | 지금 미리보기 안인지 |
| `WindowSizeClass` | 화면 폭을 구간으로 나눠 폰과 태블릿 배치를 고를 때 |
| `rememberLazyListState()` | 목록의 스크롤 위치(`LazyListState`) |

#### 화면 끝까지 그리기

- `enableEdgeToEdge()`를 부르면 상태 표시줄과 내비게이션 바 뒤까지 그린다. targetSdk 35부터는 기본 동작이다.
- 가려지지 않게 하려면 Scaffold의 innerPadding이나 `Modifier.safeDrawingPadding()`, `systemBarsPadding()`, 키보드에는 `imePadding()`을 쓴다.

### 주의할 점

Scaffold의 innerPadding을 쓰지 않으면 첫 줄이 위쪽 바 뒤에 숨는다. Column에 항목이 많아도 저절로 스크롤되지 않는다. verticalScroll을 붙이거나 LazyColumn을 쓴다. Column 안에서는 가로 정렬이 horizontalAlignment, 세로 배치가 verticalArrangement다. Row에서는 반대다.

### Android 실무에서는

Composable은 modifier: Modifier = Modifier를 첫 번째 선택 매개변수로 받아 가장 바깥 요소에 적용하는 것이 관례다. 화면에 보이는 문자열은 stringResource로 꺼내 번역할 수 있게 둔다. Icon에는 contentDescription을 쓰고, 옆에 같은 뜻의 글자가 있으면 null을 준다.

### 직접 써 보기

~~~kotlin
@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun ProfileScreen(user: User, onBack: () -> Unit, onSave: () -> Unit) {
    ____(
        topBar = {
            TopAppBar(
                title = { Text(____(R.string.profile)) },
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
                .padding(____)
                .padding(16.dp),
            verticalArrangement = Arrangement.spacedBy(8.dp),
            ____ = Alignment.CenterHorizontally
        ) {
            Text(user.name, fontSize = 20.sp, fontWeight = FontWeight.Bold)
            InfoRow(label = "이메일") { Text(user.email) }
            Spacer(Modifier.____(1f))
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
    content: ____
) {
    Row(modifier, verticalAlignment = Alignment.CenterVertically) {
        Text(label)
        Spacer(Modifier.width(12.dp))
        content()
    }
}
~~~

<details><summary>빈칸 정답</summary>

1. `Scaffold`
2. `stringResource`
3. `innerPadding`
4. `horizontalAlignment`
5. `weight`
6. `@Composable () -> Unit`

</details>

### 확인 문제

**문제 1.** Column 안의 자식들을 가로 가운데로 맞추려면?

- horizontalAlignment에 CenterHorizontally
- verticalArrangement에 Center
- 각 자식의 Modifier.padding을 똑같이 계산

<details><summary>정답과 해설</summary>

**horizontalAlignment에 CenterHorizontally**

Column은 세로로 쌓으므로 세로는 Arrangement(간격과 배치), 가로는 Alignment(정렬)가 맡는다.

</details>

**문제 2.** content: @Composable () -> Unit 매개변수의 뜻은?

- 호출하는 쪽이 넣을 화면 내용을 받는 자리
- 화면이 그려진 뒤 한 번 실행할 콜백
- 화면을 문자열로 바꿔 돌려주는 함수

<details><summary>정답과 해설</summary>

**호출하는 쪽이 넣을 화면 내용을 받는 자리**

슬롯이라 부른다. 받은 쪽은 원하는 위치에서 content()를 호출해 그 내용을 그린다.

</details>

**문제 3.** Scaffold가 넘겨주는 innerPadding을 무시하면?

- 내용 일부가 위쪽 바에 가려진다
- 컴파일 오류가 나서 실행할 수 없다
- 위쪽 바가 화면에 나타나지 않는다

<details><summary>정답과 해설</summary>

**내용 일부가 위쪽 바에 가려진다**

innerPadding에는 위아래 바가 차지하는 높이가 들어 있다. 본문의 가장 바깥 요소에 padding으로 적용한다.

</details>

## 3. 상태 호이스팅, Modifier, LazyColumn

**한 줄 요약:** RecyclerView, Adapter, ViewHolder가 LazyColumn { items(list) { } } 하나로 줄어든다. 상태는 부모가 갖고 자식은 값과 콜백만 받는다.

~~~text
state · onEvent · Modifier · LazyColumn · items
~~~

### Java

~~~java
// View 시스템: RecyclerView + Adapter
// onBindViewHolder에서 값 바인딩과 클릭 리스너 설정
holder.label.setText(name);
holder.itemView.setOnClickListener(v -> onSelect(name));
~~~

### Kotlin

~~~kotlin
@Composable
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
}
~~~

### 코드 따라가기

1. 부모가 이름 목록과 선택 콜백 전달
2. LazyColumn이 필요한 항목 구성
3. items 람다에 각 name 전달
4. Modifier 순서대로 클릭 영역과 여백 적용
5. 클릭하면 상위 콜백 실행

### 개념 정리

상태 호이스팅은 상태와 이벤트를 상위로 올려 하위 UI를 제어 가능한 함수로 만드는 방식이다. Modifier는 레이아웃, 그리기, 터치 동작 등을 연결하는 객체이며 호출 순서가 의미를 가진다. LazyColumn은 필요한 항목을 지연 구성하는 목록 컴포넌트다.

#### 상태 호이스팅

- 상태를 내부에 가진 Composable은 재사용하고 테스트하기 어렵다. 상태를 호출하는 쪽으로 올리고, 값과 변경 콜백을 인자로 받게 한다.
- 형태는 `value: T`와 `onValueChange: (T) -> Unit`의 짝이다.

~~~kotlin
@Composable
fun Counter(count: Int, onIncrement: () -> Unit) {      // 상태가 없다
    Button(onClick = onIncrement) { Text("$count") }
}

@Composable
fun CounterScreen(viewModel: CounterViewModel = viewModel()) {   // 상태를 연결하는 껍데기
    val count by viewModel.count.collectAsStateWithLifecycle()
    Counter(count = count, onIncrement = viewModel::increment)
}
~~~

- 어디까지 올리는가: 그 상태를 읽거나 바꾸는 Composable들의 가장 가까운 공통 부모까지. 화면 수준의 데이터는 ViewModel에 둔다.

#### Modifier

| 범주 | 예 |
| --- | --- |
| 크기 | `size`, `width`, `height`, `fillMaxWidth`, `fillMaxSize`, `weight`(Row와 Column 안에서) |
| 여백 | `padding` |
| 그리기 | `background`, `border`, `clip`, `alpha` |
| 입력 | `clickable`, `toggleable`, `pointerInput` |
| 배치 | `align`, `offset` |
| 스크롤 | `verticalScroll(rememberScrollState())` |

- 적은 순서대로 적용된다. `padding(8.dp).background(Color.Red)`는 여백 바깥이 비고, `background(Color.Red).padding(8.dp)`는 여백까지 빨갛다.
- margin은 따로 없다. padding을 어디에 두느냐로 구분한다.

#### Lazy 목록

| 함수 | 용도 |
| --- | --- |
| `LazyColumn`, `LazyRow` | 세로, 가로 목록 |
| `LazyVerticalGrid` | 격자 |
| `item { }` | 항목 하나(머리글 등) |
| `items(list, key = { it.id }) { }` | 리스트의 항목들 |
| `itemsIndexed(list) { index, item -> }` | 인덱스와 함께 |
| `stickyHeader { }` | 스크롤 중 위에 고정되는 머리글 |

- `key`를 주면 항목이 이동하거나 삭제될 때 각 항목의 상태가 올바른 항목을 따라가고 불필요한 재구성이 줄어든다.
- 간격과 여백은 `contentPadding`과 `verticalArrangement = Arrangement.spacedBy(8.dp)`로 준다.
- 스크롤 위치는 `rememberLazyListState()`로 읽고 제어한다.
- `verticalScroll`이 붙은 Column 안에 LazyColumn을 넣으면 높이를 정할 수 없어 예외가 난다.

### 주의할 점

상태를 무조건 모든 Composable에 저장하지 않는다. 변경 가능한 목록을 직접 수정하면 관찰되지 않을 수 있다. 안정적 key와 상태 소유권을 고려한다.

### Android 실무에서는

사진 가이드 목록에서 항목 선택 이벤트만 ViewModel에 전달한다.

### 직접 써 보기

~~~kotlin
@Composable
fun NameList(names: List<String>, onSelect: ____) {
    ____(modifier = Modifier.fillMaxSize()) {
        ____(names) { name ->
            Text(
                text = name,
                modifier = Modifier
                    .____ { onSelect(name) }
                    .padding(16.dp)
            )
        }
    }
}
~~~

<details><summary>빈칸 정답</summary>

1. `(String) -> Unit`
2. `LazyColumn`
3. `items`
4. `clickable`

</details>

### 확인 문제

**문제 1.** 상태 호이스팅의 장점은?

- 재사용 및 테스트 용이
- 항상 객체 생성 증가
- UI가 상태를 가질 수 없게 됨

<details><summary>정답과 해설</summary>

**재사용 및 테스트 용이**

데이터와 이벤트를 분리해 하위 UI를 제어하고 재사용하기 쉽다.

</details>

**문제 2.** Modifier.padding(16.dp).clickable { } 와 Modifier.clickable { }.padding(16.dp) 의 차이는?

- 뒤쪽만 여백까지 클릭 영역이다
- 앞쪽만 여백까지 클릭 영역이다
- 둘 다 여백까지 클릭 영역이다

<details><summary>정답과 해설</summary>

**뒤쪽만 여백까지 클릭 영역이다**

Modifier는 쓴 순서대로 바깥에서 안으로 적용된다. clickable을 먼저 쓰면 그 뒤의 padding까지 클릭 영역에 들어간다.

</details>

## 4. 테마, Preview, 이미지, 애니메이션

**한 줄 요약:** 색과 글자는 MaterialTheme에서 꺼내 쓰고, 화면은 @Preview로 실행 없이 확인한다. 서버 이미지는 AsyncImage, 나타나고 사라지는 효과는 AnimatedVisibility를 쓴다.

~~~text
MaterialTheme(colorScheme = ...) · @Preview · AsyncImage(model = url, ...) · AnimatedVisibility(visible) { } · animateFloatAsState() · LocalContext.current
~~~

### Java

~~~java
// 테마: res/values/themes.xml, res/values-night/themes.xml
// 이미지: Glide
Glide.with(imageView).load(photo.getUrl()).into(imageView);

// 애니메이션
imageView.animate().scaleX(1f).scaleY(1f).start();

// 나타나고 사라짐
TransitionManager.beginDelayedTransition(container);
description.setVisibility(expanded ? View.VISIBLE : View.GONE);
~~~

### Kotlin

~~~kotlin
@Composable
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
}
~~~

### 코드 따라가기

1. AppTheme이 시스템 설정에 맞는 색 구성을 골라 content를 감쌈
2. expanded가 바뀌면 scale의 목표값이 바뀌고 중간 값이 자동으로 계산됨
3. AsyncImage가 이미지를 백그라운드에서 받아 표시하고 캐시함
4. graphicsLayer 람다 안에서 scale을 읽어 그리기 단계만 다시 실행
5. @Preview 두 개가 라이트와 다크 화면을 나란히 보여 줌

### 개념 정리

XML에서는 테마가 styles.xml에, 미리보기가 레이아웃 편집기에, 애니메이션이 별도 API에 흩어져 있었다. Compose에서는 전부 Composable 함수다. 테마는 content를 감싸는 함수이고, 안쪽에서는 매개변수 없이 MaterialTheme.colorScheme으로 값을 읽는다. 이렇게 위에서 제공하고 아래에서 읽는 장치가 CompositionLocal이다. 애니메이션은 목표 상태만 바꾸면 중간 값을 Compose가 계산한다.

#### MaterialTheme에서 꺼내 쓰는 값

| 값 | 예 |
| --- | --- |
| 색 | `MaterialTheme.colorScheme.primary`, `.surface`, `.error` |
| 글자 | `MaterialTheme.typography.titleMedium`, `.bodyLarge` |
| 모양 | `MaterialTheme.shapes.medium` |

- 배경색과 글자색은 짝으로 쓴다. `primary` 위에는 `onPrimary`, `surface` 위에는 `onSurface`다. 그래야 다크 모드에서도 읽힌다.
- Android 12부터는 `dynamicLightColorScheme(context)`로 배경화면 색을 따를 수 있다.

#### CompositionLocal

| 항목 | `compositionLocalOf` | `staticCompositionLocalOf` |
| --- | --- | --- |
| 값이 바뀌면 | 읽은 곳만 다시 실행 | 제공한 블록 전체가 다시 실행 |
| 알맞은 값 | 바뀔 수 있는 값 | 거의 안 바뀌는 값(간격, 테마) |

- 읽을 때는 `LocalContext.current`처럼 `.current`를 쓴다. 자주 쓰는 것은 `LocalContext`, `LocalDensity`, `LocalFocusManager`다.
- 어디서 온 값인지 코드에 드러나지 않으므로 화면 데이터나 ViewModel을 넘기는 데 쓰지 않는다. 데이터는 매개변수로 넘긴다.

#### 애니메이션 고르기

| 하려는 일 | API |
| --- | --- |
| 나타나고 사라짐 | `AnimatedVisibility(visible) { }` |
| 값 하나를 부드럽게 | `animateFloatAsState`, `animateDpAsState`, `animateColorAsState` |
| 내용이 늘고 줄 때 크기 | `Modifier.animateContentSize()` |
| 화면 상태 전환 | `AnimatedContent`, `Crossfade` |
| 목록 항목의 이동 | `Modifier.animateItem()`(key 필요) |

- 크기나 투명도, 이동은 `graphicsLayer { }`나 `offset { }`의 람다 안에서 읽는다. 매 프레임 재구성하지 않고 그리기 단계에서만 바뀐다.

#### @Preview

| 매개변수 | 역할 |
| --- | --- |
| `showBackground = true` | 흰 배경 표시 |
| `uiMode = Configuration.UI_MODE_NIGHT_YES` | 다크 모드로 보기 |
| `fontScale = 1.5f` | 큰 글자 설정에서 보기 |
| `widthDp`, `heightDp`, `device` | 화면 크기 지정 |
| `@PreviewParameter` | 여러 데이터로 한 번에 보기 |

- 미리보기에서는 ViewModel과 네트워크가 동작하지 않는다. 상태를 매개변수로 받는 Composable로 나눠야 미리보기가 쉽다.

### 주의할 점

색을 Color(0xFF...)로 직접 적으면 다크 모드에서 글자가 안 보이는 화면이 생긴다. MaterialTheme.colorScheme에서 꺼낸다. 또 미리보기에 ViewModel을 받는 화면을 그대로 넣으면 그려지지 않는다. 상태와 콜백만 받는 함수로 나눈 뒤 그 함수를 미리보기한다.

### Android 실무에서는

화면마다 라이트와 다크, 큰 글자(fontScale) 미리보기를 붙여 두면 기기 없이도 대부분의 레이아웃 문제를 찾는다. 이미지에는 contentDescription을 쓰고, 장식용이면 null을 명시한다.

### 직접 써 보기

~~~kotlin
@Composable
fun AppTheme(
    dark: Boolean = isSystemInDarkTheme(),
    content: ____
) {
    val colors = if (dark) darkColorScheme() else lightColorScheme()
    MaterialTheme(colorScheme = colors, content = content)
}

@Composable
fun PhotoCard(photo: Photo) {
    var expanded by rememberSaveable { mutableStateOf(false) }
    val scale by ____(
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
            style = ____.typography.titleMedium,
            color = MaterialTheme.colorScheme.primary
        )
        ____(visible = expanded) {
            Text(photo.description)
        }
    }
}

____(showBackground = true)
@Preview(uiMode = Configuration.UI_MODE_NIGHT_YES)
@Composable
private fun PhotoCardPreview() {
    AppTheme { PhotoCard(Photo("1", "바다", "", "여름 사진")) }
}
~~~

<details><summary>빈칸 정답</summary>

1. `@Composable () -> Unit`
2. `animateFloatAsState`
3. `MaterialTheme`
4. `AnimatedVisibility`
5. `@Preview`

</details>

### 확인 문제

**문제 1.** 안쪽 Composable이 매개변수 없이 MaterialTheme.colorScheme을 읽을 수 있는 이유는?

- 바깥에서 CompositionLocal로 제공했기 때문에
- 모든 색이 전역 상수로 선언되어 있기 때문에
- 컴파일러가 매개변수를 자동으로 추가하기 때문에

<details><summary>정답과 해설</summary>

**바깥에서 CompositionLocal로 제공했기 때문에**

MaterialTheme이 색, 글자, 모양을 CompositionLocal로 제공하고 안쪽에서는 가장 가까운 값을 읽는다.

</details>

**문제 2.** 애니메이션 값 scale을 graphicsLayer { } 람다 안에서 읽는 이유는?

- 매 프레임 재구성을 피하려고
- 애니메이션 시간을 늘리려고
- 람다 밖에서는 값을 읽을 수 없어서

<details><summary>정답과 해설</summary>

**매 프레임 재구성을 피하려고**

람다 안에서 읽으면 그리기 단계만 다시 실행된다. Composable 본문에서 읽으면 프레임마다 재구성된다.

</details>

**문제 3.** Modifier.background(Red).padding(16.dp)의 결과는?

- 빨간 배경 안쪽에 여백이 생긴다
- 빨간 배경 바깥쪽에 여백이 생긴다
- 순서와 상관없이 항상 같은 모양이다

<details><summary>정답과 해설</summary>

**빨간 배경 안쪽에 여백이 생긴다**

Modifier는 앞에서부터 바깥을 감싼다. 배경을 먼저 칠했으므로 여백은 배경 안쪽이다.

</details>

## 5. rememberSaveable과 Side Effect

**한 줄 요약:** 회전에도 남아야 하는 화면 상태는 rememberSaveable에 둔다. Composable 안에서 코루틴이나 리스너 등록이 필요하면 LaunchedEffect와 DisposableEffect를 쓴다. 본문에서 직접 부수 효과를 실행하지 않는다.

~~~text
rememberSaveable { mutableStateOf("") } · LaunchedEffect(key) { } · DisposableEffect(key) { onDispose { } } · rememberCoroutineScope()
~~~

### Java

~~~java
// View 시스템에서는 생명주기 콜백에 나눠 썼다.
@Override protected void onCreate(Bundle state) {
    if (state != null) memo = state.getString("memo");   // rememberSaveable
    viewModel.load(photoId);                             // LaunchedEffect
}
@Override protected void onSaveInstanceState(Bundle out) {
    out.putString("memo", memo);
}
@Override protected void onStart() { register(listener); }     // DisposableEffect
@Override protected void onStop() { unregister(listener); }    // onDispose
~~~

### Kotlin

~~~kotlin
@Composable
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
}
~~~

### 코드 따라가기

1. 화면이 처음 구성될 때 LaunchedEffect의 코루틴이 시작되어 load를 호출
2. 재구성이 일어나도 photoId가 같으면 다시 실행하지 않음
3. DisposableEffect가 옵저버를 등록하고 화면이 사라질 때 onDispose에서 해제
4. 버튼 클릭은 Composable 본문 밖이므로 rememberCoroutineScope로 코루틴을 시작
5. 화면을 회전하면 memo가 Bundle에서 복원됨

### 개념 정리

Composable 함수는 상태가 바뀔 때마다, 순서와 횟수를 예측할 수 없게 다시 호출된다. 그래서 본문에서 네트워크 호출이나 리스너 등록을 직접 하면 여러 번 실행된다. LaunchedEffect는 화면 구성에 들어올 때 코루틴을 시작하고, key가 바뀌면 취소한 뒤 다시 시작하며, 구성에서 빠지면 취소한다. DisposableEffect는 등록과 해제가 짝을 이루는 작업에 쓴다. 클릭 같은 이벤트 핸들러에서 코루틴을 시작하려면 rememberCoroutineScope를 쓴다. remember는 구성 변경(회전)에서 값을 잃고, rememberSaveable은 Bundle에 저장했다가 복원한다.

#### Effect API

| API | 실행되는 때 | 용도 |
| --- | --- | --- |
| `LaunchedEffect(key) { }` | 구성에 들어올 때. key가 바뀌면 취소하고 다시 | suspend 작업: 로딩, 스낵바, 애니메이션 |
| `rememberCoroutineScope()` | – | 클릭 같은 이벤트 핸들러에서 코루틴 시작 |
| `DisposableEffect(key) { onDispose { } }` | 들어올 때와 나갈 때 | 리스너와 옵저버의 등록과 해제 |
| `SideEffect { }` | 재구성이 성공할 때마다 | Compose 상태를 외부 객체에 알릴 때 |
| `produceState(초기값) { value = ... }` | 구성에 들어올 때 | suspend로 얻는 값을 State로 |
| `derivedStateOf { }` | 읽는 State가 바뀔 때 | 자주 바뀌는 값에서 덜 바뀌는 값을 계산 |
| `snapshotFlow { state }` | – | State를 Flow로 |
| `rememberUpdatedState(x)` | – | 오래 도는 effect 안에서 최신 값이나 람다를 참조 |

#### key 고르기

| key | 뜻 |
| --- | --- |
| `Unit` | 구성에 들어올 때 한 번. 화면에 다시 들어오면 또 실행된다 |
| 값 하나(`photoId`) | 그 값이 바뀌면 취소하고 다시 시작 |
| 값 여러 개 | 하나라도 바뀌면 다시 시작 |

- effect 안에서 쓰는 값 중 바뀌었을 때 다시 실행해야 하는 것은 key에 넣는다. 다시 실행할 필요는 없지만 최신 값이 필요하면 `rememberUpdatedState`를 쓴다.

#### rememberSaveable에 넣을 수 있는 것

- 기본 타입, String, Parcelable(`@Parcelize`), Serializable, 그리고 이들의 리스트.
- `@Serializable` 클래스는 `rememberSerializable`로 저장한다. 그 밖의 타입은 `Saver`를 만들어 넘긴다(`listSaver`, `mapSaver`).
- Bundle에는 크기 한도가 있다. 큰 데이터 대신 ID만 저장하고 내용은 다시 조회한다.

#### 상태를 두는 곳

| 상태 | 위치 |
| --- | --- |
| 서버나 DB에서 온 데이터, 화면 로직의 상태 | ViewModel(StateFlow) |
| 입력 중인 텍스트, 선택한 탭, 펼침 여부 | `rememberSaveable` |
| 애니메이션 진행 값 같은 순간 상태 | `remember` |

### 주의할 점

LaunchedEffect(Unit)은 화면에 들어올 때마다 실행된다. 뒤로 돌아왔을 때 다시 로딩되는 원인이 흔히 이것이다. 한 번만 필요한 로딩은 ViewModel의 init이나 stateIn에 둔다. rememberSaveable에는 Bundle에 들어갈 수 있는 타입(기본형, String, Parcelable)만 넣는다.

### Android 실무에서는

입력 중인 텍스트, 스크롤 위치, 선택한 탭은 rememberSaveable에, 서버에서 받은 데이터는 ViewModel에 둔다.

### 직접 써 보기

~~~kotlin
@Composable
fun DetailScreen(photoId: Long, viewModel: DetailViewModel, snackbar: SnackbarHostState) {
    var memo by ____ { mutableStateOf("") }
    val scope = ____()

    ____(photoId) {
        viewModel.load(photoId)
    }

    val lifecycleOwner = LocalLifecycleOwner.current
    ____(lifecycleOwner) {
        val observer = LifecycleEventObserver { _, event ->
            if (event == Lifecycle.Event.ON_RESUME) viewModel.refresh()
        }
        lifecycleOwner.lifecycle.addObserver(observer)
        ____ { lifecycleOwner.lifecycle.removeObserver(observer) }
    }

    Column {
        TextField(value = memo, onValueChange = { memo = it })
        Button(onClick = {
            scope.launch { snackbar.showSnackbar("저장됨") }
        }) { Text("저장") }
    }
}
~~~

<details><summary>빈칸 정답</summary>

1. `rememberSaveable`
2. `rememberCoroutineScope`
3. `LaunchedEffect`
4. `DisposableEffect`
5. `onDispose`

</details>

### 확인 문제

**문제 1.** Composable 본문에 viewModel.load()를 직접 쓰면 안 되는 이유는?

- 재구성될 때마다 다시 호출될 수 있어서
- suspend 함수라서 호출할 수 없어서
- Composable에서는 ViewModel을 참조할 수 없어서

<details><summary>정답과 해설</summary>

**재구성될 때마다 다시 호출될 수 있어서**

Composable은 몇 번이든 다시 실행될 수 있다. 한 번만 일어나야 하는 일은 Effect나 ViewModel로 옮긴다.

</details>

**문제 2.** 화면 회전 후에도 입력 중인 텍스트를 유지하려면?

- rememberSaveable
- remember
- LaunchedEffect

<details><summary>정답과 해설</summary>

**rememberSaveable**

remember는 Activity가 다시 만들어지면 값을 잃는다. rememberSaveable은 저장된 인스턴스 상태에 값을 넣어 둔다.

</details>

**문제 3.** LaunchedEffect(userId) { ... } 의 블록이 다시 실행되는 때는?

- userId 값이 바뀔 때
- 재구성될 때마다
- 한 번 실행된 뒤에는 다시 실행되지 않는다

<details><summary>정답과 해설</summary>

**userId 값이 바뀔 때**

key가 바뀌면 진행 중이던 코루틴을 취소하고 새로 시작한다. key가 같으면 재구성에도 유지된다.

</details>

## 6. Compose 성능: 재구성 건너뛰기와 상태 읽기 위치 (심화)

**한 줄 요약:** 재구성은 상태를 읽은 곳에서 일어난다. 자주 바뀌는 값은 읽는 위치를 아래로, 늦게 옮긴다. 목록에는 key를, 자주 바뀌는 값에서 계산한 조건에는 derivedStateOf를 쓴다.

~~~text
items(list, key = { it.id }) · remember { derivedStateOf { } } · Modifier.offset { } · @Immutable
~~~

### Java

~~~java
// RecyclerView에서 같은 고민을 하던 자리
class PhotoDiff extends DiffUtil.ItemCallback<Photo> {
    @Override public boolean areItemsTheSame(Photo a, Photo b) {
        return a.getId() == b.getId();          // key = { it.id }
    }
    @Override public boolean areContentsTheSame(Photo a, Photo b) {
        return a.equals(b);                      // 인자가 같으면 건너뛰기
    }
}
~~~

### Kotlin

~~~kotlin
@Composable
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
}
~~~

### 코드 따라가기

1. listState는 스크롤할 때마다 바뀜
2. derivedStateOf가 조건의 결과가 바뀔 때만 읽는 쪽에 알림
3. key 덕분에 항목이 이동해도 같은 항목으로 인식
4. PhotoRow는 photo가 같으면 재구성을 건너뜀
5. offset 람다 안에서 읽으면 재구성 없이 배치만 다시 수행

### 개념 정리

Compose는 상태를 읽은 Composable만 다시 실행하고, 다시 실행하더라도 인자가 그대로인 자식은 건너뛴다. Kotlin 2.0.20부터는 모든 재시작 가능한 Composable이 건너뛰기 대상이다(strong skipping). 안정적인 타입은 equals로, 불안정한 타입은 같은 객체인지(===)로 비교한다. 그래서 성능 문제의 대부분은 스크롤 위치처럼 매 프레임 바뀌는 값을 너무 위에서 읽거나, 매번 새 리스트를 만들어 넘기는 데서 나온다.

#### 화면을 그리는 세 단계

| 단계 | 하는 일 | 여기서 상태를 읽으면 |
| --- | --- | --- |
| Composition | Composable을 실행해 무엇을 그릴지 정한다 | 재구성부터 다시 |
| Layout | 크기와 위치를 정한다 | 배치부터 다시. 재구성은 건너뛴다 |
| Drawing | 그린다 | 그리기만 다시 |

- 자주 바뀌는 값일수록 늦은 단계에서 읽는다. `Modifier.offset { }`은 배치, `Modifier.graphicsLayer { }`와 `drawBehind { }`는 그리기 단계다.

#### 재구성을 건너뛰는 조건

| 인자의 종류 | 비교 방법 | 예 |
| --- | --- | --- |
| 안정적(stable) | `equals` | 기본 타입, String, val만 가진 data class, 람다 |
| 불안정(unstable) | `===` | `List`, `Map` 같은 컬렉션 인터페이스, var를 가진 클래스, Compose를 쓰지 않는 모듈의 클래스 |

- Kotlin 2.0.20부터 기본인 strong skipping 덕분에 불안정한 인자가 있어도 같은 객체면 건너뛴다. 람다도 자동으로 기억된다.
- 그래서 리스트를 화면 본문에서 매번 새로 만들지 않는 것이 중요하다. 정렬과 필터는 ViewModel이나 `remember(list) { }`에서 한다.
- `@Immutable`과 `@Stable`은 ===가 아니라 equals로 비교하게 만들고 싶을 때만 붙인다. 사실이 아닌 클래스에 붙이면 화면이 갱신되지 않는다.

#### 상황별 해결

| 증상 | 원인 | 고치는 방법 |
| --- | --- | --- |
| 항목 하나를 바꾸면 목록이 통째로 재구성 | key가 없다 | `items(list, key = { it.id })` |
| 스크롤할 때마다 화면 전체가 재구성 | 위쪽에서 스크롤 값을 읽는다 | `derivedStateOf`, 또는 값 대신 `() -> Int`를 넘긴다 |
| 입력할 때마다 느려진다 | 본문에서 정렬, 필터 | `remember(list, query) { }`나 ViewModel로 |
| 처음 실행이 느리다 | 아직 컴파일되지 않은 코드 | Baseline Profile |

#### remember, derivedStateOf 고르기

| 하려는 일 | 쓸 것 |
| --- | --- |
| 입력이 바뀔 때마다 다시 계산하고 저장 | `remember(input) { 계산 }` |
| 자주 바뀌는 상태에서 드물게 바뀌는 결과를 뽑기 | `remember { derivedStateOf { } }` |
| 값의 변화를 코루틴에서 처리 | `snapshotFlow { }` |

#### 측정하는 순서

- 릴리스 빌드로 느린지 먼저 확인한다. 디버그 빌드는 원래 느리다.
- Layout Inspector에서 재구성 횟수와 건너뛴 횟수를 본다.
- 숫자로 비교하려면 Macrobenchmark로 프레임 시간을 잰다.

### 주의할 점

derivedStateOf는 입력이 결과보다 자주 바뀔 때만 이득이다. 단순히 두 값을 합치는 데 쓰면 비용만 든다. 디버그 빌드의 느린 화면으로 판단하지 않는다. 릴리스 빌드에서 측정한다.

### Android 실무에서는

Layout Inspector의 재구성 횟수로 원인을 찾은 뒤 고친다. 화면이 느릴 때 먼저 볼 것은 목록의 key, 본문에서 하는 정렬과 필터, 스크롤 값을 읽는 위치다.

### 직접 써 보기

~~~kotlin
@Composable
fun PhotoList(photos: List<Photo>, onClick: (Long) -> Unit) {
    val listState = rememberLazyListState()

    val showTopButton by remember {
        ____ { listState.firstVisibleItemIndex > 5 }
    }

    Box {
        LazyColumn(state = listState) {
            items(photos, key = { it.____ }) { photo ->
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
        modifier = Modifier.offset ____ IntOffset(0, -scroll() / 2) }
    )
}
~~~

<details><summary>빈칸 정답</summary>

1. `derivedStateOf`
2. `id`
3. `{`

</details>

### 확인 문제

**문제 1.** Modifier.offset(y = scroll.dp) 대신 Modifier.offset { } 람다를 쓰는 이유는?

- 재구성 없이 배치 단계에서만 값을 읽어서
- 람다를 쓰면 애니메이션이 자동으로 붙어서
- dp를 px로 바꿀 필요가 없어서

<details><summary>정답과 해설</summary>

**재구성 없이 배치 단계에서만 값을 읽어서**

람다 버전은 상태를 배치 단계에서 읽는다. 스크롤마다 Composable을 다시 실행하지 않는다.

</details>

**문제 2.** derivedStateOf가 맞는 상황은?

- 스크롤 위치에서 버튼 표시 여부를 계산할 때
- firstName과 lastName을 이어 붙일 때
- 서버에서 목록을 불러올 때

<details><summary>정답과 해설</summary>

**스크롤 위치에서 버튼 표시 여부를 계산할 때**

입력(스크롤 위치)은 매우 자주 바뀌고 결과(표시 여부)는 드물게 바뀔 때 재구성 횟수가 줄어든다.

</details>

**문제 3.** strong skipping에서 List<Photo> 같은 불안정한 인자는 어떻게 비교되나?

- 같은 객체인지(===)로 비교한다
- equals로 요소를 전부 비교한다
- 비교하지 않고 항상 재구성한다

<details><summary>정답과 해설</summary>

**같은 객체인지(===)로 비교한다**

불안정한 타입은 참조로 비교한다. 내용이 같아도 매번 새 리스트를 만들어 넘기면 건너뛰지 못한다.

</details>

## 종합 실습

상태 없는 NameList를 작성하고 선택 이벤트를 부모에 전달하도록 구성하세요.

<details><summary>예시 답안</summary>

~~~kotlin
@Composable
fun NameList(names: List<String>, onSelect: (String) -> Unit) {
    LazyColumn {
        items(names) { name ->
            Text(name, modifier = Modifier.clickable { onSelect(name) })
        }
    }
}
~~~

</details>

## 면접에서 설명해 보기

Compose 재구성은 전체 Activity를 새로 생성한다는 뜻인가? 아니다. 관찰 상태의 변경에 따른 구성 갱신이다.

---

> fun main이 있는 예제는 Kotlin Playground에서 그대로 실행할 수 있습니다. Android 예제는 발췌 코드이며 Gradle 의존성과 import가 필요합니다.
