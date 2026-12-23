// 학습 기록 저장소: 상태 모양, 검증, v1 → v2 이관, 브라우저 저장, (가능하면) 계정 동기화.
"use strict";

KA.store = (function () {
  const KEY = "kotlinAcademy.study.v2";
  const KEY_V1 = "kotlinAcademy.study.v1";
  const DAY = 86400000;
  // 복습 간격(일). 맞힐 때마다 다음 칸으로 가고, 틀리면 처음으로 돌아온다.
  const INTERVALS = [0, 1, 3, 7, 14, 30];

  const topics = new Map();   // id → { topic, lesson, part, index }
  const lessons = new Map();  // id → { lesson, part, number }
  const order = [];           // 주제 id, 커리큘럼 순서
  let lessonNo = 0;
  for (const part of KA.parts) {
    for (const lesson of part.lessons) {
      lessons.set(lesson.id, { lesson, part, number: ++lessonNo });
      lesson.topics.forEach((topic, index) => {
        topics.set(topic.id, { topic, lesson, part, index });
        order.push(topic.id);
      });
    }
  }

  const blank = () => ({
    version: 2, updatedAt: 0,
    done: {}, quiz: {}, fills: {}, notes: {}, bookmarks: {}, drafts: {}, projects: {},
    last: "", theme: "auto", codeMode: "both"
  });

  const isObject = (v) => v && typeof v === "object" && !Array.isArray(v);

  // 외부에서 들어온 데이터(저장소, 백업 파일, 동기화)를 알려진 모양으로만 받아들인다.
  function sanitize(raw) {
    if (!isObject(raw) || raw.version !== 2) throw new Error("지원하지 않는 형식입니다");
    const s = blank();
    s.updatedAt = Number.isFinite(raw.updatedAt) ? raw.updatedAt : 0;
    for (const [id, v] of Object.entries(isObject(raw.done) ? raw.done : {})) {
      if (topics.has(id) && v) s.done[id] = Number.isFinite(v) ? v : Date.now();
    }
    for (const [id, v] of Object.entries(isObject(raw.fills) ? raw.fills : {})) {
      if (topics.has(id) && v) s.fills[id] = Number.isFinite(v) ? v : Date.now();
    }
    for (const [key, v] of Object.entries(isObject(raw.quiz) ? raw.quiz : {})) {
      const [id, n] = key.split("#");
      const topic = topics.get(id)?.topic;
      if (!topic || !topic.quiz[+n] || !isObject(v)) continue;
      s.quiz[key] = {
        box: Math.min(5, Math.max(0, v.box | 0)),
        due: Number.isFinite(v.due) ? v.due : 0,
        last: Number.isFinite(v.last) ? v.last : 0,
        ok: Math.max(0, v.ok | 0), ng: Math.max(0, v.ng | 0),
        right: v.right === true,
        pick: Number.isInteger(v.pick) && v.pick >= 0 && v.pick < topic.quiz[+n].options.length ? v.pick : -1
      };
    }
    for (const [id, v] of Object.entries(isObject(raw.notes) ? raw.notes : {})) {
      if (topics.has(id) && typeof v === "string" && v.trim()) s.notes[id] = v.slice(0, 20000);
    }
    for (const [id, v] of Object.entries(isObject(raw.bookmarks) ? raw.bookmarks : {})) {
      if (topics.has(id) && v) s.bookmarks[id] = true;
    }
    for (const [id, v] of Object.entries(isObject(raw.drafts) ? raw.drafts : {})) {
      if (lessons.has(id) && typeof v === "string" && v) s.drafts[id] = v.slice(0, 40000);
    }
    for (const [id, v] of Object.entries(isObject(raw.projects) ? raw.projects : {})) {
      if (lessons.has(id) && v) s.projects[id] = true;
    }
    if (typeof raw.last === "string" && /^[tp]-[a-z0-9-]+$/.test(raw.last)) s.last = raw.last;
    if (["auto", "light", "dark"].includes(raw.theme)) s.theme = raw.theme;
    if (["both", "kotlin", "java"].includes(raw.codeMode)) s.codeMode = raw.codeMode;
    return s;
  }

  // 예전 사이트(v1)는 "강의순번-주제순번"을 키로 썼다. 대응표로 새 id에 옮긴다.
  function migrateV1(old) {
    if (!isObject(old) || old.version !== 1) throw new Error("v1 형식이 아닙니다");
    const s = blank();
    const now = Date.now();
    const map = KA.legacy.topics, lessonMap = KA.legacy.lessons;
    const each = (obj, fn) => { if (isObject(obj)) for (const [k, v] of Object.entries(obj)) fn(k, v); };
    each(old.completed, (k, v) => { if (v && map[k]) s.done[map[k]] = now; });
    each(old.answers, (k, v) => {
      const id = map[k]; const topic = id && topics.get(id)?.topic;
      // 문제가 새로 바뀐 주제는 예전 답을 옮기지 않는다.
      if (!topic || !Number.isInteger(v) || KA.legacy.requiz.includes(id) || v >= topic.quiz[0].options.length) return;
      const right = topic.quiz[0].answer === v;
      s.quiz[id + "#0"] = { box: right ? 1 : 0, due: right ? now + DAY : now, last: now, ok: right ? 1 : 0, ng: right ? 0 : 1, right, pick: v };
    });
    each(old.notes, (k, v) => { if (map[k] && typeof v === "string" && v.trim()) s.notes[map[k]] = v; });
    each(old.bookmarks, (k, v) => { if (v && map[k]) s.bookmarks[map[k]] = true; });
    each(old.drafts, (k, v) => { if (lessonMap[k] && typeof v === "string" && v) s.drafts[lessonMap[k]] = v; });
    each(old.projects, (k, v) => { if (v && lessonMap[k]) s.projects[lessonMap[k]] = true; });
    if (isObject(old.last) && Number.isInteger(old.last.lesson) && Number.isInteger(old.last.section)) {
      const id = map[old.last.lesson + "-" + old.last.section];
      if (id) s.last = "t-" + id;
      else if (lessonMap[old.last.lesson]) s.last = "p-" + lessonMap[old.last.lesson];
    }
    if (old.theme === "dark") s.theme = "dark";
    s.updatedAt = now;
    return s;
  }

  let state = blank();
  let status = "local";       // local | synced | readonly | failed
  let notice = "";            // 불러오기 문제를 사용자에게 알릴 문장
  let writable = true;        // 읽기에 실패한 원본을 덮어쓰지 않기 위한 잠금
  const listeners = new Set();
  const emit = () => listeners.forEach((fn) => fn());

  function load() {
    let raw = null;
    try { raw = localStorage.getItem(KEY); } catch (e) { status = "failed"; notice = "이 브라우저에서는 저장소를 쓸 수 없습니다. 기록이 이 탭에서만 유지됩니다."; return; }
    if (raw) {
      try { state = sanitize(JSON.parse(raw)); return; }
      catch (e) {
        // 읽지 못한 원본은 따로 보관하고, 사용자가 결정하기 전에는 덮어쓰지 않는다.
        try { localStorage.setItem(KEY + ".unreadable", raw); } catch (e2) { /* 보관 실패는 무시 */ }
        writable = false; status = "readonly";
        notice = "저장된 학습 기록을 읽지 못했습니다. 원본은 그대로 보관했습니다. 설정에서 백업을 가져오거나 새로 시작을 선택하세요.";
        return;
      }
    }
    try {
      const v1 = localStorage.getItem(KEY_V1);
      if (v1) { state = migrateV1(JSON.parse(v1)); notice = "예전 학습 기록을 새 구성으로 옮겼습니다."; persist(); }
    } catch (e) { /* v1을 읽지 못하면 새로 시작한다. v1 원본은 건드리지 않는다. */ }
  }

  function persist() {
    if (!writable) return;
    try { localStorage.setItem(KEY, JSON.stringify(state)); if (status === "failed") status = "local"; }
    catch (e) { status = "failed"; }
  }

  function save() {
    state.updatedAt = Date.now();
    persist();
    cloud.schedule();
    emit();
  }

  // ---- 계정 동기화: Claude 아티팩트로 열었을 때만 동작한다. 다른 곳에서는 조용히 건너뛴다.
  const cloud = {
    ref: null, timer: 0, busy: false, dirty: false,
    async connect() {
      try {
        const host = window.claude;
        if (!host || typeof host.use !== "function") return;
        const [db, user] = await Promise.all([host.use("db"), host.use("user")]);
        if (!db || !user) return;
        const uid = await user.id();
        if (!uid) return;
        const ref = db.doc("data/users/" + uid + "/kotlin-academy");
        let snap = await ref.get();
        for (let i = 0; i < 3 && snap.metadata && snap.metadata.fromCache; i++) {
          await new Promise((r) => setTimeout(r, 2500));
          snap = await ref.get();
        }
        if (snap.metadata && snap.metadata.fromCache) return;   // 확인되지 않은 사본으로는 판단하지 않는다
        const body = snap.exists ? snap.data() : null;
        if (body && typeof body.json === "string") {
          const remote = sanitize(JSON.parse(body.json));
          if (remote.updatedAt > state.updatedAt && writable) { state = remote; persist(); emit(); }
        }
        this.ref = ref; status = "synced"; emit();
        // 아무것도 하지 않은 빈 기록은 올리지 않는다. 이 브라우저의 기록이 더 새로울 때만 올린다.
        if (state.updatedAt > ((body && body.updatedAt) || 0)) this.schedule();
      } catch (e) { /* 동기화는 부가 기능이다. 실패해도 브라우저 저장은 그대로 동작한다. */ }
    },
    schedule() {
      if (!this.ref || !writable) return;
      this.dirty = true;
      clearTimeout(this.timer);
      this.timer = setTimeout(() => this.push(), 2500);
    },
    async push() {
      if (!this.ref || this.busy || !this.dirty) return;
      this.busy = true; this.dirty = false;
      try { await this.ref.set({ updatedAt: state.updatedAt, json: JSON.stringify(state) }); if (status !== "synced") { status = "synced"; emit(); } }
      catch (e) { status = "local"; this.ref = null; emit(); }
      this.busy = false;
      if (this.dirty) this.schedule();
    }
  };

  // ---- 조회
  const quizKey = (id, n) => id + "#" + n;
  function topicStatus(id) {
    const topic = topics.get(id).topic;
    let right = 0, tried = 0;
    topic.quiz.forEach((_, n) => { const r = state.quiz[quizKey(id, n)]; if (r) { tried++; if (r.right) right++; } });
    const passed = right === topic.quiz.length;
    return { read: !!state.done[id], passed, right, tried, total: topic.quiz.length, mark: passed ? "passed" : (state.done[id] || tried) ? "read" : "new" };
  }
  function summary() {
    let passed = 0, read = 0, right = 0, tried = 0;
    for (const id of order) { const s = topicStatus(id); if (s.passed) passed++; else if (s.mark === "read") read++; }
    for (const r of Object.values(state.quiz)) { tried++; if (r.right) right++; }
    const today = new Date(); today.setHours(0, 0, 0, 0);
    const solvedToday = Object.values(state.quiz).filter((r) => r.last >= today.getTime()).length;
    return { total: order.length, passed, read, quizTried: tried, quizRight: right, filled: Object.keys(state.fills).length, solvedToday };
  }
  function lessonProgress(lessonId) {
    const list = lessons.get(lessonId).lesson.topics.map((t) => topicStatus(t.id).mark);
    return { total: list.length, passed: list.filter((m) => m === "passed").length, read: list.filter((m) => m === "read").length };
  }
  function dueQuestions(now = Date.now()) {
    return Object.entries(state.quiz)
      .filter(([, r]) => r.due <= now)
      .map(([key, r]) => { const [id, n] = key.split("#"); return { key, id, n: +n, record: r }; })
      .sort((a, b) => a.record.due - b.record.due);
  }
  function nextTopic() {
    return order.find((id) => topicStatus(id).mark === "new") || order.find((id) => !topicStatus(id).passed) || order[0];
  }

  // ---- 변경
  function answer(id, n, choice) {
    const topic = topics.get(id).topic;
    const right = topic.quiz[n].answer === choice;
    const key = quizKey(id, n), now = Date.now();
    const prev = state.quiz[key] || { box: 0, ok: 0, ng: 0 };
    // 복습할 때가 되기 전에 다시 맞힌 것은 연습일 뿐이다. 간격은 늘리지 않는다.
    const early = right && prev.box > 0 && prev.due > now;
    const box = early ? prev.box : right ? Math.min(5, prev.box + 1) : 0;
    state.quiz[key] = { box, due: early ? prev.due : now + INTERVALS[box] * DAY, last: now, ok: prev.ok + (right ? 1 : 0), ng: prev.ng + (right ? 0 : 1), right, pick: choice };
    if (!state.done[id]) state.done[id] = now;
    save();
    return right;
  }

  return {
    KEY, KEY_V1, topics, lessons, order, sanitize, migrateV1,
    get state() { return state; },
    get status() { return status; },
    get notice() { return notice; },
    clearNotice() { notice = ""; },
    get writable() { return writable; },
    load, save, subscribe(fn) { listeners.add(fn); },
    connectCloud: () => cloud.connect(),
    topicStatus, summary, lessonProgress, dueQuestions, nextTopic, answer, quizKey,
    // 마지막으로 본 화면만 기록한다. 학습 내용이 바뀐 것은 아니므로 동기화를 일으키지 않는다.
    touchLast(hash) { if (state.last !== hash) { state.last = hash; persist(); } },
    markFilled(id) { state.fills[id] = Date.now(); if (!state.done[id]) state.done[id] = Date.now(); save(); },
    markRead(id, on = true) { if (on) state.done[id] = state.done[id] || Date.now(); else delete state.done[id]; save(); },
    replace(next) { state = next; writable = true; if (status === "readonly") status = "local"; notice = ""; save(); },
    reset() { const keep = { theme: state.theme, codeMode: state.codeMode }; state = Object.assign(blank(), keep); writable = true; if (status === "readonly") status = "local"; notice = ""; save(); },
    exportJSON() { return JSON.stringify(state, null, 2); },
    importJSON(text) {
      const raw = JSON.parse(text);
      return raw && raw.version === 1 ? migrateV1(raw) : sanitize(raw);
    }
  };
})();
