# Atlas 교재 원고와 배포

JunyoungJung · 2026-12-17

## 교재를 수정할 때

[출판 모듈](../src/apple_native_ai/book.py)이 원고와 TutorLab 실습 코드를 조합하고 Atlas의 `assemble_site`를 호출합니다. [pyproject.toml](../pyproject.toml)과 [uv.lock](../uv.lock)은 `vendor/`에 포함한 Atlas 0.4.0 로컬 패키지와 해시를 고정합니다. 공통 메뉴, 목차와 학습 도구는 Atlas에서 가져옵니다. 서문과 모듈별 주소, Swift 실습은 이 교재에서 관리합니다.

이 교재는 `atlas.publishers`로 전용 리더를 등록합니다. 루트에 `atlas.yaml`을 추가하면 Atlas가 기본 리더를 선택합니다. 따라서 TutorLab 발췌에는 기존 `{{swift:번호}}` 표기와 SHA-256 검사를 유지합니다.

Swift 구문 강조에는 Atlas가 제공하는 Highlight.js 코어와 [Swift 문법](../vendor/highlight-swift.min.js)을 사용합니다. 문법 파일은 `@highlightjs/cdn-assets@11.11.1`의 `es/languages/swift.min.js`입니다. 코어를 업데이트할 때는 문법 버전도 맞춥니다. 본문에 직접 작성하는 Swift 예제에는 `<pre data-language="swift">`를 쓰고, 실행 결과에는 `<pre>`만 씁니다. 코드 안의 `<`, `>`, `&`는 HTML 엔티티로 표기합니다.

| 변경 대상 | 원본과 규칙 |
| --- | --- |
| 부·장·절 | [목차](../content/textbook/index.json)의 순서가 표시 번호를 결정합니다. 기존 모듈 번호와 절 ID는 주소와 학습 기록에 쓰입니다. |
| 본문 | [8장 첫 절](../content/textbook/chapter-08/m8-s1.md)처럼 절 ID와 같은 이름의 Markdown을 편집합니다. 화면에 표시할 제목은 목차의 `title`에서 수정합니다. 원고 안에는 검토한 HTML도 사용할 수 있습니다. |
| 그림과 코드 | `{{figure}}`는 해당 모듈의 SVG, `{{swift:5}}`는 V5 코드입니다. `{{lab:lab}}`, `{{lab:loop}}`, `{{lab:route}}`는 입력을 바꾸는 모의 실험입니다. |
| 실습 | [실습 목록](../content/workshops/projects.json)의 경로, 시작 행, 줄 수, SHA-256으로 실제 Swift 코드를 검사합니다. 코드가 바뀌면 발췌 범위와 해설을 함께 검토하고 들여쓰기를 제거한 코드의 해시를 갱신합니다. |
| 지식과 연습 | [기초 지식](../content/foundations/topics.json), [개념 사전](../content/textbook/glossary.json), [질문](../content/exercises/questions.json), [검색 예제](../content/scenarios/search.json), [참고 자료](../content/references/resources.json)를 수정합니다. 도입 질문은 표시 장 순서, 적용 문제는 모듈 번호 순서입니다. |
| 화면 | [메뉴](../src/web/navigation.js), [본문](../src/web/book.js), [실험](../src/web/experiments.js), [학습 경로](../src/web/study.js), [목차·읽음·학습 도구](../src/web/workspace.js), [연속 읽기와 기록](../src/web/reader.js)을 분리했습니다. 공통 레이아웃과 목차, 연속 스크롤은 Atlas에서 가져옵니다. |

[서문](../content/textbook/00-intro/)와 `chapter-01`부터 `chapter-15`까지의 폴더는 교재의 표시 순서를 따릅니다. 파일명은 링크와 학습 기록에 쓰이는 절 ID입니다. 예를 들어 [4장 첫 절](../content/textbook/chapter-04/m6-s1.md)은 모듈 6의 `m6-s1.md`입니다. 장 순서를 바꾸면 목차와 폴더를 함께 옮기고 파일명은 유지합니다.

서문은 목차의 첫 항목이며 연속 읽기에만 포함됩니다. [사용 방법](../content/guides/how.md)과 [실습 환경 준비](../content/guides/setup.md)는 기존 주소를 유지합니다. 절별 `concepts`는 해당 모듈의 `terms` 배열에서 가져올 번호이며 첫 항목이 핵심 개념입니다. `foundation`은 기초 주제 번호입니다. 기존 개념의 주소와 이해 상태를 보존하려면 새 용어는 배열 끝에 추가하고 같은 위치에 예제와 흐름을 넣으세요.

## 절별 수업과 실습

절 제목은 목차에 한 번만 씁니다. 원고는 학생이 막힌 장면으로 시작하고, 소제목으로 원리와 사례를 나눕니다. 마지막에 `## 직접 해 보기`와 한 문단의 변형 문제를 쓴 뒤 `<details><summary>해설 보기</summary><p>…</p></details>`에 예상 결과와 이유를 적습니다. [8.3절](../content/textbook/chapter-08/m8-s3.md)의 계산과 실험을 참고하세요.

- 목차에서 절의 `related`는 **함께 읽기**로 연결할 절 ID입니다. `flow`는 그림이나 계산표 대신 사례를 세 단계로 요약할 때 씁니다.
- `action`은 해당 장의 학습 도구에서 실제로 조작할 수 있는 실험을 가리키는 버튼 이름입니다. 장의 `workshop`에 TutorLab 실습을 표시할 절 ID를 지정합니다.
- 장의 마지막 절에 적용 문제를 붙입니다. 기존 `-review`와 `-s6` ID는 저장된 학습 기록과 이전 링크를 위해 유지합니다. 4장 예제 파일은 원고에서 상대 경로로 연결하며, 웹 교재를 만들 때 오프라인 다운로드용으로 내장합니다.

## 기초 지식과 배포 파일

기초 지식의 주소는 [주제 목록](../content/foundations/topics.json)의 배열 순서로 정합니다. 각 항목은 분야, 제목, 소개, 관련 모듈 번호 목록, 확장자를 뺀 원고 파일명 순입니다. [벡터와 내적](../content/foundations/vectors.md)처럼 설명과 확인 문제 사이에 Swift 코드 블록을 하나 넣고 해설은 `details`로 접습니다. 기초 지식맵과 학습 도구의 팝업이 같은 원고를 사용합니다.

저장소의 [TutorLab](../practice/TutorLab/)과 [Example](../practice/Example/)은 `practice/` 아래에 있습니다. [ZIP 제작 모듈](../src/apple_native_ai/package.py)은 압축을 푼 독자가 교재에 적힌 경로를 그대로 쓸 수 있도록 두 폴더를 교재 HTML 옆에 배치합니다.

## 실행과 검증

`src/apple_native_ai/`는 Python 패키지이고 `src/web/`은 웹 교재에 들어가는 화면 코드입니다. 아래 명령은 `pyproject.toml`이 있는 저장소 루트에서 실행합니다. `uv run`이 패키지를 설치하므로 명령에 `src.`를 붙일 필요가 없습니다.

Python 3.11 이상과 uv, Git이 필요합니다. 처음 패키지를 설치할 때만 네트워크가 필요합니다. 원고를 고치면서 화면을 볼 때는 `atlas dev`를 사용합니다. 이 Mac에서 에이전트가 실행할 때는 외장 SSD를 검사하고 지정된 작업 경로에 TMPDIR, UV_PROJECT_ENVIRONMENT와 UV_CACHE_DIR를 먼저 설정합니다.

```sh
uv run --locked atlas check .
uv run --locked python -m unittest discover -s tests
uv run --locked atlas dev . --port 8010
```

정적 사이트는 아래 명령으로 만듭니다. OUTPUT_DIR은 프로젝트 밖에 있는 전용 빌드 경로입니다. 배포할 때는 site 폴더의 정적 파일만 웹 서버에 올립니다. 원고, Xcode 프로젝트와 개발 서버는 공개할 필요가 없습니다.

```sh
uv run --locked python -m apple_native_ai.build --output "$OUTPUT_DIR"
python3 -m http.server 8764 --bind 127.0.0.1 --directory "$OUTPUT_DIR/site"
```

위 서버가 실행 중일 때 별도 셸에서 격리된 Chrome으로 검증합니다. 전용 브라우저 프로필의 학습 기록이 변경됩니다. 검사 결과에서 errors, failures, bad, wide, blocks, anchors와 results 배열이 비어 있는지 확인합니다.

```sh
playwright-cli -s=appleatlas open http://127.0.0.1:8764/ --browser=chrome
for name in pages chapters interaction scroll reading wheel learning; do
  playwright-cli -s=appleatlas run-code --filename="$PWD/tests/browser/$name.js"
done
playwright-cli -s=appleatlas close
```

## 단일 HTML, 인쇄판과 ZIP

단일 HTML은 esbuild 0.25.12, Markdown은 Pandoc을 사용했습니다. 아래 명령은 사이트와 별도로 HTML, Markdown, figures 폴더와 인쇄용 print.html을 만듭니다.

```sh
uv run --locked python -m apple_native_ai.build --output "$OUTPUT_DIR" --offline --print-edition
python3 -m http.server 18769 --bind 127.0.0.1 --directory "$OUTPUT_DIR"
```

별도 셸에서 Chrome의 인쇄 기능을 사용합니다. PDF를 재생성한 뒤에 ZIP을 만듭니다.

```sh
playwright-cli -s=appleprint open http://127.0.0.1:18769/print.html --browser=chrome
playwright-cli -s=appleprint run-code "async page => { await page.pdf({path:'$OUTPUT_DIR/Handbook.pdf',preferCSSPageSize:true,printBackground:true,outline:true}) }"
playwright-cli -s=appleprint close
uv run --locked python -m apple_native_ai.package "$OUTPUT_DIR"
```

[배포 스크립트](../src/apple_native_ai/package.py)는 명시한 교재, Swift 프로젝트와 예제만 넣습니다. `Distribution/Apple-Native-AI-Atlas/`는 검증한 독자용 사본입니다. 빌드할 때 자동으로 덮어쓰지 않습니다.

## GitHub Pages

`main`에 `Distribution/` 변경이 push되면 [Pages 워크플로](../.github/workflows/pages.yml)가 정식판을 <https://jimmy-jung.github.io/Apple-Native-AI-Handbook/>에 올립니다. CI에서 다시 빌드하지 않습니다. 단일 HTML을 `index.html`로 복사하고 PDF, Markdown, figures와 ZIP을 함께 게시합니다. 따라서 Pages에는 위 절차로 검증해 `Distribution/`에 넣은 사본만 반영됩니다. 수동 재배포는 Actions 탭에서 **GitHub Pages → Run workflow**를 실행합니다.

학습 기록은 브라우저의 접속 주소별로 저장됩니다. 로컬 교재에서 쓰던 기록을 Pages로 옮기려면 **기록 → 나의 학습**에서 JSON으로 내보낸 뒤 가져옵니다.

## 배포 전 확인

- [화면 검사](../tests/browser/pages.js)는 서문과 본문 108절, 절별 지식맵, 개념 사전 상세 화면을 390·1024·1360px에서 확인합니다.
- [스크롤 검사](../tests/browser/scroll.js)는 서문과 108절 사이를 앞뒤로 이동하며 현재 목차와 읽음 수를 확인합니다. [휠 검사](../tests/browser/wheel.js)는 높이가 다른 화면에서 1장 끝을 넘어가는 과정을 확인합니다.
- [학습 검사](../tests/browser/learning.js)는 서문 재방문, 이전 메모, 개념별 이해 상태, 입문 수업과 실전 프로젝트 진도를 검사합니다. [읽기 검사](../tests/browser/reading.js)는 북마크, 메모, 기초 지식과 검색 순위 실험을 확인합니다.
- 브라우저 실험에는 합성 데이터를 사용합니다. 실제 모델과 기기 동작은 TutorLab에서 별도로 확인합니다.
