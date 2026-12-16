"""JunyoungJung · 2026-12-16 · 확정된 교재와 실습 원본만 배포한다."""
from argparse import ArgumentParser
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED

from . import PROJECT_ROOT

PRACTICE = PROJECT_ROOT / "practice"
NAME = "Apple-Native-AI-Atlas"


def package(edition):
    output = edition / f"{NAME}.zip"
    if edition.is_relative_to(PROJECT_ROOT):
        raise ValueError("빌드 출력 폴더를 프로젝트 밖으로 지정하세요.")
    if output.is_symlink():
        raise ValueError("ZIP의 실제 저장 경로를 확인하세요.")
    with ZipFile(output, "w", compression=ZIP_DEFLATED) as archive:
        def add(path, relative):
            archive.write(path, f"{NAME}/{relative}")

        for name in (f"{NAME}.html", "Handbook.pdf", "Handbook.md"):
            add(edition / name, name)
        for i in range(1, 16):
            add(edition / f"figures/m{i}.svg", f"figures/m{i}.svg")
        add(PROJECT_ROOT / "Start.command", "Start.command")
        for name in ("Example/Run.swift", "Example/HintScore.mlmodel",
                     "TutorLab/App/TutorLab.swift", "TutorLab/Core/Rules.swift", "TutorLab/Package.swift",
                     "TutorLab/Tests/RulesTests.swift", "TutorLab/project.yml",
                     "TutorLab/TutorLab.xcodeproj/project.pbxproj",
                     "TutorLab/TutorLab.xcodeproj/project.xcworkspace/contents.xcworkspacedata",
                     "TutorLab/TutorLab.xcodeproj/xcshareddata/xcschemes/TutorLab_iOS.xcscheme"):
            add(PRACTICE / name, name)
        # 저장소와 ZIP에서 같은 안내문을 쓰되 교재와 실습의 상대 경로를 맞춘다.
        prefix = f"Distribution/{NAME}/"
        guide = (PRACTICE / "TutorLab/README.md").read_text().replace("../../" + prefix, "../")
        archive.writestr(f"{NAME}/TutorLab/README.md", guide)
        reader = (PROJECT_ROOT / "docs/reading.md").read_text().replace("../" + prefix, "")
        reader = reader.replace("](../Start.command)", "](Start.command)")
        reader = reader.replace("](../practice/TutorLab/README.md)", "](TutorLab/README.md)")
        archive.writestr(f"{NAME}/README.md", reader)
    return output


if __name__ == "__main__":
    parser = ArgumentParser(description=__doc__)
    parser.add_argument("edition", type=Path)
    print(package(parser.parse_args().edition.resolve()))
