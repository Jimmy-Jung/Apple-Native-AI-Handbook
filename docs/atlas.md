# Atlas 교재 원고와 배포

JunyoungJung · 2026-12-16

## 교재를 수정할 때

[출판 모듈](../src/apple_native_ai/book.py)이 원고와 TutorLab 실습 코드를 조합하고 Atlas의 `assemble_site`를 호출합니다. [pyproject.toml](../pyproject.toml)과 [uv.lock](../uv.lock)은 `vendor/`에 포함한 Atlas 0.4.0 로컬 패키지와 해시를 고정합니다. 공통 메뉴, 목차와 학습 도구는 Atlas에서 가져옵니다. 도입부 세 절과 모듈별 주소, Swift 실습은 이 교재에서 관리합니다.

이 교재는 `atlas.publishers`로 전용 리더를 등록합니다. 루트에 `atlas.yaml`을 추가하면 Atlas가 기본 리더를 선택합니다. 따라서 TutorLab 발췌에는 기존 `{{swift:번호}}` 표기와 SHA-256 검사를 유지합니다.

| 변경 대상 | 원본과 규칙 |
| --- | --- |
| 부·장·절 | [목차](../content/textbook/index.json)의 순서가 표시 번호를 결정합니다. 기존 모듈 번호와 절 ID는 주소와 학습 기록에 쓰입니다. |
| 본문 | [8장 첫 절](../content/textbook/chapter-08/m8-s1.md)처럼 절 ID와 같은 이름의 Markdown을 편집합니다. 화면에 표시할 제목은 목차의 `title`에서 수정합니다. 원고 안에는 검토한 HTML도 사용할 수 있습니다. |
| 그림과 코드 | `{{figure}}`는 해당 모듈의 SVG, `{{swift:5}}`는 V5 코드입니다. `{{lab:lab}}`, `{{lab:loop}}`, `{{lab:route}}`는 입력을 바꾸는 모의 실험입니다. |
| 실습 | [실습 목록](../content/workshops/projects.json)의 경로, 시작 행, 줄 수, SHA-256으로 실제 Swift 코드를 검사합니다. 코드가 바뀌면 발췌 범위와 해설을 함께 검토하고 들여쓰기를 제거한 코드의 해시를 갱신합니다. |
| 지식과 연습 | [기초 지식](../content/foundations/topics.json), [용어 사전](../content/textbook/glossary.json), [질문](../content/exercises/questions.json), [검색 예제](../content/scenarios/search.json), [참고 자료](../content/references/resources.json)를 수정합니다. 도입 질문은 표시 장 순서, 적용 문제는 모듈 번호 순서입니다. |
| 화면 | [메뉴](../src/web/navigation.js), [본문](../src/web/book.js), [실험](../src/web/experiments.js), [학습 경로](../src/web/study.js), [목차·읽음·학습 도구](../src/web/workspace.js), [연속 읽기와 기록](../src/web/reader.js)을 분리했습니다. 공통 레이아웃과 목차, 연속 스크롤은 Atlas에서 가져옵니다. |

[도입부](../content/textbook/00-intro/)와 `chapter-01`부터 `chapter-15`까지의 폴더는 교재의 표시 순서를 따릅니다. 파일명은 링크와 학습 기록에 쓰이는 절 ID입니다. 예를 들어 [4장 첫 절](../content/textbook/chapter-04/m6-s1.md)은 모듈 6의 `m6-s1.md`입니다. 장 순서를 바꾸면 목차와 폴더를 함께 옮기고 파일명은 유지합니다.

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
for name in pages chapters interaction scroll reading wheel; do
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

## 2026-12-16 확인 범위

- Atlas 검사와 Python 테스트 5건을 통과했습니다. TutorLab 11개 코드 발췌와 15개 장 그림을 확인했습니다.
- [화면 검사](../tests/browser/pages.js)는 Chrome에서 폭 390·1024·1360px로 111절과 부가 화면 82개를 엽니다. 코드 복사 버튼이 코드 위에 있는지, 긴 줄이 영역 안에 들어오는지, 그림이 본문을 덮지 않는지 확인합니다. 4.1절에서는 가로 그림과 세로 설명 중 하나만 표시해야 합니다.
- 390×844, 1360×844, 1920×1360, 1920×2160에서 각각 111절을 아래로 110회, 위로 110회 이동할 때 활성 목차가 일치했고 읽음 수는 바뀌지 않았습니다.
- [휠 검사](../tests/browser/wheel.js)는 높이 1360·1440·2160px에서 본문을 스크롤해 1.1절부터 2.1절까지 순서대로 이어지는지 확인합니다. 수정 전 1920×1360에서 1.5절 아래로 스크롤할 수 없었습니다. Atlas가 뒤의 두 절을 미리 그려도 짧은 절이 이어지면 다음 절의 제목이 활성화 기준선까지 올라오지 못했습니다. [교재 스타일](../src/web/learning.css)에서 화면에 불러온 마지막 절에 본문 영역만큼의 최소 높이를 줬습니다. 다음 절이 추가되면 앞 절은 원래 높이로 돌아옵니다. 압축을 푼 배포본에서도 같은 휠 검사를 통과했습니다.
- 새 브라우저에서 마지막 절까지 스크롤해도 자동으로 체크되지 않는지 확인했습니다. 직접 표시와 취소, 새로고침 후 읽음과 북마크 복원, 목차 검색, 메모 바로 열기, 학습 도구의 기초 지식과 검색 순위 실험을 검사했습니다.
- 15장의 도입·적용 정답과 오답, 15개 증상별 양쪽 분기, 11개 실습 링크, 검색·검산·회귀 비교, 도구 사용 예산, 이전 노트 가져오기와 메모 복원을 확인했습니다.
- 브라우저에서 인쇄용 원고 111절과 연결된 그림 15개가 로드됐고 PDF 58쪽을 생성했습니다. 단일 HTML은 로컬 HTTP로 열어 추가 리소스 요청 없이 실행됐습니다. ZIP을 풀고 Start.command로 기동한 서버에서 V5 검색을 확인했습니다.
- 브라우저 도구의 file URL 차단으로 파일 직접 열기는 검사하지 못했습니다. 이번 전환에서 네이티브 앱 빌드, 실기기, 실제 모델과 PCC 호출, 원격 배포는 수행하지 않았습니다.
