// JunyoungJung · 2026-12-14
import Testing
@testable import TutorRules

@Test func equation() {
    #expect(Policy.correct(4))
    #expect(!Policy.correct(Int.max))
    #expect(!Policy.correct(-4))
}
@Test func noConsent() {
    #expect(Policy.route(needsCloud: true, consent: false, ready: true, local: true) == .local)
    #expect(Policy.route(needsCloud: true, consent: true, ready: false, local: false) == .manual)
    #expect(Policy.route(needsCloud: true, consent: true, ready: true, local: false) == .cloud)
}
@Test func evidence() {
    #expect(Lesson.search("인수분해 곱").first?.id == "p.32")
    #expect(Lesson.search("외계어").isEmpty)
    #expect(Lesson.search("").isEmpty)
}
@Test func mastery() {
    #expect(abs(Policy.posterior(0.4, correct: true) - 0.775) < 0.00001)
    #expect(Policy.posterior(0.4, correct: false) < 0.4)
}
@Test func cap() async throws {
    let gate = CallBudget(1)
    try await gate.claim()
    await #expect(throws: CallBudget.Exhausted.limit) { try await gate.claim() }
}
@Test func diff() throws {
    #expect(try Benchmark.compare("a,4,4,3\nb,2,1,2") == "기본 1/2 · 튜닝 1/2 · 회귀 a")
    #expect(throws: Benchmark.Input.invalid) { try Benchmark.compare("a,4,4,3\na,2,1,2") }
}
