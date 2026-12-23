// site/content/*.js 의 강의 데이터를 읽어 Markdown 교재를 만든다.
//   node kotlin/scripts/export-lessons.mjs           교재 생성
//   node kotlin/scripts/export-lessons.mjs --check   교재가 최신인지, 데이터에 문제가 없는지 검사
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const contentDir = path.join(root, "site/content");
const context = vm.createContext({});
for (const file of fs.readdirSync(contentDir).filter((f) => f.endsWith(".js")).sort()) {
  vm.runInContext(fs.readFileSync(path.join(contentDir, file), "utf8"), context, { filename: file });
}
const KA = vm.runInContext("KA", context);

// ---- 데이터 검사: 사이트가 조용히 깨지는 실수를 여기서 잡는다.
const problems = [];
const seen = new Set();
for (const part of KA.parts) for (const lesson of part.lessons) {
  if (seen.has("lesson:" + lesson.id)) problems.push(`강의 id 중복: ${lesson.id}`);
  seen.add("lesson:" + lesson.id);
  for (const topic of lesson.topics) {
    if (!/^[a-z0-9-]+$/.test(topic.id)) problems.push(`주제 id는 영문 소문자, 숫자, 하이픈만: ${topic.id}`);
    if (seen.has(topic.id)) problems.push(`주제 id 중복: ${topic.id}`);
    seen.add(topic.id);
    for (const key of ["title", "key", "syntax", "why", "java", "kotlin", "pitfall", "practice"]) if (!topic[key]) problems.push(`${topic.id}: ${key} 없음`);
    if (!topic.steps?.length) problems.push(`${topic.id}: steps 없음`);
    if (!/«[^»]+»/.test(topic.fill || "")) problems.push(`${topic.id}: fill(직접 써 보기) 없음`);
    if (!topic.detail?.length) problems.push(`${topic.id}: detail 없음`);
    for (const b of topic.detail || []) {
      if (!(b.h || b.p || b.list || b.table || b.code)) problems.push(`${topic.id}: detail에 알 수 없는 블록`);
      if (b.table && b.table.rows.some((r) => r.length !== b.table.head.length)) problems.push(`${topic.id}: 표의 칸 수가 머리글과 다름`);
    }
    if (!topic.quiz?.length) problems.push(`${topic.id}: quiz 없음`);
    (topic.quiz || []).forEach((q, i) => {
      if (!(q.answer >= 0 && q.answer < q.options.length)) problems.push(`${topic.id} 문제 ${i + 1}: answer가 보기 범위를 벗어남`);
      if (!q.explain) problems.push(`${topic.id} 문제 ${i + 1}: 해설 없음`);
    });
    if (/\bfun main\s*\(/.test(topic.kotlin) !== !!topic.runnable) problems.push(`${topic.id}: runnable 값이 코드(fun main 유무)와 다름`);
    if (topic.runnable && !topic.output) problems.push(`${topic.id}: 실행 가능한 예제에 output 없음`);
  }
}
for (const s of KA.symbols) if (s.topic && !seen.has(s.topic)) problems.push(`사전이 없는 주제를 가리킴: ${s.topic}`);
for (const cheat of KA.cheats) if (!seen.has(cheat.topic)) problems.push(`대응표가 없는 주제를 가리킴: ${cheat.topic}`);
for (const id of Object.values(KA.legacy.topics)) if (!seen.has(id)) problems.push(`legacy 대응표가 없는 주제를 가리킴: ${id}`);
if (problems.length) { console.error(problems.join("\n")); process.exit(1); }

// ---- Markdown 생성
const fence = (lang, text) => "~~~" + lang + "\n" + text + "\n~~~";
const mdCell = (text) => text.replace(/\|/g, "\\|");
const detailMd = (blocks) => blocks.map((b) => {
  if (b.h) return `#### ${b.h}`;
  if (b.p) return b.p;
  if (b.list) return b.list.map((x) => `- ${x}`).join("\n");
  if (b.table) return [b.table.head, b.table.head.map(() => "---"), ...b.table.rows].map((r) => "| " + r.map(mdCell).join(" | ") + " |").join("\n");
  return fence(b.lang || "kotlin", b.code);
}).join("\n\n");
const out = new Map();
let index = "# Kotlin 교재 목차\n\n";
let lessonNo = 0, topicCount = 0, quizCount = 0;
KA.parts.forEach((part, pi) => {
  index += `\n## ${String(pi + 1).padStart(2, "0")} · ${part.title}\n\n`;
  for (const lesson of part.lessons) {
    const n = String(++lessonNo).padStart(2, "0");
    const file = `lessons/${n}-${lesson.id}.md`;
    index += `- [${n}강. ${lesson.title}](${file}) (${lesson.topics.length}개 주제)\n`;
    let md = `# ${n}강. ${lesson.title}\n\n> ${lesson.desc}\n\n[목차](../CURRICULUM.md) · [학습실 안내](../README.md)\n`;
    lesson.topics.forEach((topic, i) => {
      topicCount++;
      md += `\n## ${i + 1}. ${topic.title}${topic.level === "deep" ? " (심화)" : ""}\n\n**한 줄 요약:** ${topic.key}\n\n${fence("text", topic.syntax)}\n\n### Java\n\n${fence("java", topic.java)}\n\n### Kotlin\n\n${fence("kotlin", topic.kotlin)}\n`;
      if (topic.output) md += `\n<details><summary>실행 결과</summary>\n\n${fence("text", topic.output)}\n\n</details>\n`;
      md += `\n### 코드 따라가기\n\n${topic.steps.map((s, k) => `${k + 1}. ${s}`).join("\n")}\n\n### 개념 정리\n\n${topic.why}\n\n${detailMd(topic.detail)}\n\n### 주의할 점\n\n${topic.pitfall}\n\n### Android 실무에서는\n\n${topic.practice}\n\n### 직접 써 보기\n\n${fence("kotlin", topic.fill.replace(/«[^»]+»/g, "____"))}\n\n<details><summary>빈칸 정답</summary>\n\n${[...topic.fill.matchAll(/«([^»|]+)/g)].map((m, k) => `${k + 1}. \`${m[1]}\``).join("\n")}\n\n</details>\n\n### 확인 문제\n`;
      topic.quiz.forEach((q, k) => {
        quizCount++;
        md += `\n**문제 ${k + 1}.** ${q.q}\n\n${q.code ? fence("kotlin", q.code) + "\n\n" : ""}${q.options.map((o) => `- ${o}`).join("\n")}\n\n<details><summary>정답과 해설</summary>\n\n**${q.options[q.answer]}**\n\n${q.explain}\n\n</details>\n`;
      });
    });
    md += `\n## 종합 실습\n\n${lesson.project.task}\n\n<details><summary>예시 답안</summary>\n\n${fence("kotlin", lesson.project.solution)}\n\n</details>\n\n## 면접에서 설명해 보기\n\n${lesson.interview}\n\n---\n\n> fun main이 있는 예제는 Kotlin Playground에서 그대로 실행할 수 있습니다. Android 예제는 발췌 코드이며 Gradle 의존성과 import가 필요합니다.\n`;
    out.set(file, md);
  }
});
index += `\n총 ${lessonNo}강, ${topicCount}개 주제, 확인 문제 ${quizCount}개. [Java → Kotlin 대응표](CHEATSHEET.md) · [기호 사전](SYNTAX.md) · [학습실 안내](README.md)\n`;
out.set("CURRICULUM.md", index);
const titleOf = (id) => KA.parts.flatMap((p) => p.lessons).flatMap((l) => l.topics).find((t) => t.id === id).title;
out.set("SYNTAX.md", "# Kotlin 기호와 키워드 사전\n\n" + KA.symbols.map((s, i) => `## ${i + 1}. ${s.sym}\n\n${s.meaning}\n\n${fence("kotlin", s.example)}${s.topic ? `\n\n자세히: ${titleOf(s.topic)}` : ""}`).join("\n\n") + "\n");
const cell = (text) => "`` " + text.replace(/\|/g, "\\|") + " ``";
out.set("CHEATSHEET.md", "# Java → Kotlin 대응표\n\n| Java | Kotlin | 자세한 주제 |\n| --- | --- | --- |\n" + KA.cheats.map((c) => `| ${cell(c.java)} | ${cell(c.kotlin)} | ${titleOf(c.topic)} |`).join("\n") + "\n");

const check = process.argv.includes("--check");
if (check) {
  for (const [name, md] of out) {
    const file = path.join(root, name);
    if (!fs.existsSync(file) || fs.readFileSync(file, "utf8") !== md) { console.error(`${name} 이(가) 최신이 아닙니다. export-lessons.mjs를 실행하세요.`); process.exit(1); }
  }
} else {
  const lessonsDir = path.join(root, "lessons");
  fs.mkdirSync(lessonsDir, { recursive: true });
  for (const old of fs.readdirSync(lessonsDir)) if (old.endsWith(".md") && !out.has("lessons/" + old)) fs.rmSync(path.join(lessonsDir, old));   // 번호가 바뀐 예전 파일 정리
  for (const [name, md] of out) fs.writeFileSync(path.join(root, name), md, "utf8");
}
console.log(`${lessonNo}강, ${topicCount}개 주제, 문제 ${quizCount}개, 기호 ${KA.symbols.length}개, 문서 ${out.size}개: ${check ? "검사 통과" : "생성 완료"}`);
