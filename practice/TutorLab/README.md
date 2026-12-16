# Tutor Lab

JunyoungJung · 2026-12-14

이 프로젝트는 중학교 수학 문항을 이용해 Apple의 공개 API와 앱의 판단 규칙을 단계별로 실험하는 SwiftUI 앱이다. iOS 및 macOS 앱은 같은 소스를 컴파일한다. 모델 가중치, 실학생 정보, 인증 키가 포함되어 있지 않다.

## 시작하기

1. 압축을 풀고 `TutorLab.xcodeproj`를 Xcode 27.2에서 연다. 프로젝트는 이미 생성되어 있다. `project.yml`은 재생성이 필요한 경우에만 쓴다.
2. Mac에서는 `TutorLab_macOS`와 My Mac을 선택한다. iPhone과 iPad에서는 `TutorLab_iOS`를 선택하고 본인 팀과 고유한 번들 ID를 지정한다. 배포 대상은 두 플랫폼 모두 27.0 이상이다.
3. 실행 후 단계 선택에서 V0으로 모델 상태를 확인한다. 기기 모델이 준비되지 않았다면 V5, V8, V9부터 시작한다. [단계별 설명](../../Distribution/Apple-Native-AI-Atlas/Apple-Native-AI-Atlas.html#swift)의 번호와 화면 번호가 대응한다.

## 실습 범위

| 화면 | 직접 실행할 내용 | 읽을 소스 |
|---|---|---|
| V0 | 시스템 모델의 준비 상태와 한국어·문맥 확인 | App/TutorLab.swift · run |
| V1 | 세션을 유지한 대화, 누적 스냅샷 교체, 취소·초기화 | App/TutorLab.swift · streamResponse |
| V2 | 생성한 질문과 개념 필드 비교 | HintCard |
| V3 | 정수 후보를 대입하는 도구와 예산, Transcript | Verify · CallBudget |
| V4 | 기기 경로와 승인된 PCC 빌드 분기 | run · case 4 |
| V5 | 예제 교재 세 쪽에서 단어를 찾아 근거 표시 | Lesson.search |
| V6 | 외부에서 준비한 Core AI 자산의 로딩 시간 | AIModel(contentsOf:) |
| V7 | 선택한 사진에서 한글과 영어 문자 추출 | RecognizeTextRequest |
| V8 | 2x + 3 = 11의 정수 해를 검산하고 학습 상태 추정 | Policy.posterior |
| V9 | 정수 예측 두 집합을 비교하고 회귀 문항 찾기 | Benchmark.compare |
| V10 | 첫 텍스트까지 시간과 전체 요청 시간 관찰 | ContinuousClock |

V1의 이력과 V8의 상태는 메모리에만 둔다. 실험 중인 세션을 초기화하면 이전 대화는 복원되지 않는다. V5의 검색은 단어 포함 방식이다. V7은 일반 OCR이며 수식 구조를 보장하지 않는다. V9의 CSV는 비교 로직을 보여 주는 합성 예제다. 각 장의 확장 과제는 별도로 구현할 연습이며, 이 앱은 배포용 학생 서비스가 아니다.

## 선택 실습

- **V4** 기본 빌드는 PCC를 호출하지 않는다. [Apple 접근 조건](https://developer.apple.com/private-cloud-compute/)을 충족해 관리 권한을 받은 경우에만 App ID와 서명 프로파일에 `com.apple.developer.private-cloud-compute`를 반영한다. 대상의 Swift Active Compilation Conditions에 `PCC_ENABLED`를 추가하고 실기기에서 확인한다. 앱에서 질문 전송을 매번 허용해야 하며 실패한 원격 요청은 자동 재전송하지 않는다. 합성 질문만 쓴다.
- **V6** [Apple Core AI 모델 카탈로그](https://github.com/apple/coreai-models/blob/main/models/README.md)의 대상 플랫폼과 모델별 라이선스를 검토한다. 해당 플랫폼으로 내보낸 신뢰 가능한 `.aimodel`을 파일 선택기로 연다. 이 화면에서는 자산 로드만 측정한다. 실행 결과와 메모리는 별도 검증 대상이다.
- **V9** 헤더 없이 한 줄에 문항 ID, 정수 정답, 기본 예측, 튜닝 예측을 쉼표로 구분한다. 문항 ID는 고유해야 한다. 예를 들어 `A,4,4,3`은 기존에 맞힌 A 문항을 튜닝 뒤 틀린 경우다.

## 테스트

`Package.swift`는 앱에서 사용하는 Core/Rules.swift와 Tests/RulesTests.swift를 독립적으로 연다. Xcode에서 패키지를 열고 Product → Test로 검산, 동의 정책, 검색, 숙련도, 도구 예산, 회귀 비교를 확인할 수 있다.

제작 시 Xcode 27.2에서 macOS와 iOS 기기용 무서명 빌드와 Swift Testing 6개를 확인했다. PCC 분기까지 iOS용 컴파일을 확인했다. Mac의 별도 Swift 실행으로 시스템 모델 조회, 한국어 단일 응답, HintCard 생성과 Verify 호출을 관찰했다. 실제 앱 UI와 iPhone·iPad, 원격 PCC 실행, 모델 자산 로드, OCR 정확도, 성능 및 전력은 확인하지 않았다.
