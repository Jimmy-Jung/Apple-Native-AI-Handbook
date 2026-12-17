"""JunyoungJung · 2026-12-16 · Atlas CLI와 미리보기가 공유하는 교재 생성기."""
from base64 import b64encode
import json
import re
from html import escape
from pathlib import Path

from atlas import assemble_site
from markdown_it import MarkdownIt

from .practice_excerpts import practice_excerpts


def read(path):
    return re.sub(r"^<!--.*?-->\s*", "", path.read_text(encoding="utf-8")).strip()


def manuscript(root):
    content = root / "content"
    data = {}
    for source in ("textbook/index", "textbook/glossary", "exercises/questions",
                   "workshops/projects", "scenarios/search", "references/resources",
                   "foundations/topics"):
        values = json.loads(read(content / f"{source}.json"))
        data.update({k: v for k, v in values.items() if k not in ("author", "date")})

    def figure(key):
        return read(content / f"figures/{key}.svg")

    data["knowledge"] = [figure("map"), figure("compact")]
    data["loopSVG"] = figure("loop")
    chapters = data["chapters"]
    ids = {c["id"] for c in chapters}
    if len(ids) != len(chapters) or ids != set(range(1, len(data["M"]) + 1)):
        raise ValueError("목차의 모듈 ID가 중복되거나 누락되었습니다.")
    for i, module in enumerate(data["M"], 1):
        if module["id"] != i or not set(module["related"]) <= ids:
            raise ValueError(f"M{i} 개념 연결 확인")
        module["graphic"] = figure(f"m{i}")
    projects = practice_excerpts(root, data["P"])
    expected = list(range(len(projects)))
    if [v["id"] for v in projects] != expected or sorted(
        v for c in chapters for v in c["projects"]
    ) != expected:
        raise ValueError("실습 번호와 장 연결 확인")
    for key in ("prompts", "criteria", "lessons", "termIDs", "outcomes", "explanations", "incidentIDs"):
        if len(data[key]) != len(chapters):
            raise ValueError(f"{key} 장별 항목 수 확인")
    if len(data["J"]) != len(data["tests"]):
        raise ValueError("문제 해결 항목과 진단 질문 수 확인")

    # 저장소에서 검토한 원고에만 표, SVG, 실습용 HTML을 허용한다.
    md = MarkdownIt("commonmark", {"html": True}).enable("table")
    # 폴더는 독자가 보는 장 순서, 파일명은 저장 기록과 링크에서 쓰는 절 ID다.
    textbook = content / "textbook"
    folders = {c["id"]: f"chapter-{n:02d}" for n, c in enumerate(chapters, 1)}
    folders[0] = "00-intro"
    data["guides"] = {key: md.render(read(content / "guides" / f"{key}.md"))
                      for key in ("how", "setup")}
    remaining = set(textbook.rglob("*.md"))
    seen = set()
    for item in data["sections"]:
        key = item["id"]
        if not re.fullmatch(r"[a-z0-9-]+", key) or key in seen or item["module"] not in ids | {0}:
            raise ValueError(f"절 ID 또는 소속 장 확인 · {key}")
        if item["module"]:
            terms = data["M"][item["module"] - 1]["terms"]
            indices = item["concepts"]
            if (len(set(indices)) != len(indices) or len(indices) < 3
                    or not all(0 <= i < len(terms) for i in indices)
                    or not 0 <= item["foundation"] < len(data["topics"])):
                raise ValueError(f"절별 개념과 기초 주제 확인 · {key}")
        seen.add(key)
        path = textbook / folders[item["module"]] / f"{key}.md"
        if path not in remaining:
            raise ValueError(f"목차에 있는 원고가 없습니다 · {path.relative_to(content)}")
        remaining.remove(path)
        source = read(path)
        if not source or not item["title"].strip():
            raise ValueError(f"빈 절 · {key}")
        for name in ("Run.swift", "HintScore.mlmodel"):
            slot = f'href="../../../practice/Example/{name}"'
            if slot in source:
                encoded = b64encode((root / "practice" / "Example" / name).read_bytes()).decode()
                source = source.replace(slot, f'href="data:application/octet-stream;base64,{encoded}"')
        for token in re.findall(r"{{(.*?)}}", source):
            if token not in {"figure", "lab:lab", "lab:route", "lab:loop", *(f"swift:{i}" for i in expected)}:
                raise ValueError(f"{key} · 지원하지 않는 블록 {token}")
        # 기존 코드 블록 안의 빈 줄은 Markdown 문단으로 나누지 않는다.
        blocks = re.split(r"(<div class=\"handbook-code\">.*?</pre></div>)", source, flags=re.S)
        rendered = "".join(b if n % 2 else md.render(b) for n, b in enumerate(blocks))
        if not item["module"]:
            item["body"] = rendered
            continue
        # 웹에서는 문제 바로 옆에 실험을 열고, 인쇄판에서는 해설까지 펼친다.
        body, _, exercise = rendered.partition("<h2>직접 해 보기</h2>")
        if (body.count("<h2") < 2 or not exercise.startswith("\n<p>")
                or exercise.count("<summary>해설 보기</summary>") != 1
                or "<h2>" in exercise):
            raise ValueError(f"절별 설명과 직접 해 보기, 해설 확인 · {key}")
        if flow := item.get("flow"):
            if len(flow) != 3 or not all(flow):
                raise ValueError(f"사례의 세 단계 확인 · {key}")
            steps = "".join(f"<li>{escape(label)}</li>" for label in flow)
            diagram = f'<ol class="lesson-flow" aria-label="사례의 흐름">{steps}</ol>'
            body = body.replace("<h2", diagram + "\n<h2", 1)
        item["body"] = body
        item["exercise"] = exercise.strip()
    if remaining:
        extra = ", ".join(str(p.relative_to(content)) for p in sorted(remaining))
        raise ValueError(f"목차에 없는 원고입니다 · {extra}")
    for item in data["sections"][1:]:
        if item["related"] not in seen - {"intro", item["id"]}:
            raise ValueError(f"함께 읽기 대상 확인 · {item['id']}")
    groups = [s["module"] for s in data["sections"]]
    sequence = [mid for i, mid in enumerate(groups) if not i or mid != groups[i - 1]]
    if sequence != [0, *(c["id"] for c in chapters)] or groups.count(0) != 1 or data["sections"][0]["id"] != "intro":
        raise ValueError("도입과 장 순서 확인")
    for c in chapters:
        mid = c["id"]
        local_ids = {s["id"] for s in data["sections"] if s["module"] == mid}
        if c["workshop"] not in local_ids or not 1 <= c["part"] <= len(data["parts"]):
            raise ValueError(f"M{mid} · 실습 위치와 소속 부 확인")
    foundations = content / "foundations"
    remaining = set(foundations.glob("*.md"))
    for topic in data["topics"]:
        group, title, description, links, slug = topic
        path = foundations / f"{slug}.md"
        if not all(topic) or not set(links) <= ids or path not in remaining:
            raise ValueError(f"기초 지식 연결 확인 · {title}")
        remaining.remove(path)
        # 원고의 Swift 블록을 본문과 같은 복사 가능한 코드 상자로 표시한다.
        parts = re.split(r"^```swift\n(.+?)\n```$", read(path), flags=re.M | re.S)
        if len(parts) != 3 or not all(p.strip() for p in parts):
            raise ValueError(f"기초 지식 설명, Swift 예제와 풀이 확인 · {title}")
        before, swift, after = parts
        topic[4:] = [md.render(before), swift, md.render(after)]
    if remaining:
        raise ValueError(f"목차에 없는 기초 지식 원고 · {sorted(remaining)}")
    if ids != {mid for t in data["topics"] for mid in t[3]}:
        raise ValueError("기초 지식이 없는 장을 확인하세요.")
    return data


def build_site(root: Path) -> dict[str, bytes]:
    web = root / "src" / "web"
    try:
        data = manuscript(root)
    except (KeyError, IndexError, TypeError) as error:
        raise ValueError(f"교재 원고 구조 확인 · {error}") from error
    payload = json.dumps(data, ensure_ascii=False, separators=(",", ":"))
    files = {
        "book-data.js": f"export const data = {payload}\n",
        "highlight-swift.min.js": read(root / "vendor/highlight-swift.min.js"),
        "navigation.js": read(web / "navigation.js"),
        "learning.css": read(web / "learning.css"),
        "app.js": "\n".join(read(web / name) for name in
                            ("app.js", "experiments.js", "book.js", "study.js", "learning.js", "workspace.js", "reader.js")),
    }
    files["dialogs.js"] = "export const dialogs = " + json.dumps(read(web / "dialogs.html"), ensure_ascii=False) + "\n"
    return assemble_site(title="Apple Native AI", head=read(web / "head.html"), files=files)
