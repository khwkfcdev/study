// 화면: 라우팅, 대시보드, 주제, 실습, 복습, 사전, 대응표, 메모, 검색, 설정.
"use strict";

(function () {
  const S = KA.store;
  const esc = KA.esc;
  const $ = (id) => document.getElementById(id);
  const no2 = (n) => String(n).padStart(2, "0");
  const PLAYGROUND_SRC = "https://cdn.jsdelivr.net/npm/kotlin-playground@1.34.0/dist/playground.min.js";
  const PLAYGROUND_API = "https://api.kotlinlang.org/versions";

  // 주제와 실습을 한 줄로 이은 순서. 이전/다음 이동에 쓴다.
  const pages = [];
  for (const part of KA.parts) {
    for (const lesson of part.lessons) {
      lesson.topics.forEach((t) => pages.push({ hash: "t-" + t.id, title: t.title }));
      pages.push({ hash: "p-" + lesson.id, title: "종합 실습" });
    }
  }
  const pageIndex = (hash) => pages.findIndex((p) => p.hash === hash);

  let view = { type: "home" };
  const shuffles = new Map();   // 문제별 보기 순서
  const retrying = new Set();   // 다시 푸는 중인 문제
  let review = null;            // 진행 중인 복습 세션
  const hostTheme = document.documentElement.getAttribute("data-theme");

  // ------------------------------------------------------------ 공통 조각

  function parseHash() {
    const hash = decodeURIComponent(location.hash.slice(1));
    if (["home", "review", "glossary", "cheatsheet", "notes"].includes(hash)) return { type: hash };
    let m = hash.match(/^(part|l|x)-([a-z0-9-]+)$/);
    if (m && m[1] === "part" && KA.parts.some((p) => p.id === m[2])) return { type: "part", id: m[2] };
    if (m && m[1] !== "part" && S.lessons.has(m[2])) return { type: m[1] === "l" ? "lesson" : "check", id: m[2] };
    m = hash.match(/^t-([a-z0-9-]+)$/);
    if (m && S.topics.has(m[1])) return { type: "topic", id: m[1] };
    m = hash.match(/^p-([a-z0-9-]+)$/);
    if (m && S.lessons.has(m[1])) return { type: "project", id: m[1] };
    m = hash.match(/^lesson-(\d+)-(\d+)$/);   // 예전 주소
    if (m) {
      const id = KA.legacy.topics[m[1] + "-" + m[2]];
      if (id) return { type: "topic", id };
      if (KA.legacy.lessons[+m[1]]) return { type: "project", id: KA.legacy.lessons[+m[1]] };
    }
    return { type: "home" };
  }

  function toast(text) {
    const el = $("toast");
    el.textContent = text;
    el.classList.add("show");
    clearTimeout(toast.timer);
    toast.timer = setTimeout(() => el.classList.remove("show"), 2400);
  }

  async function copyText(text, label) {
    try { await navigator.clipboard.writeText(text); toast(label + " 복사했습니다"); }
    catch (e) { toast("복사하지 못했습니다. 직접 선택해 복사해 주세요"); }
  }

  function confirmDialog(message, okLabel) {
    return new Promise((resolve) => {
      const dialog = $("confirmDialog");
      $("confirmText").textContent = message;
      $("confirmOk").textContent = okLabel;
      const done = (value) => { dialog.close(); $("confirmOk").onclick = $("confirmCancel").onclick = dialog.oncancel = null; resolve(value); };
      $("confirmOk").onclick = () => done(true);
      $("confirmCancel").onclick = () => done(false);
      dialog.oncancel = () => done(false);
      dialog.showModal();
    });
  }

  function applyTheme() {
    const theme = S.state.theme;
    const root = document.documentElement;
    if (theme === "auto") { if (hostTheme) root.setAttribute("data-theme", hostTheme); else root.removeAttribute("data-theme"); }
    else root.setAttribute("data-theme", theme);
  }

  function codePane(code, lang, label) {
    const lines = KA.highlight(code, lang);
    return '<div class="pane pane-' + lang + '"><div class="pane-label">' + esc(label) + '</div><pre class="code"><code>' +
      lines.map((line, i) => '<span class="ln"><span class="ln-no" aria-hidden="true">' + (i + 1) + '</span><span class="ln-text">' + (line || " ") + "</span></span>").join("") +
      "</code></pre></div>";
  }

  function crosslink(code) {
    try { return window.crosslink.generateCrosslink(code); }
    catch (e) { return "https://play.kotlinlang.org/"; }
  }

  // 본문 문자열 안의 `코드`와 **강조**만 지원한다.
  const inline = (text) => esc(text).replace(/`([^`]+)`/g, "<code>$1</code>").replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");

  // 개념 정리 블록: { h } 소제목, { p } 문단, { list } 목록, { table } 표, { code, lang } 코드
  function detailHTML(blocks) {
    return blocks.map((b) => {
      if (b.h) return "<h3>" + inline(b.h) + "</h3>";
      if (b.p) return "<p>" + inline(b.p) + "</p>";
      if (b.list) return "<ul>" + b.list.map((x) => "<li>" + inline(x) + "</li>").join("") + "</ul>";
      if (b.table) return '<div class="table-wrap"><table class="ref"><thead><tr>' + b.table.head.map((x) => "<th>" + inline(x) + "</th>").join("") + "</tr></thead><tbody>" +
        b.table.rows.map((row) => "<tr>" + row.map((x) => "<td>" + inline(x) + "</td>").join("") + "</tr>").join("") + "</tbody></table></div>";
      if (b.code) return '<div class="compare mode-kotlin">' + codePane(b.code, b.lang === "java" ? "java" : "kotlin", (b.lang || "kotlin").toUpperCase()) + "</div>";
      return "";
    }).join("");
  }

  // 위치 표시. 대시보드 › 파트 › 강의 › (현재 주제). 앞의 세 단계는 모두 이동할 수 있다.
  function crumbs(part, lesson, here) {
    const items = ['<a href="#home">대시보드</a>'];
    items.push(lesson ? '<a href="#part-' + part.id + '">' + esc(part.title) + "</a>" : '<span aria-current="page">' + esc(part.title) + "</span>");
    if (lesson) {
      const label = no2(S.lessons.get(lesson.id).number) + "강 " + esc(lesson.title);
      items.push(here ? '<a href="#l-' + lesson.id + '">' + label + "</a>" : '<span aria-current="page">' + label + "</span>");
    }
    if (here) items.push('<span aria-current="page">' + esc(here) + "</span>");
    return '<nav class="crumbs" aria-label="위치">' + items.join('<span aria-hidden="true">›</span>') + "</nav>";
  }

  // 좁은 칸에 넣으면 잘리는 긴 코드는 나란히 대신 위아래로 놓는다.
  const compareClass = (topic, mode) => "compare mode-" + mode + ([topic.java, topic.kotlin].some((c) => c.split("\n").some((l) => l.length > 42)) ? " is-stacked" : "");

  const markLabel = { new: "아직 안 봄", read: "읽음", passed: "문제 통과" };
  const dot = (mark) => '<span class="dot dot-' + mark + '" title="' + markLabel[mark] + '"></span>';

  // ------------------------------------------------------------ 퀴즈 카드

  function optionOrder(key, count) {
    if (!shuffles.has(key)) {
      const order = Array.from({ length: count }, (_, i) => i);
      for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
      shuffles.set(key, order);
    }
    return shuffles.get(key);
  }

  // mode "topic": 저장된 답을 보여 준다. mode "review": 항상 새로 푼다.
  function quizHTML(id, n, mode, label) {
    const quiz = S.topics.get(id).topic.quiz[n];
    const key = S.quizKey(id, n);
    const record = S.state.quiz[key];
    const answered = mode === "review" ? review && review.answered : record && !retrying.has(key);
    const pick = answered ? (mode === "review" ? review.pick : record.pick) : -1;
    const right = answered && pick === quiz.answer;
    const options = optionOrder(key, quiz.options.length).map((i) => {
      let cls = "opt";
      if (answered && i === quiz.answer) cls += " opt-right";
      else if (answered && i === pick) cls += " opt-wrong";
      return '<button type="button" class="' + cls + '" data-choice="' + i + '"' + (answered ? " disabled" : "") + ">" + esc(quiz.options[i]) + "</button>";
    }).join("");
    let feedback = "";
    if (answered) {
      feedback = '<div class="quiz-feedback ' + (right ? "is-right" : "is-wrong") + '"><strong>' + (right ? "맞았습니다." : pick < 0 ? "정답 확인" : "틀렸습니다.") + "</strong> " + esc(quiz.explain) +
        (mode === "review"
          ? '<div class="quiz-actions"><a class="text-link" href="#t-' + id + '">이 주제 다시 보기</a><button type="button" class="btn primary" data-review-next>' + (review.i + 1 < review.items.length ? "다음 문제" : "결과 보기") + "</button></div>"
          : '<div class="quiz-actions"><button type="button" class="btn small" data-retry>다시 풀기</button></div>') + "</div>";
    }
    return '<div class="quiz" data-quiz="' + key + '" data-mode="' + mode + '"><div class="quiz-head"><span class="quiz-no">' + esc(label) + "</span>" +
      (mode === "topic" && record && !retrying.has(key) ? '<span class="quiz-state ' + (record.right ? "ok" : "ng") + '">' + (record.right ? "통과" : "복습 필요") + "</span>" : "") +
      '</div><p class="quiz-q">' + esc(quiz.q) + "</p>" +
      (quiz.code ? codePane(quiz.code, "kotlin", "KOTLIN") : "") +
      '<div class="quiz-options">' + options + "</div>" + feedback + "</div>";
  }

  // ------------------------------------------------------------ 직접 써 보기(빈칸 채우기)

  // fill 문자열의 «정답|다른 정답» 자리를 입력칸으로 바꾼다. 하이라이트가 끊기지 않게 자리표를 넣었다가 바꾼다.
  function fillBlanks(topic) {
    const answers = [];
    const code = topic.fill.replace(/«([^»]+)»/g, (_, a) => { answers.push(a.split("|")); return "\uE000" + String.fromCharCode(0xE100 + answers.length - 1); });
    return { code, answers };
  }
  function fillHTML(topic) {
    const { code, answers } = fillBlanks(topic);
    const size = Math.max(...answers.map((a) => a[0].length)) > 12 ? 16 : 11;   // 길이로 답을 짐작하지 못하게 모두 같은 크기
    const lines = KA.highlight(code, "kotlin").map((line) => '<span class="ln"><span class="ln-text">' + (line || " ").replace(/\uE000([\uE100-\uE1FF])/g, (_, ch) => {
      const n = ch.charCodeAt(0) - 0xE100;
      return '<input class="blank" data-blank="' + n + '" size="' + size + '" aria-label="빈칸 ' + (n + 1) + '" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false">';
    }) + "</span></span>").join("");
    return '<div class="fill"><div class="pane"><div class="pane-label">KOTLIN · 빈칸 ' + answers.length + '개</div><pre class="code"><code>' + lines + '</code></pre></div>' +
      '<div class="run-bar"><button type="button" class="btn primary" data-fill-check>채점</button><button type="button" class="btn" data-fill-hint>첫 글자 힌트</button><button type="button" class="btn" data-fill-show>정답 보기</button></div><p class="fill-result" id="fillResult" role="status"></p></div>';
  }
  const squash = (text) => text.replace(/[“”]/g, '"').replace(/\s+/g, "");
  function checkFill(topic, mode) {
    const { answers } = fillBlanks(topic);
    const inputs = [...document.querySelectorAll("#s-fill .blank")];
    if (mode === "show") {
      inputs.forEach((el, n) => { el.value = answers[n][0]; el.className = "blank is-shown"; });
      $("fillResult").textContent = "정답을 채웠습니다. 지우고 다시 써 보면 더 오래 기억됩니다.";
      return;
    }
    if (mode === "hint") {
      const el = inputs.find((x, n) => !answers[n].some((a) => squash(a) === squash(x.value)));
      if (!el) return checkFill(topic, "check");
      const answer = answers[+el.dataset.blank][0];
      el.value = answer.slice(0, Math.max(1, Math.ceil(answer.length / 4))); el.className = "blank"; el.focus();
      return;
    }
    const shown = inputs.some((el) => el.classList.contains("is-shown"));
    let right = 0;
    inputs.forEach((el, n) => { const ok = answers[n].some((a) => squash(a) === squash(el.value)); if (ok) right++; el.className = "blank " + (ok ? "is-right" : "is-wrong") + (shown && ok ? " is-shown" : ""); });
    if (right === inputs.length && !shown) { S.markFilled(topic.id); $("fillState").textContent = "완료한 연습입니다"; $("fillResult").textContent = "모두 맞았습니다."; }
    else if (right === inputs.length) $("fillResult").textContent = "정답을 본 상태라 완료로 기록하지 않습니다. 빈칸을 지우고 다시 써 보세요.";
    else { $("fillResult").textContent = inputs.length + "칸 중 " + right + "칸이 맞았습니다. 대소문자와 기호까지 확인하세요."; inputs.find((el) => el.classList.contains("is-wrong")).focus(); }
  }

  // ------------------------------------------------------------ 주변 영역(사이드바, 상단 상태, 오른쪽 안내)

  function renderSidebar() {
    const sum = S.summary();
    const due = S.dueQuestions().length;
    const noteCount = new Set([...Object.keys(S.state.notes), ...Object.keys(S.state.bookmarks)]).size;
    const current = view.type === "topic" ? S.topics.get(view.id).lesson.id : ["project", "lesson", "check"].includes(view.type) ? view.id : null;
    const link = (type, label, count) => '<a class="side-link' + (view.type === type ? " is-active" : "") + '" href="#' + type + '"' + (view.type === type ? ' aria-current="page"' : "") + ">" + label +
      (count ? '<span class="count">' + count + "</span>" : "") + "</a>";
    let html = '<nav class="side-nav" aria-label="메뉴">' + link("home", "대시보드") + link("review", "복습", due) + link("cheatsheet", "Java → Kotlin 대응표") + link("glossary", "문법 사전") + link("notes", "메모 · 북마크", noteCount) + "</nav>" +
      '<div class="side-progress"><div class="bar" role="img" aria-label="문제 통과 ' + sum.passed + "개, 읽음 " + sum.read + "개, 전체 " + sum.total + '개"><span class="bar-passed" style="width:' + (sum.passed / sum.total * 100) + '%"></span><span class="bar-read" style="width:' + (sum.read / sum.total * 100) + '%"></span></div>' +
      "<p>통과 " + sum.passed + " · 읽음 " + sum.read + " / " + sum.total + " 주제</p></div>";
    KA.parts.forEach((part, pi) => {
      html += '<section class="side-part"><h2><a href="#part-' + part.id + '"' + (view.type === "part" && view.id === part.id ? ' aria-current="page"' : "") + ">" + no2(pi + 1) + " · " + esc(part.title) + "</a></h2>";
      for (const lesson of part.lessons) {
        const info = S.lessons.get(lesson.id), prog = S.lessonProgress(lesson.id), open = lesson.id === current;
        html += '<a class="side-lesson' + (open ? " is-open" : "") + (prog.passed === prog.total ? " is-done" : "") + '" href="#l-' + lesson.id + '"' + (view.type === "lesson" && open ? ' aria-current="page"' : "") + '><span class="num">' + no2(info.number) + '</span><span class="name">' + esc(lesson.title) + '</span><span class="frac">' + prog.passed + "/" + prog.total + "</span></a>";
        if (open) {
          html += '<ol class="side-topics">' + lesson.topics.map((t) => '<li><a href="#t-' + t.id + '"' + (view.type === "topic" && view.id === t.id ? ' class="is-current" aria-current="page"' : "") + ">" + dot(S.topicStatus(t.id).mark) + esc(t.title) + "</a></li>").join("") +
            '<li><a href="#p-' + lesson.id + '"' + (view.type === "project" ? ' class="is-current" aria-current="page"' : "") + ">" + dot(S.state.projects[lesson.id] ? "passed" : "new") + '종합 실습</a></li><li><a href="#x-' + lesson.id + '"' + (view.type === "check" ? ' class="is-current" aria-current="page"' : "") + '><span class="dot dot-check"></span>강의 점검</a></li></ol>';
        }
      }
      html += "</section>";
    });
    const side = $("sidebar"), top = side.scrollTop;
    side.innerHTML = html;
    side.scrollTop = top;
  }

  function renderStatus() {
    const text = { local: "이 브라우저에 저장됨", synced: "계정에 저장됨", readonly: "기록을 읽지 못함", failed: "저장할 수 없음" }[S.status];
    const el = $("saveStatus");
    el.textContent = text;
    el.className = "save-status is-" + S.status;
    const bar = $("notice");
    if (S.notice) { bar.hidden = false; $("noticeText").textContent = S.notice; } else bar.hidden = true;
  }

  function renderRail() {
    const rail = $("rail");
    if (view.type === "topic") {
      const topic = S.topics.get(view.id).topic;
      const steps = [["s-key", "한 줄 요약"], ["s-code", "코드 비교"], ["s-steps", "코드 따라가기"], ["s-detail", "개념 정리"], ["s-watch", "주의와 실무"], ["s-fill", "직접 써 보기"], ["s-quiz", "확인 문제 " + topic.quiz.length + "개"], ["s-note", "메모"]];
      rail.innerHTML = '<p class="rail-title">이 주제의 순서</p><ol class="rail-steps">' + steps.map(([id, label], i) => '<li><button type="button" data-scroll="' + id + '"><span class="step-no">' + (i + 1) + "</span>" + label + "</button></li>").join("") + "</ol>" +
        '<p class="rail-hint">← → 키로 이전·다음 주제로 이동합니다.</p>';
    } else {
      rail.innerHTML = '<p class="rail-title">공식 자료</p><ul class="rail-links"><li><a href="https://kotlinlang.org/docs/home.html" target="_blank" rel="noopener">Kotlin 문서</a></li><li><a href="https://play.kotlinlang.org/" target="_blank" rel="noopener">Kotlin Playground</a></li><li><a href="https://developer.android.com/kotlin" target="_blank" rel="noopener">Android Kotlin 가이드</a></li></ul>' +
        '<p class="rail-hint">Ctrl K 또는 / 키로 전체 검색을 엽니다.</p>';
    }
  }

  function renderChrome() { renderSidebar(); renderStatus(); }

  // ------------------------------------------------------------ 파트와 강의 개요

  function lessonRow(lesson) {
    const { number } = S.lessons.get(lesson.id), prog = S.lessonProgress(lesson.id);
    return '<div class="map-row' + (prog.passed === prog.total ? " is-done" : "") + '"><div class="map-top"><a class="map-lesson" href="#l-' + lesson.id + '"><span class="num">' + no2(number) + "</span>" + esc(lesson.title) + '</a><span class="frac">' + prog.passed + "/" + prog.total + '</span><a class="map-check" href="#x-' + lesson.id + '">강의 점검</a></div><ul class="chips">' +
      lesson.topics.map((t) => '<li><a href="#t-' + t.id + '">' + dot(S.topicStatus(t.id).mark) + esc(t.title) + "</a></li>").join("") +
      '<li><a class="chip-project" href="#p-' + lesson.id + '">' + dot(S.state.projects[lesson.id] ? "passed" : "new") + "종합 실습</a></li></ul></div>";
  }

  function renderPart(id) {
    const at = KA.parts.findIndex((p) => p.id === id), part = KA.parts[at], prev = KA.parts[at - 1], next = KA.parts[at + 1];
    const topics = part.lessons.flatMap((l) => l.topics), passed = topics.filter((t) => S.topicStatus(t.id).passed).length;
    const target = topics.find((t) => !S.topicStatus(t.id).passed) || topics[0];
    $("main").innerHTML = '<article class="topic">' + crumbs(part) +
      '<header class="page-head"><p class="eyebrow">파트 ' + no2(at + 1) + "</p><h1>" + esc(part.title) + '</h1><p class="lead">강의 ' + part.lessons.length + "개, 주제 " + topics.length + "개 중 " + passed + '개를 통과했습니다.</p></header>' +
      '<div class="run-bar"><a class="btn primary" href="#t-' + target.id + '">' + (passed ? "이어서 학습: " : "시작하기: ") + esc(target.title) + "</a></div>" +
      '<section class="map">' + part.lessons.map((l) => lessonRow(l).replace('<ul class="chips">', '<p class="map-desc">' + esc(l.desc) + '</p><ul class="chips">')).join("") + "</section>" +
      '<footer class="topic-foot">' + (prev ? '<a class="btn" href="#part-' + prev.id + '"><span class="dir">← 이전 파트</span><span class="ttl">' + esc(prev.title) + "</span></a>" : "<span></span>") + "<span></span>" +
      (next ? '<a class="btn" href="#part-' + next.id + '"><span class="dir">다음 파트 →</span><span class="ttl">' + esc(next.title) + "</span></a>" : "<span></span>") + "</footer></article>";
  }

  function renderLesson(id) {
    const { lesson, part, number } = S.lessons.get(id), all = [...S.lessons.keys()], prev = all[number - 2], next = all[number];
    const quizCount = lesson.topics.reduce((n, t) => n + t.quiz.length, 0);
    const target = lesson.topics.find((t) => !S.topicStatus(t.id).passed) || lesson.topics[0];
    const prog = S.lessonProgress(id);
    const foot = (key, dir) => '<a class="btn" href="#l-' + key + '"><span class="dir">' + dir + '</span><span class="ttl">' + esc(S.lessons.get(key).lesson.title) + "</span></a>";
    $("main").innerHTML = '<article class="topic">' + crumbs(part, lesson) +
      '<header class="page-head"><p class="eyebrow">' + no2(number) + "강</p><h1>" + esc(lesson.title) + '</h1><p class="lead">' + esc(lesson.desc) + "</p></header>" +
      '<div class="run-bar"><a class="btn primary" href="#t-' + target.id + '">' + (prog.passed + prog.read ? "이어서 학습" : "첫 주제부터 학습") + '</a><a class="btn" href="#x-' + id + '">강의 점검: 문제 ' + quizCount + "개만 풀기</a></div>" +
      '<section><h2>주제 ' + lesson.topics.length + '개</h2><ol class="topic-list">' + lesson.topics.map((t) => {
        const st = S.topicStatus(t.id);
        return '<li><a href="#t-' + t.id + '"><span class="tl-head">' + dot(st.mark) + "<strong>" + esc(t.title) + '</strong><span class="badge badge-' + t.level + '">' + (t.level === "core" ? "핵심" : "심화") + '</span></span><span class="tl-key">' + esc(t.key) + '</span><span class="tl-state">문제 ' + st.right + "/" + st.total + " · 직접 써 보기 " + (S.state.fills[t.id] ? "완료" : "전") + "</span></a></li>";
      }).join("") + '<li><a href="#p-' + id + '"><span class="tl-head">' + dot(S.state.projects[id] ? "passed" : "new") + '<strong>종합 실습</strong><span class="badge badge-project">실습</span></span><span class="tl-key">' + esc(lesson.project.task) + "</span></a></li></ol></section>" +
      '<footer class="topic-foot">' + (prev ? foot(prev, "← 이전 강의") : "<span></span>") + "<span></span>" + (next ? foot(next, "다음 강의 →") : "<span></span>") + "</footer></article>";
  }

  // ------------------------------------------------------------ 대시보드

  function renderHome() {
    const sum = S.summary(), due = S.dueQuestions().length;
    const started = sum.passed + sum.read > 0;
    const lastOk = S.state.last && pageIndex(S.state.last) >= 0;
    const nextId = S.nextTopic();
    const resume = lastOk ? S.state.last : "t-" + nextId;
    const resumeTitle = lastOk ? pages[pageIndex(resume)].title : S.topics.get(nextId).topic.title;
    const rate = sum.quizTried ? Math.round(sum.quizRight / sum.quizTried * 100) + "%" : "–";
    const map = KA.parts.map((part, pi) => '<div class="map-part"><h3><a href="#part-' + part.id + '">' + no2(pi + 1) + " · " + esc(part.title) + "</a></h3>" + part.lessons.map(lessonRow).join("") + "</div>").join("");
    const left = sum.total - sum.passed;
    $("main").innerHTML =
      '<header class="page-head"><p class="eyebrow">JAVA 개발자를 위한</p><h1>Kotlin 학습실</h1><p class="lead">아는 Java 코드에서 출발해 Kotlin 문법, 코루틴, Android 실무까지 ' + sum.total + "개 주제를 순서대로 익힙니다. 각 주제는 코드 비교로 시작해 개념을 정리하고, 직접 써 보고, 문제로 확인합니다.</p></header>" +
      '<div class="today"><section class="card card-resume"><p class="card-kicker">' + (started ? "이어서 학습" : "여기서 시작") + "</p><h2>" + esc(resumeTitle) + '</h2><a class="btn primary" href="#' + resume + '">' + (started ? "이어서 보기" : "1강 시작하기") + "</a></section>" +
      '<section class="card card-review"><p class="card-kicker">오늘의 복습</p><h2>' + (due ? due + "문제" : "없음") + "</h2>" + (due ? '<a class="btn" href="#review">복습하기</a>' : '<p class="card-note">문제를 풀면 1 · 3 · 7 · 14 · 30일 간격으로 다시 나옵니다.</p>') + "</section></div>" +
      '<dl class="stats"><div><dt>문제 통과</dt><dd>' + sum.passed + "<small> / " + sum.total + "</small></dd></div><div><dt>직접 써 보기</dt><dd>" + sum.filled + "<small> / " + sum.total + "</small></dd></div><div><dt>퀴즈 정답률</dt><dd>" + rate + "</dd></div><div><dt>오늘 푼 문제</dt><dd>" + sum.solvedToday + "</dd></div></dl>" +
      (left ? '<p class="pace">남은 주제 ' + left + "개. 하루 2개씩이면 약 " + Math.ceil(left / 2) + "일, 4개씩이면 약 " + Math.ceil(left / 4) + '일 걸립니다. 이미 아는 강의는 <strong>강의 점검</strong>으로 문제만 풀어 건너뛸 수 있습니다.</p>' : "") +
      '<section class="map"><div class="map-head"><h2>커리큘럼 지도</h2><p class="legend">' + dot("new") + "안 봄 " + dot("read") + "읽음 " + dot("passed") + "문제 통과</p></div>" + map + "</section>";
  }

  // ------------------------------------------------------------ 주제

  function renderTopic(id) {
    const { topic, lesson, part, index } = S.topics.get(id);
    const at = pageIndex("t-" + id), prev = pages[at - 1], next = pages[at + 1];
    const status = S.topicStatus(id);
    const mode = S.state.codeMode;
    const symbols = KA.symbols.filter((s) => s.match.test(topic.kotlin) || s.match.test(topic.syntax));
    const tabs = [["both", "함께"], ["java", "Java"], ["kotlin", "Kotlin"]].map(([m, label]) => '<button type="button" role="tab" aria-selected="' + (mode === m) + '" data-code-mode="' + m + '">' + label + "</button>").join("");
    $("main").innerHTML =
      '<article class="topic">' +
      crumbs(part, lesson, topic.title) +
      '<header class="topic-head"><div class="topic-meta"><span class="badge badge-' + topic.level + '">' + (topic.level === "core" ? "핵심" : "심화") + "</span><span>주제 " + (index + 1) + " / " + lesson.topics.length + "</span>" + (topic.runnable ? "<span>실행 가능</span>" : "<span>발췌 코드</span>") + "</div>" +
      "<h1>" + esc(topic.title) + '</h1><button type="button" class="btn small bookmark" data-bookmark aria-pressed="' + !!S.state.bookmarks[id] + '">' + (S.state.bookmarks[id] ? "★ 북마크됨" : "☆ 북마크") + "</button></header>" +

      '<section id="s-key" class="keycard"><h2>한 줄 요약</h2><p class="key">' + esc(topic.key) + '</p><pre class="syntax"><code>' + esc(topic.syntax) + "</code></pre></section>" +

      '<section id="s-code"><div class="sec-head"><h2>코드 비교</h2><div class="tabs" role="tablist" aria-label="코드 보기 방식">' + tabs + "</div></div>" +
      '<div class="' + compareClass(topic, mode) + '">' + codePane(topic.java, "java", "JAVA · 이미 아는 방식") + codePane(topic.kotlin, "kotlin", "KOTLIN") + "</div>" +
      '<div class="run-bar">' + (topic.runnable ? '<button type="button" class="btn primary" data-run>▶ 여기서 실행</button><a class="btn" href="' + esc(crosslink(topic.kotlin)) + '" target="_blank" rel="noopener">Playground에서 열기 ↗</a>' : "") +
      '<button type="button" class="btn" data-copy="kotlin">Kotlin 복사</button><button type="button" class="btn" data-copy="java">Java 복사</button></div>' +
      '<div class="runner" id="runner" hidden></div>' +
      (topic.output ? '<div class="predict"><p><strong>실행하기 전에 출력을 먼저 예상해 보세요.</strong> 예상과 다르면 그 줄이 이 주제의 핵심입니다.</p><button type="button" class="btn small" data-reveal aria-expanded="false">예상 출력 보기</button><pre class="output" hidden>' + esc(topic.output) + "</pre></div>" : "") +
      (symbols.length ? '<details class="symbols"><summary>이 코드에 나온 기호와 키워드 ' + symbols.length + "개</summary><dl>" + symbols.map((s) => "<div><dt><code>" + esc(s.sym) + "</code></dt><dd>" + esc(s.meaning) + '<code class="sym-ex">' + esc(s.example) + "</code></dd></div>").join("") + "</dl></details>" : "") +
      "</section>" +

      '<section id="s-steps"><h2>코드 따라가기</h2><ol class="steps">' + topic.steps.map((s) => "<li>" + esc(s) + "</li>").join("") + "</ol>" + simHTML(id) + "</section>" +

      '<section id="s-detail" class="detail"><h2>개념 정리</h2><p class="prose">' + esc(topic.why) + "</p>" + detailHTML(topic.detail || []) + "</section>" +

      '<section id="s-watch" class="watch"><div class="callout callout-warn"><h2>주의할 점</h2><p>' + esc(topic.pitfall) + '</p></div><div class="callout callout-work"><h2>Android 실무에서는</h2><p>' + esc(topic.practice) + "</p></div></section>" +

      '<section id="s-fill"><div class="sec-head"><h2>직접 써 보기</h2><p class="sec-note" id="fillState">' + (S.state.fills[id] ? "완료한 연습입니다" : "위 예제를 떠올리며 빈칸을 채우세요") + "</p></div>" + fillHTML(topic) + "</section>" +

      '<section id="s-quiz"><div class="sec-head"><h2>확인 문제</h2><p class="sec-note">보기 순서는 매번 섞입니다. 모두 맞히면 이 주제가 통과로 표시됩니다.</p></div><div id="quizList">' +
      topic.quiz.map((_, n) => quizHTML(id, n, "topic", "문제 " + (n + 1))).join("") + "</div></section>" +

      '<section id="s-note"><div class="sec-head"><h2>메모</h2><span class="sec-note" id="noteState">입력하면 자동 저장</span></div><textarea id="noteArea" class="field" rows="4" placeholder="헷갈린 점이나 나중에 확인할 질문을 적어 두세요">' + esc(S.state.notes[id] || "") + "</textarea></section>" +

      '<footer class="topic-foot">' + (prev ? '<a class="btn" href="#' + prev.hash + '"><span class="dir">← 이전</span><span class="ttl">' + esc(prev.title) + "</span></a>" : "<span></span>") +
      '<p class="foot-state" id="footState">' + footState(status) + "</p>" +
      (next ? '<a class="btn primary" href="#' + next.hash + '" data-mark-read><span class="dir">다음 →</span><span class="ttl">' + esc(next.title) + "</span></a>" : '<a class="btn primary" href="#home" data-mark-read>대시보드로</a>') + "</footer></article>";
    initSim(id);
    observeSteps();
  }

  function footState(status) {
    if (status.passed) return "문제 " + status.total + "개를 모두 맞혀 통과했습니다.";
    if (status.tried) return "문제 " + status.right + " / " + status.total + " 정답. 틀린 문제는 복습에 다시 나옵니다.";
    return "문제를 풀지 않고 넘어가면 '읽음'으로만 기록됩니다.";
  }

  // 오른쪽 순서 목록에서 지금 보고 있는 단계를 표시한다.
  let stepObserver = null;
  function observeSteps() {
    if (stepObserver) stepObserver.disconnect();
    if (!("IntersectionObserver" in window)) return;
    stepObserver = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        document.querySelectorAll("#rail [data-scroll]").forEach((b) => b.classList.toggle("is-here", b.dataset.scroll === entry.target.id));
      }
    }, { rootMargin: "-20% 0px -65% 0px" });
    document.querySelectorAll("#main section[id]").forEach((el) => stepObserver.observe(el));
  }

  // ------------------------------------------------------------ 실행기 (Kotlin Playground)

  function loadScript(src) {
    return new Promise((resolve, reject) => {
      if (window.KotlinPlayground) return resolve();
      const el = document.createElement("script");
      el.src = src; el.onload = resolve; el.onerror = reject;
      document.head.append(el);
    });
  }

  function reachable(url) {
    const control = new AbortController();
    const timer = setTimeout(() => control.abort(), 7000);
    return fetch(url, { signal: control.signal }).then((r) => { clearTimeout(timer); if (!r.ok) throw new Error("status " + r.status); });
  }

  async function startRunner(code, button) {
    const host = $("runner");
    button.disabled = true;
    button.textContent = "실행기를 불러오는 중…";
    try {
      await reachable(PLAYGROUND_API);
      await loadScript(PLAYGROUND_SRC);
      host.hidden = false;
      host.innerHTML = '<p class="runner-note">오른쪽 위 ▶ 버튼(Ctrl + F9)으로 실행합니다. 코드를 고쳐 다시 실행할 수 있습니다. 실행은 JetBrains의 Kotlin Playground 서버에서 이루어집니다.</p><code id="runnerCode" theme="darcula" lines="true" auto-indent="true" match-brackets="true" data-target-platform="java"></code>';
      $("runnerCode").textContent = code;
      window.KotlinPlayground("#runnerCode");
      button.hidden = true;
    } catch (e) {
      host.hidden = false;
      host.innerHTML = '<p class="runner-note is-error">이 환경에서는 실행 서버에 연결할 수 없습니다. 옆의 <strong>Playground에서 열기</strong>를 누르면 이 코드가 채워진 새 탭에서 실행할 수 있습니다.</p>';
      button.disabled = false;
      button.textContent = "▶ 여기서 실행";
    }
  }

  // ------------------------------------------------------------ 직접 실험하기 (입력값을 바꿔 보는 작은 모의 실행)

  function simHTML(id) {
    const wrap = (title, body, note) => '<div class="sim"><h3>값을 바꿔 보기 · ' + title + "</h3>" + body + '<p class="sim-note">' + note + "</p></div>";
    if (id === "if-expression") return wrap("if 식", '<div class="sim-inputs"><label>a<input id="simA" type="number" value="10"></label><label>b<input id="simB" type="number" value="20"></label></div><div class="sim-out" id="simOut"></div>', "val max = if (a > b) a else b 가 어느 분기의 값을 고르는지 보여 줍니다.");
    if (id === "safe-call") return wrap("null 처리", '<div class="sim-inputs"><label>name 값<select id="simNull"><option value="text">문자열</option><option value="null">null</option></select></label><label>문자열<input id="simName" value="Kotlin"></label></div><div class="sim-out" id="simOut"></div>', "같은 값에 ?. , ?: , !! 를 적용한 결과를 비교합니다.");
    if (id === "when") return wrap("when 분기", '<div class="sim-inputs"><label>HTTP 코드<input id="simCode" type="number" value="404"></label></div><div class="sim-out" id="simOut"></div>', "200, 201 → 성공 / 400..499 → 요청 오류 / 500..599 → 서버 오류 / 그 밖 → 기타");
    if (id === "ranges") return wrap("범위", '<div class="sim-inputs"><label>시작<input id="simStart" type="number" value="1"></label><label>끝<input id="simEnd" type="number" value="9"></label><label>step<input id="simStep" type="number" min="1" value="2"></label><label>종류<select id="simKind"><option value="..">.. (끝 포함)</option><option value="until">until (끝 제외)</option><option value="downTo">downTo (감소)</option></select></label></div><div class="sim-out" id="simOut"></div>', "최대 60개까지 표시합니다.");
    return "";
  }

  function initSim(id) {
    const out = $("simOut");
    if (!out) return;
    const int = (el) => (el.value !== "" && Number.isSafeInteger(Number(el.value)) ? Number(el.value) : null);
    const row = (code, result) => '<div class="sim-row"><code>' + esc(code) + "</code><strong>" + esc(result) + "</strong></div>";
    let update;
    if (id === "if-expression") update = () => {
      const a = int($("simA")), b = int($("simB"));
      out.innerHTML = a === null || b === null ? row("입력", "정수를 입력하세요") : row(a + " > " + b, String(a > b)) + row(a > b ? "if 분기 선택" : "else 분기 선택", "max = " + (a > b ? a : b));
    };
    if (id === "safe-call") update = () => {
      const isNull = $("simNull").value === "null", name = $("simName").value;
      $("simName").disabled = isNull;
      out.innerHTML = row("name?.length", isNull ? "null" : String(name.length)) + row("name?.length ?: 0", isNull ? "0" : String(name.length)) + row("name!!.length", isNull ? "NullPointerException" : String(name.length));
    };
    if (id === "when") update = () => {
      const code = int($("simCode"));
      out.innerHTML = code === null ? row("입력", "정수를 입력하세요") : row("when (" + code + ")", code === 200 || code === 201 ? "성공" : code >= 400 && code <= 499 ? "요청 오류" : code >= 500 && code <= 599 ? "서버 오류" : "기타");
    };
    if (id === "ranges") update = () => {
      const a = int($("simStart")), b = int($("simEnd")), step = int($("simStep")), kind = $("simKind").value;
      if (a === null || b === null || step === null || step < 1 || Math.abs(a) > 1e9 || Math.abs(b) > 1e9) { out.innerHTML = row("입력", "정수와 1 이상의 step을 입력하세요"); return; }
      const values = [];
      for (let x = a; values.length < 60 && (kind === "downTo" ? x >= b : kind === "until" ? x < b : x <= b); x += kind === "downTo" ? -step : step) values.push(x);
      const expr = kind === ".." ? a + ".." + b : a + " " + kind + " " + b;
      out.innerHTML = row("for (i in " + expr + (step > 1 ? " step " + step : "") + ")", values.length ? values.join(", ") + (values.length === 60 ? " …" : "") : "빈 범위: 한 번도 실행되지 않음");
    };
    if (!update) return;
    out.parentElement.querySelectorAll("input, select").forEach((el) => el.addEventListener("input", update));
    update();
  }

  // ------------------------------------------------------------ 종합 실습

  function renderProject(lessonId) {
    const { lesson, part, number } = S.lessons.get(lessonId);
    const at = pageIndex("p-" + lessonId), prev = pages[at - 1], next = pages[at + 1];
    const draft = S.state.drafts[lessonId] || "";
    $("main").innerHTML =
      '<article class="topic">' + crumbs(part, lesson, "종합 실습") +
      '<header class="topic-head"><div class="topic-meta"><span class="badge badge-project">실습</span><span>' + no2(number) + "강 마무리</span></div><h1>종합 실습</h1></header>" +
      '<section class="keycard"><h2>과제</h2><p class="key">' + esc(lesson.project.task) + "</p></section>" +
      '<section><div class="sec-head"><h2>직접 작성</h2><span class="sec-note" id="draftState">입력하면 자동 저장</span></div><textarea id="draftArea" class="field mono" rows="14" spellcheck="false" placeholder="// 여기에 Kotlin 코드를 작성하세요">' + esc(draft) + "</textarea>" +
      '<div class="run-bar"><a class="btn primary" id="draftLink" href="' + esc(crosslink(draft || "fun main() {\n    \n}")) + '" target="_blank" rel="noopener">작성한 코드를 Playground에서 열기 ↗</a><button type="button" class="btn" data-copy="draft">코드 복사</button></div>' +
      '<p class="sec-note">순수 Kotlin 코드는 Playground에서 바로 실행됩니다. Android 코드는 Android Studio 프로젝트가 필요합니다.</p></section>' +
      '<section><div class="sec-head"><h2>예시 답안</h2><button type="button" class="btn small" data-reveal-solution aria-expanded="false">답안 보기</button></div><p class="sec-note">먼저 직접 작성한 뒤에 비교하세요.</p><div id="solution" hidden><div class="compare mode-kotlin">' + codePane(lesson.project.solution, "kotlin", "KOTLIN · 예시 답안") + '</div><div class="run-bar"><button type="button" class="btn" data-copy="solution">답안 복사</button></div></div></section>' +
      '<section class="interview"><h2>면접에서 설명해 보기</h2><p>' + esc(lesson.interview) + "</p></section>" +
      '<footer class="topic-foot">' + (prev ? '<a class="btn" href="#' + prev.hash + '"><span class="dir">← 이전</span><span class="ttl">' + esc(prev.title) + "</span></a>" : "<span></span>") +
      '<label class="foot-check"><input type="checkbox" id="projectDone"' + (S.state.projects[lessonId] ? " checked" : "") + "> 실습을 끝냈습니다</label>" +
      (next ? '<a class="btn primary" href="#' + next.hash + '"><span class="dir">다음 →</span><span class="ttl">' + esc(next.title) + "</span></a>" : '<a class="btn primary" href="#home">대시보드로</a>') + "</footer></article>";
  }

  // ------------------------------------------------------------ 복습

  function renderReview() {
    const due = S.dueQuestions();
    if (review && review.i >= review.items.length && review.lesson) {
      const { lesson, part } = S.lessons.get(review.lesson);
      const missed = [...new Set(review.wrong)];
      $("main").innerHTML = crumbs(part, lesson, "강의 점검") + '<header class="page-head"><p class="eyebrow">점검 결과</p><h1>' + review.right + " / " + review.items.length + ' 정답</h1><p class="lead">' + (missed.length ? "아래 주제는 본문을 다시 볼 필요가 있습니다. 나머지는 통과로 표시했습니다." : "모든 주제를 통과로 표시했습니다. 다음 강의로 넘어가도 됩니다.") + "</p></header>" +
        (missed.length ? '<ul class="list">' + missed.map((id) => '<li><a href="#t-' + id + '">' + esc(S.topics.get(id).topic.title) + "</a></li>").join("") + "</ul>" : "") +
        '<div class="run-bar"><a class="btn primary" href="#' + (missed.length ? "t-" + missed[0] : S.lessons.get(review.lesson).number < S.lessons.size ? "l-" + [...S.lessons.keys()][S.lessons.get(review.lesson).number] : "home") + '">' + (missed.length ? "틀린 주제부터 보기" : "다음으로") + '</a><a class="btn" href="#l-' + lesson.id + '">강의 개요</a></div>';
      review = null;
      return;
    }
    if (review && review.i >= review.items.length) {
      $("main").innerHTML = '<header class="page-head"><p class="eyebrow">복습 결과</p><h1>' + review.right + " / " + review.items.length + ' 정답</h1><p class="lead">맞힌 문제는 다음 간격 뒤에, 틀린 문제는 다음 복습에 다시 나옵니다.</p></header><div class="run-bar"><a class="btn primary" href="#home">대시보드로</a>' + (due.length ? '<button type="button" class="btn" data-review-start>남은 ' + due.length + "문제 계속</button>" : "") + "</div>";
      review = null;
      return;
    }
    if (review) {
      const item = review.items[review.i], entry = S.topics.get(item.id);
      $("main").innerHTML = (review.lesson ? crumbs(entry.part, entry.lesson, "강의 점검") : "") + '<header class="page-head"><p class="eyebrow">' + (review.lesson ? "강의 점검 " : "복습 ") + (review.i + 1) + " / " + review.items.length + ' · 숫자 키로 고르고 Enter로 넘어갑니다</p><h1 class="h-small">' + esc(entry.topic.title) + '</h1></header><div id="quizList">' + quizHTML(item.id, item.n, "review", no2(S.lessons.get(entry.lesson.id).number) + "강 · " + entry.lesson.title) + "</div>";
      return;
    }
    const weak = [...new Set(Object.entries(S.state.quiz).filter(([, r]) => !r.right).map(([key]) => key.split("#")[0]))];
    $("main").innerHTML = '<header class="page-head"><p class="eyebrow">간격 반복</p><h1>복습</h1><p class="lead">한 번 푼 문제는 맞힐 때마다 1일, 3일, 7일, 14일, 30일 뒤에 다시 나옵니다. 틀리면 바로 다시 나옵니다.</p></header>' +
      (due.length ? '<div class="card card-resume"><p class="card-kicker">지금 풀 문제</p><h2>' + due.length + '문제</h2><button type="button" class="btn primary" data-review-start>복습 시작 (한 번에 최대 10문제)</button></div>'
        : '<div class="empty"><h2>지금 복습할 문제가 없습니다</h2><p>주제의 확인 문제를 풀면 여기에 쌓입니다.</p><a class="btn primary" href="#t-' + S.nextTopic() + '">다음 주제 학습하기</a></div>') +
      (weak.length ? '<section><h2>틀린 문제가 남은 주제</h2><ul class="list">' + weak.map((id) => '<li><a href="#t-' + id + '">' + esc(S.topics.get(id).topic.title) + '</a><span class="sec-note">' + no2(S.lessons.get(S.topics.get(id).lesson.id).number) + "강</span></li>").join("") + "</ul></section>" : "");
  }

  function startReview() {
    beginSession(S.dueQuestions().slice(0, 10).map(({ id, n }) => ({ id, n })));
    renderReview();
    window.scrollTo(0, 0);
  }

  function beginSession(items, lesson) {
    for (let i = items.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [items[i], items[j]] = [items[j], items[i]]; }
    items.forEach(({ id, n }) => shuffles.delete(S.quizKey(id, n)));
    review = { items, lesson, i: 0, right: 0, wrong: [], answered: false, pick: -1 };
  }

  // ------------------------------------------------------------ 대응표, 사전, 메모

  function renderCheatsheet() {
    $("main").innerHTML = '<header class="page-head"><p class="eyebrow">빠른 참조</p><h1>Java → Kotlin 대응표</h1><p class="lead">Java에서 쓰던 문법이 Kotlin에서 무엇인지 찾아보는 표입니다. 오른쪽 링크는 자세한 설명이 있는 주제입니다.</p></header>' +
      '<input id="cheatFilter" class="field" type="search" placeholder="예: static, switch, null, stream" aria-label="대응표 검색"><div class="table-wrap"><table class="cheat"><thead><tr><th>Java</th><th>Kotlin</th><th>주제</th></tr></thead><tbody id="cheatBody"></tbody></table></div>';
    const draw = () => {
      const q = $("cheatFilter").value.trim().toLowerCase();
      const rows = KA.cheats.filter((c) => !q || (c.java + " " + c.kotlin).toLowerCase().includes(q));
      $("cheatBody").innerHTML = rows.length ? rows.map((c) => "<tr><td><code>" + esc(c.java) + "</code></td><td><code>" + esc(c.kotlin) + '</code></td><td><a href="#t-' + c.topic + '">' + esc(S.topics.get(c.topic).topic.title) + "</a></td></tr>").join("") : '<tr><td colspan="3">일치하는 항목이 없습니다.</td></tr>';
    };
    $("cheatFilter").addEventListener("input", draw);
    draw();
  }

  // 검색용 본문: 주제의 모든 글과 코드를 소문자로 이어 둔다.
  const searchText = new Map();
  for (const id of S.order) {
    const { topic, lesson } = S.topics.get(id);
    const detail = (topic.detail || []).map((b) => b.h || b.p || b.code || (b.list || []).join(" ") || (b.table ? [b.table.head, ...b.table.rows].flat().join(" ") : "")).join(" ");
    searchText.set(id, [topic.title, topic.key, topic.syntax, topic.why, detail, topic.kotlin, topic.java, topic.pitfall, topic.practice, lesson.title].join("\n").toLowerCase());
  }
  function searchTopics(q) {
    // 제목에 있는 주제를 먼저 보여 준다.
    const hits = S.order.filter((id) => searchText.get(id).includes(q)).map((id) => S.topics.get(id));
    return hits.sort((a, b) => Number(b.topic.title.toLowerCase().includes(q)) - Number(a.topic.title.toLowerCase().includes(q)));
  }

  function renderGlossary() {
    $("main").innerHTML = '<header class="page-head"><p class="eyebrow">찾아보기</p><h1>문법 사전</h1><p class="lead">기호와 키워드 ' + KA.symbols.length + '개의 뜻을 찾고, 그 문법을 다루는 주제로 이동합니다.</p></header><input id="glossFilter" class="field" type="search" placeholder="예: ?: , by, suspend, reified" aria-label="문법 사전 검색"><div id="glossBody"></div>';
    const draw = () => {
      const q = $("glossFilter").value.trim().toLowerCase();
      const rank = (s) => { const names = s.sym.toLowerCase().split(/\s*\/\s*|\s+/); return s.sym.toLowerCase() === q ? 0 : names.includes(q) ? 1 : s.sym.toLowerCase().includes(q) ? 2 : 3; };
      const syms = KA.symbols.filter((s) => !q || [s.sym, s.meaning, s.example].some((v) => v.toLowerCase().includes(q)));
      const hits = q ? searchTopics(q).slice(0, 30) : [];
      const card = (s) => "<div><dt><code>" + esc(s.sym) + "</code></dt><dd>" + esc(s.meaning) + '<code class="sym-ex">' + esc(s.example) + "</code>" + (S.topics.has(s.topic) ? '<a class="sym-link" href="#t-' + s.topic + '">' + esc(S.topics.get(s.topic).topic.title) + " →</a>" : "") + "</dd></div>";
      const group = (title, list) => list.length ? "<h2>" + title + " " + list.length + '개</h2><dl class="gloss">' + list.map(card).join("") + "</dl>" : "";
      const isWord = (s) => /^[A-Za-z]/.test(s.sym);
      $("glossBody").innerHTML = (q
        ? group("검색 결과", syms.map((s, i) => [rank(s), i, s]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).map((x) => x[2]))
        : group("키워드", syms.filter(isWord).sort((a, b) => a.sym.toLowerCase() < b.sym.toLowerCase() ? -1 : 1)) + group("기호", syms.filter((s) => !isWord(s)))) +
        (hits.length ? '<h2>관련 주제</h2><ul class="list">' + hits.map(({ topic, lesson }) => '<li><a href="#t-' + topic.id + '">' + esc(topic.title) + '</a><span class="sec-note">' + esc(lesson.title) + "</span></li>").join("") + "</ul>" : "") +
        (!syms.length && !hits.length ? '<div class="empty"><p>일치하는 항목이 없습니다.</p></div>' : "");
    };
    $("glossFilter").addEventListener("input", draw);
    draw();
  }

  function renderNotes() {
    const inOrder = (ids) => S.order.filter((id) => ids.includes(id));
    const marks = inOrder(Object.keys(S.state.bookmarks)), notes = inOrder(Object.keys(S.state.notes));
    const where = (id) => no2(S.lessons.get(S.topics.get(id).lesson.id).number) + "강 · " + S.topics.get(id).lesson.title;
    $("main").innerHTML = '<header class="page-head"><p class="eyebrow">내 기록</p><h1>메모 · 북마크</h1></header>' +
      "<section><h2>북마크 " + marks.length + "개</h2>" + (marks.length ? '<ul class="list">' + marks.map((id) => '<li><a href="#t-' + id + '">' + esc(S.topics.get(id).topic.title) + '</a><span class="sec-note">' + esc(where(id)) + '</span><button type="button" class="btn small" data-unbookmark="' + id + '">해제</button></li>').join("") + "</ul>" : '<p class="sec-note">주제 제목 옆의 북마크 버튼으로 추가합니다.</p>') + "</section>" +
      "<section><h2>메모 " + notes.length + "개</h2>" + (notes.length ? '<ul class="list notes">' + notes.map((id) => '<li><div><a href="#t-' + id + '">' + esc(S.topics.get(id).topic.title) + '</a><span class="sec-note">' + esc(where(id)) + '</span><p class="note-text">' + esc(S.state.notes[id]) + '</p></div><button type="button" class="btn small" data-delete-note="' + id + '">삭제</button></li>').join("") + "</ul>" : '<p class="sec-note">각 주제 아래의 메모 칸에 적은 내용이 여기에 모입니다.</p>') + "</section>";
  }

  // ------------------------------------------------------------ 검색

  function openSearch() {
    const dialog = $("searchDialog");
    if (dialog.open) return;
    dialog.showModal();
    $("searchInput").value = "";
    drawSearch();
    $("searchInput").focus();
  }

  function drawSearch() {
    const q = $("searchInput").value.trim().toLowerCase();
    if (!q) { $("searchResults").innerHTML = '<p class="sec-note">주제, 문법, 코드, Java 표현으로 찾을 수 있습니다. 예: static, 삼항, flatMapLatest</p>'; return; }
    const topics = searchTopics(q).slice(0, 20);
    const cheats = KA.cheats.filter((c) => (c.java + " " + c.kotlin).toLowerCase().includes(q)).slice(0, 6);
    $("searchResults").innerHTML =
      (cheats.length ? '<h3>대응표</h3><ul class="results">' + cheats.map((c) => '<li><a href="#t-' + c.topic + '"><code>' + esc(c.java) + "</code> → <code>" + esc(c.kotlin) + "</code></a></li>").join("") + "</ul>" : "") +
      (topics.length ? "<h3>주제</h3><ul class=\"results\">" + topics.map(({ topic, lesson }) => '<li><a href="#t-' + topic.id + '"><strong>' + esc(topic.title) + "</strong><span>" + esc(lesson.title) + "</span><small>" + esc(topic.key) + "</small></a></li>").join("") + "</ul>" : "") +
      (!cheats.length && !topics.length ? '<p class="sec-note">일치하는 결과가 없습니다.</p>' : "");
  }

  // ------------------------------------------------------------ 설정(테마, 백업)

  function openSettings() {
    document.querySelectorAll('input[name="theme"]').forEach((el) => { el.checked = el.value === S.state.theme; });
    $("backupText").value = "";
    $("settingsState").textContent = S.status === "synced" ? "이 기록은 Claude 계정에도 저장되어 다른 기기에서 이어집니다." : "이 기록은 지금 쓰는 브라우저에만 저장됩니다. 기기를 옮기려면 백업을 이용하세요.";
    $("settingsDialog").showModal();
  }

  function applyImported(text) {
    let next;
    try { next = S.importJSON(text); }
    catch (e) { $("settingsState").textContent = "가져오지 못했습니다: 백업 형식이 아닙니다."; return; }
    confirmDialog("지금 기록을 가져온 백업으로 바꿉니다. 계속할까요?", "바꾸기").then((ok) => {
      if (!ok) return;
      S.replace(next);
      applyTheme();
      $("settingsDialog").close();
      route();
      toast("백업을 불러왔습니다");
    });
  }

  // ------------------------------------------------------------ 라우팅과 이벤트

  function render() {
    if (view.type === "topic") renderTopic(view.id);
    else if (view.type === "project") renderProject(view.id);
    else if (view.type === "part") renderPart(view.id);
    else if (view.type === "lesson") renderLesson(view.id);
    else if (view.type === "review" || view.type === "check") renderReview();
    else if (view.type === "cheatsheet") renderCheatsheet();
    else if (view.type === "glossary") renderGlossary();
    else if (view.type === "notes") renderNotes();
    else renderHome();
    renderRail();
    renderChrome();
    const titles = { home: "", review: "복습", cheatsheet: "Java → Kotlin 대응표", glossary: "문법 사전", notes: "메모 · 북마크" };
    const name = view.type === "part" ? KA.parts.find((p) => p.id === view.id).title : view.type === "lesson" || view.type === "check" ? S.lessons.get(view.id).lesson.title + (view.type === "check" ? " 점검" : "") : view.type === "topic" ? S.topics.get(view.id).topic.title : view.type === "project" ? S.lessons.get(view.id).lesson.title + " 실습" : titles[view.type];
    document.title = (name ? name + " · " : "") + "Kotlin 학습실";
  }

  function route() {
    view = parseHash();
    review = null;
    if (view.type === "check") beginSession(S.lessons.get(view.id).lesson.topics.flatMap((t) => t.quiz.map((_, n) => ({ id: t.id, n }))), view.id);
    retrying.clear();
    if (view.type === "topic") S.touchLast("t-" + view.id);
    if (view.type === "project") S.touchLast("p-" + view.id);
    document.body.classList.remove("menu-open");
    render();
    window.scrollTo(0, 0);
  }

  let noteTimer = 0;
  function saveSoon(apply, stateEl) {
    apply();
    if (stateEl) stateEl.textContent = "저장 중…";
    clearTimeout(noteTimer);
    noteTimer = setTimeout(() => { S.save(); if (stateEl) stateEl.textContent = S.status === "failed" || S.status === "readonly" ? "저장하지 못했습니다" : "저장됨"; }, 400);
  }

  document.addEventListener("click", (event) => {
    const el = event.target.closest("button, a, [data-choice]");
    if (!el) return;
    const d = el.dataset;

    if (d.choice !== undefined) {
      const card = el.closest("[data-quiz]");
      const [id, n] = card.dataset.quiz.split("#");
      const choice = +d.choice;
      if (card.dataset.mode === "review") {
        const right = S.answer(id, +n, choice);
        review.answered = true; review.pick = choice; if (right) review.right++; else review.wrong.push(id);
        card.outerHTML = quizHTML(id, +n, "review", card.querySelector(".quiz-no").textContent);
      } else {
        retrying.delete(card.dataset.quiz);
        S.answer(id, +n, choice);
        card.outerHTML = quizHTML(id, +n, "topic", "문제 " + (+n + 1));
        $("footState").textContent = footState(S.topicStatus(id));
      }
      return;
    }
    if (d.retry !== undefined) {
      const card = el.closest("[data-quiz]"), key = card.dataset.quiz, [id, n] = key.split("#");
      retrying.add(key); shuffles.delete(key);
      card.outerHTML = quizHTML(id, +n, "topic", "문제 " + (+n + 1));
      return;
    }
    if (d.reviewStart !== undefined) return startReview();
    if (d.reviewNext !== undefined) { review.i++; review.answered = false; review.pick = -1; renderReview(); window.scrollTo(0, 0); return; }
    if (d.scroll) { $(d.scroll)?.scrollIntoView({ behavior: "smooth", block: "start" }); return; }
    if (d.codeMode) { S.state.codeMode = d.codeMode; S.save(); document.querySelector("#s-code .compare").className = compareClass(S.topics.get(view.id).topic, d.codeMode); el.parentElement.querySelectorAll("button").forEach((b) => b.setAttribute("aria-selected", String(b === el))); return; }
    if (d.fillCheck !== undefined) return checkFill(S.topics.get(view.id).topic, "check");
    if (d.fillHint !== undefined) return checkFill(S.topics.get(view.id).topic, "hint");
    if (d.fillShow !== undefined) return checkFill(S.topics.get(view.id).topic, "show");
    if (d.run !== undefined) return void startRunner(S.topics.get(view.id).topic.kotlin, el);
    if (d.copy) {
      const text = d.copy === "draft" ? $("draftArea").value : d.copy === "solution" ? S.lessons.get(view.id).lesson.project.solution : S.topics.get(view.id).topic[d.copy];
      return void copyText(text, d.copy === "java" ? "Java 코드를" : "코드를");
    }
    if (d.reveal !== undefined) { const out = el.parentElement.querySelector(".output"); out.hidden = !out.hidden; el.textContent = out.hidden ? "예상 출력 보기" : "예상 출력 숨기기"; el.setAttribute("aria-expanded", String(!out.hidden)); return; }
    if (d.revealSolution !== undefined) { const box = $("solution"); box.hidden = !box.hidden; el.textContent = box.hidden ? "답안 보기" : "답안 숨기기"; el.setAttribute("aria-expanded", String(!box.hidden)); return; }
    if (d.bookmark !== undefined) {
      if (S.state.bookmarks[view.id]) delete S.state.bookmarks[view.id]; else S.state.bookmarks[view.id] = true;
      S.save();
      el.textContent = S.state.bookmarks[view.id] ? "★ 북마크됨" : "☆ 북마크";
      el.setAttribute("aria-pressed", String(!!S.state.bookmarks[view.id]));
      return;
    }
    if (d.unbookmark) { delete S.state.bookmarks[d.unbookmark]; S.save(); renderNotes(); return; }
    if (d.deleteNote) { confirmDialog("이 메모를 삭제할까요?", "삭제").then((ok) => { if (ok) { delete S.state.notes[d.deleteNote]; S.save(); renderNotes(); } }); return; }
    if (d.markRead !== undefined && view.type === "topic") S.markRead(view.id);
    if (el.closest("#searchResults")) $("searchDialog").close();
  });

  document.addEventListener("input", (event) => {
    const el = event.target;
    if (el.classList.contains("blank")) { el.className = "blank"; return; }
    if (el.id === "noteArea") {
      const id = view.id, value = el.value;
      saveSoon(() => { if (value.trim()) S.state.notes[id] = value; else delete S.state.notes[id]; }, $("noteState"));
    } else if (el.id === "draftArea") {
      const id = view.id, value = el.value;
      saveSoon(() => { if (value) S.state.drafts[id] = value; else delete S.state.drafts[id]; }, $("draftState"));
      $("draftLink").href = crosslink(value || "fun main() {\n    \n}");
    } else if (el.id === "searchInput") drawSearch();
  });

  document.addEventListener("change", (event) => {
    const el = event.target;
    if (el.id === "projectDone") { if (el.checked) S.state.projects[view.id] = true; else delete S.state.projects[view.id]; S.save(); }
    if (el.name === "theme") { S.state.theme = el.value; S.save(); applyTheme(); }
    if (el.id === "importFile" && el.files[0]) {
      const file = el.files[0];
      if (file.size > 5 * 1024 * 1024) $("settingsState").textContent = "가져오지 못했습니다: 파일이 너무 큽니다.";
      else file.text().then(applyImported);
      el.value = "";
    }
  });

  document.addEventListener("keydown", (event) => {
    const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(event.target.tagName) || event.target.isContentEditable || (event.target.closest && event.target.closest(".runner"));
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") { event.preventDefault(); openSearch(); return; }
    if (event.key === "Enter" && event.target.classList.contains("blank") && !event.isComposing) {
      event.preventDefault();
      const blanks = [...document.querySelectorAll("#s-fill .blank")], next = blanks[blanks.indexOf(event.target) + 1];
      if (next) next.focus(); else checkFill(S.topics.get(view.id).topic, "check");
      return;
    }
    if (typing || event.ctrlKey || event.metaKey || event.altKey || document.querySelector("dialog[open]")) return;
    if (review && /^[1-9]$/.test(event.key)) { document.querySelectorAll("#quizList .opt:not(:disabled)")[+event.key - 1]?.click(); return; }
    if (review && event.key === "Enter" && event.target.tagName !== "BUTTON" && event.target.tagName !== "A") { document.querySelector("[data-review-next]")?.click(); return; }
    if (event.key === "/") { event.preventDefault(); openSearch(); return; }
    if ((event.key === "ArrowRight" || event.key === "ArrowLeft") && (view.type === "topic" || view.type === "project")) {
      const at = pageIndex((view.type === "topic" ? "t-" : "p-") + view.id);
      const target = pages[at + (event.key === "ArrowRight" ? 1 : -1)];
      if (!target) return;
      if (event.key === "ArrowRight" && view.type === "topic") S.markRead(view.id);
      location.hash = target.hash;
    }
  });

  $("menuBtn").addEventListener("click", () => document.body.classList.toggle("menu-open"));
  $("scrim").addEventListener("click", () => document.body.classList.remove("menu-open"));
  $("searchBtn").addEventListener("click", openSearch);
  $("settingsBtn").addEventListener("click", openSettings);
  $("noticeClose").addEventListener("click", () => { S.clearNotice(); renderStatus(); });
  document.querySelectorAll("[data-close]").forEach((el) => el.addEventListener("click", () => el.closest("dialog").close()));
  $("exportBtn").addEventListener("click", () => {
    const url = URL.createObjectURL(new Blob([S.exportJSON()], { type: "application/json" }));
    const a = document.createElement("a");
    a.href = url; a.download = "kotlin-academy-progress.json";
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    $("settingsState").textContent = "백업 파일을 만들었습니다. 내려받기가 시작되지 않으면 '백업 내용 복사'를 쓰세요.";
  });
  $("copyBackupBtn").addEventListener("click", () => { $("backupText").value = S.exportJSON(); copyText(S.exportJSON(), "백업 내용을"); });
  $("importTextBtn").addEventListener("click", () => { const text = $("backupText").value.trim(); if (text) applyImported(text); else $("settingsState").textContent = "아래 칸에 백업 내용을 붙여 넣은 뒤 누르세요."; });
  $("resetBtn").addEventListener("click", () => {
    confirmDialog("진도, 문제 기록, 메모, 북마크, 실습 코드를 모두 지웁니다. 되돌릴 수 없습니다.", "모두 지우기").then((ok) => {
      if (!ok) return;
      S.reset(); shuffles.clear();
      $("settingsDialog").close();
      if (location.hash === "#home") route(); else location.hash = "home";
      toast("학습 기록을 지웠습니다");
    });
  });

  S.load();
  applyTheme();
  S.subscribe(renderChrome);
  window.addEventListener("hashchange", route);
  route();
  S.connectCloud().then(() => { if (S.status === "synced") { applyTheme(); if (!document.querySelector("textarea:focus, input:focus")) render(); } });
})();
