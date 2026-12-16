# Apple Native AI Engineering Handbook

JunyoungJung · 2026-12-16　/　5부 15장 111절

### 1부　Apple Native AI 이해하기

[1장　Apple Intelligence와 Foundation Models](#chapter-1)\
[2장　한 번의 질문이 응답이 되기까지](#chapter-2)\
[3장　온디바이스 AI와 Private Cloud Compute](#chapter-3)\

### 2부　AI 모델의 동작 원리 이해하기

[4장　Core ML로 이해하는 모델과 추론](#chapter-6)\
[5장　Apple Silicon과 추론 메모리](#chapter-4)\
[6장　Core AI로 신경망 배포하기](#chapter-5)\
[7장　MLX와 자체 언어 모델](#chapter-7)\

### 3부　AI의 능력 확장하기

[8장　RAG로 교재에서 근거 찾기](#chapter-8)\
[9장　Tool Calling과 에이전트의 동작 원리](#chapter-9)\
[10장　모델 커스터마이징과 파인튜닝](#chapter-10)\

### 4부　지능형 수학 튜터 만들기

[11장　필기와 음성을 문제로 변환하기](#chapter-11)\
[12장　생성 결과를 화면에 표현하기](#chapter-12)\
[13장　학생의 이해도와 학습 방향 결정하기](#chapter-13)\

### 5부　검증과 최적화

[14장　AI 응답의 품질 평가하기](#chapter-14)\
[15장　실기기 성능 측정과 최적화](#chapter-15)\
<span id="chapter-0"></span>

## 들어가며

### 이 책에서 만들 것

“2x + 3 = 11을 풀었는데 x = 7이 나왔어요. 어디서 틀렸죠?”

학생이 묻는다. 식에 7을 넣으면 왼쪽은 17이다. 답이 틀렸다는 사실은 금방 확인할 수 있다. 하지만 어떤 힌트를 줘야 할까?

<div class="equation">

A　2x = 11 + 3 = 14\
B　2x = 11 − 3 = 14

</div>

A는 항을 옮길 때 부호를 바꾸지 않았다. B는 뺄셈을 잘못 계산했다. 둘 다 7을 썼지만 두 학생에게 필요한 질문은 다르다.

이 책에서는 Swift로 학생의 풀이를 받아 검산하고, 교재에서 근거를 찾고, 다음 한 걸음을 묻는 수학 튜터를 만든다. 첫 장에서는 네트워크가 없는 교실에서도 튜터를 열 수 있는지부터 확인한다.

### 이 책을 읽는 방법

아래로 스크롤하면 다음 절과 다음 장이 이어진다. 앞 내용을 다시 보려면 위로 스크롤한다.

화면 위쪽에 현재 절의 순서가 표시되고, 목차는 읽는 위치를 따라간다. 스크롤하거나 목차에서 다른 절로 이동하면 읽던 위치만 저장된다. 절 끝에서 **읽음으로 표시**를 눌러 진도를 기록한다. 같은 버튼으로 읽음 표시를 취소할 수 있다.

밑줄이 있는 용어를 누르면 현재 위치에서 뜻과 예시를 확인할 수 있다. 장 첫 절에서 개념과 그림을 살펴보고 도입 질문에 답한다. 실습 결과가 다르면 ‘예상과 다를 때’를 펼친다. 마지막 적용 문제를 맞히면 읽음과 별도로 ‘적용 확인’이 남는다. 상단에는 현재 절이, 목차 아래에는 전체 읽기 진도가 표시된다. 상단의 북마크로 다시 볼 절을 저장하고, 학습 도구의 메모에 예상과 실제 결과를 적어 보자.

#### 한 문제를 다섯 번 살펴보기

1.  기기에서 학생의 질문에 응답할 준비가 됐는지 살핀다.
2.  학생의 답을 숫자로 바꿔 모델을 실행하고 필요한 메모리를 계산한다.
3.  교재를 찾고 계산 도구를 호출해 답의 근거를 확인한다.
4.  손글씨와 말로 받은 풀이에서 학생에게 필요한 힌트를 고른다.
5.  같은 문제를 다시 풀려 설명의 품질과 응답 시간을 비교한다.

### 실습 환경 준비

본문과 모의 실험은 Atlas 웹 교재에서 읽고 실행할 수 있다. 직접 앱을 실행할 때는 함께 제공한 TutorLab을 사용한다.

1.  압축을 풀고 Xcode 27.2에서 `TutorLab/TutorLab.xcodeproj`를 연다.
2.  Mac에서는 `TutorLab_macOS`와 My Mac을 선택한다. iPhone이나 iPad에서는 `TutorLab_iOS`와 개발 팀, 고유한 번들 ID를 지정한다. 예제의 배포 대상은 두 플랫폼 모두 27.0 이상이다.
3.  앱을 실행하고 V0에서 기기 모델의 준비 상태를 확인한다. 모델을 쓸 수 없어도 V5의 교재 검색, V8의 검산, V9의 결과 비교를 실행할 수 있다.

V는 TutorLab 화면 번호다. M은 Markdown의 모듈 번호다. HTML 4·5·6장은 각각 M06·M04·M05에 대응한다. V4의 원격 실행에는 별도 권한과 설정이, V6에는 모델 파일이 필요하다. 4장에서 쓸 작은 예제는 `Example` 폴더와 해당 절에 들어 있다.

<span id="chapter-1"></span>

## 1장　Apple Intelligence와 Foundation Models

### 1.1　모델을 쓸 수 있는가

학생이 켜는 기능은 Apple Intelligence다. 앱은 Foundation Models의 인터페이스로 모델에 질문한다. 모델은 입력을 받아 답을 생성하는 프로그램이다.

학생이 비행기 모드에서 앱을 켠다. 채팅창보다 먼저 확인할 것은 이 기기에서 한국어 답변을 만들 수 있는지다.

<figure>
<img src="figures/m1.svg" alt="기능, API, 모델을 구별하는 세 가지 질문" />
<figcaption>학생이 기기 설정에서 켜는 것은 Apple Intelligence다. 개발자는 Foundation Models의 세션에 질문을 보내고, 선택한 모델이 답을 만든다. 기기에서 사용할 모델을 확인하고 PCC 사용이 필요한 요청은 앱의 전송 정책에 따라 별도로 선택한다.</figcaption>
</figure>

Apple Intelligence는 사용자가 만나는 기능 묶음이고 AFM은 그 기반 모델군이다. 앱은 Foundation Models를 통해 모델에 요청한다. 설정 앱에 기능이 보여도 자산 다운로드가 끝났다는 보장은 없다. V0에서 기본 모델의 availability와 supportsLocale을 각각 확인한다.

**먼저 생각해 보기**　한국어를 지원하는 기기입니다. 그런데 모델은 아직 내려받는 중입니다. 학생이 지금 할 수 있는 일은 무엇일까요?

교재에서 근거 찾기　언어 지원과 모델 준비는 서로 다른 조건입니다. V5는 앱에 담긴 세 쪽에서 단어를 찾습니다.

### 1.2　기기가 지원되면 바로 답할 수 있을까?

<div class="trace">

**설정 확인**→**모델 준비**→**언어 검사**→**세션 시작**

</div>

기기 미지원이면 검산과 교재 검색을 열고, 비활성 상태면 설정 안내를, 준비 중이면 나중에 다시 시도할 경로를 제공한다. 준비 중인 요청을 동의 없이 서버로 넘기지 않는다. 모델이 응답해도 ‘이항’을 문맥에 맞게 설명하는지는 한글 문항으로 따로 채점한다.

### 1.3　한국어 튜터를 여는 두 조건

<div class="scroll">

| 기기 상태      | 언어 확인     | 앱의 첫 행동                      |
|----------------|---------------|-----------------------------------|
| 모델 준비 중   | 아직 확인 전  | 준비 안내와 교재 검색을 제공한다. |
| 모델 준비 완료 | 한국어 미지원 | 한국어로 작성한 고정 힌트를 연다. |
| 모델 준비 완료 | 한국어 지원   | 실제 질문으로 생성을 시도한다.    |

</div>

가용성은 확인한 순간의 상태다. 조회 직후 사용자가 설정을 바꾸거나 세션 요청이 실패할 수 있다. 학생의 질문은 그대로 두고 실패한 지점만 다시 시도할 수 있게 한다.

### 1.4　모델이 바뀌면 같은 답이 나올까?

어제는 같은 질문에 힌트를 줬는데 오늘은 정답을 말한다. 먼저 앱이 보낸 문장과 모델 판본을 대조한다. 둘 다 바뀌었다면 하나씩 고정해야 원인을 좁힐 수 있다.

OS가 모델을 갱신하면 앱이 그대로여도 답변은 바뀔 수 있다. 한 판본의 입력과 예상 기준을 보관하고 OS 빌드, variant, contextSize, 프롬프트 버전을 함께 기록한다. 자체 가중치는 앱이 파일 검증·저장·이전 버전 복구를 맡으므로 기기 통제권과 배포 비용을 함께 비교한다.

### 1.5　Swift · 기기 상태와 한국어 지원 확인

availability는 사용 가능 여부와 그 이유를 살피는 출발점이다. supportsLocale은 한국어를 지정해 따로 호출한다. 아래 출력에서 모델 판본과 문맥 길이는 isAvailable을 통과했을 때만 붙는다.　※ TutorLab 발췌 · iOS 및 macOS 27.0 이상 · import FoundationModels

``` swift
case 0:
    output = "상태 · \(local.availability)\n한국어 · \(local.supportsLocale(Locale(identifier: "ko-KR")))"
    if local.isAvailable { output += "\n모델 · \(local.variant)\n문맥 · \(local.contextSize) tokens" }
```

### 1.6　직접 확인하기

#### 설정이 켜져 있는데 모델이 준비되지 않았다면?

**해설과 확인 과제 보기**

모델 자산 준비 여부와 언어 지원을 분리한다. 다운로드 도중에는 규칙 기반 힌트를 제공한다.

<div class="aside note">

**직접 확인할 과제**\
“오프라인인데도 모델을 쓸 수 있나요?”에 답하려면 V0에서 기기 모델의 준비 상태와 한국어 지원을 확인한다. 둘 다 참이면 네트워크를 끄고 V1의 첫 질문과 후속 질문을 실행한다. 둘 중 하나라도 불가능하면 V5 교재 검색을 제공한다.

</div>

#### TutorLab V0　첫 실행 환경 기록

V0에서 실행을 누른다. 지원 여부와 한국어, 모델 변형, 문맥 크기를 기록한다. V1과 V2에서 각각 자유 응답과 구조화 응답을 한 번씩 요청한다.

완료 기준　가용성, 언어, 실제 응답 성공을 각각 기록할 수 있다. 이 Mac의 별도 Swift 실행에서는 AFM 3 Core Advanced, 8192토큰, 한국어 지원을 확인했다. 미지원 기기는 V5의 검색으로 이어 간다.

### 1.7　핵심 정리와 연습 문제

모델 준비와 언어 지원은 따로 확인한다. 생성할 수 없는 상황에서도 학생이 교재를 읽거나 식을 검산할 수 있다.

**적용 문제**　한국어를 지원하지만 모델을 준비하는 중이다. 채팅창에 어떤 선택지를 줄까?

**해설**　한국어 지원은 언어 조건만 알려 준다. 다운로드를 기다리는 동안 V5와 V8은 모델 없이 실행할 수 있다.

<span id="chapter-2"></span>

## 2장　한 번의 질문이 응답이 되기까지

### 2.1　세션에 질문을 보내는 과정

학생이 “그다음은요?”라고만 물었다. 이때 앞선 풀이와 질문을 함께 다루는 대화 단위가 세션이다. 한 번의 요청과 응답을 한 턴이라고 한다.

학생이 “왜 3을 빼요?”라고 묻는다. 이전 문제와 첫 답변이 있어야 ‘3’이 무엇을 가리키는지 알 수 있다.

<figure>
<img src="figures/m2.svg" alt="도구 결과가 학생의 답변이 되는 과정" />
<figcaption>검산 요청을 하나 따라가 보자. 세션이 도구에 넘기는 값은 학생이 쓴 문장 전체가 아니라 정수 후보 3이다. 도구는 2 × 3 + 3 = 9를 계산하고 양변이 다르다는 사실을 돌려준다. 세션은 이 사실을 다음 생성의 문맥으로 쓴다.</figcaption>
</figure>

LanguageModelSession은 Instructions, 도구, Transcript를 연결한다. 첫 턴에 식을 주고 같은 세션에 후속 질문을 보내 이전 맥락을 확인한다. 스트리밍의 snapshot.content는 누적 결과다. ‘양’ 다음 ‘양변’이 오면 기존 화면의 ‘양’을 ‘양변’으로 교체한다. 이어 붙이면 ‘양양변’이 된다.

**먼저 생각해 보기**　화면에 “양”이 보인 뒤 다음 응답으로 “양변”이 도착했습니다. 두 번째 응답을 어떻게 표시할까요?

기존 문장을 “양변”으로 교체　이 실습의 응답은 앞부분을 포함하는 누적 스냅샷입니다. 화면에는 가장 최근 값 하나를 씁니다.

### 2.2　후속 질문은 무엇을 기억할까?

<div class="trace">

**질문**→**세션**→**도구 요청**→**결과 재입력**→**응답**

</div>

@Generable로 HintCard를 만들고 @Guide로 질문의 의도를 설명한다. 생성 단계에서 형식을 제한해도 정답 노출과 수학 오류는 남는다. 외부 JSON Schema는 제공자가 어떤 제약을 생성 중 보장하는지 확인하고, 앱에서 디코딩과 의미 검사를 다시 수행한다. 선택지가 완성되기 전에는 제출을 잠근다.

### 2.3　두 번째 조각이 첫 문장을 포함하는 이유

<div class="scroll">

| 차례         | 수신한 내용        | 화면에 둘 내용     |
|--------------|--------------------|--------------------|
| 첫 수신      | 양쪽               | 양쪽               |
| 두 번째 수신 | 양쪽에서 3을       | 양쪽에서 3을       |
| 완료         | 양쪽에서 3을 빼요. | 양쪽에서 3을 빼요. |

</div>

두 번째 수신 때 문자열을 이어 붙이면 ‘양쪽양쪽에서 3을’이 된다. 세션의 대화 기록을 유지하는 일과 화면에 최신 스냅샷을 덮어쓰는 일은 서로 다른 문제다. 한 문제의 후속 질문에는 기록을 유지하고, 새 문제를 시작할 때 이전 풀이가 필요한지 결정한다.

### 2.4　도구 결과가 학생의 답변이 되는 과정

학생이 “x = 3일까?”라고 물으면 모델은 계산 도구에 3을 넣어 달라고 요청할 수 있다. 도구가 9와 11이 다르다고 돌려주면 모델은 그 결과로 다음 질문을 만든다. 9장에서는 이 과정을 한 단계씩 실행한다.

Tool을 등록하면 지원 모델의 세션이 도구 선택, 호출, 결과 재입력과 후속 생성을 조율한다. 앱은 인자 범위와 실행 권한을 검사한다. 27의 DynamicProfile은 상태에 따라 Instructions, 도구, 모델을 바꾼다. 별도 세션으로 넘어갈 때는 검증한 식, 마지막 질문, 허용된 근거만 전달하고 기존 세션의 전체 이력을 복제하지 않는다.

### 프레임워크 계층

<div class="trace">

**SwiftUI**→**튜터 유스케이스**→**Session**→**언어 모델**

</div>

특정 언어 모델이 Core AI 또는 MLX로 구현될 수 있다. 모든 AFM 호출의 내부 실행기를 단정하지 않는다.

### 세션의 수명

<div class="trace">

**모델 확인**→**세션 생성**→**요청 중**→**응답 확정**→**재사용·폐기**

</div>

같은 문제의 후속 질문은 재사용 경로로, 학생 변경은 폐기 경로로 보낸다.

### 도구 호출 순서

<div class="trace">

**모델 요청**→**도구 선택**→**인자 검사**→**실행**→**결과 전달**

</div>

결과는 세션을 거쳐 모델로 돌아간다. 후속 요청이면 도구 선택부터 다시 진행한다.

### 2.5　Swift · 누적 응답을 화면에 반영하기

첫 줄에서 V1은 기존 session을 다시 쓴다. 반복문은 첫 내용이 도착한 시각을 한 번만 기록하고 output을 교체한다. 이 코드에서 한 번의 반복을 한 토큰으로 세면 생성 속도를 잘못 계산하게 된다.　※ TutorLab 발췌 · iOS 및 macOS 27.0 이상 · import FoundationModels

``` swift
let chat = stage == 1 ? session : LanguageModelSession()
let start = ContinuousClock.now
var first: Duration?
for try await snapshot in chat.streamResponse(to: input) {
    try Task.checkCancellation()
    if !snapshot.content.isEmpty && first == nil { first = start.duration(to: .now) }
    output = snapshot.content
}
```

### 2.6　직접 확인하기

#### 스트리밍 중 같은 문장이 두 번 나타난다면?

**해설과 확인 과제 보기**

누적 스냅샷을 append했는지 확인한다. 중복 구독과 이전 요청의 늦은 이벤트도 요청 ID로 구분한다.

<div class="aside note">

**직접 확인할 과제**\
V3의 Transcript에서 호출 인자, 도구 결과, 학생용 설명을 각각 찾는다. 모델이 도구를 쓰지 않고 답했다면 정답이 맞아도 ‘도구 호출 성공’으로 기록하지 않는다.

</div>

#### TutorLab V1　한 문제로 두 턴 이어가기

첫 질문을 보낸 뒤 “그다음에는?”만 입력한다. 초기화한 뒤 같은 후속 질문을 보내고 차이를 기록한다. 긴 요청 도중 취소한다.

완료 기준　한 번에 한 요청만 진행되고, 답변이 중복되지 않는다. 초기화하면 이전 문제를 가리키는 이력이 사라진다.

#### TutorLab V2　정답을 숨긴 힌트 카드

같은 식으로 5회 생성한다. question과 concept이 있는지 확인하고, 정답을 직접 노출한 사례에 표시한다. V3의 검산 도구와 비교한다.

완료 기준　형식 성공과 교육 기준 통과를 별도 집계한다. 질문이 있어도 정답을 직접 담으면 교육 기준 실패다. Mac에서 실제로 받은 힌트는 “다음 식에서 2를 곱한 후 3을 더하면 어떤 숫자가 되는지 찾아보세요.”였다. 필드는 채워졌지만 미지수를 분리하는 첫 연산을 안내하지 못했다. “양변에서 어떤 수를 빼면 왼쪽에 2x만 남을까?”와 비교한다.

### 2.7　핵심 정리와 연습 문제

세션이 보관하는 대화와 화면에 표시하는 응답을 구분한다. 누적된 문장이 오면 표시 중인 문장을 교체한다.

**적용 문제**　“양변” 다음에 “양변에서”가 도착했다. 두 번째 화면에 어떤 문자열이 보여야 할까?

**해설**　두 번째 값에 첫 번째 값이 포함돼 있다. 두 값을 붙이면 “양변양변에서”가 된다.

<span id="chapter-3"></span>

## 3장　온디바이스 AI와 Private Cloud Compute

### 3.1　풀이를 기기 밖으로 보내기 전에

세션에 담긴 풀이 중 일부를 원격으로 처리한다고 하자. Private Cloud Compute(PCC)는 기기 밖에서 연산하는 경로다. 먼저 어떤 문장이 기기를 떠나게 될지 표시해 보자.

복잡한 풀이를 재검토할 때도 학생의 필기와 프로필 전체를 원격 모델에 보낼 이유는 없다.

<figure>
<img src="figures/m3.svg" alt="원격 요청을 어디에서 줄여야 할까" />
<figcaption>“민수는 어제도 세 번 틀렸고 오늘 2x + 3 = 11을 틀렸다”에서 풀이 생성에 필요한 부분은 식과 이번 힌트 수준이다. 전송할 필드를 정하는 것은 앱의 역할이다. 암호화가 불필요한 정보까지 포함해도 된다는 의미는 아니다.</figcaption>
</figure>

PCC는 Apple이 관리하는 서버 모델 실행 경로다. 신뢰의 시작점은 칩과 부팅 검증이다. 클라이언트는 증명과 공개된 소프트웨어 정보를 바탕으로 허용된 노드에만 읽을 수 있도록 요청을 암호화한다. 요청 처리 뒤 사용자 데이터를 남기지 않는 설계가 앱 내부의 대화 저장 정책까지 대신하지는 않는다.

**먼저 생각해 보기**　학생이 풀이 사진을 기기 밖으로 보내는 데 동의하지 않았습니다. 원격 경로가 준비돼 있다면 어떻게 할까요?

기기에서 가능한 작업을 보여 주기　질문 자체와 전송 동의는 별개입니다. 경로를 고르기 전에 동의와 전송 범위를 확인합니다.

### 3.2　긴 풀이에서 어떤 정보만 보낼까?

<div class="trace">

**허용 필드**→**권한·한도**→**노드 검증**→**암호화 요청**→**응답**

</div>

공식 접근 안내는 Small Business Program 가입, 각 앱의 App Store 최초 다운로드 200만 미만, 관리 권한 할당을 조건으로 제시한다. 개인·법인 구분만으로 판정하지 않는다. 배포 직전 계정 상태와 서명에 com.apple.developer.private-cloud-compute가 포함되는지 확인한다. 자격 상실 시 안내된 6개월 이행 기간에 대체 경로가 필요하다.

### 3.3　원격 경로가 열리는 세 조건

<div class="scroll">

| 학생 선택     | 모델 상태           | 허용할 동작                     |
|---------------|---------------------|---------------------------------|
| 동의하지 않음 | 사용 가능           | 기기 내 검산과 힌트를 유지한다. |
| 동의함        | 한도 도달           | 전송을 멈추고 대안을 안내한다.  |
| 동의함        | 사용 가능·한도 남음 | 필요한 필드만 골라 요청한다.    |

</div>

예를 들어 이름, 최근 성적, 문제 식, 현재 단계가 든 기록을 생각해 보자. ‘상수항을 없애는 다음 연산’만 묻는 데 필요한 것은 식과 단계다. 서버를 신뢰할 수 있는지와 앱이 이 두 값만 보냈는지는 서로 다른 검사다.

### 3.4　전송이 끊겼을 때의 처리

학생의 풀이를 보내는 도중 통신이 끊겼다. 화면에는 전송 전의 식을 그대로 남겨 두자. 실제 요청이 어디까지 진행됐는지 모르는 상태에서 전송 버튼을 여러 번 누르면 같은 풀이가 중복 처리될 수 있다.

인스턴스 생성은 인증 확인을 시작하므로 재사용한다. availability와 quotaUsage.isLimitReached를 확인해도 전송 도중 연결이 끊길 수 있다. 이때 중복 과금·중복 행동 여부가 불명확한 요청은 자동 반복하지 않는다. 기기용으로 문제를 줄이거나 사용자가 다시 선택하도록 한다. 임의의 서버 코드나 자체 가중치를 PCC에 배포하는 기능으로 가정하지 않는다.

### PCC 요청과 검증

<div class="trace">

**전송 허용**→**자격·한도**→**노드 증명**→**암호화 요청**→**결과**

</div>

보안 절차를 개념적으로 묶은 그림이다. 애플리케이션이 직접 노드를 선택하는 API로 읽지 않는다.

### 하이브리드 라우팅

<div class="trace">

**필요 능력**→**민감도**→**사용 가능 경로**→**실행**→**품질 확인**

</div>

오프라인 또는 동의 거절이면 원격 후보를 없앤다. 대안이 없으면 학습자에게 지원 범위를 안내한다.

### 3.5　Swift · 전송 동의와 한도 검사

기능을 포함한 빌드에서만 PCC 코드가 컴파일된다. consent를 확인한 뒤 모델과 한도를 검사한다. 예제는 입력 문자열을 그대로 전달하므로 실제 학생 기록을 붙이기 전 허용할 필드를 앱에서 골라야 한다.　※ TutorLab 발췌 · iOS 및 macOS 27.0 이상 · import FoundationModels · PCC_ENABLED와 PCC 사용 권한 필요

``` swift
#if PCC_ENABLED
if consent {
    let model = network ?? PrivateCloudComputeLanguageModel()
    network = model
    let ready = model.isAvailable && !model.quotaUsage.isLimitReached
    if Policy.route(needsCloud: true, consent: consent, ready: ready, local: local.isAvailable) == .cloud {
        let cloud = LanguageModelSession(model: model)
        output = "PCC · " + (try await cloud.respond(to: input)).content
        return
    }
}
#endif
```

### 3.6　직접 확인하기

기기 밖 전송 금지와 원격 실행 조건을 하나씩 바꾸며 선택 경로를 비교하자.

모의 실험은 Atlas 교재의 시뮬레이터에서 진행하세요.

#### 기기 모델은 되는데 PCC만 실패한다면?

**해설과 확인 과제 보기**

계정 자격, 서명, 네트워크, 가용성, 일일 한도를 순서대로 나눠 기록한다. 일반 외부 API로 자동 전송하지 않는다.

<div class="aside note">

**직접 확인할 과제**\
같은 문제에서 전송 동의를 끈 경우와 동의했지만 한도가 끝난 경우를 구분한다. 두 경우 모두 원격 모델을 호출하지 않더라도 학생에게 보여 줄 설명과 다음 선택지는 다르다.

</div>

#### TutorLab V4　기기와 PCC 경로 분리

전송을 끈 상태부터 시작한다. 기본 빌드에서는 토글을 켜도 기기 또는 고정 힌트로 남는다. 승인된 서명과 PCC_ENABLED가 갖춰졌을 때만 합성 질문 하나를 전송한다.

완료 기준　권한이나 동의가 없는 경우 원격 호출이 없다. 자격이 있고 일일 한도가 남은 실행과 연결 실패를 따로 기록한다.

### 3.7　핵심 정리와 연습 문제

기기에서 끝낼 수 있는 일을 먼저 구분한다. 원격 처리가 필요한 경우에도 전송할 내용과 동의, 실제 가용성을 따로 확인한다.

**적용 문제**　학생이 전송을 거절한 뒤 다시 시도를 눌렀다. 어떤 경로를 제공할까?

**해설**　다시 시도는 같은 질문을 처리해 달라는 요청이다. 이전에 거절한 원격 전송까지 허용한 것은 아니다.

<span id="chapter-6"></span>

## 4장　Core ML로 이해하는 모델과 추론

### 4.1　MLModel은 무엇을 실행할까?

학생에게 어떤 질문을 건넬지 기기 안에서 결정해 보자. 모델에 새 입력을 넣고 예측값을 구하는 과정을 추론이라고 한다.

학생의 답이 틀렸다는 사실은 대입으로 알 수 있다. 그다음에 어떤 힌트를 건넬지는 또 다른 문제다. 이 두 판단 사이에 **MLModel**이 어디에 놓이는지 살펴보자.

<figure>
<div class="model-diagram" role="img" aria-label="signMatch 1과 priorCount 2를 입력하면 MLModel이 0.70을 반환한다">
<img src="data:image/svg+xml;base64,PHN2ZyB2aWV3Ym94PSIwIDAgNzYwIDIyMiIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIiBhcmlhLWhpZGRlbj0idHJ1ZSIgZm9udC1mYW1pbHk9Ii1hcHBsZS1zeXN0ZW0sQXBwbGUgU0QgR290aGljIE5lbyxzYW5zLXNlcmlmIj48dGV4dCB4PSIxMDIiIHk9IjI1IiB0ZXh0LWFuY2hvcj0ibWlkZGxlIiBmb250LXNpemU9IjE3IiBmaWxsPSIjNDE2Mzk3IiBmb250LXdlaWdodD0iNjgwIj4wMeOAgOyeheugpSDtirnsp5U8L3RleHQ+PHRleHQgeD0iMzgwIiB5PSIyNSIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZm9udC1zaXplPSIxNyIgZmlsbD0iIzQxNjM5NyIgZm9udC13ZWlnaHQ9IjY4MCI+MDLjgIDrqqjrjbgg7Iuk7ZaJPC90ZXh0Pjx0ZXh0IHg9IjY1NyIgeT0iMjUiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGZvbnQtc2l6ZT0iMTciIGZpbGw9IiM0MTYzOTciIGZvbnQtd2VpZ2h0PSI2ODAiPjAz44CA7Lac66Cl6rCSPC90ZXh0PjxyZWN0IHg9IjIiIHk9IjUxIiB3aWR0aD0iMjAwIiBoZWlnaHQ9IjY4IiBmaWxsPSJ3aGl0ZSIgc3Ryb2tlPSIjYzlkOWY0IiByeD0iMTIiIC8+PHRleHQgeD0iMTkiIHk9IjkyIiB0ZXh0LWFuY2hvcj0ic3RhcnQiIGZvbnQtc2l6ZT0iMTgiIGZpbGw9IiMyNDNkNjQiIGZvbnQtd2VpZ2h0PSI1NjAiPnNpZ25NYXRjaDwvdGV4dD48dGV4dCB4PSIxNzMiIHk9Ijk0IiB0ZXh0LWFuY2hvcj0ibWlkZGxlIiBmb250LXNpemU9IjI1IiBmaWxsPSIjMTg1ZWQwIiBmb250LXdlaWdodD0iNjUwIj4xPC90ZXh0PjxyZWN0IHg9IjIiIHk9IjEzNCIgd2lkdGg9IjIwMCIgaGVpZ2h0PSI2OCIgZmlsbD0id2hpdGUiIHN0cm9rZT0iI2M5ZDlmNCIgcng9IjEyIiAvPjx0ZXh0IHg9IjE5IiB5PSIxNzUiIHRleHQtYW5jaG9yPSJzdGFydCIgZm9udC1zaXplPSIxOCIgZmlsbD0iIzI0M2Q2NCIgZm9udC13ZWlnaHQ9IjU2MCI+cHJpb3JDb3VudDwvdGV4dD48dGV4dCB4PSIxNzMiIHk9IjE3NyIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZm9udC1zaXplPSIyNSIgZmlsbD0iIzE4NWVkMCIgZm9udC13ZWlnaHQ9IjY1MCI+MjwvdGV4dD48cGF0aCBkPSJNMjAzIDg1aDI5cTE0IDAgMTQgMTR2NTVxMCAxNC0xNCAxNGgtMjlNMjQ2IDEyNmgzNG0tNy02IDcgNi03IDYiIGZpbGw9Im5vbmUiIHN0cm9rZT0iIzRkNzljYSIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiIC8+PHBhdGggZD0iTTMwOCA0OXYtOSBNMzA4IDIwMXY5IiBmaWxsPSJub25lIiBzdHJva2U9IiM4OWE5ZTIiIHN0cm9rZS13aWR0aD0iNCIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIiBzdHJva2UtbGluZWpvaW49InJvdW5kIiAvPjxwYXRoIGQ9Ik0zNTUgNDl2LTkgTTM1NSAyMDF2OSIgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjODlhOWUyIiBzdHJva2Utd2lkdGg9IjQiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIgc3Ryb2tlLWxpbmVqb2luPSJyb3VuZCIgLz48cGF0aCBkPSJNNDAyIDQ5di05IE00MDIgMjAxdjkiIGZpbGw9Im5vbmUiIHN0cm9rZT0iIzg5YTllMiIgc3Ryb2tlLXdpZHRoPSI0IiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiIC8+PHBhdGggZD0iTTQ0OSA0OXYtOSBNNDQ5IDIwMXY5IiBmaWxsPSJub25lIiBzdHJva2U9IiM4OWE5ZTIiIHN0cm9rZS13aWR0aD0iNCIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIiBzdHJva2UtbGluZWpvaW49InJvdW5kIiAvPjxyZWN0IHg9IjI4NyIgeT0iNDkiIHdpZHRoPSIxODYiIGhlaWdodD0iMTUzIiBmaWxsPSIjMjI1OWJkIiBzdHJva2U9IiMxYTRkYTciIHJ4PSIxNyIgLz48dGV4dCB4PSIzODAiIHk9IjExOSIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZm9udC1zaXplPSIyOCIgZmlsbD0id2hpdGUiIGZvbnQtd2VpZ2h0PSI2NTAiPk1MTW9kZWw8L3RleHQ+PHRleHQgeD0iMzgwIiB5PSIxNTEiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGZvbnQtc2l6ZT0iMTciIGZpbGw9IiNkYmVhZmYiIGZvbnQtd2VpZ2h0PSI1MDAiPnByZWRpY3Rpb24oZnJvbTopPC90ZXh0PjxwYXRoIGQ9Ik00NzQgMTI2aDczbS03LTYgNyA2LTcgNiIgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjNGQ3OWNhIiBzdHJva2Utd2lkdGg9IjIiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIgc3Ryb2tlLWxpbmVqb2luPSJyb3VuZCIgLz48cmVjdCB4PSI1NTQiIHk9IjUxIiB3aWR0aD0iMjAzIiBoZWlnaHQ9IjE1MSIgZmlsbD0id2hpdGUiIHN0cm9rZT0iI2M5ZDlmNCIgcng9IjEyIiAvPjx0ZXh0IHg9IjY1NiIgeT0iMTAwIiB0ZXh0LWFuY2hvcj0ibWlkZGxlIiBmb250LXNpemU9IjE5IiBmaWxsPSIjNWE2Zjk0IiBmb250LXdlaWdodD0iNTUwIj5zY29yZTwvdGV4dD48dGV4dCB4PSI2NTYiIHk9IjE1OCIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZm9udC1zaXplPSI0NiIgZmlsbD0iIzFiNWFiZSIgZm9udC13ZWlnaHQ9IjcwMCI+MC43MDwvdGV4dD48L3N2Zz4=" />
<div class="slim">
<div>
<span>signMatch　1</span><span>priorCount　2</span>
</div>
↓
<div>
MLModel<br />
prediction(from:)
</div>
↓
<div>
score<strong>0.70</strong>
</div>
</div>
</div>
<figcaption>그림 1　두 특징을 받아 점수 한 개를 반환한다. 입력 이름과 타입은 이 예제 모델의 명세에 따른다.</figcaption>
</figure>

**MLModel은 앱에서 모델을 실행하고 예측 결과를 읽는 데 쓰는 객체**다. 그림에서 왼쪽의 두 숫자를 만드는 일과 오른쪽 숫자를 학생에게 보여 줄 문장으로 바꾸는 일은 앱이 맡는다.

**먼저 생각해 보기**　두 학생 모두 x = 7을 썼습니다. 한 명은 부호를, 한 명은 뺄셈을 틀렸습니다. 두 학생의 모델 입력이 같다면 원인을 어떻게 가릴까요?

중간 식을 요청한다.　입력에서 사라진 풀이 과정은 같은 점수만 보고 구분할 수 없습니다. 이 예제에서 패턴이 일치하고 이전 오류가 한 번이면 0.60입니다.

### 4.2　왜 답안 전체를 넘기지 않을까?

문제는 **2x + 3 = 11**이다. +3을 오른쪽으로 옮길 때 부호를 그대로 두면 2x = 11 + 3이 되고 x = 7이 나온다. 그래서 이번 문항에서 제출값이 7이면 `signMatch`를 1로 둔다. 다른 답은 0이다. `priorCount`는 직전 다섯 번 중 풀이를 확인해 부호 오류로 판정한 횟수다.

여기서 특징은 모델이 계산에 사용하는 입력값을 뜻한다. 학생이 쓴 문장을 숫자 두 개로 줄이면 입력이 단순해진다. 대신 학생이 어떤 중간 식을 썼는지는 사라진다. 같은 특징을 만드는 두 풀이를 이 모델만으로 구별할 수 없는 이유다.

<div class="scroll">

| 입력 이름  | 이 사례의 값 | 뜻                                              |
|------------|--------------|-------------------------------------------------|
| signMatch  | 1.0          | 제출한 7이 부호 오류로 나올 수 있는 답과 같다.  |
| priorCount | 2.0          | 직전 다섯 풀이 중 확인된 부호 오류는 두 번이다. |

</div>

<div class="aside note">

**풀이 이력이 없다면**\
이전 기록을 받지 못한 상황과 다섯 번 모두 부호를 맞힌 상황은 다르다. 이 예제는 기록이 갖춰진 경우만 다룬다. 이력이 없으면 먼저 중간 식을 요청하는 경로를 둘 수 있다.

</div>

### 4.3　0.70은 어디에서 왔을까?

이 예제는 입력마다 가중치를 곱해 더한 다음 시작값 0.10을 더하는 선형 모델이다. 가중치는 다른 조건을 고정했을 때 입력이 한 단위 달라지면 점수가 얼마나 변할지를 나타낸다.

<div class="equation">

점수 = 0.10 + 0.40 × 부호 패턴 일치값 + 0.10 × 과거 오류 수

</div>

그림의 입력을 대입하면 **0.10 + 0.40 × 1 + 0.10 × 2 = 0.70**이다. 과거 오류가 두 번에서 한 번으로 줄면 점수는 0.60이 된다. 모델이 반환하는 값은 여기까지다.

앱은 0.65 이상일 때 부호를 다시 확인하는 질문을 먼저 보여 준다고 정했다. 0.70이면 “오른쪽으로 옮길 때 +3은 어떻게 바뀌지?”를, 0.60이면 “첫 번째 중간 식을 적어 볼까?”를 선택한다. 이 기준을 바꾸는 데 모델을 다시 만들 필요가 없다.

<div class="aside note">

**0.70은 확률이 아니다**\
계수를 정한 사람이 만든 점수다. 실제로 70%가 부호 오류였다고 해석하려면 별도의 관찰 자료와 검증이 필요하다. 이 예시에서는 어떤 질문을 먼저 보여 줄지 정하는 데만 쓴다.

</div>

### 4.4　같은 모델이라는 말이 가리키는 세 가지

<div class="scroll">

| 이름 | 하는 일 | 이 예제에서 볼 것 |
|----|----|----|
| HintScore.mlmodel | 모델의 구조·계수·명세를 담는다. | 입력 두 개와 출력 score가 정의돼 있다. |
| MLModel | 실행할 모델을 열고 예측을 요청한다. | prediction(from:)으로 값을 받는다. |
| 앱의 선택 규칙 | 출력에 따라 후속 행동을 고른다. | 기준 0.65가 이곳에 있다. |

</div>

Core ML은 이 객체들이 속한 프레임워크다. Create ML은 지원하는 과제의 모델을 학습하는 도구다. 연속적인 수치를 출력하는 이 예제는 회귀 형태다. 앱이 나중에 두 힌트 중 하나를 선택해도 모델 출력의 자료형은 여전히 Double이다.

### 같은 기록으로 분류와 회귀 구분하기

<figure>
<img src="figures/m6.svg" alt="같은 기록으로 분류와 회귀 구분하기" />
<figcaption>부호 오류를 판별하려는 모델의 목표값은 ‘부호 오류’, ‘분배 오류’ 같은 범주다. 풀이 시간을 예측하려는 모델의 목표값은 실제 소요 초다. 입력이 같아도 두 모델에 붙일 정답과 채점 방식이 달라진다.</figcaption>
</figure>

풀이 시점 이전의 시도 수, 음수 항 유무, 힌트 사용 여부를 한 행으로 만든다. 오답 유형은 분류, 다음 문제 소요 시간은 회귀다. 같은 학생의 비슷한 문제가 훈련과 평가에 섞이면 점수가 부풀 수 있어 학생과 문제 계열 단위로 나눈다.

### Core ML 배포

<div class="trace">

**학습·변환**→**모델 패키지**→**컴파일**→**MLModel**→**예측**

</div>

입력 열 이름과 자료형, 범주 인코딩을 실제 앱 입력과 대조한다.

### 4.5　Swift · 입력 이름과 타입 확인

Mac 스크립트는 원본 파일을 컴파일한 뒤 실행 객체를 만든다. Xcode가 앱 번들용으로 모델을 이미 컴파일한 경우에는 이 단계를 매 질문마다 반복할 필요가 없다.

<div class="handbook-code">

<div>

Swift　/　Run.swift · 모델 준비

</div>

<span class="kw">let</span> source = URL(fileURLWithPath: <span class="str">"HintScore.mlmodel"</span>)\
<span class="kw">let</span> compiled = <span class="kw">try</span> MLModel.compileModel(at: source)\
<span class="kw">defer</span> { <span class="kw">try</span>? FileManager.default.removeItem(at: compiled) }\
<span class="kw">let</span> model = <span class="kw">try</span> MLModel(contentsOf: compiled)\
<span class="kw">let</span> keys = model.modelDescription.inputDescriptionsByName.keys.sorted()\
print(<span class="str">"입력"</span>, keys)

</div>

`modelDescription`은 이 모델이 어떤 입력과 출력을 기대하는지 알려 준다. 두 입력은 모두 Double이다. 화면에서 계산한 오류 횟수가 Int여도 모델에 맞게 바꿔야 한다.

<div class="handbook-code">

<div>

Swift　/　Run.swift · 예측 함수

</div>

<span class="kw">func</span> hintScore(model: MLModel, answer: Int, priorCount: Int) <span class="kw">throws</span> -\> Double {\
    <span class="kw">guard</span> (0...5).contains(priorCount) <span class="kw">else</span> { <span class="kw">throw</span> ScoreError.invalidInput }\
    <span class="kw">let</span> features = <span class="kw">try</span> MLDictionaryFeatureProvider(dictionary: \[\
        <span class="str">"signMatch"</span>: MLFeatureValue(double: answer == 7 ? 1 : 0),\
        <span class="str">"priorCount"</span>: MLFeatureValue(double: Double(priorCount))\
    \])\
    <span class="kw">let</span> output = <span class="kw">try</span> model.prediction(from: features)\
    <span class="kw">guard</span> <span class="kw">let</span> value = output.featureValue(<span class="kw">for</span>: <span class="str">"score"</span>),\
          value.type == .double <span class="kw">else</span> { <span class="kw">throw</span> ScoreError.invalidOutput }\
    <span class="kw">return</span> value.doubleValue\
}

</div>

출력 `score`가 없거나 타입이 다르면 오류로 돌려준다. 이때 0점을 반환하면 모델 호출 실패를 낮은 점수로 오해하게 된다.

Create ML에서 지원하는 표 형식 분류기를 학습하거나 coremltools로 변환한다. .mlmodel 또는 .mlpackage를 앱에 포함하고 컴파일된 모델의 이름·타입을 MLFeatureProvider와 맞춘다. 한 건의 피드백은 비동기 예측, 복습 목록은 묶음 예측으로 지연과 메모리를 비교한다.

### 4.6　실습 · 실행 결과와 반례

`Example/Run.swift`와 `Example/HintScore.mlmodel`을 한 폴더에 저장한다. 터미널에서 두 파일이 있는 폴더(전체 묶음에서는 `Example`)를 열고 `swift Run.swift`를 실행한다. Xcode 27.2를 설치한 이 Mac에서 아래 네 경우를 확인했다. 모델과 실행 파일은 같은 폴더에 둔다.

<div class="handbook-code">

<div>

Mac에서 확인한 출력

</div>

입력 \[<span class="str">"priorCount"</span>, <span class="str">"signMatch"</span>\]\
x = 7 · 이전 오류 2회 · 0.70 · 부호 확인\
x = 7 · 이전 오류 0회 · 0.50 · 중간 식 요청\
x = 5 · 이전 오류 2회 · 0.30 · 중간 식 요청\
x = 7 · 이전 오류 5회 · 1.00 · 부호 확인

</div>

이 예제는 두 개의 수를 입력받는 선형 회귀 모델에 계수를 직접 지정했다. 실제 학생 기록으로 학습하거나 수업 효과를 검증한 모델은 아니다.

A는 2x = 11 + 3으로 옮겼고, B는 2x = 11 − 3을 14로 잘못 계산했다. 두 학생의 과거 기록까지 같다면 모델은 둘에게 같은 값을 돌려준다. 이때 추가로 받아야 하는 정보는 첫 번째 중간 식이다.

기존 ML Program이나 Neural Network 자산은 회귀 검사를 통과한다면 유지할 이유가 있다. 전통적 트리·표 모델은 Core ML이 자연스럽다. 새 신경망은 OS 27 범위와 변환 지원을 확인한 뒤 Core AI를 우선 검토한다. 모든 Core ML 모델이 기기에서 갱신되지는 않는다. 업데이트 가능하도록 준비한 모델과 입력이 필요하다.

<div class="aside note">

**직접 확인할 과제**\
실제 풀이가 95초라면 그림의 예측 오차는 13초다. 부호 오류를 놓치는 문제를 찾을 때는 실제 부호 오류 10건 중 몇 건을 찾았는지 센다. 이때 풀이가 끝난 뒤에만 아는 값이 입력에 섞이지 않게 한다.

</div>

**정답률이 높은데 드문 오답을 놓친다면? · 해설 보기**

혼동 행렬에서 부호 오류의 재현율을 구한다. 분류 확신이 낮을 때는 학생에게 중간 식을 물어본다.

### 4.7　핵심 정리와 연습 문제

학생의 풀이를 두 숫자로 줄이면 중간 과정이 사라진다. 점수의 의미는 모델에 넣은 정보와 앱이 정한 기준에 달려 있다.

**적용 문제**　이전 오류 한 번에 패턴 일치값이 1이다. 기준을 0.65에서 0.55로 바꾸면 무엇이 달라질까?

**해설**　입력을 고정하면 0.10 + 0.40 + 0.10 = 0.60이다. 앱이 쓰는 기준만 바꾸면 같은 점수가 새 기준을 통과한다.

<span id="chapter-4"></span>

## 5장　Apple Silicon과 추론 메모리

### 5.1　AI 모델은 메모리를 어디에 사용하는가?

앞 장에서는 숫자 두 개로 점수를 계산했다. 언어 모델도 계산에 쓸 숫자들을 저장한다. 그런데 같은 모델에 질문을 한 번 더 보낼 때는 왜 메모리가 더 필요할까?

칠판에 계산 규칙을 써 두고, 옆에는 지금까지의 풀이를 적는다고 생각해 보자. 계산 규칙은 다음 문제에서도 쓸 수 있지만 풀이가 길어지면 기록할 자리가 더 필요하다.

모델이 쓰는 공간도 세 부분으로 나눠 보자. 모델의 숫자, 이전 계산에서 보관한 값, 현재 계산에 필요한 임시 공간이다. 먼저 첫 번째 크기를 구한다.

**먼저 생각해 보기**　같은 모델에 대화를 계속 추가하니 메모리가 늘어납니다. 어떤 값부터 비교할까요?

문맥 길이에 따라 늘어나는 KV 캐시　같은 모델의 가중치는 그대로입니다. 이 예에서 전체 이력을 저장하면 토큰 수에 비례해 캐시가 늘어납니다.

### 5.2　모델의 가중치란 무엇인가?

앞 장에서 부호 오류 패턴이 일치하면 점수에 0.40을 더했다. 입력이 결과에 얼마나 영향을 주는지 정하는 이런 숫자를 가중치라고 한다.

7B는 매개변수가 약 70억 개라는 뜻이다. 하나를 16비트, 즉 2바이트로 저장한다고 가정하면 숫자만으로 140억 바이트가 필요하다.

<div class="equation">

7,000,000,000 × 2 B = 14 GB

</div>

여기서 1 GB는 10억 바이트다. 질문을 늘려도 이 숫자들의 개수는 그대로다. 다음에는 질문이 어떤 숫자로 바뀌는지 살펴보자.

### 5.3　문장은 어떻게 토큰으로 변환되는가?

학생이 “2x + 3은?”이라고 입력했다. 모델에 넣기 전에 문자열을 작은 조각으로 자르고 각 조각을 사전에서 찾는다. 조각 하나를 토큰, 사전의 번호를 토큰 ID라고 한다.

<div class="trace">

**2x + 3은?**→**2 / x / + / 3 / 은 / ?**→**각 조각의 ID**

</div>

설명을 위해 공백을 생략한 예다. 실제 경계는 토크나이저마다 다르다. 그래서 메모리를 계산할 때는 글자 수 대신 해당 모델이 처리하는 토큰 수를 센다.

### 5.4　모델은 다음 토큰을 어떻게 예측하는가?

“양변에서 3을” 뒤에는 “빼면”이나 “더하면”이 이어질 수 있다. 모델은 앞의 문맥을 사용해 다음 토큰 후보에 점수를 매긴다. 선택한 토큰을 문맥에 붙이고 다음 후보를 구한다.

처음에 입력을 한꺼번에 처리하는 단계를 Prefill, 그 결과를 이용해 토큰을 하나씩 생성하는 단계를 Decode라고 한다. 새 토큰 하나를 만들 때마다 앞 문장 전체를 처음부터 계산하면 어떤 비용이 들까?

### 5.5　이전 계산 결과를 왜 저장하는가?

“양변에서 3을 빼면”까지 쓴 다음에도 처음에 받은 식을 참고해야 한다. 어텐션은 현재 위치에서 앞의 어느 부분을 얼마나 참고할지 계산한다.

이때 관련성을 비교하는 데 쓰는 값을 키(Key), 그 비중에 따라 가져올 정보를 값(Value)이라고 한다. 앞 토큰의 키와 값을 보관해 다음 계산에 재사용하는 공간이 KV 캐시다. 계산을 덜 하는 대신 토큰이 늘 때마다 저장 공간을 더 쓴다.

### 5.6　KV 캐시의 동작 원리

모델은 여러 층을 거쳐 입력을 처리한다. 각 층에서 여러 묶음으로 나눠 문맥을 참고할 때 묶음 하나를 헤드라고 부른다. 이 예에서는 한 층에 키와 값을 저장하는 묶음이 8개다. 각 키와 값은 숫자 128개로 표현한다. 이 길이가 헤드 차원이다.

7B 모델의 4비트 가중치는 이론상 3.5 GB다. 앱에 3.5 GB만 남아 있다면 로딩이 끝나더라도 첫 질문 도중 메모리가 부족해질 수 있다.

<figure>
<img src="figures/m4.svg" alt="대화가 길어질 때 늘어나는 메모리" />
<figcaption>가중치는 같은 모델을 쓰는 동안 크기가 거의 일정하다. 이 예제에서는 토큰 하나가 32층 × 8헤드 × 128차원 × 2종류 × 2바이트 = 131,072바이트를 추가한다. 4,096토큰에서 8,192토큰으로 늘리면 캐시만 512 MiB 더 필요하다.</figcaption>
</figure>

가중치는 상주하고 입력 ID는 임베딩과 중간 활성값을 만든다. Prefill에서 질문 전체를 처리하고 Decode에서 다음 토큰을 한 번에 하나씩 생성한다. 표준 Transformer에서는 앞 토큰의 K와 V를 보관해 재계산을 줄인다. 긴 대화는 이 저장소를 키운다. 실제 AFM 내부의 캐시 배치는 공개된 범위 밖이다.

### 5.7　KV 캐시의 메모리 사용량 계산

한 번에 처리하는 입력 수를 배치 크기라고 한다. 여기서는 학생 한 명의 대화 하나만 처리한다. FP16은 숫자 하나를 16비트로 표현하므로 2바이트가 필요하다. 1 MiB는 1,048,576바이트다.

<div class="trace">

**입력 ID**→**Prefill**→**KV 보관**→**Decode**→**다음 토큰**

</div>

일반적인 전체 길이 KV 캐시는 배치 × 층 × 토큰 × KV 헤드 × 헤드 차원 × 2(K,V) × 원소 바이트로 추정한다. 배치 1, 32층, 4096토큰, 8헤드, 128차원, FP16이면 512 MiB다. 슬라이딩 윈도나 압축 캐시는 다르다. 양자화 스케일·임시 버퍼·UI·다른 모델도 따로 더한다.

토큰 수가 두 배가 되면 무엇이 늘어날까?

<div class="scroll">

| 보관 토큰 | 계산                   | KV 캐시   |
|-----------|------------------------|-----------|
| 1개       | 32 × 8 × 128 × 2 × 2 B | 128 KiB   |
| 4,096개   | 128 KiB × 4,096        | 512 MiB   |
| 8,192개   | 128 KiB × 8,192        | 1,024 MiB |

</div>

첫 번째 2는 키와 값 두 종류, 두 번째 2는 FP16 원소 하나의 바이트 수다. 전 층에 전체 이력을 보관하는 예시다. 가중치·임시 버퍼·화면 자산은 표에서 빠져 있으므로 캐시만 계산해 기기 적합성을 판정할 수 없다.

Swift로 계산 확인하기

토큰마다 같은 양을 할당한다고 가정한 손계산을 Swift로 옮겼다. 모델이 일부 구간만 저장하거나 캐시를 압축한다면 실제 보관 토큰 수와 자료형부터 바꿔야 한다.

<div class="handbook-code">

<div>

Swift　/　계산 예제 · M04

</div>

<span class="cm">// 토큰당 바이트 수와 이력 길이를 따로 계산한다.</span>\
<span class="kw">let</span> bytesPerToken = 32 \* 8 \* 128 \* 2 \* 2\
<span class="kw">for</span> length <span class="kw">in</span> \[4096, 8192\] {\
    <span class="kw">let</span> bytes = length \* bytesPerToken\
    print(length, bytes / (1024 \* 1024), <span class="str">"MiB"</span>)\
}

</div>

### 5.8　양자화로 줄일 수 있는 메모리

가중치를 더 적은 비트로 표현하는 방법을 양자화라고 한다. 70억 개를 각각 4비트로 저장하면 70억 × 4 ÷ 8 = 35억 바이트다. 이때 캐시를 계속 FP16으로 저장한다면 캐시 크기는 그대로다.

정밀도를 낮추면 예측값도 달라질 수 있다. 실제 기기에서는 어떤 장치가 어느 연산을 맡는지도 함께 확인하자.

통합 메모리여도 변환·정렬·동기화 비용은 있다. CPU는 제어, GPU는 병렬 계산, Neural Engine은 지원 연산에 유리할 수 있다. Metal은 GPU 작업에 쓰고 Core ML의 computeUnits는 허용 범위를 정한다. ANE에 전 연산을 고정했다는 결론은 프로파일 없이 내릴 수 없다.

### Apple Silicon 실행

<div class="trace">

**입력 버퍼**→**실행 계획**→**CPU·GPU·ANE**→**출력 버퍼**

</div>

공유 메모리와 실제 연산 장치 선택을 구분한다. 장치별 사용률과 텐서 변환을 함께 확인한다.

### 온디바이스 추론

<div class="trace">

**토큰화**→**Prefill**→**KV 갱신**→**Decode**→**정지 검사**

</div>

종료 토큰이나 길이 제한까지 KV 갱신과 Decode를 반복한다. 취소 신호도 확인한다.

### 5.9　실습 · 문맥 길이와 메모리

문맥을 4,096토큰으로 고정하고 가중치를 4비트에서 8비트로 바꿔 보자. 이어서 비트 수를 그대로 두고 토큰 수만 두 배로 바꿔 보자. 두 경우에 어떤 항목이 변할지 먼저 메모한다.

모의 실험은 Atlas 교재의 시뮬레이터에서 진행하세요.

**계산 결과 대조하기**

짧은 입력과 긴 입력을 준비하고 같은 모델의 최초·반복 요청을 분리한다. 로드, 특수화, Prefill 순으로 시간을 나눈다.

<div class="aside note">

**직접 확인할 과제**\
실험실에서 문맥을 4,096으로 고정하고 4비트를 8비트로 바꾼다. 가중치는 두 배가 되지만 이 예제의 캐시는 FP16으로 고정했으므로 그대로다. 반대로 토큰 수만 바꿔 차이를 확인한다.

</div>

### 5.10　핵심 정리와 연습 문제

가중치에 필요한 공간과 대화를 이어 가며 늘어나는 캐시를 따로 센다. 실제 앱에서는 계산 중에 쓰는 버퍼와 화면도 메모리를 차지한다.

**적용 문제**　4,096토큰에서 캐시가 512 MiB다. 8,192토큰에서도 가중치는 그대로라면 얼마나 더 필요할까?

**해설**　1,024 MiB는 늘어난 뒤의 전체 캐시다. 기존 512 MiB를 빼면 추가 공간은 512 MiB다.

<span id="chapter-5"></span>

## 6장　Core AI로 신경망 배포하기

### 6.1　변환 전후의 입력 맞추기

메모리에 올릴 모델을 준비하려면 학습한 모델을 앱에서 실행할 형식으로 바꾸는 변환 과정이 필요할 수 있다. 변환 전후에 같은 사진을 썼더라도 사진을 숫자 배열로 바꾸는 순서부터 대조해 보자.

필기 영역 검출기를 PyTorch에서 학습했다. 앱에서 필요한 것은 같은 사진을 넣었을 때 같은 영역이 나오는 실행 파일과 입력 규격이다.

<figure>
<img src="figures/m5.svg" alt="변환 결과를 검증하는 두 가지 기준" />
<figcaption>두 출력은 같은 범주를 선택했지만 확률은 다르다. 앱이 0.815 이상일 때만 자동 분류한다면 원본의 0.82는 통과하고 변환본의 0.81은 보류된다. 1순위만 비교하면 이 변화가 보이지 않는다.</figcaption>
</figure>

먼저 apple/coreai-models에서 같은 구조의 내보내기 절차와 Swift 패키지가 있는지 찾는다. 지원 모델이면 권장 변환 과정을 재현한다. 자체 구조는 평가 모드의 원본, 대표 입력, 허용할 동적 차원과 전처리 규칙을 고정한다. torch.export로 그래프를 내보내고 coreai_torch 변환 도구로 .aimodel을 만든다.

**먼저 생각해 보기**　모델을 변환한 뒤 원본과 다른 힌트를 고릅니다. 가장 먼저 확인할 것은 무엇일까요?

양쪽에 들어간 입력값이 같은지 확인　입력 정규화부터 맞춰야 출력 차이를 해석할 수 있습니다. 같은 입력이라도 작은 오차가 기준을 넘기면 선택이 바뀝니다.

### 6.2　같은 이미지를 넣었다는 말은 충분할까?

<div class="trace">

**PyTorch**→**내보내기**→**수치 검증**→**특수화**→**추론**

</div>

기준 텐서를 양쪽에 넣고 최대 절대 오차와 최종 분류 일치율을 나란히 본다. RGB 순서, 정규화, 패딩과 축 순서를 먼저 맞춘다. 차이가 남으면 Core AI Debugger에서 중간 출력이 처음 갈라지는 지점을 찾는다. 양자화 영향은 변환 오차를 먼저 측정한 다음 분리한다.

### 6.3　최댓값의 위치가 같아도 앱의 행동은 바뀐다

<div class="scroll">

| 비교 항목              | 원본      | 변환본    |
|------------------------|-----------|-----------|
| 가장 높은 범주         | 필기      | 필기      |
| 해당 범주의 점수       | 0.820     | 0.810     |
| 0.815 이상만 자동 처리 | 자동 선택 | 확인 요청 |

</div>

두 숫자의 차이는 0.010이다. 원본 점수에서 기준까지는 0.005밖에 여유가 없어 그보다 큰 변화가 행동을 뒤집었다. 비교 순서는 입력 텐서 일치, 원시 출력 차이, 실제 앱의 선택 순이다. 축 순서가 다르면 첫 단계부터 다시 확인한다.

### 6.4　모델 로딩과 실행 준비

첫 수업의 첫 문제만 늦었다. 사진을 바꾸기 전에 모델 파일을 처음 여는 데 걸린 시간과 두 번째로 열 때 걸린 시간을 비교한다. 파일을 열 수 있다는 사실만으로 사진에서 올바른 영역을 찾았다고 판단할 수는 없다.

Xcode에서 함수와 입출력 형태를 확인하고 AIModel로 로딩한다. 사전 컴파일과 장치별 특수화, 캐시 재사용을 분리 측정한다. 상태를 보존하는 함수는 학생 전환 시 초기화한다. CoreAILanguageModels 같은 별도 패키지는 지원 언어 모델을 세션에 연결한다. 일반 텐서 모델이 바로 채팅 모델이 되지는 않는다.

### Core AI 변환

<div class="trace">

**PyTorch**→**그래프 내보내기**→**.aimodel**→**수치 대조**→**특수화**

</div>

전처리도 고정한다. 같은 입력에서 원본과 비교한 뒤 압축을 적용하면 오차 원인을 나눌 수 있다.

### 6.5　Swift · 모델 로드 시간 측정

시계를 시작한 뒤 AIModel을 여는 구간만 측정한다. 로드 성공은 파일을 열 수 있었다는 관찰이다. 예측 정확도를 보려면 같은 전처리 텐서를 두 모델에 넣고 출력까지 비교하는 검사를 추가해야 한다.　※ TutorLab 발췌 · iOS 및 macOS 27.0 이상 · import CoreAI

``` swift
let url = try result.get()
let scoped = url.startAccessingSecurityScopedResource()
defer { if scoped { url.stopAccessingSecurityScopedResource() } }
let clock = ContinuousClock.now
let model = try await AIModel(contentsOf: url)
withExtendedLifetime(model) { output = "로드 성공 · \(url.lastPathComponent) · \(clock.duration(to: .now))" }
```

### 6.6　직접 확인하기

#### 파일이 열리는데 출력이 엉뚱하다면?

**해설과 확인 과제 보기**

같은 입력 파일이 아니라 두 경로의 전처리 직후 텐서를 비교한다. 오차가 처음 커지는 층의 자료형과 축을 본다.

<div class="aside note">

**직접 확인할 과제**\
전처리된 입력 텐서를 한 번 저장해 두 경로에 그대로 넣는다. 최대 오차, 범주 일치율, 자동 분류 여부가 달라진 문항 ID를 함께 기록한다. V6의 파일 로딩 성공은 이 검사와 별개다.

</div>

#### TutorLab V6　자체 모델의 로드 비용

검증된 .aimodel 자산을 준비한다. 파일을 선택하고 최초 로드와 반복 로드를 비교한다. 자산이 없다면 실험실의 이론 메모리부터 계산한다.

완료 기준　대상 플랫폼에 맞는 파일이 로드되고 시간이 표시된다. 로드 성공, 함수 실행, 수치 일치는 별개로 기록한다.

### 6.7　핵심 정리와 연습 문제

입력값을 먼저 일치시킨 뒤 출력 오차를 비교한다. 오차가 작아도 힌트를 고르는 기준을 넘었다면 학생이 보는 결과는 달라진다.

**적용 문제**　힌트 기준이 0.65일 때 변환 전 0.649, 변환 후 0.651인 예측을 어떻게 평가할까?

**해설**　변환 전에는 0.65보다 낮고 변환 후에는 높다. 오차가 작아도 학생이 보는 힌트가 달라진다.

<span id="chapter-7"></span>

## 7장　MLX와 자체 언어 모델

### 7.1　문장이 모델의 입력이 되기까지

모델을 직접 준비하면 질문을 숫자로 바꾸는 과정도 살펴야 한다. 대화 양식은 누가 한 말인지 표시하고, 토크나이저는 그 결과를 조각으로 나눠 번호를 매긴다.

같은 가중치가 Mac에서는 잘 답하고 iPad에서는 질문을 반복한다. 먼저 토큰 ID와 종료 규칙을 대조한다.

<figure>
<img src="figures/m7.svg" alt="가중치를 복사한 뒤에도 답이 달라지는 이유" />
<figcaption>앱이 같은 질문을 보여 줘도 실제 모델 입력은 역할 표지와 종료 토큰까지 포함한다. 학습할 때의 형식과 다르면 모델은 답을 마친 뒤 다음 학생 질문까지 만들어 낼 수 있다. 가중치 크기만으로 이 문제를 설명할 수 없다.</figcaption>
</figure>

Mac의 mlx-lm에서 리비전, 토크나이저, 채팅 템플릿, 종료 토큰과 샘플링 조건을 고정한다. 같은 표현의 한국어 문장이라도 역할 표지가 빠지면 모델은 다음 사용자 발화까지 이어 쓸 수 있다. 첫 입력의 ID와 첫 생성 토큰부터 비교하면 원인을 좁힐 수 있다.

**먼저 생각해 보기**　두 기기에 같은 문장을 입력했는데 결과가 달랐습니다. 첫 차이를 어디에서 찾을까요?

대화 양식과 토큰 ID　보이는 문자열이 같아도 역할 표식과 토큰 변환이 다를 수 있습니다. 모델 입력을 순서대로 대조합니다.

### 7.2　두 기기의 질문이 정말 같을까?

<div class="trace">

**판본 고정**→**템플릿**→**토큰화**→**생성**→**종료 검사**

</div>

MLX는 배열 연산을 지연 평가하므로 계산을 예약한 직후 타이머를 멈추면 실제 실행 비용이 빠질 수 있다. 결과 평가와 동기화를 포함한다. 미분·학습·여러 Mac 분산 실험은 Python에서 진행하고, iOS에서는 MLX Swift LM의 구조 지원과 메모리부터 확인한다.

### 7.3　처음 달라진 위치로 원인을 좁힌다

<div class="scroll">

| 비교 지점 | 관찰 예 | 다음 확인 |
|----|----|----|
| 입력 문자열 | 한쪽에만 역할 표지가 있다. | 채팅 템플릿과 메시지 순서를 비교한다. |
| 첫 입력 ID | 문자열이 같은데 ID가 다르다. | 토크나이저 판본과 특수 토큰을 맞춘다. |
| 답변의 끝 | 답한 뒤 학생 역할까지 이어진다. | 종료 ID와 중단 판정을 대조한다. |

</div>

예를 들어 한쪽 입력이 \[1, 42, 9\]이고 다른 쪽이 \[1, 42, 8, 9\]라면 첫 차이는 세 번째 값이다. 8이 어떤 역할 표지를 나타내는지는 해당 토크나이저에서 확인한다. 여기서는 위치를 보여 주기 위해 가상의 ID를 썼다.

### 7.4　가중치를 복사한 뒤에도 답이 달라지는 이유

가중치 파일만 교체하면 토크나이저나 설정이 어긋날 수 있다. 파일 묶음을 판본별로 검증하고 새 모델을 활성화하기 전에 이전 세션과 캐시를 정리한다. 실험 자유도가 중요하면 MLX를, 지원 신경망의 앱 배포와 특수화가 목표라면 Core AI 경로를 비교한다.

### MLX 튜닝

<div class="trace">

**기반 판본**→**LoRA**→**보류 평가**→**양자화**→**Swift 검증**

</div>

토크나이저와 채팅 템플릿을 묶어 전달한다. 압축 뒤에도 같은 문항으로 회귀를 확인한다.

### 7.5　Swift · 두 입력이 처음 달라지는 위치

두 입력의 공통 구간이 끝나는 위치를 찾는다. 한쪽이 다른 쪽의 접두어인 경우도 잡도록 개수를 따로 비교한다. 모델을 실행하기 전에 적용할 수 있는 입력 검사다.

<div class="handbook-code">

<div>

Swift　/　계산 예제 · M07

</div>

<span class="cm">// 두 입력에서 처음 다른 토큰 위치를 찾는다.</span>\
<span class="kw">let</span> mac = \[1, 42, 9\]\
<span class="kw">let</span> app = \[1, 42, 8, 9\]\
<span class="kw">let</span> shared = min(mac.count, app.count)\
<span class="kw">if</span> <span class="kw">let</span> i = (0..\<shared).first(where: { mac\[\$0\] != app\[\$0\] }) {\
    print(<span class="str">"처음 다른 인덱스"</span>, i)\
} <span class="kw">else</span> <span class="kw">if</span> mac.count != app.count {\
    print(<span class="str">"한쪽에만 토큰이 남는 인덱스"</span>, shared)\
} <span class="kw">else</span> {\
    print(<span class="str">"입력 일치"</span>)\
}

</div>

### 7.6　직접 확인하기

#### 4비트 모델이면 휴대폰에서 항상 실행될까?

**해설과 확인 과제 보기**

전체 가중치 외의 캐시와 임시 버퍼가 필요하다. 라이선스·런타임 구조 지원·피크 메모리·지속 발열을 각각 통과해야 한다.

<div class="aside note">

**직접 확인할 과제**\
Mac과 앱에 같은 합성 문장을 넣고 렌더링된 입력, 토큰 ID의 앞뒤, 종료 규칙 순서로 대조한다. 이 세 가지가 같아진 뒤에 샘플링과 양자화 차이를 점검한다.

</div>

### 7.7　핵심 정리와 연습 문제

같은 질문이라도 대화 양식이나 토큰 변환 방식이 다르면 모델이 받는 숫자가 달라진다. 첫 차이가 생긴 위치부터 확인한다.

**적용 문제**　같은 모델이 두 기기에서 서로 다른 답을 냈다. 가중치를 조사하기 전에 비교할 기록을 적어 보자.

**해설**　문장이 같아도 역할 표식이나 토큰 배열이 다르면 다른 입력을 비교하게 된다. 종료 조건도 함께 기록한다.

<span id="chapter-8"></span>

## 8장　RAG로 교재에서 근거 찾기

### 8.1　교재를 검색할 단위 정하기

학생이 교재의 풀이를 근거로 설명해 달라고 한다. 관련 문단을 먼저 찾아 질문과 함께 모델에 전달하는 방식을 검색 증강 생성(RAG)이라고 한다.

V5 교재 32쪽에는 “곱이 0이면 한 인수가 0이다”라고 적혀 있다. ‘영인수 성질’이라는 표현은 없다. 그래서 V5에서 ‘영인수 성질’을 검색하면 32쪽이 나오지 않는다. 아래 그림은 의미 검색을 추가한 설계 예시다. V5에서 직접 실행할 수 있는 부분은 단어 검색이다.

<figure>
<img src="figures/m8.svg" alt="검색 순위 두 개를 한 근거로 합치기" />
<figcaption>예시에서 p.32는 단어 검색 2위이자 의미 검색 1위다. 각 목록에서 1/(60+순위)를 더하면 약 0.0325다. 한 목록에만 1위로 나온 p.19는 약 0.0164다. 따라서 첫 확인 대상은 p.32다.</figcaption>
</figure>

PDFKit으로 텍스트와 페이지를 얻고 빈 페이지는 Vision OCR로 보완한다. 정의와 예제를 함께 묶되 서로 다른 문항의 답지를 섞지 않는다. 청크마다 교재 ID, 판본, 쪽, 영역, 단원과 읽기 권한을 보관한다. 판본이 바뀌면 해당 구간과 캐시를 같이 무효화한다.

**먼저 생각해 보기**　학생이 “영인수 성질을 찾아 줘”라고 합니다. 실습 앱의 교재 검색 화면(V5)에서 ‘영인수 성질’로 찾으면 결과가 없습니다. 32쪽을 찾으려면 어떤 말로 다시 검색할까요?

인수분해　V5는 공백으로 나눈 두 글자 이상 단어를 그대로 찾습니다. ‘인수분해’는 32쪽에 있고 ‘곱셈’, ‘결과가’는 없습니다. ‘영’은 한 글자라 제외합니다. 8.3의 의미 검색과 순위 결합은 확장 설계입니다.

### 8.2　교재의 어느 문장을 근거로 삼을까?

<div class="trace">

**교재 분할**→**색인**→**후보 결합**→**근거 선택**→**인용 검증**

</div>

식과 문항 번호는 SQLite FTS 또는 별도 정규화 키로, 표현이 다른 질문은 같은 임베딩 모델로 변환한 벡터로 찾는다. 0 벡터를 제외하고 코사인 유사도를 계산한다. 두 순위의 역수 1/(60+순위)를 합산해 후보를 합치면 점수 단위가 달라도 비교할 수 있다.

### 8.3　두 검색기의 점수를 직접 더하지 않는 이유

<div class="scroll">

| 교재 쪽 | 단어 순위와 의미 순위 | 순위 합산값          |
|---------|-----------------------|----------------------|
| 32쪽    | 2위와 1위             | 1/62 + 1/61 ≈ 0.0325 |
| 19쪽    | 1위와 목록 밖         | 1/61 ≈ 0.0164        |
| 45쪽    | 목록 밖과 2위         | 1/62 ≈ 0.0161        |

</div>

검색기마다 원점수의 범위가 다르다. 이 예제는 순위에 60을 더한 뒤 역수를 합친다. 목록에 없으면 그 목록의 기여도는 0이다. 32쪽이 두 검색에서 확인되어 먼저 읽을 후보가 되지만 정답 근거인지 판단하려면 문장을 직접 대조해야 한다.

### 8.4　검색 색인은 어디에서 관리할까?

교재가 개정돼 같은 정리가 32쪽에서 35쪽으로 옮겨 갔다. 검색용으로 정리해 둔 단어와 위치의 목록을 색인이라고 한다. 교재 판본이 바뀌면 이전 색인을 쓸 수 있는지 확인해야 한다.

Core Spotlight는 시스템이 관리하는 색인과 검색을 제공한다. 임의 벡터의 저장 형식이나 거리 함수를 직접 제어하려면 앱 색인이 필요하다. 확인한 27.2 FoundationModels 공개 인터페이스에서 범용 임베딩 추출 API는 찾지 못했다. Natural Language의 언어별 자산이나 별도 모델을 검토한다. 최종 응답의 쪽 번호를 검색 결과와 대조한다.

### 기기 내 RAG

<div class="trace">

**페이지 분할**→**색인**→**검색 순위 결합**→**근거 전달**→**인용 검사**

</div>

검색이 비면 근거 없음으로 종료한다. 인용 쪽이 후보에 포함되어도 실제로 주장을 뒷받침하는지 확인한다.

### 8.5　Swift · 교재에서 단어 찾기

V5는 공백으로 나눈 두 글자 이상 단어를 중복 없이 모아 본문에 포함된 개수를 센다. 점수가 같을 때는 문서 ID로 정렬한다. 표의 의미 검색과 순위 결합은 이 기준선에 추가할 설계다.　※ TutorLab 발췌 · iOS 및 macOS 27.0 이상 · import Foundation

``` swift
static func search(_ input: String) -> [Lesson] {
    let words = Set(input.split(whereSeparator: { $0.isWhitespace }).filter { $0.count > 1 })
    var scores = [(page: Lesson, score: Int)]()
    for page in book {
        let score = words.filter { page.text.contains(String($0)) }.count
        if score > 0 { scores.append((page, score)) }
    }
    scores.sort { a, b in
        if a.score == b.score { return a.page.id < b.page.id }
        return a.score > b.score
    }
    return scores.map { $0.page }
}
```

### 8.6　직접 확인하기

#### 관련 문서는 찾았는데 엉뚱한 쪽을 인용한다면?

**해설과 확인 과제 보기**

후보 ID와 출력 ID의 포함 관계를 먼저 확인한다. 이어서 그 문장이 주장을 실제로 지지하는지 사람이 평가한다.

<div class="aside note">

**직접 확인할 과제**\
“곱이 0”을 “곱셈 결과가 영”으로 바꿔 본다. V5의 단어 검색에서 근거가 사라지면 문자열 차이를 먼저 확인한다. 의미 검색을 더해도 p.32가 실제 주장을 뒷받침하는지 마지막에 확인한다.

</div>

#### TutorLab V5　비행기 모드 교재 찾기

‘인수분해’, ‘괄호’, ‘외계어’를 검색한다. 교재 세 쪽의 단어 포함 횟수를 기준으로 점수가 같은 경우 쪽 번호 순으로 보인다.

완료 기준　p.32, p.19, 근거 없음 순서다. ‘영인수 성질’처럼 표현이 다른 질의가 실패하는 이유를 설명한다.

### 8.7　핵심 정리와 연습 문제

근거가 될 문장을 검색하고 쪽 번호를 보존한다. 인용한 쪽이 실제 설명을 뒷받침하는지 원문과 대조한다.

**적용 문제**　문제 번호가 정확한 질문과 “항을 옮기는 법”이라는 질문에서 각각 어떤 검색 방식을 먼저 시도할까?

**해설**　문항 번호는 동일한 표기를 찾을 수 있다. 말로 푼 질문은 교재와 단어가 다를 수 있다. 어느 경우든 인용할 문장을 직접 읽어야 한다.

<span id="chapter-9"></span>

## 9장　Tool Calling과 에이전트의 동작 원리

### 9.1　모델의 요청과 앱의 실행

교재에서 찾은 공식에 학생의 답을 대입해 보자. 모델이 앱에 정해진 함수를 실행해 달라고 요청하는 것을 도구 호출이라고 한다.

모델이 “관련 강의를 열어 줘”라는 요청을 받았다. 검색은 바로 해도 되지만 재생 위치 변경은 학생의 탭을 기다리게 설계할 수 있다.

<figure>
<img src="figures/m9.svg" alt="도구 호출이 한 번 더 필요한 순간" />
<figcaption>x = 3을 검산한 뒤 학생이 x = 4도 확인해 달라고 했다. 첫 결과가 다음 판단의 입력으로 돌아가야 두 후보를 구분할 수 있다. 도구가 다시 필요하면 이미 통과했던 권한과 예산 검사도 새로 거친다.</figcaption>
</figure>

한 턴에서 모델이 도구와 인자를 제안한다. 앱은 이름·권한·범위·예산을 확인한다. 읽기 도구가 반환한 결과를 프레임워크가 모델에 돌려주면 다음 응답이 도구를 다시 요청할 수도 있다. 최종 응답, 오류, 한도, 취소가 종료 조건이다. 기본 Tool 경로에 같은 호출 루프를 한 겹 더 만들면 도구가 중복 실행될 수 있다.

**먼저 생각해 보기**　도구 호출 한도는 한 번입니다. 첫 번째 후보를 검산한 뒤 두 번째 후보가 도착합니다. 두 번째 후보에 남길 기록은 무엇일까요?

한도에 도달해 미검증　모델이 검산을 요청해도 앱이 거절할 수 있습니다. 검산한 결과가 있어야 정오를 판정할 수 있습니다.

### 9.2　요청한 일과 실행한 일은 어떻게 구분할까?

<div class="trace">

**모델 판단**→**권한·예산**→**도구 실행**→**결과 전달**→**다시 판단**

</div>

모델 한 개와 읽기 도구만 필요하면 Session으로 시작한다. 경로 선택·승인·복구가 필요하면 앱의 상태 기계를 둔다. 자체 추론기에서는 모델의 도구 메시지 지원을 확인하고 필요한 부분만 구현한다. 장기 서버 작업은 작업 ID로 조회하고 기기에서는 승인과 화면 상태를 관리한다. MCP나 Skills는 앱이 별도로 통합할 선택지다.

### 9.3　두 후보를 검산하려면 왜 모델로 돌아가야 할까?

<div class="scroll">

| 단계 | 관찰한 사실 | 다음 행동 |
|----|----|----|
| 첫 호출 x = 3 | 좌변 9, 우변 11 | 불일치를 세션에 돌려준다. |
| 다음 요청 x = 4 | 남은 호출 예산 확인 | 허용되면 검산하고 같다는 결과를 돌려준다. |
| 응답 또는 중단 | 허용 결과가 모였거나 한도가 끝남 | 확인한 사실만 말하고 나머지는 보류한다. |

</div>

예산이 한 번이면 두 번째 후보를 검사하지 못한다. ‘확인하지 못함’을 ‘틀림’으로 저장하면 정답 4를 오답으로 가르치게 된다. 권한 거절·취소·시간 초과도 계산 결과와 구분해 처리한다.

### 9.4　같은 요청의 중복 실행 막기

첫 검산 결과를 기다리는 동안 학생이 버튼을 다시 눌렀다. 두 호출이 모두 “1회 남음”을 읽고 출발하면 예산을 넘긴다. 실행을 시작하기 전에 한 자리를 먼저 사용한 것으로 기록하자.

세션당 요청은 직렬화한다. actor 안에서도 await 중 재진입하므로 호출 전 예산을 차감하고 요청 ID를 확인한다. 독립 읽기만 병렬화하고 UI는 MainActor에서 갱신한다. 취소는 협력적이며 타임아웃이 외부 작업의 중단을 증명하지 않는다. 복구 때는 체크포인트와 실행 키를 확인해 제출을 두 번 하지 않는다.

### Agent Loop 상태

![](data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdib3g9IjAgMCA2NjAgMTg4IiB3aWR0aD0iMTAwJSIgcm9sZT0iaW1nIiBhcmlhLWxhYmVsPSLtjJDri6jsl5DshJwg64+E6rWs66GcIOu2hOq4sO2VmOqzoCDqsrDqs7zrpbwg64uk7J2MIOuqqOuNuCDtjJDri6jsl5Ag64+M66Ck7KSA64ukLiDstZzsooUg7J2R64u16rO8IOqxsOygiCwg7Jik66WYLCDst6jshowsIOyYiOyCsCDshozsp4TsnYAg7KKF66OM65Cc64ukLiI+CjxnIHN0cm9rZT0iIzc4NjliZiIgc3Ryb2tlLXdpZHRoPSIxLjgiIGZpbGw9Im5vbmUiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxwYXRoIGQ9Ik04NyA2NkgxMjVtLTctNSA3IDUtNyA1TTIzOSA2NkgyODhtLTctNSA3IDUtNyA1TTQxMCA2Nkg0NjBtLTctNSA3IDUtNyA1TTUzOCA2Nkg1NzZtLTctNSA3IDUtNyA1TTYxMiA0N1YxNUgxODJWNDVtLTUtNyA1IDcgNS03TTE4MiA4N1YxMzltLTUtNyA1IDcgNS03TTM0OSA4N1YxMzltLTUtNyA1IDcgNS03TTQ5OSA4N1YxMzltLTUtNyA1IDcgNS03IiAvPjwvZz4KPGcgZmlsbD0iI2VjZTlmZiI+PHJlY3QgeD0iNCIgeT0iNDYiIHdpZHRoPSI4MyIgaGVpZ2h0PSI0MCIgcng9IjkiIC8+PHJlY3QgeD0iMTI1IiB5PSI0NiIgd2lkdGg9IjExNCIgaGVpZ2h0PSI0MCIgcng9IjkiIGZpbGw9IiM1NTQxYmMiIC8+PHJlY3QgeD0iMjg4IiB5PSI0NiIgd2lkdGg9IjEyMiIgaGVpZ2h0PSI0MCIgcng9IjkiIC8+PHJlY3QgeD0iNDYwIiB5PSI0NiIgd2lkdGg9Ijc4IiBoZWlnaHQ9IjQwIiByeD0iOSIgLz48cmVjdCB4PSI1NzYiIHk9IjQ2IiB3aWR0aD0iNzgiIGhlaWdodD0iNDAiIHJ4PSI5IiAvPjxyZWN0IHg9Ijg0IiB5PSIxNDAiIHdpZHRoPSIxNjIiIGhlaWdodD0iMzgiIHJ4PSI5IiBmaWxsPSIjZDZmNmVjIiAvPjxyZWN0IHg9IjI4NSIgeT0iMTQwIiB3aWR0aD0iMjgzIiBoZWlnaHQ9IjM4IiByeD0iOSIgZmlsbD0iI2ZmZjBkYyIgLz48L2c+CjxnIGZpbGw9IiMzNDJjNjEiIGZvbnQtZmFtaWx5PSItYXBwbGUtc3lzdGVtLCBzYW5zLXNlcmlmIiBmb250LXNpemU9IjE0IiB0ZXh0LWFuY2hvcj0ibWlkZGxlIiBmb250LXdlaWdodD0iNjAwIj48dGV4dCB4PSI0NiIgeT0iNzEiPu2VmeyDnSDsp4jrrLg8L3RleHQ+PHRleHQgeD0iMTgyIiB5PSI3MSIgZmlsbD0id2hpdGUiPuuqqOuNuCDtjJDri6g8L3RleHQ+PHRleHQgeD0iMzQ5IiB5PSI3MSI+6raM7ZWcwrfsmIjsgrAg6rKA7IKsPC90ZXh0Pjx0ZXh0IHg9IjQ5OSIgeT0iNzEiPuuPhOq1rCDsi6Ttlok8L3RleHQ+PHRleHQgeD0iNjE1IiB5PSI3MSI+6rKw6rO8PC90ZXh0Pjx0ZXh0IHg9IjM5OCIgeT0iMzQiPuqysOqzvOulvCDshLjshZjsl5Ag7LaU6rCA7ZWY6rOgIOuLpOyLnCDsmpTssq08L3RleHQ+PHRleHQgeD0iMTY1IiB5PSIxNjQiPuy1nOyihSDsnZHri7Ug6rKA7KadIMK3IOyiheujjDwvdGV4dD48dGV4dCB4PSI0MjYiIHk9IjE2NCI+6rGw7KCIIMK3IO2VnOuPhCDshozsp4Qgwrcg7Jik66WYIMK3IOy3qOyGjOuhnCDsooXro4w8L3RleHQ+PGcgZm9udC1zaXplPSIxMiIgZm9udC13ZWlnaHQ9IjQwMCI+PHRleHQgeD0iMjYzIiB5PSI1NyI+7JqU7LKtPC90ZXh0Pjx0ZXh0IHg9IjQzNSIgeT0iNTciPu2XiOyaqTwvdGV4dD48dGV4dCB4PSIxNDQiIHk9IjExMyI+7JmE66OMPC90ZXh0Pjx0ZXh0IHg9IjMxOSIgeT0iMTEzIj7rtojqsIA8L3RleHQ+PHRleHQgeD0iNTMyIiB5PSIxMTMiPuykkeuLqDwvdGV4dD48L2c+PC9nPjwvc3ZnPg==)

재판단에서 추가 호출이면 승인·예산으로 복귀한다. 최종 출력, 한도, 오류, 거절, 취소는 각각 종료 사유다.

### Dynamic Profiles

<div class="trace">

**단계 결정**→**프로필 선택**→**지시·도구 적용**→**단계 갱신**

</div>

설명에서 검토로 옮겨도 원격 전송 동의는 앱이 다시 검사한다. 독립 검토라면 세션도 분리한다.

### Swift 격리

<div class="trace">

**MainActor**→**요청 ID**→**예산 actor**→**도구 결과**→**MainActor**

</div>

비동기 대기 뒤 현재 요청 ID를 다시 확인한다. 취소한 이전 턴의 결과는 그리지 않는다.

### 모듈 의존성

<div class="trace">

**Presentation**→**Application**→**Domain**

</div>

소스 의존성 예시다. 외부 실행 구현도 앱 계약 쪽을 참조하고 시작점에서 조립한다. 런타임 호출은 반대로 흐를 수 있다.

### 9.5　Swift · 검산 요청과 호출 한도

Arguments가 후보 x 하나를 전달한다. call은 budget.claim()이 성공한 뒤에만 검산한다. 함수가 돌려주는 문자열은 세션에 전달되는 관찰값이다. 최종 설명은 이 결과를 받은 뒤 생성된다.　※ TutorLab 발췌 · iOS 및 macOS 27.0 이상 · import FoundationModels

``` swift
struct Verify: Tool {
    let name = "checkCandidate"
    let description = "2x+3=11의 정수 후보 하나를 검산합니다."
    let budget: CallBudget
    @Generable struct Arguments { var x: Int }
    func call(arguments: Arguments) async throws -> String {
        try await budget.claim()
        return Policy.correct(arguments.x) ? "양변이 같습니다." : "양변이 다릅니다."
    }
}
```

### 9.6　직접 확인하기

예산을 1회로 바꾸고 검산을 진행한다. 두 번째 후보에 관해 앱이 실제로 확인한 사실은 무엇인가?

모의 실험은 Atlas 교재의 시뮬레이터에서 진행하세요.

#### 도구를 두 번 호출하도록 제한하면 전체 턴도 두 번 만에 끝날까?

**해설과 확인 과제 보기**

도구 진입 횟수만 제한된다. 모델의 내부 라운드 수, 대기 기한, 바깥 재시도는 따로 관리한다.

<div class="aside note">

**직접 확인할 과제**\
실험실에서 예산을 1회로 두면 두 번째 후보는 미검증 상태다. 이를 ‘오답’으로 표시하면 안 된다. 2회로 늘려 마지막 응답까지 진행하고 사용 횟수와 대조한다.

</div>

#### TutorLab V3　도구와 실행 예산 관찰

x=3과 x=4를 차례로 대입하도록 요청한다. Transcript에서 도구 이름, 실제 인자와 결과, 마지막 응답을 찾는다. 호출이 없으면 그 사실을 남긴다.

완료 기준　검산은 각각 거짓과 참이다. 호출 한도 2회를 넘는 추가 진입은 거절돼야 한다. 한도는 CallBudget 단위 테스트로도 확인한다. Mac 단독 실행에서 checkCandidate(x: 3) → “양변이 다릅니다.” → 9와 11을 비교하는 응답을 관찰했다. 한 번의 성공은 반복 정확도를 보장하지 않는다.

### 9.7　핵심 정리와 연습 문제

모델이 검산을 요청하면 앱이 실행 가능 여부를 판단한다. 결과를 돌려받은 모델은 다시 요청하거나 답변을 마친다.

**적용 문제**　후보가 두 개이고 예산이 1회다. 두 번째 후보를 틀렸다고 기록할 수 있을까?

**해설**　호출 한도가 소진돼 두 번째 후보는 식에 넣어 보지 못했다. 오답으로 세면 검산 실패와 미실행이 섞인다.

<span id="chapter-10"></span>

## 10장　모델 커스터마이징과 파인튜닝

### 10.1　추가 학습이 필요한 오류

검산 결과가 맞아도 튜터가 매번 정답부터 말한다면 어떻게 바꿀까? 원하는 예시를 이용해 모델의 매개변수 일부 또는 전체를 추가로 학습하는 방법이 파인튜닝이다.

교재가 개정돼 답이 달라졌다면 색인을 갱신한다. 설명이 매번 정답부터 말한다면 지시와 예시를 먼저 고친다.

<figure>
<img src="figures/m10.svg" alt="튜닝 전에 바꿔 볼 두 가지" />
<figcaption>힌트가 정답을 노출하는 이유는 지시가 모호하거나 검색 결과에 답지가 섞였기 때문일 수 있다. 한 번에 둘을 고치면 어느 변경이 효과가 있었는지 알기 어렵다. 먼저 같은 문항으로 지시만 바꾸고 다음 실험에서 근거만 바꾼다.</figcaption>
</figure>

문제·학년·허용 힌트·금지할 정답 노출·교사 검수를 하나의 사례로 기록한다. 합성 문제라도 틀린 풀이가 있을 수 있다. 유사 문항을 한 묶음으로 분할해 평가 누수를 막고 기본 모델, 예시 프롬프트, 검색 추가 순서로 같은 테스트를 돌린다.

**먼저 생각해 보기**　정답을 숨기라고 했는데도 힌트에 답이 나옵니다. 추가 학습 전에 무엇을 비교할까요?

같은 문항에서 지시 하나만 바꾼 결과　한 번에 한 조건만 바꾸면 어느 변경이 도움이 됐는지 추적할 수 있습니다. 기존에 맞힌 문항도 함께 점검합니다.

### 10.2　정답을 먼저 말하는 이유는 무엇일까?

<div class="trace">

**기준선**→**데이터 분리**→**LoRA**→**회귀 평가**→**변환·배포**

</div>

가중치 사용 조건이 허용하는 자체 모델은 Mac이나 별도 GPU에서 LoRA로 변화량을 학습한다. QLoRA는 양자화된 기반 모델을 고정한다. 전면 재학습에 비해 훈련 변수는 줄지만 활성값과 작업 메모리는 든다. 기반 리비전과 맞춰 결합하고 양자화 전후의 정확도와 노출률을 따로 측정한다.

### 10.3　한 번에 한 조건을 바꿔 원인을 분리한다

<div class="scroll">

| 비교 실험 | 변경한 것              | 정답 노출 건수 |
|-----------|------------------------|----------------|
| 기준선    | 기존 지시와 기존 근거  | 20건 중 6건    |
| 실험 A    | 지시만 변경            | 20건 중 2건    |
| 실험 B    | 기준선에서 답지만 제외 | 20건 중 5건    |

</div>

이 가상 표에서 지시를 바꾸면 노출률이 30%에서 10%로 내려간다. 답지 제외 효과는 5%p다. 어느 문항에서 개선됐는지 확인하고 다른 문항 묶음으로 재현해 본다. 두 효과를 단순 합산하면 같은 문항의 개선을 두 번 셀 수 있다.

### 10.4　모델에 맞는 변경 방법 고르기

지시를 바꾼 실험에서 효과가 충분하지 않았다. 다음으로 직접 수정할 수 있는 모델이 무엇인지 확인한다. 앱에서 호출할 수 있는 모델이라도 학습용 가중치를 확보한 것은 아니다.

Apple 시스템 가중치를 임의로 교체하는 흐름은 전제하지 않는다. 27.2 SDK의 SystemLanguageModel.Adapter 선언은 26.4 deprecated, 27.0 obsoleted다. 과거 어댑터 키트를 27 배포 절차에 넣지 않는다. PCC는 입력과 도구를 조정하고, 외부 모델의 학습 가능성은 각 계약을 확인한다. Core AI 변환과 Core ML의 지원 모델 업데이트도 서로 다른 작업이다.

### 10.5　Swift · 문항별 결과 비교

CSV의 열은 문항 ID, 정답, 기존 답, 변경 후 답 순이다. 회귀 목록은 이전에 맞혔다가 틀린 문항을 보존한다. 정답 노출처럼 문장 판단이 필요한 지표는 따로 검수해 기록한다.　※ TutorLab 발췌 · iOS 및 macOS 27.0 이상 · import Foundation

``` swift
static func compare(_ csv: String) throws -> String {
    var seen = Set<String>(), base = 0, tuned = 0, regressions = [String]()
    for row in csv.split(whereSeparator: \.isNewline) {
        let v = row.split(separator: ",", omittingEmptySubsequences: false).map { $0.trimmingCharacters(in: .whitespaces) }
        guard v.count == 4, !v[0].isEmpty, seen.insert(v[0]).inserted,
              let expected = Int(v[1]), let a = Int(v[2]), let b = Int(v[3]) else { throw Input.invalid }
        if expected == a { base += 1 }
        if expected == b { tuned += 1 }
        if expected == a && b != a { regressions.append(v[0]) }
    }
    guard !seen.isEmpty else { throw Input.invalid }
    return "기본 \(base)/\(seen.count) · 튜닝 \(tuned)/\(seen.count) · 회귀 \(regressions.isEmpty ? "없음" : regressions.joined(separator: ", "))"
}
```

### 10.6　직접 확인하기

#### 정확도가 같아도 튜닝 모델을 재검토해야 하는 이유는?

**해설과 확인 과제 보기**

기존 정답이 오답이 된 문항과 새로 맞힌 문항이 상쇄될 수 있다. V9 예시의 회귀 ID를 확인한다.

<div class="aside note">

**직접 확인할 과제**\
예시 20문항 중 정답 노출이 6건에서 2건으로 줄었다면 노출률은 30%에서 10%로 내려갔다. 필요한 수준을 이미 충족했는지, 설명 품질도 유지됐는지 확인한 뒤 추가 학습 여부를 정한다.

</div>

#### TutorLab V9　튜닝 전후의 회귀 찾기

내장 합성 CSV를 그대로 실행한다. A의 마지막 예측을 4로 바꿔 다시 실행한다. 문항 ID를 중복 입력해 검증 오류를 본다.

완료 기준　첫 실행은 양쪽 모두 2/3이지만 A가 회귀한다. 수정 후 튜닝은 3/3이다. 수치는 실제 모델의 벤치마크가 아니다.

### 10.7　핵심 정리와 연습 문제

지시와 예시를 바꿔도 같은 문제가 남는지 확인한다. 변경 후에는 새로 맞힌 문항과 새로 틀린 문항을 따로 센다.

**적용 문제**　정답 노출이 줄었지만 설명도 짧아졌다. 추가 학습 전에 확인할 결과는 무엇일까?

**해설**　정답을 숨기면서 풀이에 필요한 단서까지 지웠을 수 있다. 같은 문항에서 근거와 다음 질문이 남았는지 비교한다.

<span id="chapter-11"></span>

## 11장　필기와 음성을 문제로 변환하기

### 11.1　학생이 입력한 식 복원하기

지금까지는 학생의 식이 정확히 입력됐다고 가정했다. 사진에서 글자를 읽어 문자열로 바꾸는 OCR을 거치면 원래 식의 어느 부분이 사라질 수 있을까?

사진 속 x²가 x2로 인식되면 모델은 다른 문제를 정확히 풀 수 있다. 수식 구조 확인은 풀이보다 먼저다.

<figure>
<img src="figures/m11.svg" alt="문자 위치 하나가 수식 전체를 바꾼다" />
<figcaption>OCR이 x, 2, 3을 모두 맞혀도 2가 x의 오른쪽 위에 있다는 관계를 잃으면 지수로 읽지 못한다. 분수선의 위아래 범위도 필요하다. 학생이 쓴 원본과 복원된 식을 같은 화면에 보여 줄 이유다.</figcaption>
</figure>

카메라나 사진에서 문제 영역을 자르고 방향을 맞춘다. Vision으로 후보와 위치를 얻고 PDF의 기존 텍스트가 있으면 대조한다. PencilKit 획은 순서와 좌표를 보존한다. 위첨자, 분수선과 근호는 좌표 관계로 복원하거나 전용 구조 인식기를 쓴다. 원본 옆에 재조판한 식을 놓고 학생이 확정하게 한다.

**먼저 생각해 보기**　사진에서 x와 2를 모두 읽었습니다. 학생이 쓴 식은 x²일 수도, 2x일 수도 있습니다. 무엇을 함께 보존할까요?

문자의 위치와 크기　같은 문자라도 배치에 따라 의미가 달라집니다. 위치가 불명확하면 풀이를 진행하기 전에 식을 확인받습니다.

### 11.2　글자를 맞히고도 식을 틀리는 이유

<div class="trace">

**사진·획·음성**→**인식 후보**→**구조 복원**→**학생 확인**→**풀이**

</div>

마이크 버퍼를 SpeechAnalyzer와 SpeechTranscriber에 전달하고 부분 전사는 화면에만 표시한다. 최종 전사부터 문제를 파싱한다. 발화가 끊기면 AVSpeechSynthesizer 출력을 멈추고 오디오 경로를 확인한다. STT → 모델 → TTS는 단계별 오류 추적이 쉽다. 음성 직접 입출력 모델은 별도의 오디오 지원과 지연 평가가 필요하다.

### 11.3　같은 2가 지수와 계수로 갈라지는 순간

<div class="scroll">

| 원본에서 본 위치    | 해석한 식 | x = 3일 때                    |
|---------------------|-----------|-------------------------------|
| 오른쪽 위 작은 2    | x²        | 9                             |
| 기준선 왼쪽의 2     | 2 × x     | 6                             |
| 위치 정보가 없는 x2 | 해석 보류 | 학생에게 식을 다시 보여 준다. |

</div>

원문과 후보 문자열을 비교하는 것만으로는 위첨자와 옆자리 문자를 구별하기 어렵다. 원본 영역, 문자 후보와 위치, 복원된 식, 대입 결과를 따로 남기면 인식·복원·풀이 중 무엇을 고쳐야 하는지 드러난다.

### 11.4　인식한 식을 복습 화면으로 연결하기

학생이 x²를 x2로 읽은 결과를 직접 고쳤다. 나중에 복습할 때도 고친 식과 당시 강의 구간이 함께 열려야 한다. 원본 인식 결과만 가지고 강의를 찾으면 잘못된 곳부터 다시 볼 수 있다.

강의가 연결되면 자막의 구간 ID로 재생 카드를 구성한다. App Entity로 단원을 표현하고 App Intent로 복습 시작을 노출할 수 있다. Siri에서 호출해도 접근 권한과 학생 선택을 앱에서 다시 검사한다. 시험 답지나 개인 기록은 검색 결과의 미리보기에 넣지 않는다.

### 생태계 전체

<div class="trace">

**학생 입력**→**앱 정책**→**세션과 도구**→**모델 실행**→**응답 검증**

</div>

학습 데이터는 검산과 교수 정책에도 쓰인다. 모델 호출 여부와 무관하게 답안 제출을 기록할 수 있다.

### 멀티모달 입력

<div class="trace">

**사진·필기**→**문자와 위치**→**수식 구조**→**학생 확인**

</div>

분수와 지수는 2차원 관계를 보존한다. 수정한 식을 원본 후보보다 우선한다.

### 음성 대화

<div class="trace">

**오디오 버퍼**→**부분 전사**→**확정 질문**→**설명 생성**→**합성 발화**

</div>

학생이 발화를 시작하면 합성 재생을 중단하고 새 질문의 ID로 바꾼다.

### 11.5　Swift · 글자 인식 결과 읽기

각 줄에서 첫 후보의 문자열만 꺼낸다. 따라서 이 결과만으로 위첨자의 원래 위치를 복원하기 어렵다. 수식 인식으로 확장할 때는 문자열로 줄이기 전에 관찰 객체와 영역을 보존한다.　※ TutorLab 발췌 · iOS 및 macOS 27.0 이상 · import Vision

``` swift
var request = RecognizeTextRequest()
request.recognitionLanguages = [Locale.Language(identifier: "ko-KR"), Locale.Language(identifier: "en-US")]
let lines = try await request.perform(on: data).compactMap { $0.topCandidates(1).first?.string }
output = lines.isEmpty ? "문자를 찾지 못했습니다." : lines.joined(separator: "\n")
```

### 11.6　직접 확인하기

#### 2분의 1을 ‘2/1’로 읽은 경우 무엇을 고칠까?

**해설과 확인 과제 보기**

녹음과 확정 전사, 수식 변환을 따로 대조한다. 전사가 맞다면 한국어 분수 어순을 처리하는 변환 규칙이 문제다.

<div class="aside note">

**직접 확인할 과제**\
x에 3을 대입해 지수와 곱셈 두 해석을 비교한다. 인식 단계의 오류라면 풀이 모델에 지시를 더하기 전에 영역을 다시 잡거나 학생에게 식을 수정받는다.

</div>

#### TutorLab V7　인식과 풀이 오류 분리

가상 문제를 종이에 쓰고 사진에서 선택한다. x², 음수 부호, 가로 분수가 들어간 세 장을 각각 인식해 원본과 비교한다.

완료 기준　일반 문자와 수식 구조의 오류 수를 따로 기록한다. 식을 수정하기 전에는 풀이에 자동 전달하지 않는다.

### 11.7　핵심 정리와 연습 문제

문자를 읽어 내는 일과 문자의 위치에서 수학적 의미를 복원하는 일은 다르다. 식이 모호하면 학생에게 먼저 확인한다.

**적용 문제**　x²와 2x를 구분하려면 글자 외에 어떤 단서를 남겨야 할까?

**해설**　위첨자 2와 왼쪽 계수 2의 차이는 위치에 있다. 글자 목록만으로는 원래 식을 복원할 수 없다.

<span id="chapter-12"></span>

## 12장　생성 결과를 화면에 표현하기

### 12.1　힌트 카드의 표시와 제출

학생이 식을 확인했다. 이제 힌트를 질문과 관련 개념으로 나눠 카드에 표시한다. 어떤 필드에 어떤 값을 넣을지 정한 약속을 스키마라고 한다.

첫 힌트가 도착했지만 선택지는 아직 둘뿐이다. 이 시점에 제출 버튼이 활성화되면 학생은 덜 만들어진 문제를 풀게 된다.

<figure>
<img src="figures/m12.svg" alt="생성 완료와 제출 가능을 나누기" />
<figcaption>부분 출력에는 아직 모든 선택지가 없다. 가운데 카드는 필드가 다 채워졌지만 3이 두 번 등장한다. 첫 번째와 두 번째 선택을 구별할 수 없으므로 정답 인덱스가 범위 안에 있어도 제출을 열면 안 된다.</figcaption>
</figure>

Card의 version, kind, id, payload를 정한다. 텍스트와 힌트는 점진적으로, 객관식은 모든 선택지와 정답 검증이 끝난 뒤 표시한다. 수식은 허용 문법, 그래프는 좌표 개수와 범위, 영상은 교재에 등록된 ID만 허용한다. 모르는 버전은 읽기 전용 설명으로 내린다.

**먼저 생각해 보기**　화면에 힌트 카드의 일부가 도착했지만 질문은 아직 비어 있습니다. 학생에게 제출을 허용할까요?

필수 값과 정답 노출 여부를 확인할 때까지 보류　중간 결과를 보여 주는 시점과 학생이 제출할 수 있는 시점은 다릅니다. 완성한 뒤에도 교육 목적을 점검합니다.

### 12.2　화면에 보이면 제출해도 될까?

<div class="trace">

**구조 생성**→**부분 미리보기**→**값 검증**→**SwiftUI**→**학생 이벤트**

</div>

@Generable의 부분 타입과 외부 제공자의 JSON을 각각 공통 화면 데이터로 변환한다. 디코딩 성공 뒤에도 선택지 중복, 정답 인덱스, 금지된 링크를 검사한다. 서버 주도 UI와 마찬가지로 실제 렌더러는 앱이 소유한다. 모델이 쓴 Swift나 스크립트를 실행하지 않는다.

### 12.3　필드가 모두 있어도 제출을 막아야 할 때

<div class="scroll">

| 받은 선택지 | 검사 결과 | 화면 행동 |
|----|----|----|
| 3, 아직 생성 중 | 필드 미완성 | 문제만 미리 보여 준다. |
| 3, 3, 4 | 중복된 선택지 | 제출을 잠그고 다시 구성한다. |
| 3, 4, 5 | 정답 인덱스 1, 대입 검산 통과 | 현재 문제의 카드라면 제출을 연다. |

</div>

정답 인덱스를 0부터 센다. 마지막 행의 1은 두 번째 선택지인 4를 가리키며 2 × 4 + 3 = 11을 만족한다. 문자열을 숫자로 바꾸는 경우 ‘4’와 ‘04’가 같은 선택지가 되는지도 검사한다.

### 12.4　생성 완료와 제출 가능을 나누기

학생이 다음 문제로 넘어간 뒤 이전 문제의 마지막 힌트가 도착했다. 응답을 어느 카드에 붙일지 결정하려면 화면 순서보다 어떤 질문에서 출발했는지가 중요하다.

요청 ID가 현재 턴과 같은 스냅샷만 MainActor에서 반영한다. 교재 그림, 단답형 입력, 함수 그래프, 숙련도 막대와 필기 캔버스는 미리 등록한 뷰가 그린다. 제출과 재생은 UI Event로 다시 앱 정책에 들어간다. 스트림 재생성이 같은 행동을 다시 실행하지 않게 한다.

### Guided Generation

<div class="trace">

**Swift 타입**→**생성 제약**→**부분값**→**완성값**→**의미 검증**

</div>

완성된 카드의 답안 인덱스나 정답 노출 여부는 앱이 확인한다.

### 생성 UI

<div class="trace">

**스키마**→**부분 상태**→**값 검증**→**카드 선택**→**이벤트**

</div>

미지원 버전은 텍스트로 축소한다. 사용자가 누른 이벤트만 영상 재생기로 전달한다.

### 12.5　Swift · 힌트 카드의 필드 선언

V2의 HintCard는 모델이 채울 질문 필드를 선언한다. 필드 설명이 있어도 정답을 노출할 수 있다. 표의 객관식 검증은 이 힌트 카드에서 한 단계 확장한 설계다.　※ TutorLab 발췌 · iOS 및 macOS 27.0 이상 · import FoundationModels

``` swift
@Generable
struct HintCard {
    @Guide(description: "학생이 다음 연산을 스스로 고를 수 있게 묻는 한국어 한 문장")
    var question: String
    var concept: String
}
```

### 12.6　직접 확인하기

#### 부분 데이터에서 화면이 깜빡인다면?

**해설과 확인 과제 보기**

배열 위치 대신 안정적인 카드 ID로 상태를 유지하고, 새 필드가 도착해도 이전 선택을 지우지 않는지 확인한다.

<div class="aside note">

**직접 확인할 과제**\
선택지 수, 중복, 정답 인덱스, 수학적 타당성 순으로 검사한다. 화면이 재생성되더라도 제출은 학생이 직접 누를 때만 발생해야 한다. V2의 힌트 카드에서 객관식으로 확장하는 예시다.

</div>

### 12.7　핵심 정리와 연습 문제

만드는 중인 카드도 화면에 보일 수 있다. 제출 전에는 필수 값과 정답 노출 여부를 확인하고 학생의 선택을 기다린다.

**적용 문제**　카드의 필수 필드가 모두 채워졌지만 학생이 정답을 볼 수 있다. 제출을 허용할까?

**해설**　필수 값 검사는 형식을 확인한다. 답을 숨기는 수업에서는 질문 안에 답이 들어 있는지도 따로 살핀다.

<span id="chapter-13"></span>

## 13장　학생의 이해도와 학습 방향 결정하기

### 13.1　한 번의 답에서 얻을 수 있는 정보

힌트를 본 뒤 학생이 답을 맞혔다. 실제로 관찰한 값은 이번 답의 정오다. 다음에도 혼자 풀 수 있을지는 여러 기록을 바탕으로 추정해야 한다.

학생이 2x + 3 = 11에 x = 7을 제출했다. 오답 하나로 이항 개념을 모른다고 단정할 수 없다.

<figure>
<img src="figures/m13.svg" alt="정답 한 번이 숙련 100%를 뜻하지 않는 이유" />
<figcaption>정답을 맞히는 경로를 둘로 나눈다. 이미 아는 경우는 0.4 × 0.9 = 0.36, 아직 모르지만 맞히는 경우는 0.6 × 0.2 = 0.12다. 정답을 관찰했을 때 아는 경우의 비율은 0.36 / 0.48 = 0.75다.</figcaption>
</figure>

검산기는 대입해 17과 11이 다르다고 판정한다. 교수 정책은 “양쪽에서 3을 빼면 무엇이 남을까?”를 묻는다. 다음 식을 확인하기 전에는 이항 오류와 나눗셈 오류를 모두 후보로 둔다. 모델은 질문의 표현을 다듬고 정답 판정은 규칙이 맡는다.

**먼저 생각해 보기**　같은 학생이 한 문항을 맞혔습니다. 힌트를 받았는지는 모릅니다. 이 답을 어떻게 기록할까요?

한 번의 관찰로 기록　검산 결과는 한 시도의 정오입니다. 숙련도는 여러 관찰과 가정에서 얻은 추정치입니다.

### 13.2　정답을 맞힌 학생이 모두 알고 있었을까?

<div class="trace">

**제출**→**검산**→**숙련 갱신**→**교수 정책**→**질문 생성**

</div>

예제 BKT에서 숙련 prior 0.4, 실수 0.1, 추측 0.2라 하자. 정답이면 숙련 상태일 사후확률은 0.36/(0.36+0.12) = 0.75다. 남은 미숙련 중 10%가 학습한다고 놓으면 0.775가 된다. 오답이면 0.04/(0.04+0.48)에서 출발한다. 이 값은 예제 가정이며 실제 학생의 성취 등급이 아니다.

### 13.3　75%가 어떻게 77.5%가 될까?

<div class="scroll">

| 관찰                   | 계산 과정            | 결과 |
|------------------------|----------------------|------|
| 알고 맞힐 몫           | 0.40 × 0.90          | 0.36 |
| 몰라도 맞힐 몫         | 0.60 × 0.20          | 0.12 |
| 맞힌 뒤 알고 있을 비율 | 0.36 ÷ (0.36 + 0.12) | 0.75 |

</div>

정답을 관찰한 직후에도 모를 가능성이 25% 남는다. 그중 이번 연습으로 10%가 새로 익힌다고 놓으면 0.25 × 0.10 = 0.025가 더해진다. 77.5%는 이 가정 아래의 추정치다. 개인의 실제 이해를 직접 측정한 값으로 해석할 수 없다.

### 13.4　같은 답안은 한 번만 반영하기

학생이 한 번 제출한 답안이 동기화 재시도로 두 번 도착했다고 하자. 두 번 풀었다고 계산하면 학생의 숙련도를 실제보다 높게 추정할 수 있다.

로컬 DB에는 학생별 대체 ID, 개념 ID, 문제 판본, 시도 ID, 정오, 힌트 수, 오류 후보와 시간만 목적에 맞게 저장한다. 제출과 갱신을 같은 트랜잭션에서 처리한다. 취약 선수 개념은 다시 꺼내 풀게 하고 이후 도움을 줄인다. 모델에는 이번 개념과 허용 힌트 수준만 전달한다.

### 학습 상태 갱신

<div class="trace">

**시도 ID**→**중복 확인**→**검산**→**숙련도**→**다음 힌트**

</div>

같은 ID라면 저장한 결과를 반환한다. 정오답과 상태 갱신을 함께 저장한다.

### 13.5　Swift · 답안으로 숙련도 갱신

known과 unknown은 관찰과 함께 일어날 두 경우의 몫이다. updated까지는 관찰을 반영하고 마지막 줄에서 학습으로 인한 변화를 더한다. 오답을 넣으면 각 분기에서 다른 확률을 사용한다.　※ TutorLab 발췌 · iOS 및 macOS 27.0 이상 · import Foundation

``` swift
static func posterior(_ prior: Double, correct: Bool) -> Double {
    let p = max(0, min(1, prior))
    let known = p * (correct ? 0.9 : 0.1)
    let unknown = (1-p) * (correct ? 0.2 : 0.8)
    let updated = known / (known + unknown)
    return updated + (1-updated)*0.1
}
```

### 13.6　직접 확인하기

#### 같은 답안을 재전송했더니 숙련도가 올랐다면?

**해설과 확인 과제 보기**

시도 ID에 고유 제약을 두고 새 기록이 삽입된 경우에만 갱신한다. 수정 제출과 네트워크 재전송은 서로 다른 사건이다.

<div class="aside note">

**직접 확인할 과제**\
V8을 초기화하고 4를 한 번 제출한다. 75%와 화면의 77.5% 사이의 2.5%p는 이번 학습에서 새로 익혔다고 가정한 몫이다. 같은 시도를 중복 기록하면 추정이 과도하게 올라갈 수 있다.

</div>

#### TutorLab V8　답안과 숙련도 연결

초기화 후 4를 한 번 제출한다. 다시 초기화한 뒤 7을 제출한다. 같은 정오답도 순서가 바뀌면 최종 추정치가 달라지는지 실험한다.

완료 기준　두 첫 제출의 결과는 각각 77.5%와 약 16.9%다. 이 수치는 고정된 가정으로 계산한 예시다.

### 13.7　핵심 정리와 연습 문제

검산으로 얻은 정오를 한 번의 관찰로 기록한다. 추정한 숙련도와 수업 목표를 함께 보고 다음 문제를 고른다.

**적용 문제**　오프라인에서 푼 한 문제를 두 번 동기화했다. 학습 기록을 몇 번 반영할까?

**해설**　동기화 요청 두 건이 같은 풀이를 가리킨다. 시도 ID로 중복을 걸러야 한 번의 관찰이 숙련도에 두 번 반영되지 않는다.

<span id="chapter-14"></span>

## 14장　AI 응답의 품질 평가하기

### 14.1　무엇을 좋은 설명으로 볼까?

튜터가 바뀐 뒤 학생에게 더 나은 힌트를 주는지 확인해 보자. 이전에는 통과했지만 새 버전에서 실패하는 경우를 회귀라고 한다.

새 프롬프트의 풀이가 읽기 좋아졌지만 정답을 먼저 알려 주는 비율이 올랐다. 두 결과를 한 점수로 평균하면 배포 판단이 어려워진다.

<figure>
<img src="figures/m14.svg" alt="평균 정확도가 가리는 실패" />
<figcaption>두 모델이 모두 세 문항 중 두 개를 맞혔다. 하지만 A는 새로 틀렸고 B는 새로 맞혔다. A가 학생에게 정답을 먼저 보여 주면 안 되는 필수 사례라면 평균이 같아도 그대로 배포하기 어렵다.</figcaption>
</figure>

같은 문항 ID에 정확한 해, 허용 근거 ID, 정답 공개 단계, 기대 도구와 인자를 붙인다. 약분·분수 어순·음수 부호·틀린 전제·후속 질문을 포함한다. 각 실행기는 같은 사례를 받고 모델 버전·샘플링 조건·응답·호출 순서·실행 상태를 반환한다. 미지원은 실패와 분리하되 지원 비율도 공개한다.

**먼저 생각해 보기**　모델 두 개가 모두 세 문제 중 두 개를 맞혔습니다. 성능이 그대로인지 어떻게 확인할까요?

문항 ID별로 새로 틀린 문제를 찾기　기존에 틀린 문제를 새로 맞히면서 다른 문제를 놓칠 수 있습니다. 같은 문항의 전후 결과를 나란히 놓습니다.

### 14.2　평균 점수가 그대로면 품질도 같을까?

<div class="trace">

**검수 문항**→**동일 입력**→**출력·행동**→**항목별 채점**→**회귀 ID**

</div>

Evaluations에서는 데이터셋과 생성 대상, 평가 지표를 정의하고 결과를 집계한다. Swift Testing은 결정적 규칙과 대역의 취소·오류 검증에 쓴다. 구조 통과율, 수학 정답률, 조기 노출률, 도구 인자 정확도, 불필요 호출 수를 각각 계산한다. 정답률은 채점 가능 문항 수와 전체 요청 수도 함께 적는다.

### 14.3　두 번의 2점이 서로 다른 의미를 갖는 이유

<div class="scroll">

| 문항 | 기존 → 변경 | 판정     |
|------|-------------|----------|
| A    | 정답 → 오답 | 회귀 1건 |
| B    | 오답 → 정답 | 개선 1건 |
| C    | 정답 → 정답 | 유지 1건 |

</div>

두 결과 모두 정확도는 2/3이다. 기존에 맞힌 두 문제 중 하나가 깨졌으므로 기존 성공 사례를 분모로 삼은 회귀율은 1/2이다. 전체 3문항 중 바뀐 정오 판정은 2건이다. 숫자를 비교할 때 어떤 집합을 분모로 삼았는지 함께 적는다.

### 14.4　평균 정확도가 가리는 실패

“4야”와 “4를 대입하면 8 + 3 = 11이 돼. 양쪽 값이 같은지 확인해 볼까?”는 계산 결과가 같다. 풀이를 요구한 문제인지 힌트만 허용한 문제인지에 따라 채점 기준도 달라져야 한다.

설명은 0점 오류, 1점 정답만, 2점 근거와 다음 질문으로 채점한다. 자동 심판과 교사의 불일치를 표본 검토한다. 개발 세트에서 한 번에 지시 한 항목만 바꾸고, 별도 보류 세트로 최종 확인한다. OS 업데이트 때는 같은 테스트를 다시 돌려 회귀 ID를 확인한다.

### 평가와 프로파일링

<div class="trace">

**고정 문항**→**모델별 실행**→**정오·호출 채점**→**시간·메모리**→**회귀 검토**

</div>

지원하지 않는 과제를 제외한 비율을 별도로 보고한다. 단일 평균이 개인정보나 정답 노출 실패를 덮지 않게 한다.

### 14.5　Swift · 새로 틀린 문항 추리기

seen으로 중복 ID를 거른다. expected == a와 b != a가 동시에 성립하면 기존 정답을 놓쳤으므로 ID를 남긴다. 노출 금지나 도구 인자 검사는 이 정수 비교와 별도 항목으로 관리한다.　※ TutorLab 발췌 · iOS 및 macOS 27.0 이상 · import Foundation

``` swift
static func compare(_ csv: String) throws -> String {
    var seen = Set<String>(), base = 0, tuned = 0, regressions = [String]()
    for row in csv.split(whereSeparator: \.isNewline) {
        let v = row.split(separator: ",", omittingEmptySubsequences: false).map { $0.trimmingCharacters(in: .whitespaces) }
        guard v.count == 4, !v[0].isEmpty, seen.insert(v[0]).inserted,
              let expected = Int(v[1]), let a = Int(v[2]), let b = Int(v[3]) else { throw Input.invalid }
        if expected == a { base += 1 }
        if expected == b { tuned += 1 }
        if expected == a && b != a { regressions.append(v[0]) }
    }
    guard !seen.isEmpty else { throw Input.invalid }
    return "기본 \(base)/\(seen.count) · 튜닝 \(tuned)/\(seen.count) · 회귀 \(regressions.isEmpty ? "없음" : regressions.joined(separator: ", "))"
}
```

### 14.6　직접 확인하기

#### 기존 90%가 새 빌드에서 95%가 됐다. 배포해도 될까?

**해설과 확인 과제 보기**

문항 구성·제외율과 신규 회귀를 확인한다. 정답 노출, 오프라인, 금지 도구 실행을 별도 기준으로 판단한다.

<div class="aside note">

**직접 확인할 과제**\
V9의 A 마지막 값을 3에서 4로 수정해 회귀 목록이 사라지는지 확인한다. 실제 비교에서는 정답 정확도와 정답 노출 여부를 서로 다른 열로 기록한다.

</div>

### 14.7　핵심 정리와 연습 문제

같은 문항을 같은 기준으로 채점한다. 평균 외에 새로 실패한 문항과 정답을 미리 알려 준 경우를 살펴본다.

**적용 문제**　100문항에서 새로 맞힌 문제가 8개, 새로 틀린 문제가 3개다. 어떤 수치를 함께 보고할까?

**해설**　8개를 얻고 3개를 잃어 100개 중 5개가 늘었다. 순증가만 보면 되찾아야 하는 세 문항을 놓친다.

<span id="chapter-15"></span>

## 15장　실기기 성능 측정과 최적화

### 15.1　어디서부터 어디까지 잴까?

설명의 품질을 확인했으니 학생이 답을 기다리는 시간을 재 보자. 요청을 보낸 순간, 첫 글자를 본 순간, 마지막 문장을 받은 순간을 각각 기록한다.

빠른 첫 응답 뒤에 앱이 뜨거워진다. 한 번의 실행 시간은 한 수업 동안의 경험을 설명하지 못한다.

<figure>
<img src="figures/m15.svg" alt="첫 응답이 느린 구간 찾기" />
<figcaption>첫 실행은 3초, 재실행은 2초가 걸렸다. 첫 글자가 나온 뒤의 시간은 둘 다 1.4초다. 총 시간의 차이 1초가 모두 첫 글자 이전에 있으므로 우선 모델 준비, 입력 길이와 대기 시간을 나눠 살펴본다.</figcaption>
</figure>

실습안은 기기·OS·모델·입력 길이를 고정하고 앱 재시작 3회와 연속 10회를 분리한다. 로드 시작, 특수화 완료, 요청, 첫 비어 있지 않은 텍스트, 종료를 signpost로 남긴다. 첫 텍스트와 첫 토큰은 다르다. 토큰 수를 모르면 초당 글자 수에 tokens/s라는 이름을 붙이지 않는다.

**먼저 생각해 보기**　학생이 “답이 뜨기까지 오래 걸려요”라고 합니다. 전체 응답 시간 외에 무엇을 잴까요?

요청부터 첫 글자까지 걸린 시간　처음 기다리는 시간과 출력이 이어지는 시간을 나눠야 학생이 느낀 지연이 어느 쪽인지 확인할 수 있습니다.

### 15.2　첫 글자가 늦는 것과 생성이 느린 것은 어떻게 구분할까?

<div class="trace">

**기기 조건**→**계측**→**반복 부하**→**퇴행 확인**→**배포 판단**

</div>

Instruments에서 Time Profiler, Allocations, Metal System Trace와 모델별 트랙을 대조한다. 메모리 그래프로 종료 뒤 남은 세션을 살핀다. 발열 상태·밝기·충전 여부를 맞추고 같은 길이의 수업에서 전력 추세를 비교한다. 저메모리 상황에서는 두 모델의 동시 상주를 피하고 생성 길이와 검색 후보를 줄인다.

### 15.3　사라진 1초는 어디에서 왔을까?

<div class="scroll">

| 실행 조건      | 요청부터 첫 표시 | 첫 표시부터 완료 |
|----------------|------------------|------------------|
| 첫 실행        | 1.6초            | 1.4초            |
| 반복 실행      | 0.6초            | 1.4초            |
| 두 실행의 차이 | 1.0초            | 0초              |

</div>

첫 표시까지의 차이는 확인했지만 로드가 원인이라고 단정할 수는 없다. 초기화, 입력 처리, 실행 대기를 구간별로 재고 같은 길이의 질문으로 반복한다. 길이가 다른 답변의 처리율을 비교할 때는 생성한 토큰 수도 기록한다.

### 15.4　성능을 기록할 때 남기지 않을 정보

첫 출력이 늦었던 수업을 다시 조사하려고 한다. 시간을 재는 데 학생 이름과 풀이 원문이 꼭 필요할까? 같은 조건의 예제 문항에 식별자를 붙이고 구간별 시간을 기록하는 방법부터 생각해 보자.

학생 원문은 로그에서 제외한다. 저장 목적·보유 기간·삭제 동선을 정하고 파일 보호와 Keychain을 용도에 맞춰 쓴다. 문서에 삽입된 지시를 신뢰하지 않는다. 모델 파일은 신뢰한 매니페스트와 무결성을 검증한 뒤 교체한다. 구버전 복구와 색인·캐시까지 포함한 학생 데이터 삭제를 검증한다.

### 15.5　Swift · 첫 텍스트 도착 시간 측정

first는 빈 문자열을 제외한 첫 스냅샷까지의 시간이다. 이 시점과 사람이 실제 화면을 본 시점에는 차이가 있을 수 있다. 기기에서 화면 반영 비용을 보려면 표시 시점도 별도로 기록한다.　※ TutorLab 발췌 · iOS 및 macOS 27.0 이상 · import FoundationModels

``` swift
let start = ContinuousClock.now
var first: Duration?
for try await snapshot in chat.streamResponse(to: input) {
    try Task.checkCancellation()
    if !snapshot.content.isEmpty && first == nil { first = start.duration(to: .now) }
    output = snapshot.content
}
```

### 15.6　직접 확인하기

#### OS 업데이트 직후만 응답 품질이 바뀌었다면?

**해설과 확인 과제 보기**

입력·도구·앱 버전을 고정하고 모델 변형, OS 빌드, 검색 판본별로 결과를 다시 수집한다. 원문 로그 없이 사례 ID로 비교한다.

<div class="aside note">

**직접 확인할 과제**\
V10에서 요청부터 첫 텍스트까지의 시간을 총 시간에서 빼 본다. 첫 텍스트가 여러 토큰을 포함할 수 있으므로 이 결과만으로 토큰당 속도를 계산하지 않는다.

</div>

#### TutorLab V10　수업 한 회의 성능 측정

질문을 짧게, 길게 바꿔 최초와 반복 요청을 비교한다. 네트워크를 끄고 기기 모델과 검색 경로를 다시 확인한다. 앱 전환과 취소도 반복한다.

완료 기준　첫 텍스트와 총 소요 시간, 실패 건수, 기기와 OS를 한 행에 남긴다. Instruments 피크 메모리와 발열 상태는 별도로 기록한다.

### 15.7　핵심 정리와 연습 문제

요청부터 첫 출력까지와 나머지 생성 시간을 나눠 잰다. 입력과 기기 조건을 함께 남겨야 다음 버전과 비교할 수 있다.

**적용 문제**　총 4초에서 3초로 줄었지만 첫 글자는 여전히 2초에 보인다. 어느 구간이 빨라졌을까?

**해설**　첫 글자 전까지는 두 번 모두 2초다. 그 뒤의 시간은 4 − 2 = 2초에서 3 − 2 = 1초로 줄었다.
