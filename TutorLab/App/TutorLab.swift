// JunyoungJung · 2026-12-14
import SwiftUI
import FoundationModels
import CoreAI
import Vision
import PhotosUI
import UniformTypeIdentifiers

@Generable
struct HintCard {
    @Guide(description: "학생이 다음 연산을 스스로 고를 수 있게 묻는 한국어 한 문장")
    var question: String
    var concept: String
}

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

@main struct TutorLabApp: App {
    var body: some Scene { WindowGroup { Lab() } }
}

struct Lab: View {
    let stages = ["모델 확인", "기기에서 대화", "구조화 힌트", "도구 호출", "PCC 경로 선택", "교재 검색", "Core AI 자산 로드", "사진에서 문자 인식", "숙련도 추정", "튜닝 전후 비교", "응답 시간 측정"]
    let samples = ["", "2x + 3 = 11을 풀려면 무엇부터 할까?", "2x + 3 = 11", "checkCandidate를 사용해 2x+3=11에 x=3을 대입한 결과를 설명해 줘.", "일차방정식에서 등식의 성질을 설명해 줘.", "인수분해", "", "", "4", "A,4,4,3\nB,7,6,7\nC,2,2,2", "이항을 한 문장으로 설명해 줘."]
    @State private var stage = 0
    @State private var input = ""
    @State private var output = ""
    @State private var session = LanguageModelSession(instructions: "한국어 수학 튜터다. 풀이를 한 단계씩 질문해라.")
    @State private var history = [String]()
    @State private var task: Task<Void, Never>?
    @State private var consent = false
    @State private var importing = false
    @State private var photo: PhotosPickerItem?
    @State private var mastery = 0.4
    @State private var network: PrivateCloudComputeLanguageModel?
    let local = SystemLanguageModel.default
    var body: some View {
        NavigationStack {
            Form {
                Section("실습 선택") {
                    Picker("단계", selection: $stage) {
                        ForEach(stages.indices, id: \.self) { i in Text("V\(i) · \(stages[i])").tag(i) }
                    }.disabled(task != nil)
                    Text("학습용 합성 데이터만 사용하세요. 대화와 숙련도는 이 창의 메모리에만 남습니다.").font(.caption)
                }
                Section {
                    if stage == 4 {
                        Toggle("이 질문만 Apple PCC로 전송 허용", isOn: $consent)
                        #if !PCC_ENABLED
                        Text("기본 빌드는 PCC 비활성 상태입니다. 로컬 경로를 시험합니다.").font(.caption)
                        #endif
                    }
                    if stage == 9 { Text("문항 ID, 정답, 기본 예측, 튜닝 예측 · 정수 CSV 예시") }
                    if stage == 8 { Text("2x + 3 = 11의 정수 해를 제출하세요.") }
                    if [1,2,3,4,5,8,9,10].contains(stage) {
                        TextField("입력", text: $input, axis: .vertical).lineLimit(1...9)
                    }
                    if stage == 7 {
                        PhotosPicker("문제 사진 선택", selection: $photo, matching: .images)
                        Text("결과에서 분수선과 지수의 위치를 원본과 대조하세요.")
                    } else if stage == 6 {
                        Button("신뢰하는 .aimodel 자산 열기") { importing = true }
                    } else {
                        Button(stage == 8 ? "답안 제출" : "실행") { start { try await run() } }
                            .disabled(stage != 0 && input.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty)
                    }
                    if stage == 1 || stage == 8 {
                        Button("초기화") {
                            session = LanguageModelSession(instructions: "한국어 수학 튜터다. 풀이를 한 단계씩 질문해라.")
                            history = []; mastery = 0.4; output = ""
                        }
                    }
                }.disabled(task != nil)
                if let task { Button("생성 취소", role: .destructive) { task.cancel() } }
                Section("결과 · V\(stage)") {
                    ForEach(history.indices, id: \.self) { i in
                        if stage == 1 { Text(history[i]).textSelection(.enabled) }
                    }
                    Text(output.isEmpty ? "입력 후 실행하거나 자료를 선택하세요." : output).textSelection(.enabled)
                }
            }.formStyle(.grouped).navigationTitle("Tutor Lab")
            .onChange(of: stage) { _, new in input = samples[new]; output = ""; consent = false; photo = nil }
            .onChange(of: photo, initial: false) { _, item in
                guard let item else { return }
                start {
                    guard let data = try await item.loadTransferable(type: Data.self) else { throw CocoaError(.fileReadCorruptFile) }
                    var request = RecognizeTextRequest()
                    request.recognitionLanguages = [Locale.Language(identifier: "ko-KR"), Locale.Language(identifier: "en-US")]
                    let lines = try await request.perform(on: data).compactMap { $0.topCandidates(1).first?.string }
                    output = lines.isEmpty ? "문자를 찾지 못했습니다." : lines.joined(separator: "\n")
                }
            }
            .fileImporter(isPresented: $importing, allowedContentTypes: [.data, .package, .folder]) { result in
                start {
                    let url = try result.get()
                    let scoped = url.startAccessingSecurityScopedResource()
                    defer { if scoped { url.stopAccessingSecurityScopedResource() } }
                    let clock = ContinuousClock.now
                    let model = try await AIModel(contentsOf: url)
                    withExtendedLifetime(model) { output = "로드 성공 · \(url.lastPathComponent) · \(clock.duration(to: .now))" }
                }
            }
        }.onDisappear { task?.cancel() }
    }
    func start(_ action: @escaping @MainActor () async throws -> Void) {
        guard task == nil else { return }
        output = "실행 중…"
        task = Task { @MainActor in
            defer { task = nil; consent = false }
            do { try await action(); try Task.checkCancellation() }
            catch { output = Task.isCancelled ? "취소됨" : "실행 오류 · \(error.localizedDescription)" }
        }
    }
    func run() async throws {
        switch stage {
        case 0:
            output = "상태 · \(local.availability)\n한국어 · \(local.supportsLocale(Locale(identifier: "ko-KR")))"
            if local.isAvailable { output += "\n모델 · \(local.variant)\n문맥 · \(local.contextSize) tokens" }
        case 4:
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
            guard local.isAvailable else { output = "규칙 힌트 · 등식 양쪽에 같은 연산을 해 보세요."; return }
            output = "기기 · " + (try await LanguageModelSession().respond(to: input)).content
        case 5:
            let hits = Lesson.search(input)
            output = hits.isEmpty ? "근거 없음 · 다른 검색어를 입력하세요." : hits.map { "[\($0.id)] \($0.text)" }.joined(separator: "\n")
        case 8:
            guard let x = Int(input) else { output = "정수만 입력하세요."; return }
            let ok = Policy.correct(x)
            mastery = Policy.posterior(mastery, correct: ok)
            output = (ok ? "정답" : "양변을 다시 확인하세요.") + " · 추정 숙련도 " + mastery.formatted(.percent.precision(.fractionLength(1)))
        case 9:
            do { output = try Benchmark.compare(input) }
            catch { output = "행마다 고유 ID와 정수 3개를 쉼표로 구분하세요." }
        default:
            guard local.isAvailable else { output = "모델을 사용할 수 없습니다. \(local.availability)"; return }
            if stage == 2 {
                let card = try await LanguageModelSession().respond(to: "정답을 쓰지 말고 첫 힌트를 만들어라. " + input, generating: HintCard.self).content
                output = "[\(card.concept)] " + card.question
            } else if stage == 3 {
                let toolSession = LanguageModelSession(tools: [Verify(budget: CallBudget(2))])
                let response = try await toolSession.respond(to: input)
                output = response.content + "\n\n" + String(describing: toolSession.transcript)
            } else {
                let chat = stage == 1 ? session : LanguageModelSession()
                let start = ContinuousClock.now
                var first: Duration?
                for try await snapshot in chat.streamResponse(to: input) {
                    try Task.checkCancellation()
                    if !snapshot.content.isEmpty && first == nil { first = start.duration(to: .now) }
                    output = snapshot.content
                }
                if stage == 1 {
                    history.append("나 · \(input)\n튜터 · \(output)")
                    input = ""; output = "Transcript 항목 \(chat.transcript.count)개"
                } else {
                    output += "\n첫 텍스트 · \(first.map { String(describing: $0) } ?? "없음")\n전체 · \(start.duration(to: .now))"
                }
            }
        }
    }
}
