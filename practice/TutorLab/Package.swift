// swift-tools-version: 6.0
// JunyoungJung · 2026-12-14
import PackageDescription
let package = Package(name: "TutorRules", platforms: [.macOS(.v14), .iOS(.v17)],
    products: [.library(name: "TutorRules", targets: ["TutorRules"])],
    targets: [.target(name: "TutorRules", path: "Core"),
              .testTarget(name: "RuleTests", dependencies: ["TutorRules"], path: "Tests")])
