// JunyoungJung · 2026-12-14
// Run.swift와 HintScore.mlmodel이 있는 폴더에서 swift Run.swift
import Foundation
import CoreML

enum ScoreError: Error { case invalidInput, invalidOutput }

// signMatch는 이 문항에서 2x = 11 + 3으로 풀었을 때와 답이 같은지 나타낸다.
// priorCount는 직전 5회 중 확인된 부호 오류 수다.
func hintScore(model: MLModel, answer: Int, priorCount: Int) throws -> Double {
    guard (0...5).contains(priorCount) else { throw ScoreError.invalidInput }
    let features = try MLDictionaryFeatureProvider(dictionary: [
        "signMatch": MLFeatureValue(double: answer == 7 ? 1 : 0),
        "priorCount": MLFeatureValue(double: Double(priorCount))
    ])
    let output = try model.prediction(from: features)
    guard let value = output.featureValue(for: "score"),
          value.type == .double else { throw ScoreError.invalidOutput }
    return value.doubleValue
}

let source = URL(fileURLWithPath: "HintScore.mlmodel")
let compiled = try MLModel.compileModel(at: source)
defer { try? FileManager.default.removeItem(at: compiled) }
let model = try MLModel(contentsOf: compiled)
let keys = model.modelDescription.inputDescriptionsByName.keys.sorted()
print("입력", keys)
for (answer, prior) in [(7, 2), (7, 0), (5, 2), (7, 5)] {
    let score = try hintScore(model: model, answer: answer, priorCount: prior)
    let hint = score >= 0.65 ? "부호 확인" : "중간 식 요청"
    print("x = \(answer) · 이전 오류 \(prior)회 · \(String(format: "%.2f", score)) · \(hint)")
}
