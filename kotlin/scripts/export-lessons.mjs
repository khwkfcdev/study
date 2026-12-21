import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const content = fs.readFileSync(path.join(root, "site/content.js"), "utf8");
const app = fs.readFileSync(path.join(root, "site/app.js"), "utf8");
const start = app.indexOf("const examples=[");
const end = app.indexOf("function parseHash()", start);
if (start < 0 || end < start) throw new Error("실습 답안 배열을 찾을 수 없습니다.");
const { curriculum, symbols, examples } = vm.runInNewContext(
    content + "\n" + app.slice(start, end) + "\n;({ curriculum, symbols, examples })"
);
const lessons = curriculum.flatMap(part => part.lessons.map(l => ({ ...l, part: part.part })));
const names = ["variables","null-safety","control-flow","functions","classes","data-and-sealed","inheritance","lambdas","collections","extensions","scope-functions","generics","inline-and-delegation","exceptions-and-jvm","coroutines","flow","compose","architecture","android-libraries","testing-and-portfolio"];
if (lessons.length !== names.length || examples.length !== lessons.length) throw new Error("강의 또는 실습 답안 수가 변경되었습니다. 파일명 매핑을 확인하세요.");
const out = new Map();
const code = (lang, text) => '~~~' + lang + '\n' + text + '\n~~~';
let count = 0;
let index = "# Kotlin 교재 목차\n\n";
let prevPart = "";
lessons.forEach((lesson, i) => {
    const n = String(i + 1).padStart(2, "0");
    const file = n + "-" + names[i] + ".md";
    if (prevPart !== lesson.part) { index += "\n## " + lesson.part + "\n\n"; prevPart = lesson.part; }
    index += "- [" + n + "강. " + lesson.title + "](lessons/" + file + ") (" + lesson.sections.length + "개 주제)\n";
    let md = "# " + n + "강. " + lesson.title + "\n\n> " + lesson.desc + "\n\n[목차](../CURRICULUM.md) · [학습실 안내](../README.md)\n";
    lesson.sections.forEach((sec, j) => {
        count++;
        const q = sec.quiz;
        md += "\n## " + (j + 1) + ". " + sec.title + "\n\n### 문법 해부\n\n" + code("kotlin",sec.syntax) +
            "\n\n### 왜 그렇게 동작할까?\n\n" + sec.why +
            "\n\n### Kotlin 예제\n\n" + code("kotlin",sec.kotlin) +
            "\n\n### Java 비교 (개념 또는 실무 대응 예시)\n\n" + code("java",sec.java) +
            "\n\n### 실행 순서와 내부 동작\n\n" + sec.steps.map((x,k)=>(k+1)+". "+x).join("\n");
        const matched = symbols.filter(s=>s[3].test(sec.kotlin)||s[3].test(sec.syntax));
        if (matched.length) md += "\n\n<details>\n<summary>코드 속 기호와 키워드 ("+matched.length+"개)</summary>\n\n"+matched.map(([k,meaning,example])=>"- **"+k+"**: "+meaning+"\n  "+code("kotlin",example).replaceAll("\n","\n  ")).join("\n\n")+"\n\n</details>";
        md += "\n\n### 주의할 점\n\n"+sec.pitfall+"\n\n### Android 실무\n\n"+sec.practice+"\n\n### 이해도 확인\n\n"+q.question+"\n\n"+q.options.map((o,k)=>"- "+String.fromCharCode(65+k)+". "+o).join("\n")+"\n\n<details><summary>정답과 해설</summary>\n\n**정답: "+String.fromCharCode(65+q.answer)+". "+q.options[q.answer]+"**\n\n"+q.explain+"\n\n</details>\n";
    });
    md += "\n## 종합 코딩 실습\n\n"+lesson.project+"\n\n<details><summary>예시 답안</summary>\n\n"+code("kotlin",examples[i])+"\n\n</details>\n\n## 기술 면접 정리\n\n"+lesson.interview+"\n\n---\n\n> 예제는 문법과 구조를 설명하는 발췌 코드일 수 있습니다. Android 예제는 적절한 Gradle 의존성, import, 클래스와 실행 환경이 필요합니다. 모든 코드가 개별 컴파일 검증된 것은 아닙니다.\n";
    out.set("lessons/"+file,md);
});
index += "\n총 "+lessons.length+"강, "+count+"개 주제. [기호 사전](SYNTAX.md) · [브라우저 학습실 안내](README.md)\n";
out.set("CURRICULUM.md", index);
out.set("SYNTAX.md","# Kotlin 기호와 키워드 사전\n\n"+symbols.map(([k,meaning,example],i)=>"## "+(i+1)+". "+k+"\n\n"+meaning+"\n\n"+code("kotlin",example)).join("\n\n")+"\n");
const check = process.argv.includes("--check");
for (const [name, md] of out) {
    const file = path.join(root, name);
    if (check) {
        if (!fs.existsSync(file) || fs.readFileSync(file, "utf8") !== md) throw new Error(name + " 문서가 최신이 아닙니다. export-lessons.mjs 실행 후 확인하세요.");
    } else {
        fs.mkdirSync(path.dirname(file), {recursive:true});
        fs.writeFileSync(file, md, "utf8");
    }
}
console.log(`${lessons.length} lessons, ${count} topics, ${symbols.length} glossary entries, ${out.size} documents: ${check?"verified":"exported"}`);
