# Apple Native AI Engineering Handbook · 정식판 1.2.0 읽기 안내

JunyoungJung · 2026-12-17

압축을 푼 다음 [Apple-Native-AI-Atlas.html](../Distribution/Apple-Native-AI-Atlas/Apple-Native-AI-Atlas.html)을 엽니다. Mac에서 Python 3를 사용할 수 있다면 [Start.command](../Start.command)로 교재만 제공하는 로컬 서버를 열 수 있습니다. 터미널에서 Control+C를 누르면 종료됩니다.

## 한 절에서 실험하고 해설 확인하기

[8.3절](../Distribution/Apple-Native-AI-Atlas/Apple-Native-AI-Atlas.html#m8-s3)에서 단어 검색과 의미 검색이 고른 쪽을 비교합니다. **직접 해 보기**의 **검색 순위와 상수 바꾸기**를 누르고 k를 1, 2, 60으로 바꿔 보세요. 두 문서가 동점이 되는 순간을 예상한 뒤 **해설 보기**에서 계산을 확인합니다.

절 끝의 **함께 읽기**를 누르면 관련 개념이나 구현을 다루는 절이 열립니다. 8.3절에서는 실제 V5의 검색 코드로 이어집니다. 본문 순서대로 읽으려면 아래로 계속 스크롤하세요. PDF와 Markdown에는 해설이 펼쳐져 있습니다.

## 학습 도구와 기록

- [전체 흐름](../Distribution/Apple-Native-AI-Atlas/Apple-Native-AI-Atlas.html#map)에서 학생의 질문이 모델과 도구를 오가는 과정을 살펴봅니다.
- [교재](../Distribution/Apple-Native-AI-Atlas/Apple-Native-AI-Atlas.html#intro)에서 아래로 스크롤하면 다음 절이 이어집니다. 서문은 진도에 포함되지 않으며 다시 열어도 마지막 본문 위치가 유지됩니다. 스크롤과 목차 이동은 읽던 위치만 저장합니다. 각 절 끝에서 **읽음으로 표시**를 누르면 목차에 체크가 생깁니다. **읽음 표시 취소**로 되돌릴 수 있습니다.
- 상단의 북마크로 다시 볼 절을 저장하세요. 학습 도구에서 실험, 기초 지식, 관련 개념과 메모를 열 수 있습니다.
- [실습 환경 준비](../Distribution/Apple-Native-AI-Atlas/Apple-Native-AI-Atlas.html#setup)에서 TutorLab을 실행하는 방법을 확인하세요. [실전 프로젝트](../Distribution/Apple-Native-AI-Atlas/Apple-Native-AI-Atlas.html#code)에서 V0부터 V10까지 코드와 완료 기준을 대조할 수 있습니다.
- 본문의 지식맵 링크에서 관련 개념과 기초 주제를 열 수 있습니다. 개념 사전에서 이해 상태를 표시하면 ‘나의 학습’에 모입니다. 통합 검색(⌘K 또는 Ctrl+K)에서 작성한 메모도 찾을 수 있습니다.
- [근거 찾기](../Distribution/Apple-Native-AI-Atlas/Apple-Native-AI-Atlas.html#evidence)에서 예제 교재를 검색하고 인용할 문장을 확인해 보세요.
- [입문 수업](../Distribution/Apple-Native-AI-Atlas/Apple-Native-AI-Atlas.html#learn)에서 모델 준비, 풀이 검산, 검색, 도구 호출, 회귀 비교를 실험하고 확인 문제를 풀어 보세요. 다시 열면 미완료 단계부터 시작합니다.
- [Playground](../Distribution/Apple-Native-AI-Atlas/Apple-Native-AI-Atlas.html#playground)에서는 합성 데이터로 규칙을 실행합니다. 입력값과 최근 실행 요약은 페이지를 새로고침하면 사라집니다. 실제 Swift 앱은 [TutorLab 실행 안내](../practice/TutorLab/README.md)를 따릅니다.
- [나의 학습](../Distribution/Apple-Native-AI-Atlas/Apple-Native-AI-Atlas.html#notes)에서 메모와 진도를 JSON으로 내보내고 이전 판의 기록도 가져올 수 있습니다. 파일 위치, 브라우저, 서버 주소가 달라지면 기록이 자동으로 이어지지 않을 수 있습니다.
- [인쇄판](../Distribution/Apple-Native-AI-Atlas/Handbook.pdf)과 [편집판](../Distribution/Apple-Native-AI-Atlas/Handbook.md)은 같은 서문과 본문 108절 원고를 사용합니다. Markdown을 옮길 때는 figures 폴더도 함께 옮기세요. 동적 실험, 사전, 학습 기록은 웹 교재에서 이용합니다.

공식 문서와 WWDC 영상은 인터넷 연결이 필요합니다. 웹 교재의 시뮬레이션은 실제 모델 호출이나 기기의 성능 측정 결과와 구분해서 읽어 주세요.
