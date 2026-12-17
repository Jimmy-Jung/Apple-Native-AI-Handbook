# Apple Native AI Engineering Handbook

JunyoungJung · 2026-12-17 · [정식판 1.2.0](https://github.com/Jimmy-Jung/Apple-Native-AI-Handbook/releases/tag/v1.2.0)

> “2x + 3 = 11을 풀었는데 x = 7이 나왔어요. 어디서 틀렸죠?”

두 학생 모두 7이라고 답했습니다. 한 명은 항을 옮길 때 부호를 틀렸고, 다른 한 명은 뺄셈을 틀렸습니다. 두 학생에게 각각 어떤 힌트를 줄까요?

Swift로 수학 튜터를 만들면서 기기에서 모델을 준비하고, 교재의 근거를 찾고, 검산 도구를 호출해 학생에게 맞는 질문을 만드는 과정을 따라갑니다. 총 5부 15장 108절입니다.

**[온라인으로 읽기](https://jimmy-jung.github.io/Apple-Native-AI-Handbook/)** · [로컬 교재](Distribution/Apple-Native-AI-Atlas/Apple-Native-AI-Atlas.html) · [배포 ZIP](Distribution/Apple-Native-AI-Atlas.zip) · [인쇄용 PDF](Distribution/Apple-Native-AI-Atlas/Handbook.pdf) · [편집용 Markdown](Distribution/Apple-Native-AI-Atlas/Handbook.md)

## 첫 실험

[8.3절](Distribution/Apple-Native-AI-Atlas/Apple-Native-AI-Atlas.html#m8-s3)에서 **검색 순위와 상수 바꾸기**를 엽니다. 단어 검색에서 2위인 32쪽을 의미 검색에서도 발견하면 어떤 쪽부터 읽게 될까요? 상수 k를 1, 2, 60으로 바꾸면서 두 목록에 등장하는 문서가 언제 앞서는지 비교해 보세요.

웹 실험은 모델 없이 실행할 수 있습니다. 실제 Swift 코드는 [TutorLab](practice/TutorLab/README.md)에서 확인하세요. Mac에서는 [Start.command](Start.command)로 로컬 교재를 열 수 있습니다. 실습 프로젝트가 필요하면 배포 ZIP을 푸세요.

## 어디서 시작할까?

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
