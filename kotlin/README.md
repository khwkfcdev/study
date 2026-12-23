# Kotlin 학습실 — Java 개발자를 위한 Kotlin

Java 기반 Android 개발 경험에서 출발해 Kotlin 문법, 코루틴과 Flow, 현대 Android 개발 방식, 그리고 Java 프로젝트의 Kotlin 전환까지 순서대로 공부하는 개인 학습 프로젝트입니다.

- 23강, 81개 주제, 빈칸 채우기 연습 81개, 확인 문제 201개, 종합 실습 23개
- 주제마다: 한 줄 요약 → Java/Kotlin 코드 비교 → 코드 따라가기 → 개념 정리(표와 규칙) → 주의점과 실무 → 직접 써 보기 → 확인 문제
- 이미 아는 강의는 강의 점검으로 문제만 풀고 통과할 수 있음
- `fun main`이 있는 예제 63개는 Kotlin Playground에서 그대로 실행 가능

## 학습 자료

- [전체 커리큘럼과 23강 교재](CURRICULUM.md)
- [Java → Kotlin 대응표](CHEATSHEET.md)
- [기호 · 키워드 사전](SYNTAX.md)
- [개인 학습 기록 양식](STUDY_LOG_TEMPLATE.md): 복사해서 로컬에서만 관리
- [개선 계획과 검증 상태](ROADMAP.md)

## 학습 사이트 실행

설치나 빌드 없이 정적 파일로 동작합니다.

```bash
cd kotlin/site
python3 -m http.server 8080
# 브라우저에서 http://localhost:8080
```

`site/` 폴더가 사이트 전체이므로 GitHub Pages 같은 정적 호스팅에 그대로 올릴 수 있습니다.

### 사이트 기능

| 기능 | 설명 |
| --- | --- |
| 코드 비교 | Java(아는 방식)와 Kotlin을 나란히 또는 따로 보기 |
| 실행 | `▶ 여기서 실행`은 페이지 안에서 Kotlin Playground 편집기를 엽니다. `Playground에서 열기`는 코드가 채워진 새 탭을 엽니다 |
| 출력 예측 | 실행 결과를 가려 두고 먼저 예상한 뒤 확인 |
| 확인 문제 | 주제당 2~3문제, 보기 순서는 매번 섞임. 모두 맞히면 주제가 '통과' |
| 복습 | 푼 문제는 맞힐 때마다 1 · 3 · 7 · 14 · 30일 뒤에 다시 나오고, 틀리면 바로 다시 나옴 |
| 커리큘럼 지도 | 대시보드에서 81개 주제의 상태(안 봄 / 읽음 / 통과)를 한눈에 확인 |
| 대응표 · 사전 | Java 표현으로 Kotlin 문법 찾기, 기호와 키워드 뜻 찾기 |
| 검색 | `Ctrl K` 또는 `/` |
| 이동 | 주제 화면에서 `←` `→` |

실행 기능은 JetBrains의 Kotlin Playground 서버(api.kotlinlang.org)와 통신합니다. 연결할 수 없는 환경에서는 `Playground에서 열기` 링크를 쓰면 됩니다. Android 예제는 발췌 코드라서 Android Studio 프로젝트와 의존성이 필요합니다.

## 파일 구조

```text
kotlin/
  README.md
  CURRICULUM.md  CHEATSHEET.md  SYNTAX.md   # 자동 생성
  lessons/                                  # 강의별 Markdown 교재 (자동 생성)
  ROADMAP.md
  STUDY_LOG_TEMPLATE.md
  scripts/
    export-lessons.mjs                      # 데이터 검사 + Markdown 교재 생성
  site/
    index.html
    style.css
    content/
      00-core.js                            # 기호 사전, 대응표, 예전 진도 키 대응표
      01-basics.js … 07-migration.js        # 강의 · 주제 · 퀴즈 · 실습 데이터 (원본)
    js/
      store.js                              # 학습 기록: 저장, 검증, 이관, 복습 간격
      highlight.js                          # 구문 강조
      app.js                                # 화면
    vendor/
      kotlin-playground-crosslink.js        # Playground 링크 생성기 (JetBrains, Apache-2.0)
```

## 내용 수정 방법

강의 내용의 원본은 `site/content/*.js`입니다. 주제 하나는 이름 붙은 필드를 가진 객체입니다.

```js
{
  id: "safe-call",          // 진도 저장 키. 한 번 정하면 바꾸지 않는다
  title: "Nullable 타입과 Safe Call",
  level: "core",            // core | deep
  runnable: true,           // kotlin 코드에 fun main이 있으면 true
  key: "한 줄 요약",
  syntax: "...",
  why: "개념 정리의 첫 문단",
  detail: [                 // 개념 정리 본문. 블록을 순서대로 나열한다
    { h: "소제목" },
    { p: "문단. `코드`와 **강조**를 쓸 수 있다" },
    { list: ["항목 1", "항목 2"] },
    { table: { head: ["열 1", "열 2"], rows: [["a", "b"], ["c", "d"]] } },
    { lang: "kotlin", code: `val x = 1` }
  ],
  java: `...`, kotlin: `...`,
  output: "실행 결과",       // runnable일 때 필수
  steps: ["...", "..."],
  pitfall: "...", practice: "...",
  fill: `«val» name = "Kim"`,   // 직접 써 보기. «정답|다른 정답» 자리가 빈칸이 된다
  quiz: [{ q: "...", options: ["...", "...", "..."], answer: 0, explain: "..." }]
}
```

- 주제와 강의는 **id로 식별**하므로 순서를 바꾸거나 중간에 추가해도 기존 진도와 메모가 유지됩니다. id만 바꾸지 마세요.
- 백틱 문자열 안에서 Kotlin의 `${...}`는 `\${...}`로, 역슬래시는 `\\`로 써야 합니다.
- 강의 파일을 추가하면 `site/index.html`의 `<script>` 목록에도 추가합니다.

수정한 뒤에는 검사와 교재 생성을 실행합니다.

```bash
# 저장소 루트에서
node kotlin/scripts/export-lessons.mjs           # 데이터 검사 + Markdown 교재 다시 생성
node kotlin/scripts/export-lessons.mjs --check   # 교재가 최신인지 확인 (커밋 전)
```

스크립트는 id 중복, 빠진 필드, 정답 번호 범위, 표의 칸 수, `runnable`과 코드의 불일치를 잡아 줍니다.

## 학습 기록

- 진도, 문제 기록, 메모, 북마크, 실습 코드는 사이트를 연 브라우저의 로컬 저장소(`kotlinAcademy.study.v2`)에 저장됩니다.
- 예전 사이트의 기록(`kotlinAcademy.study.v1`)이 있으면 처음 열 때 새 구성으로 옮깁니다. 예전 원본은 지우지 않습니다. 문제가 바뀐 세 주제(고차 함수, inline, 구조적 동시성)의 답은 옮기지 않습니다.
- 저장된 기록을 읽지 못하면 덮어쓰지 않고 원본을 보관한 뒤 화면 위에 알립니다.
- 설정(⚙)에서 백업 파일 받기, 백업 내용 복사·붙여넣기, 초기화를 할 수 있습니다. 예전 형식 백업도 가져올 수 있습니다.
- 이 저장소는 공개 저장소입니다. 개인 진도 백업, 실제 메모, 인증 정보는 커밋하지 마세요(`.gitignore` 참고).

## 정확성에 대해

- 공식 언어 명세가 아니라 실무 중심 교재입니다.
- 실행 가능한 예제 63개와 출력을 묻는 문제의 코드는 2026-12-23에 Kotlin 2.5.0(Kotlin Playground)에서 컴파일하고 실제 출력이 예상 출력과 같은지 확인했습니다. Android, Compose, Hilt, Room, Retrofit 등 외부 의존성이 필요한 예제 18개와 종합 실습 답안은 **컴파일로 확인하지 않은 발췌 코드**입니다.
- Android 예제는 라이브러리 버전에 따라 API가 달라질 수 있습니다.

## 공식 참고 자료

- [Kotlin 공식 문서](https://kotlinlang.org/docs/home.html)
- [Kotlin Playground](https://play.kotlinlang.org/)
- [Android Kotlin 가이드](https://developer.android.com/kotlin)
- [Android 코루틴 권장 사항](https://developer.android.com/kotlin/coroutines/coroutines-best-practices)
