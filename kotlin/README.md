# Kotlin Academy — Java 개발자를 위한 학습실

Java 기반 Android 개발 경험을 바탕으로 Kotlin 문법과 현대적인 Android 개발 방식을 체계적으로 공부하는 프로젝트입니다.

## 학습 시작

- [전체 커리큘럼과 20강 교재](CURRICULUM.md): 51개 주제, 문법 설명, Java 비교, 내부 동작, Android 실무 예제, 퀴즈 및 해설, 종합 코딩 실습과 면접 정리
- [기호 · 키워드 사전](SYNTAX.md): 49개 항목
- [개인 학습 기록 양식](STUDY_LOG_TEMPLATE.md): 복사해서 로컬에서만 관리
- [향후 개선 및 검증 계획](ROADMAP.md)

## 브라우저에서 학습 사이트 실행

설치 과정이나 백엔드 없이 정적 HTML/JS로 동작합니다. 저장소를 내려받아 아래 명령을 실행하세요.

```bash
cd kotlin/site
python3 -m http.server 8080
```

브라우저에서 http://localhost:8080 을 엽니다. Java/Kotlin 코드 비교, 문법 사전, 모의 실습, 퀴즈 채점, 오답 노트, 북마크, 질문 메모, 진도 자동 저장을 사용할 수 있습니다.

실제 Kotlin 실행은 [Kotlin Playground](https://play.kotlinlang.org/)에서 가능합니다. Android 예제는 Android Studio의 적절한 프로젝트 환경과 라이브러리가 필요합니다.

## 파일 관리 구조

```text
kotlin/
  README.md                 # 현재 문서
  CURRICULUM.md             # 자동 생성된 강의 목차
  SYNTAX.md                 # 자동 생성된 기호 사전
  ROADMAP.md                # 개선 계획과 검증 상태
  STUDY_LOG_TEMPLATE.md     # 빈 학습 기록 양식
  lessons/                  # 강의 20개 Markdown 교재 (자동 생성)
  site/
    index.html              # 학습 사이트 HTML
    style.css               # 학습 사이트 CSS
    content.js              # 강의, 퀴즈, 기호 사전 원본 데이터
    app.js                  # 인터페이스·진도 관리·실습 답안
  scripts/
    export-lessons.mjs      # 사이트 콘텐츠에서 Markdown 교재 생성
```

## 콘텐츠 업데이트 방법

강의 설명, 예제, 퀴즈와 기호 사전은 `site/content.js`에서 수정합니다. 종합 실습 답안은 `site/app.js`의 `examples` 배열을 수정합니다. 문서와 사이트가 달라지지 않도록 자동 생성된 Markdown은 직접 편집하지 않고 스크립트로 갱신합니다.

```bash
# 저장소 루트에서
node kotlin/scripts/export-lessons.mjs
node --check kotlin/site/content.js
node --check kotlin/site/app.js
node kotlin/scripts/export-lessons.mjs --check
```

강의 추가/순서 변경 시 스크립트의 파일명 매핑과 사이트 내 진도 식별자도 확인해야 합니다. 기존 학습 데이터 마이그레이션이 필요할 수 있으므로 가급적 강의와 주제 순서를 유지합니다.

## 데이터와 배포 주의사항

- 이 저장소는 공개 저장소입니다. 개인 진도 백업, 실제 메모, 실습 중 개인정보, 인증 정보·키는 커밋하지 마세요.
- 학습 진도 및 퀴즈/메모는 사이트가 열린 브라우저의 로컬 저장소에 저장됩니다. 학습실 상단 메뉴에서 백업/복원할 수 있습니다.
- GitHub 소스는 현재 학습 사이트의 스냅샷입니다. GitHub 업데이트가 기존 ChatGPT Sites 게시본에 자동 반영되는 것은 아닙니다. 배포본을 수정하려면 변경 내용을 사이트 프로젝트에도 반영하고 다시 게시해야 합니다.
- 모든 Kotlin 문법을 포괄하는 공식 언어 명세가 아니라 실무 중심 교재입니다. 예제는 발췌형일 수 있으며 코드의 개별 컴파일 검증은 후속 작업입니다.

## 공식 참고 자료

- [Kotlin 공식 문서](https://kotlinlang.org/docs/home.html)
- [Kotlin Playground](https://play.kotlinlang.org/)
- [Android 개발자 공식 가이드](https://developer.android.com/)
- [Android Kotlin 가이드](https://developer.android.com/kotlin)
