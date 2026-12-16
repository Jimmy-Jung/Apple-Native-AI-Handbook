"""JunyoungJung · 2026-12-16 · TutorLab 소스와 교재의 발췌 범위를 대조한다."""
from hashlib import sha256
from textwrap import dedent


def practice_excerpts(root, projects):
    directory = (root / "practice" / "TutorLab").resolve()
    for project in projects:
        path = (directory / project["file"]).resolve()
        if path.suffix != ".swift" or not path.is_relative_to(directory):
            raise ValueError(f"실습 파일 경로 확인 · {path}")
        start = project["line"] - 1
        lines = path.read_text(encoding="utf-8").splitlines()
        excerpt = dedent("\n".join(lines[start:start + project["lines"]])).strip()
        if not excerpt or sha256(excerpt.encode()).hexdigest() != project["sha256"]:
            raise ValueError(f"V{project['id']} · {path.name} {start+1}행부터 발췌 범위와 해설을 다시 확인하세요.")
        project["code"] = excerpt
    return projects
