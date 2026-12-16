# Apple Native AI Engineering Handbook

JunyoungJung · 2026-12-16

## 정식판 1.0.0

**[교재 열기](Distribution/Apple-Native-AI-Atlas/Apple-Native-AI-Atlas.html)** · [배포 ZIP](Distribution/Apple-Native-AI-Atlas.zip) · [인쇄용 PDF](Distribution/Apple-Native-AI-Atlas/Handbook.pdf) · [편집용 Markdown](Distribution/Apple-Native-AI-Atlas/Handbook.md)

Mac에서는 [Start.command](Start.command)를 열면 로컬 교재가 실행됩니다. 배포 HTML에는 본문, 그림과 브라우저 실험이 포함되어 있습니다. 실습 프로젝트와 예제 파일이 필요하면 배포 ZIP을 풀어 사용하세요.

스크롤하면 읽던 위치가 저장됩니다. 읽음 수는 절 끝의 **읽음으로 표시**를 눌렀을 때 바뀝니다. 이미 체크된 절은 **읽음 표시 취소**로 되돌릴 수 있습니다. 상단의 북마크와 학습 도구에서 작성한 메모는 **기록 → 나의 학습**에 모입니다. 브라우저나 접속 주소를 바꾸기 전에 기록을 JSON으로 내보내세요. 같은 메뉴에서 기존 기록을 가져올 수 있습니다.

| 목적 | 시작점 |
| --- | --- |
| 전체 이해 | [지식맵](Distribution/Apple-Native-AI-Atlas/Apple-Native-AI-Atlas.html#map)에서 모델이 도구 실행을 요청하고 결과를 다시 받는 과정을 확인합니다. |
| 체계적 학습 | [교재 읽기](Distribution/Apple-Native-AI-Atlas/Apple-Native-AI-Atlas.html#intro)에서 5부 15장 111절을 이어 읽습니다. 상단의 학습 도구에서 기초 지식과 관련 개념, 실험, 메모를 엽니다. |
| 실전 구현 | [8장 RAG](Distribution/Apple-Native-AI-Atlas/Apple-Native-AI-Atlas.html#m8)에서 [V5 검색](Distribution/Apple-Native-AI-Atlas/Apple-Native-AI-Atlas.html#try-v5)을 실행하고 [검색 순위 결합](Distribution/Apple-Native-AI-Atlas/Apple-Native-AI-Atlas.html#ranking)과 비교합니다. 실제 코드는 [TutorLab](TutorLab/README.md)에서 실행합니다. |

## 교재 제작

[원고](content/textbook/index.json)와 [실습 코드](TutorLab/)를 Atlas로 묶어 웹 교재, PDF, Markdown을 만듭니다. [빌드와 배포 안내](docs/atlas.md)에서 원고 수정, 로컬 미리보기와 검증 방법을 확인하세요.
