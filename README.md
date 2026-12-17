# Apple Native AI Engineering Handbook

JunyoungJung · 2026-12-16

## 정식판 1.1.0

**[온라인으로 읽기](https://jimmy-jung.github.io/Apple-Native-AI-Handbook/)** · [교재 열기](Distribution/Apple-Native-AI-Atlas/Apple-Native-AI-Atlas.html) · [배포 ZIP](Distribution/Apple-Native-AI-Atlas.zip) · [인쇄용 PDF](Distribution/Apple-Native-AI-Atlas/Handbook.pdf) · [편집용 Markdown](Distribution/Apple-Native-AI-Atlas/Handbook.md)

Mac에서는 [Start.command](Start.command)를 열면 로컬 교재가 실행됩니다. 배포 HTML에는 본문, 그림과 브라우저 실험이 포함되어 있습니다. 실습 프로젝트와 예제 파일이 필요하면 배포 ZIP을 풀어 사용하세요.

서문은 진도에서 제외합니다. 서문을 다시 열어도 마지막으로 읽은 본문 위치는 유지됩니다. 읽음 수는 절 끝의 **읽음으로 표시**를 눌렀을 때 바뀝니다. 이미 체크된 절은 **읽음 표시 취소**로 되돌릴 수 있습니다. 상단의 북마크와 학습 도구에서 작성한 메모는 **기록 → 나의 학습**에 모입니다. 브라우저나 접속 주소를 바꾸기 전에 기록을 JSON으로 내보내세요. 같은 메뉴에서 기존 기록을 가져올 수 있습니다.

| 목적 | 시작점 |
| --- | --- |
| 전체 이해 | [지식맵](Distribution/Apple-Native-AI-Atlas/Apple-Native-AI-Atlas.html#map)에서 모델이 도구 실행을 요청하고 결과를 다시 받는 과정을 확인합니다. |
| 체계적 학습 | [교재 읽기](Distribution/Apple-Native-AI-Atlas/Apple-Native-AI-Atlas.html#intro)에서 서문과 5부 15장 108절을 이어 읽습니다. 상단의 학습 도구에서 기초 지식과 관련 개념, 실험, 메모를 엽니다. |
| 실전 구현 | [8장 RAG](Distribution/Apple-Native-AI-Atlas/Apple-Native-AI-Atlas.html#m8)에서 [V5 검색](Distribution/Apple-Native-AI-Atlas/Apple-Native-AI-Atlas.html#try-v5)을 실행하고 [검색 순위 결합](Distribution/Apple-Native-AI-Atlas/Apple-Native-AI-Atlas.html#ranking)과 비교합니다. 실제 코드는 [TutorLab](practice/TutorLab/README.md)에서 실행합니다. |

## 저장소 구성

| 위치 | 용도 |
| --- | --- |
| [content](content/) | [목차](content/textbook/index.json), 장별 원고, 그림, 연습 문제와 참고 자료 |
| [practice](practice/) | [TutorLab 실습 앱](practice/TutorLab/README.md)과 [4장 예제](practice/Example/) |
| [src](src/) | [웹 화면과 모의 실험](src/web/), [Atlas 출판 모듈과 배포 도구](src/apple_native_ai/) |
| [tests](tests/) | 원고와 실습 검사, [브라우저 테스트](tests/browser/) |
| [docs](docs/) | [읽기 안내](docs/reading.md)와 [빌드·배포 방법](docs/atlas.md) |
| [Distribution](Distribution/) | 독자가 바로 여는 정식판과 실습 자료가 포함된 ZIP |
