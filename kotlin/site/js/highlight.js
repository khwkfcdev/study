// 가벼운 Kotlin/Java 구문 강조. 줄 번호를 붙일 수 있게 줄 단위 HTML 배열을 돌려준다.
"use strict";

KA.esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

KA.highlight = (function () {
  const words = (s) => new Set(s.split(" "));
  const KEYWORDS = {
    kotlin: words("abstract actual annotation as break by catch class companion const constructor continue crossinline data do else enum expect external false final finally for fun get if import in infix init inline inner interface internal is lateinit noinline null object open operator out override package private protected public reified return sealed set super suspend this throw true try typealias val value var vararg when where while"),
    java: words("abstract boolean break byte case catch char class continue default do double else enum extends false final finally float for if implements import instanceof int interface long new null package permits private protected public record return sealed short static super switch synchronized this throw throws true try void while")
  };
  const TOKEN = /\/\*[\s\S]*?\*\/|\/\/[^\n]*|"""[\s\S]*?"""|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'|@[A-Za-z_][\w:]*|\b\d[\d_]*(?:\.\d+)?[LlFf]?\b|[A-Za-z_]\w*/g;

  function classOf(token, keywords) {
    const c = token[0];
    if (c === "/" && (token[1] === "/" || token[1] === "*")) return "tok-comment";
    if (c === '"' || c === "'") return "tok-str";
    if (c === "@") return "tok-anno";
    if (c >= "0" && c <= "9") return "tok-num";
    if (keywords.has(token)) return "tok-key";
    if (c >= "A" && c <= "Z") return "tok-type";
    return "";
  }

  // 여러 줄에 걸친 토큰(블록 주석, Raw String)도 줄마다 span을 닫고 다시 연다.
  function wrap(text, cls) {
    if (!cls) return KA.esc(text);
    return text.split("\n").map((part) => (part ? '<span class="' + cls + '">' + KA.esc(part) + "</span>" : "")).join("\n");
  }

  return function highlight(code, lang) {
    const keywords = KEYWORDS[lang] || KEYWORDS.kotlin;
    let html = "", last = 0;
    for (const m of code.matchAll(TOKEN)) {
      html += KA.esc(code.slice(last, m.index)) + wrap(m[0], classOf(m[0], keywords));
      last = m.index + m[0].length;
    }
    html += KA.esc(code.slice(last));
    return html.split("\n");
  };
})();
