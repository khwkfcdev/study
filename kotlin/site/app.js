"use strict";
const lessons=curriculum.flatMap((part,pi)=>part.lessons.map(l=>({...l,part:part.part,pi})));
const totalSections=lessons.reduce((sum,l)=>sum+l.sections.length,0);
const KEY="kotlinAcademy.study.v1";
const defaultState=()=>({version:1,completed:{},answers:{},wrong:{},notes:{},drafts:{},bookmarks:{},projects:{},last:{lesson:2,section:0},theme:"light"});
let state=defaultState(),storageOK=true;
function safeState(raw){
 if(!raw||raw.version!==1)throw new Error("지원되지 않는 백업 형식");
 const clean=defaultState();
 for(const k of ["completed","answers","wrong","notes","drafts","bookmarks","projects"]){
  if(raw[k]&&typeof raw[k]==="object"&&!Array.isArray(raw[k])) {
   for(const [id,val] of Object.entries(raw[k])){
    const match=id.match(/^(\d+)-(\d+)$/);
    const valid=match&&lessons[+match[1]]&&lessons[+match[1]].sections[+match[2]];
    if(k==="projects"||k==="drafts"){if(/^\d+$/.test(id)&&lessons[+id]&&(k==="projects"?typeof val==="boolean":typeof val==="string"))clean[k][id]=val;}
    else if(valid){
     if(k==="notes"&&typeof val==="string")clean[k][id]=val;
     else if(["completed","wrong","bookmarks"].includes(k)&&val===true)clean[k][id]=true;
     else if(k==="answers"&&Number.isInteger(val)&&val>=0&&val<lessons[+match[1]].sections[+match[2]].quiz.options.length)clean[k][id]=val;
    }
   }
  }
 }
 const last=raw.last;if(last&&Number.isInteger(last.lesson)&&lessons[last.lesson]&&Number.isInteger(last.section)&&last.section>=0&&last.section<=lessons[last.lesson].sections.length)clean.last={lesson:last.lesson,section:last.section};
 clean.theme=raw.theme==="dark"?"dark":"light";return clean;
}
try{const raw=localStorage.getItem(KEY);if(raw)state=safeState(JSON.parse(raw));}catch(e){storageOK=false;}
const $=id=>document.getElementById(id);
function save(){
 try{localStorage.setItem(KEY,JSON.stringify(state));storageOK=true;}catch(e){storageOK=false;}
 $("saveStatus").innerHTML=storageOK?'<span class="dot"></span> 이 브라우저에 저장됨':'<span style="color:var(--danger)">저장 실패 · 백업 필요</span>';
}
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const sectionKey=(l,s)=>l+"-"+s;
const doneCount=()=>Object.keys(state.completed).length;
const lessonDone=l=>lessons[l].sections.every((_,s)=>state.completed[sectionKey(l,s)]);
const doneLessons=()=>lessons.filter((_,l)=>lessonDone(l)).length;
const correctCount=()=>Object.entries(state.answers).filter(([k,v])=>{const [l,s]=k.split("-").map(Number);return lessons[l]?.sections[s]?.quiz.answer===v;}).length;
const percent=()=>Math.round(doneCount()/totalSections*100);
const openParts=new Set([lessons[state.last.lesson].pi]);
let view={type:"lesson",lesson:state.last.lesson,section:state.last.section},codeMode="kotlin",selected=null,toastTimer;
const examples=[
`val name = "Kim"
val raw = "12"
val count = raw.toIntOrNull() ?: 0
println("$name: $count 개")`,
`fun show(id: String?, name: String?) {
    val userId = id ?: return
    val label = name ?: "Unknown"
    println("$userId: $label")
}`,
`fun message(code: Int) = when (code) {
    in 200..299 -> "성공"
    in 400..499 -> "요청 오류"
    in 500..599 -> "서버 오류"
    else -> "기타"
}
for (i in 0 until 10 step 2) println(i)`,
`fun request(path: String, timeout: Int = 30) =
    "$path (timeout=$timeout)"
fun sum(vararg values: Int): Int = values.sum()
println(sum(1, 2, 3))`,
`class Counter {
    var count = 0
        private set
    fun increment() { count++ }
}`,
`sealed interface UiState {
    data object Loading : UiState
    data class Success(val data: String) : UiState
    data class Error(val message: String) : UiState
}
fun label(state: UiState) = when (state) {
    UiState.Loading -> "로딩"
    is UiState.Success -> state.data
    is UiState.Error -> state.message
}`,
`interface Repository { fun load(): String }
class LocalRepository : Repository {
    override fun load() = "local"
}
class FakeRepository : Repository {
    override fun load() = "fake"
}
fun show(repo: Repository) = println(repo.load())`,
`fun transform(n: Int, first: (Int) -> Int, second: (Int) -> Int): Int =
    second(first(n))
fun twice(n: Int) = n * 2
println(transform(3, ::twice) { it + 1 }) // 7`,
`data class Product(val name: String, val price: Int)
val products = listOf(Product("A", 1000), Product("Apple", 3000))
val result = products.filter { it.price >= 2000 }
    .groupBy { it.name.first() }
println(result)`,
`fun String?.displayName(): String = this ?: "Unknown"
// Android View 확장
fun View.hide() { visibility = View.GONE }`,
`// Activity 내부 예시
val intent = Intent(this, DetailActivity::class.java).apply {
    putExtra("id", "1")
}
val title: String? = "Hello"
val length = title?.let { it.length }`,
`class Box<T>(val value: T)
interface Source<out T> { fun get(): T }
interface Sink<in T> { fun put(value: T) }
fun read(source: Source<Any>) = source.get()`,
`interface Logger { fun log(s: String) }
class RealLogger : Logger {
    override fun log(s: String) = println(s)
}
class Service(logger: Logger) : Logger by logger
val config by lazy { println("init"); "value" }`,
`class Utils {
    companion object {
        @JvmStatic
        @JvmOverloads
        fun greet(name: String = "Guest") = "Hello $name"
    }
}
// Java: Utils.greet()`,
`viewModelScope.launch {
    try {
        val user = async { repository.loadUser() }
        val posts = async { repository.loadPosts() }
        render(user.await(), posts.await())
    } catch (e: CancellationException) {
        throw e
    } catch (e: Exception) {
        showError(e)
    }
}`,
`private val _state = MutableStateFlow<UiState>(UiState.Loading)
val state = _state.asStateFlow()
fun update(value: UiState) {
    _state.value = value
}`,
`@Composable
fun NameList(names: List<String>, onSelect: (String) -> Unit) {
    LazyColumn {
        items(names) { name ->
            Text(name, modifier = Modifier.clickable { onSelect(name) })
        }
    }
}`,
`interface PhotoRepository {
    suspend fun list(): List<Photo>
}
class FakePhotoRepository : PhotoRepository {
    override suspend fun list() = emptyList<Photo>()
}
// ViewModel: repository.list() 호출 후 UiState.Success로 변경`,
`// 모듈별 저장 책임
interface PhotoRepository {
    fun observePhotos(): Flow<List<Photo>>
    suspend fun refresh()
}
// Room: PhotoDao.observe() / insert()
// Retrofit: PhotoApi.getPhoto(id)
// DataStore: 테마·사용자 설정의 Flow와 edit`,
`sealed interface CameraState {
    data object PermissionRequired : CameraState
    data object Ready : CameraState
    data class Captured(val path: String) : CameraState
}
// 테스트: 권한 없음 → PermissionRequired
// 승인 → Ready
// 촬영 성공 → Captured
// 저장 실패 → 오류 상태 및 재시도 정책 추가`
];
function parseHash(){
 const hash=location.hash.slice(1);
 if(["home","wrong","notes","bookmarks","glossary"].includes(hash))return {type:hash};
 const m=hash.match(/^lesson-(\d+)-(\d+)$/);
 if(m){const l=+m[1],s=+m[2];if(lessons[l]&&s>=0&&s<=lessons[l].sections.length)return {type:"lesson",lesson:l,section:s};}
 return {type:"lesson",...state.last};
}
function navigate(type,l,s){
 const hash=type==="lesson"?"lesson-"+l+"-"+s:type;
 if(location.hash==="#"+hash){view=parseHash();render();window.scrollTo(0,0);}else location.hash=hash;
 closeMobile();
}
function closeMobile(){$("sidebar").classList.remove("mobile-open");$("overlay").classList.remove("show");}
function lessonNav(l,s=0){navigate("lesson",l,s)}
function showToast(t){const toast=$("toast");toast.textContent=t;toast.style.display="block";clearTimeout(toastTimer);toastTimer=setTimeout(()=>toast.style.display="none",2300)}
function updateSidebar(){
 const sb=$("sidebar"),scroll=sb.scrollTop;
 const menus=[["home","⌂","학습 대시보드"],["glossary","⌕","문법 사전"],["wrong","◫","오답 노트"],["notes","✎","질문 · 메모"],["bookmarks","☆","북마크"]];
 let idx=0;
 sb.innerHTML='<div class="sidebar-overview">나의 학습 진도 <span id="overallPct">'+percent()+'%</span></div><div class="progress-track"><span style="width:'+percent()+'%"></span></div><div class="progress-detail">'+doneCount()+' / '+totalSections+' 문법 학습 · '+doneLessons()+' / '+lessons.length+'강 완료</div><nav class="sidebar-nav">'+menus.map(([type,icon,title])=>'<button class="nav-item '+(view.type===type?"active":"")+'" data-view="'+type+'"><span class="nav-icon">'+icon+'</span><strong>'+title+'</strong>'+((type==="wrong"||type==="notes"||type==="bookmarks")?'<span class="pill-count">'+Object.keys(state[type==="wrong"?"wrong":type]).filter(k=>Boolean(state[type][k]?.trim?state[type][k].trim():state[type][k])).length+'</span>':"")+'</button>').join("")+'</nav>'+curriculum.map((p,pi)=>'<details class="part" data-part="'+pi+'" '+(openParts.has(pi)?"open":"")+'><summary>'+esc(p.part)+'</summary>'+p.lessons.map(l=>{const n=idx++;const active=view.type==="lesson"&&view.lesson===n;return '<button class="lesson-button '+(active?"active ":"")+(lessonDone(n)?"done":"")+'" data-l="'+n+'"><span class="lesson-status">'+(lessonDone(n)?"✓":active?"•":"")+'</span><span class="lesson-number">'+String(n+1).padStart(2,"0")+'</span><span class="lesson-name">'+esc(l.title)+'</span></button>';}).join("")+'</details>').join("");
 sb.querySelectorAll("details").forEach(el=>el.addEventListener("toggle",()=>{if(el.open)openParts.add(+el.dataset.part);else openParts.delete(+el.dataset.part)}));
 sb.querySelectorAll("[data-view]").forEach(el=>el.onclick=()=>navigate(el.dataset.view));
 sb.querySelectorAll("[data-l]").forEach(el=>el.onclick=()=>{const l=+el.dataset.l;const next=lessons[l].sections.findIndex((s,i)=>!state.completed[sectionKey(l,i)]);lessonNav(l,next===-1?0:next)});
 sb.scrollTop=scroll;
}
function highlight(line){
 const re=/(\/\/.*$|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|@[\w]+|\b(?:val|var|fun|class|data|sealed|interface|object|enum|override|open|abstract|private|public|protected|internal|return|if|else|when|in|is|as|for|while|do|break|continue|try|catch|finally|throw|suspend|inline|reified|crossinline|noinline|operator|infix|by|this|super|import|package|const|true|false|null|int|long|void|new|static|final|boolean|extends|implements)\b|\b\d+(?:\.\d+)?[Lf]?\b)/g;
 let result="",last=0;
 for(const m of line.matchAll(re)){result+=esc(line.slice(last,m.index));const x=m[0];const cls=x.startsWith("//")?"tok-comment":x.startsWith('"')||x.startsWith("'")?"tok-str":x.startsWith("@")?"tok-annotation":/^\d/.test(x)?"tok-number":"tok-key";result+='<span class="'+cls+'">'+esc(x)+'</span>';last=m.index+x.length;}
 return result+esc(line.slice(last));
}
function codePane(code,lang){return '<div class="code-pane"><div class="code-language">'+lang+'</div><pre class="code-block"><code>'+code.split("\n").map((line,i)=>'<span class="code-line"><span class="line-num" aria-hidden="true">'+(i+1)+'</span><span class="code-part">'+highlight(line)+'</span></span>').join("")+'</code></pre></div>'}
function renderCode(sec){
 const el=$("comparison");if(!el)return;
 el.innerHTML='<div class="code-tabs"><button data-mode="kotlin" class="'+(codeMode==="kotlin"?"active":"")+'">Kotlin</button><button data-mode="java" class="'+(codeMode==="java"?"active":"")+'">Java</button><button data-mode="both" class="'+(codeMode==="both"?"active":"")+'">나란히 비교</button><button class="copy-btn" id="copyExample">코드 복사</button></div><div class="code-wrap '+(codeMode==="both"?"split":"")+'">'+(codeMode!=="java"?codePane(sec.kotlin,"KOTLIN"):"")+(codeMode!=="kotlin"?codePane(sec.java,"JAVA · 개념 비교"):"")+'</div>';
 el.querySelectorAll("[data-mode]").forEach(b=>b.onclick=()=>{codeMode=b.dataset.mode;renderCode(sec)});
 $("copyExample").onclick=()=>copyText(codeMode==="java"?sec.java:codeMode==="both"?"// Kotlin\n"+sec.kotlin+"\n\n// Java\n"+sec.java:sec.kotlin);
}
async function copyText(t){try{await navigator.clipboard.writeText(t);showToast("코드를 복사했습니다.");}catch(e){const x=document.createElement("textarea");x.value=t;document.body.append(x);x.select();try{document.execCommand("copy");showToast("코드를 복사했습니다.");}catch(e){showToast("복사할 수 없습니다. 직접 선택해 주세요.");}x.remove();}}
function renderRight(l,s){
 const right=$("right");
 if(view.type!=="lesson"){right.innerHTML='<div class="right-inner"><h3>학습 가이드</h3><div class="right-card"><strong>학습 기록은 자동 저장됩니다.</strong>기기 간 이동할 때 학습 데이터 백업을 이용하세요.</div><div class="right-actions"><button data-settings>⚙ 학습 데이터 관리</button><a href="https://kotlinlang.org/docs/home.html" target="_blank" rel="noopener">Kotlin 공식 문서</a><a href="https://play.kotlinlang.org/" target="_blank" rel="noopener">Kotlin Playground</a></div></div>';right.querySelector("[data-settings]").onclick=()=>$("settingsDialog").showModal();return}
 const lesson=lessons[l],count=lesson.sections.filter((_,i)=>state.completed[sectionKey(l,i)]).length;
 right.innerHTML='<div class="right-inner"><h3>이 강의에서 배울 내용</h3><div class="right-lesson-progress"><div class="progress-track"><span style="width:'+Math.round(count/lesson.sections.length*100)+'%"></span></div><div class="progress-detail">'+count+' / '+lesson.sections.length+' 주제 완료</div></div><nav class="toc-links">'+lesson.sections.map((sec,i)=>'<button class="toc-link '+(i===s?"active":"")+'" data-sec="'+i+'"><span>'+(state.completed[sectionKey(l,i)]?"✓":String(i+1).padStart(2,"0"))+'</span>'+esc(sec.title)+'</button>').join("")+'<button class="toc-link '+(s===lesson.sections.length?"active":"")+'" data-sec="'+lesson.sections.length+'">✎ 종합 실습 · 면접</button></nav><div class="right-actions">'+(s<lesson.sections.length?'<button data-anchor="explain">☷ 문법 설명</button><button data-anchor="codeAnchor">⌘ 코드 비교</button><button data-anchor="stepsAnchor">≋ 내부 동작</button><button data-anchor="quizAnchor">◉ 이해도 문제</button><button data-anchor="noteAnchor">✎ 질문 / 메모</button>':'')+'<a href="https://play.kotlinlang.org/" target="_blank" rel="noopener">Kotlin Playground 열기</a></div><div class="right-card"><strong>학습 팁</strong>Java 코드와 실행 단계부터 읽고, 퀴즈를 풀어 이해한 뒤 다음 주제로 이동하세요.</div></div>';
 right.querySelectorAll("[data-sec]").forEach(b=>b.onclick=()=>lessonNav(l,+b.dataset.sec));
 right.querySelectorAll("[data-anchor]").forEach(b=>b.onclick=()=>$(b.dataset.anchor)?.scrollIntoView({behavior:"smooth"}));
}
function renderQuiz(l,s){
 const sec=lessons[l].sections[s],q=sec.quiz,key=sectionKey(l,s),submitted=Number.isInteger(state.answers[key]),choice=submitted?state.answers[key]:selected;
 const isCorrect=submitted&&choice===q.answer;
 $("quizBody").innerHTML='<div class="quiz-question">'+esc(q.question)+'</div><div class="quiz-options">'+q.options.map((opt,i)=>'<button class="quiz-option '+(submitted?(i===q.answer?"correct":i===choice?"wrong":""):i===choice?"selected":"")+'" data-answer="'+i+'" '+(submitted?"disabled":"")+'><span class="option-letter">'+String.fromCharCode(65+i)+'</span><span>'+esc(opt)+'</span></button>').join("")+'</div>'+(submitted?'<div class="quiz-feedback '+(isCorrect?"correct":"wrong")+'"><strong>'+(isCorrect?"정답!":"다시 확인해 보세요.")+'</strong> '+esc(q.explain)+'</div>':"")+'<div class="quiz-submit">'+(submitted?'<button class="secondary" id="retryBtn">다시 풀기</button>':'<button class="primary" id="checkBtn" '+(selected===null?"disabled":"")+'>정답 확인</button>')+'</div>';
 $("quizBody").querySelectorAll("[data-answer]").forEach(b=>b.onclick=()=>{selected=+b.dataset.answer;renderQuiz(l,s)});
 if($("checkBtn"))$("checkBtn").onclick=()=>{if(selected===null)return;state.answers[key]=selected;if(selected===q.answer)delete state.wrong[key];else state.wrong[key]=true;save();renderQuiz(l,s);updateSidebar();};
 if($("retryBtn"))$("retryBtn").onclick=()=>{delete state.answers[key];selected=null;save();renderQuiz(l,s)};
}
function simHTML(l,s){
 if(l===2&&s===0)return '<section class="section-card sim"><h3>직접 실험하기 · if 표현식</h3><div class="sim-controls"><label>a 값<input id="simA" type="number" value="10"></label><label>b 값<input id="simB" type="number" value="20"></label></div><div class="sim-nodes" id="simNodes"></div><div class="sim-result" id="simResult"></div><p class="small-meta">이 실습은 입력에 따른 if 표현식의 동작을 시각적으로 모의 실행합니다.</p></section>';
 if(l===1&&s===0)return '<section class="section-card sim"><h3>직접 실험하기 · Null Safety</h3><div class="sim-controls"><label>입력 타입<select id="simNull"><option value="string">String 값 있음</option><option value="null">null</option></select></label><label>문자열<input id="simName" value="Kotlin"></label></div><div id="nullResults"></div><p class="small-meta">Safe Call, Elvis, Non-null Assertion의 결과를 비교하는 모의 실습입니다.</p></section>';
 if(l===2&&s===2)return '<section class="section-card sim"><h3>직접 실험하기 · Range</h3><div class="sim-controls"><label>시작<input id="rangeStart" type="number" value="1"></label><label>끝<input id="rangeEnd" type="number" value="5"></label><label>step<input id="rangeStep" type="number" min="1" max="100" value="2"></label><label>범위 종류<select id="rangeMode"><option value="inclusive">.. 끝 포함</option><option value="exclusive">until 끝 제외</option><option value="down">downTo 감소</option></select></label></div><div class="number-flow" id="rangeValues"></div><p class="small-meta" id="rangeCode"></p></section>';
 if(l===2&&s===1)return '<section class="section-card sim"><h3>직접 실험하기 · HTTP when</h3><div class="sim-controls"><label>HTTP 코드<input id="whenCode" type="number" value="404"></label></div><div class="sim-result" id="whenResult"></div><p class="small-meta">200, 201 → 성공 / 400..499 → 요청 오류 / 500..599 → 서버 오류 / 나머지 → 기타</p></section>';
 return "";
}
function initSim(l,s){
 if(l===2&&s===0){const fn=()=>{const a=Number($("simA").value),b=Number($("simB").value),valid=$("simA").value!==""&&$("simB").value!==""&&Number.isSafeInteger(a)&&Number.isSafeInteger(b);if(!valid){$("simNodes").innerHTML="";$("simResult").textContent="정수를 입력하세요.";return}const yes=a>b;$("simNodes").innerHTML='<div class="sim-node '+(yes?"active":"")+'">if · '+(yes?"실행":"건너뜀")+'<b>a = '+a+'</b></div><div class="sim-node '+(!yes?"active":"")+'">else · '+(!yes?"실행":"건너뜀")+'<b>b = '+b+'</b></div>';$("simResult").innerHTML='<span>'+a+' &gt; '+b+' = '+yes+'</span><b>max = '+(yes?a:b)+'</b>';};$("simA").oninput=fn;$("simB").oninput=fn;fn();}
 if(l===1&&s===0){const fn=()=>{const n=$("simNull").value==="null"?null:$("simName").value;$("simName").disabled=n===null;$("nullResults").innerHTML=[["name?.length",n===null?"null":n.length],["name?.length ?: 0",n===null?0:n.length],["name!!.length",n===null?"NullPointerException":n.length]].map(([c,r])=>'<div class="list-record"><code class="list-record-content">'+esc(c)+'</code><strong>'+esc(r)+'</strong></div>').join("")};$("simNull").onchange=fn;$("simName").oninput=fn;fn();}
 if(l===2&&s===2){const fn=()=>{const a=Number($("rangeStart").value),b=Number($("rangeEnd").value),k=Number($("rangeStep").value),m=$("rangeMode").value,arr=[];if([a,b,k].every(Number.isSafeInteger)&&k>0&&Math.abs(a)<=2147483647&&Math.abs(b)<=2147483647){for(let x=a;arr.length<80&&(m==="down"?x>=b:m==="exclusive"?x<b:x<=b);x+=m==="down"?-k:k)arr.push(x);}$("rangeValues").innerHTML=arr.length?arr.map(x=>'<span class="num-token">'+x+'</span>').join("")+(arr.length===80?"…":""):"<span class='small-meta'>빈 범위 또는 잘못된 입력</span>";$("rangeCode").textContent="for (i in "+a+(m==="down"?" downTo ":m==="exclusive"?" until ":"..")+b+" step "+k+") · 최대 80개 표시";};["rangeStart","rangeEnd","rangeStep","rangeMode"].forEach(id=>$(id).oninput=fn);fn();}
 if(l===2&&s===1){const fn=()=>{const x=Number($("whenCode").value),r=x===200||x===201?"성공":x>=400&&x<=499?"요청 오류":x>=500&&x<=599?"서버 오류":"기타";$("whenResult").textContent=$("whenCode").value!==""&&Number.isInteger(x)?x+" → "+r:"정수를 입력하세요.";};$("whenCode").oninput=fn;fn();}
}
function symbolCards(sec){
 const found=symbols.filter(item=>item[3].test(sec.kotlin)||item[3].test(sec.syntax));
 if(!found.length)return "";
 return '<details class="symbol-detail"><summary>코드 속 기호와 키워드 하나씩 이해하기 <span>'+found.length+'개</span></summary><div class="symbol-list">'+found.map(([name,meaning,example])=>'<div class="symbol-entry"><code>'+esc(name)+'</code><p>'+esc(meaning)+'</p><code class="symbol-example">'+esc(example)+'</code></div>').join("")+'</div></details>';
}
function renderLesson(l,s){
 const lesson=lessons[l],project=s===lesson.sections.length,sec=lesson.sections[s],key=sectionKey(l,s);
 const n=String(l+1).padStart(2,"0"),title=esc(lesson.title);
 const head='<div class="breadcrumb"><button data-home>커리큘럼</button><span>/</span><span>'+esc(lesson.part)+'</span><span>/</span><span>'+n+'강</span></div><header class="lesson-header"><div class="eyebrow"><span></span> LESSON '+n+'</div><h1 class="lesson-title">'+title+'</h1><p class="intro">'+esc(lesson.desc)+'</p><div class="lesson-meta"><span class="chip">주제 '+lesson.sections.length+'개</span><span>코드 비교 · 실무 · 퀴즈</span><span>·</span><span>'+lesson.sections.filter((_,i)=>state.completed[sectionKey(l,i)]).length+' / '+lesson.sections.length+' 학습 완료</span></div></header><div class="section-nav" aria-label="강의 세부 주제">'+lesson.sections.map((x,i)=>'<button class="'+(s===i?"active ":"")+(state.completed[sectionKey(l,i)]?"done":"")+'" data-section="'+i+'">'+esc(x.title)+'</button>').join("")+'<button class="'+(project?"active ":"")+(state.projects[l]?"done":"")+'" data-section="'+lesson.sections.length+'">종합 실습</button></div>';
 if(project){
  $("main").innerHTML=head+'<div class="section-heading"><div><div class="smallnum">PRACTICE</div><h2>종합 코딩 실습</h2></div></div><div class="section-card"><h3>직접 작성해 보세요</h3><p>'+esc(lesson.project)+'</p><textarea id="draftArea" class="practice-input" spellcheck="false" placeholder="// 여기에 Kotlin 코드를 작성하세요">'+esc(state.drafts[l]||"")+'</textarea><div class="practice-actions"><button class="secondary" id="copyDraft">작성 코드 복사</button><a class="secondary" href="https://play.kotlinlang.org/" target="_blank" rel="noopener">Playground에서 실제 실행</a><button class="secondary" id="showSolution">예시 답안 보기</button></div><p class="small-meta" style="margin-top:12px">코드는 이 브라우저에 저장됩니다. 사이트 내 컴파일러 대신 Playground에서 실행하세요. Android 실습은 Android Studio 및 프로젝트 의존성이 필요합니다.</p><div id="solution" hidden style="margin-top:15px"><div class="code-comparison">'+codePane(examples[l],"KOTLIN · 예시 답안")+'</div><button class="quiet-btn" id="copySolution">예시 답안 복사</button></div></div><section class="section-card interview-box"><h3>기술 면접 정리</h3><p>'+esc(lesson.interview)+'</p></section><div class="lesson-footer"><button class="secondary" id="prevBtn">이전 주제</button><button class="primary" id="projectDone">'+(state.projects[l]?"실습 다시 완료":"실습 완료")+(l<lessons.length-1?" · 다음 강의":" · 대시보드")+'</button></div>';
  $("draftArea").oninput=e=>{state.drafts[l]=e.target.value;save()};
  $("copyDraft").onclick=()=>copyText($("draftArea").value);
  $("showSolution").onclick=()=>{const sol=$("solution");sol.hidden=!sol.hidden;$("showSolution").textContent=sol.hidden?"예시 답안 보기":"예시 답안 닫기"};
  $("copySolution").onclick=()=>copyText(examples[l]);
  $("prevBtn").onclick=()=>lessonNav(l,lesson.sections.length-1);
  $("projectDone").onclick=()=>{state.projects[l]=true;save();showToast("종합 실습을 완료했습니다.");l<lessons.length-1?lessonNav(l+1,0):navigate("home")};
 }else{
  const done=!!state.completed[key];
  $("main").innerHTML=head+'<section id="explain"><div class="section-heading"><div><div class="smallnum">TOPIC '+String(s+1).padStart(2,"0")+' / '+String(lesson.sections.length).padStart(2,"0")+'</div><h2>'+esc(sec.title)+'</h2></div><button class="bookmark '+(state.bookmarks[key]?"active":"")+'" id="bookmarkBtn">'+(state.bookmarks[key]?"★ 저장됨":"☆ 북마크")+'</button></div><div class="syntax-card"><span class="label">문법 해부 · 새로운 표현</span><code>'+esc(sec.syntax)+'</code></div><div class="mini-heading">왜 이렇게 동작할까?</div><p class="prose">'+esc(sec.why)+'</p></section><section id="codeAnchor"><div class="mini-heading">Java와 Kotlin 코드 비교</div><div id="comparison" class="code-comparison"></div>'+symbolCards(sec)+'</section><section class="section-card" id="stepsAnchor"><h3>실행 순서와 내부 동작</h3><ol class="steps">'+sec.steps.map((t,i)=>'<li><span class="step-num">'+(i+1)+'</span><span>'+esc(t)+'</span></li>').join("")+'</ol></section>'+simHTML(l,s)+'<div class="callout warn"><strong>주의해야 할 점</strong>'+esc(sec.pitfall)+'</div><div class="callout practical"><strong>Android 실무에서는</strong>'+esc(sec.practice)+'</div><section class="section-card" id="quizAnchor"><div class="note-head"><h3>이해도 확인</h3><span>1문제 · 즉시 해설</span></div><div id="quizBody"></div></section><section class="section-card" id="noteAnchor"><div class="note-head"><h3>질문 · 학습 메모</h3><span id="noteStatus">자동 저장</span></div><textarea id="noteArea" class="note-area" placeholder="예: if 블록에서는 return이 없는데 왜 함수 블록에서는 필요한가?">'+esc(state.notes[key]||"")+'</textarea><p class="small-meta">메모는 질문 · 메모 메뉴에서 다시 확인할 수 있습니다.</p></section><div class="lesson-footer"><button class="secondary" id="prevBtn" '+(l===0&&s===0?"disabled":"")+'>이전 주제</button><button class="primary" id="completeBtn">'+(done?"학습 완료됨 · 계속":"이 주제 학습 완료 · 계속")+'</button>'+(done?'<button class="quiet-btn" id="undoBtn">완료 취소</button>':"")+'</div><p class="finish-note">완료 처리는 진도에 반영됩니다. '+(state.answers[key]===sec.quiz.answer?"퀴즈 정답 처리됨.":"퀴즈는 다시 풀 수 있습니다.")+'</p>';
  renderCode(sec);renderQuiz(l,s);initSim(l,s);
  $("bookmarkBtn").onclick=()=>{if(state.bookmarks[key])delete state.bookmarks[key];else state.bookmarks[key]=true;save();$("bookmarkBtn").classList.toggle("active",!!state.bookmarks[key]);$("bookmarkBtn").textContent=state.bookmarks[key]?"★ 저장됨":"☆ 북마크";updateSidebar();showToast(state.bookmarks[key]?"북마크를 저장했습니다.":"북마크를 삭제했습니다.")};
  $("noteArea").oninput=e=>{const v=e.target.value;if(v.trim())state.notes[key]=v;else delete state.notes[key];save();$("noteStatus").textContent=storageOK?"저장됨":"저장 실패";updateSidebar()};
  $("prevBtn").onclick=()=>{if(s>0)lessonNav(l,s-1);else if(l>0)lessonNav(l-1,lessons[l-1].sections.length)};
  $("completeBtn").onclick=()=>{state.completed[key]=true;save();showToast("학습 진도가 저장되었습니다.");lessonNav(l,s+1)};
  if($("undoBtn"))$("undoBtn").onclick=()=>{delete state.completed[key];save();render()};
 }
 $("main").querySelector("[data-home]").onclick=()=>navigate("home");
 $("main").querySelectorAll("[data-section]").forEach(b=>b.onclick=()=>lessonNav(l,+b.dataset.section));
}
function renderHome(){
 const last=lessons[state.last.lesson];
 $("main").innerHTML='<div class="eyebrow"><span></span> YOUR STUDY SPACE</div><h1 class="dashboard-title">나의 Kotlin 학습실</h1><p class="intro">Java 경험을 바탕으로 Kotlin 문법과 최신 Android 개발 패턴을 단계별로 공부하세요.</p><div class="hero"><span class="chip" style="background:#ffffff20;color:white">마지막 학습 위치</span><h2 style="margin-top:10px">'+(state.last.lesson+1)+'강. '+esc(last.title)+'</h2><p>'+esc(last.sections[state.last.section]?.title||"종합 실습")+'</p><button class="primary" id="resumeBtn">이어서 학습하기</button></div><div class="stats"><div class="stat"><span>학습 진도</span><b>'+percent()+'%</b></div><div class="stat"><span>완료 강의</span><b>'+doneLessons()+'/'+lessons.length+'</b></div><div class="stat"><span>퀴즈 정답</span><b>'+correctCount()+'/'+totalSections+'</b></div></div><div class="mini-heading">전체 커리큘럼</div><div class="course-grid">'+curriculum.map((p,pi)=>{const done=lessons.filter((l,i)=>l.pi===pi&&lessonDone(i)).length;return '<button class="course-tile" data-part-go="'+pi+'"><span class="chip" style="background:var(--accent-bg);color:var(--accent)">'+esc(p.part.split(" · ")[0])+'</span><h3>'+esc(p.part.split(" · ")[1])+'</h3><p>'+done+' / '+p.lessons.length+' 강의 완료</p><div class="progress-track"><span style="width:'+Math.round(done/p.lessons.length*100)+'%"></span></div></button>'}).join("")+'</div><div class="local-alert">학습 기록은 현재 브라우저에 저장됩니다. 다른 기기로 옮기려면 우측 상단 K 메뉴에서 백업하세요.</div>';
 $("resumeBtn").onclick=()=>lessonNav(state.last.lesson,state.last.section);
 $("main").querySelectorAll("[data-part-go]").forEach(b=>b.onclick=()=>{const p=+b.dataset.partGo;let idx=lessons.findIndex((l,i)=>l.pi===p&&!lessonDone(i));if(idx<0)idx=lessons.findIndex(l=>l.pi===p);const s=lessons[idx].sections.findIndex((_,i)=>!state.completed[sectionKey(idx,i)]);lessonNav(idx,s<0?0:s)});
}
function records(kind){
 const title={wrong:"오답 노트",notes:"질문 · 학습 메모",bookmarks:"북마크",glossary:"문법 사전"}[kind],subtitle={wrong:"틀린 문제를 다시 풀고 정답을 선택하면 오답 목록에서 제거됩니다.",notes:"각 주제에서 작성한 질문과 메모를 모아 확인하세요.",bookmarks:"중요하게 생각한 문법을 다시 확인하세요.",glossary:"51개 주제와 기호별 설명에서 원하는 문법을 찾으세요."}[kind];
 $("main").innerHTML='<div class="eyebrow"><span></span> STUDY LIBRARY</div><h1 class="dashboard-title">'+title+'</h1><p class="intro">'+subtitle+'</p><div id="recordsContainer" style="margin-top:22px"></div>';
 const root=$("recordsContainer");
 if(kind==="glossary"){root.innerHTML='<input type="search" id="glossarySearch" class="note-area" style="min-height:0;height:48px;resize:none" placeholder="문법 또는 키워드 검색"><div id="glossaryItems"></div>';const fn=()=>{const q=$("glossarySearch").value.trim().toLowerCase();const hits=allSections().filter(v=>matches(v,q));const symHits=symbols.filter(item=>!q||item.slice(0,3).some(v=>v.toLowerCase().includes(q)));const symHtml=symHits.length?'<div class="mini-heading">기호 · 키워드 사전</div><div class="symbol-list">'+symHits.map(([name,meaning,example])=>'<div class="symbol-entry"><code>'+esc(name)+'</code><p>'+esc(meaning)+'</p><code class="symbol-example">'+esc(example)+'</code></div>').join("")+'</div>':"";$("glossaryItems").innerHTML=symHtml+(hits.length?'<div class="mini-heading">관련 강의</div>'+hits.map(({l,s,sec})=>'<div class="list-record"><div class="list-record-content"><button class="link" data-record="'+l+'-'+s+'">'+esc(sec.title)+'</button><p><code>'+esc(sec.syntax)+'</code></p><p class="small-meta">'+(l+1)+'강 · '+esc(lessons[l].title)+'</p></div></div>').join(""):symHits.length?"":'<div class="empty">일치하는 문법이 없습니다.</div>');bindRecords()};$("glossarySearch").oninput=fn;fn();return}
 const ids=Object.keys(state[kind]).filter(k=>state[kind][k]);
 if(!ids.length){root.innerHTML='<div class="empty"><h3>아직 저장된 항목이 없습니다</h3><p>강의에서 '+(kind==="wrong"?"문제를 풀어 보세요.":kind==="notes"?"질문을 기록해 보세요.":"북마크를 저장해 보세요.")+'</p><button class="primary" id="emptyResume" style="margin-top:16px">학습 이어가기</button></div>';$("emptyResume").onclick=()=>lessonNav(state.last.lesson,state.last.section);return}
 root.innerHTML=ids.sort((a,b)=>{const [al,as]=a.split("-").map(Number),[bl,bs]=b.split("-").map(Number);return al-bl||as-bs}).map(id=>{const [l,s]=id.split("-").map(Number),sec=lessons[l]?.sections[s];if(!sec)return "";return '<div class="list-record"><div class="list-record-content"><span class="small-meta">'+(l+1)+'강 · '+esc(lessons[l].title)+'</span><div><button class="link" data-record="'+id+'">'+esc(sec.title)+'</button></div><p>'+esc(kind==="notes"?state.notes[id]:kind==="wrong"?sec.quiz.question:sec.syntax)+'</p>'+(kind==="wrong"?'<button class="quiet-btn" data-review="'+id+'">다시 풀기</button>':"")+'</div>'+(kind!=="wrong"?'<button class="secondary" data-remove="'+id+'">삭제</button>':"")+'</div>'}).join("");
 bindRecords();
 root.querySelectorAll("[data-review]").forEach(b=>b.onclick=()=>{const id=b.dataset.review;delete state.answers[id];save();const [l,s]=id.split("-").map(Number);lessonNav(l,s);setTimeout(()=>$("quizAnchor")?.scrollIntoView(),80)});
 root.querySelectorAll("[data-remove]").forEach(b=>b.onclick=()=>{if(kind==="notes"&&!confirm("이 메모를 삭제하시겠어요?"))return;delete state[kind][b.dataset.remove];save();render()});
}
function bindRecords(){document.querySelectorAll("[data-record]").forEach(b=>b.onclick=()=>{const [l,s]=b.dataset.record.split("-").map(Number);lessonNav(l,s)})}
function allSections(){return lessons.flatMap((lesson,l)=>lesson.sections.map((sec,s)=>({l,s,sec,lesson})))}
function matches(x,q){return !q||[x.sec.title,x.sec.syntax,x.sec.why,x.sec.kotlin,x.sec.java,x.lesson.title].some(v=>v.toLowerCase().includes(q))}
function search(){
 const q=$("searchInput").value.trim().toLowerCase(),hits=allSections().filter(v=>matches(v,q)).slice(0,50);
 $("searchResults").innerHTML=hits.length?hits.map(({l,s,sec})=>'<button class="search-result" data-result="'+l+'-'+s+'"><span>'+(l+1)+'강 · '+esc(lessons[l].title)+'</span><strong>'+esc(sec.title)+'</strong><code>'+esc(sec.syntax)+'</code></button>').join(""):'<div class="empty">일치하는 문법이 없습니다.</div>';
 $("searchResults").querySelectorAll("[data-result]").forEach(b=>b.onclick=()=>{const [l,s]=b.dataset.result.split("-").map(Number);$("searchDialog").close();lessonNav(l,s)});
}
function openSearch(){$("searchDialog").showModal();$("searchInput").value="";search();$("searchInput").focus()}
function render(){
 if(view.type==="lesson"){const {lesson:l,section:s}=view;state.last={lesson:l,section:s};openParts.add(lessons[l].pi);save();renderLesson(l,s);renderRight(l,s);}
 else {if(view.type==="home")renderHome();else records(view.type);renderRight();}
 updateSidebar();document.title=view.type==="lesson"?lessons[view.lesson].title+" | Kotlin Academy":"Kotlin Academy";
}
window.addEventListener("hashchange",()=>{view=parseHash();selected=null;render();window.scrollTo(0,0)});
$("menuBtn").onclick=()=>{$("sidebar").classList.toggle("mobile-open");$("overlay").classList.toggle("show")};
$("overlay").onclick=closeMobile;
$("themeBtn").onclick=()=>{state.theme=state.theme==="dark"?"light":"dark";document.documentElement.dataset.theme=state.theme;$("themeBtn").textContent=state.theme==="dark"?"☀":"☾";save()};
$("profileBtn").onclick=()=>$("settingsDialog").showModal();
$("searchBtn").onclick=openSearch;$("searchInput").oninput=search;
document.querySelectorAll(".close-dialog").forEach(b=>b.onclick=()=>b.closest("dialog").close());
document.addEventListener("keydown",e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==="k"){e.preventDefault();if(!$("searchDialog").open)openSearch();}});
$("exportBtn").onclick=()=>{const blob=new Blob([JSON.stringify(state,null,2)],{type:"application/json"}),url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download="kotlin-academy-progress.json";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);$("settingsStatus").textContent="백업 파일을 생성했습니다."};
$("importFile").onchange=async e=>{const file=e.target.files[0];if(!file)return;try{if(file.size>5*1024*1024)throw Error("파일 크기 제한을 초과했습니다.");const next=safeState(JSON.parse(await file.text()));if(!confirm("현재 기록을 가져온 백업으로 교체하시겠어요?"))return;state=next;document.documentElement.dataset.theme=state.theme;$("themeBtn").textContent=state.theme==="dark"?"☀":"☾";save();$("settingsDialog").close();lessonNav(state.last.lesson,state.last.section);showToast("백업 데이터를 불러왔습니다.")}catch(err){$("settingsStatus").textContent="가져오기 실패: "+err.message}finally{e.target.value=""}};
$("resetBtn").onclick=()=>{if(!confirm("모든 진도, 문제 기록, 메모, 북마크, 실습 코드를 삭제할까요? 복구하려면 백업이 필요합니다."))return;const theme=state.theme;state=defaultState();state.theme=theme;save();$("settingsDialog").close();lessonNav(0,0);showToast("학습 기록을 초기화했습니다.")};
document.documentElement.dataset.theme=state.theme;$("themeBtn").textContent=state.theme==="dark"?"☀":"☾";
view=parseHash();render();
