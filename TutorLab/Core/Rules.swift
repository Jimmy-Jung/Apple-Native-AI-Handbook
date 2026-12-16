// JunyoungJung · 2026-12-14
import Foundation

struct Lesson: Sendable, Equatable {
    let id: String
    let text: String
    static let book = [
        Lesson(id: "p.12", text: "일차방정식 등식의 양변에서 같은 수를 빼도 등식은 유지된다. 이항할 때 부호를 확인한다."),
        Lesson(id: "p.19", text: "분배법칙 괄호 밖의 수는 괄호 안의 각 항에 곱한다. 2(x+3)은 2x+6이다."),
        Lesson(id: "p.32", text: "이차방정식 인수분해 두 수의 합과 곱을 살핀다. 곱이 0이면 한 인수가 0이다.")
    ]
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
}

enum Route: String { case local = "기기", cloud = "PCC", manual = "규칙 힌트" }
struct Policy {
    static func route(needsCloud: Bool, consent: Bool, ready: Bool, local: Bool) -> Route {
        if needsCloud && consent && ready { return .cloud }
        return local ? .local : .manual
    }
    // 2x + 3 = 11. 범위를 먼저 제한해 외부 입력의 정수 오버플로를 피한다.
    static func correct(_ x: Int) -> Bool { (-1000...1000).contains(x) && 2*x + 3 == 11 }

    // 교육용 예제의 고정 확률. 실사용 전 데이터로 추정해야 한다.
    static func posterior(_ prior: Double, correct: Bool) -> Double {
        let p = max(0, min(1, prior))
        let known = p * (correct ? 0.9 : 0.1)
        let unknown = (1-p) * (correct ? 0.2 : 0.8)
        let updated = known / (known + unknown)
        return updated + (1-updated)*0.1
    }
}

actor CallBudget {
    private var left: Int
    init(_ count: Int) { left = count }
    func claim() throws {
        try Task.checkCancellation()
        guard left > 0 else { throw Exhausted.limit }
        left -= 1
    }
    enum Exhausted: Error { case limit }
}

struct Benchmark {
    // 각 줄은 문항 ID, 정답, 기본 모델 예측, 튜닝 모델 예측이다.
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
    enum Input: Error { case invalid }
}
