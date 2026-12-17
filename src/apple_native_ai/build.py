"""JunyoungJung · 2026-12-16 · Atlas 정적 교재와 선택한 배포 형식을 만든다."""
from argparse import ArgumentParser
from base64 import b64encode
from html import escape
from importlib.metadata import distribution
from pathlib import Path
import re
import subprocess

from atlas.cli import main as atlas_main

from . import PROJECT_ROOT
from .book import manuscript


def offline(site, output):
    """Atlas의 공통 모듈까지 묶어 file: 환경에서 모듈 요청을 없앤다."""
    source = (site / "index.html").read_text()
    script = subprocess.run(
        ["esbuild", "app.js", "--bundle", "--charset=utf8", "--format=iife"],
        cwd=site, check=True, capture_output=True, text=True,
    ).stdout
    source = re.sub(r'<link rel="stylesheet" href="([\w.-]+.css)[^"]*">',
                    lambda m: "<style>" + (site / m[1]).read_text() + "</style>", source)
    source = re.sub(r'<script type="module" src="app.js[^"]*"></script>', "", source)
    icon = "data:image/svg+xml;base64," + b64encode((site / "mark.svg").read_bytes()).decode()
    source = source.replace('"mark.svg"', f'"{icon}"')
    script = script.replace('"mark.svg"', f'"{icon}"').replace("</script", "<\\/script")
    package = distribution("atlas-book-engine")
    license_file = next(p for p in package.files if str(p).endswith("dist-info/licenses/LICENSE"))
    notice = ("<!-- Atlas · " + license_file.read_text() + " -->"
              "<!-- Highlight.js · " + (site / "highlight.LICENSE.md").read_text() + " -->")
    output.write_text(source.replace("</body>", notice + "<script>" + script + "</script></body>"))


def reader_edition(root, output):
    """동일한 목차와 원고로 인쇄용 HTML 및 편집용 Markdown을 구성한다."""
    data = manuscript(root)
    parts, chapters = data["parts"], data["chapters"]
    order = {c["id"]: i for i, c in enumerate(chapters, 1)}
    count = sum(bool(s["module"]) for s in data["sections"])
    edition = ['<h1>Apple Native AI Engineering Handbook</h1>',
               f'<p>JunyoungJung · 2026-12-17　/　{len(parts)}부 {len(chapters)}장 {count}절</p>']
    labels = {}
    for c in chapters:
        entries = [s for s in data["sections"] if s["module"] == c["id"]]
        for n, entry in enumerate(entries, 1):
            labels[entry["id"]] = f'{order[c["id"]]}.{n}　{entry["title"]}'
    for i, part in enumerate(parts, 1):
        edition.append(f"<h3>{i}부　{escape(part)}</h3>")
        for c in chapters:
            if c["part"] == i:
                edition.append(f'<a href="#chapter-{c["id"]}">{order[c["id"]]}장　{escape(c["title"])}</a><br>')

    def code(match):
        project = data["P"][int(match[1])]
        return (f'<p class="source">TutorLab V{project["id"]} · {escape(project["file"])} {project["line"]}행</p>'
                f'<pre><code class="language-swift">{escape(project["code"])}</code></pre>')

    previous = None
    for position, section in enumerate(data["sections"]):
        mid = section["module"]
        if not mid:
            intro = section["body"].replace("<h2>", "<h3>").replace("</h2>", "</h3>")
            edition.append(f'<section class="preface"><h2 id="intro">들어가며</h2>{intro}</section>')
            continue
        if mid != previous:
            previous = mid
            title = f'{order[mid]}장　{chapters[order[mid]-1]["title"]}'
            edition.append(f'<h2 id="chapter-{mid}">{escape(title)}</h2>')
        edition.append(f'<h3 id="{section["id"]}">{escape(labels[section["id"]])}</h3>')
        body = re.sub(r"<h2\b", "<h4", section["body"]).replace("</h2>", "</h4>")
        if "{{figure}}" in body:
            module = data["M"][mid - 1]
            name = f"figures/m{mid}.svg"
            (output / name).write_text(module["graphic"])
            body = body.replace("{{figure}}", f'<img src="{name}" alt="{escape(module["figureTitle"])}">')
        body = re.sub(r'<button[^>]*>(<img [^>]*>)</button>', r'\1', body)
        body = re.sub(r'<button[^>]*>.*?</button>', '', body, flags=re.S)
        body = re.sub(r'<a href="data:[^"]*" download="([^"]+)">.*?</a>', r'<code>Example/\1</code>', body)
        body = re.sub(r'{{lab:(\w+)}}', '<p>모의 실험은 Atlas 교재의 시뮬레이터에서 진행하세요.</p>', body)
        body = re.sub(r'{{swift:(\d+)}}', code, body.replace("<p>{{swift:", "{{swift:").replace("}}</p>", "}}"))
        answer = section["exercise"].replace("<summary>해설 보기</summary>", "<summary>해설</summary>")
        body += f'<section class="exercise"><h4>직접 해 보기</h4>{answer}</section>'
        body = re.sub(r"</?(?:details|summary)\b[^>]*>", lambda m: {
            "<summary>": "<p><b>", "</summary>": "</b></p>"
        }.get(m[0], ""), body)
        edition.append(body)
        if section["id"] == chapters[order[mid] - 1]["workshop"]:
            for index in chapters[order[mid] - 1]["projects"]:
                project = data["P"][index]
                edition.append(f'<h4>TutorLab V{index}　{escape(project["title"])}</h4>'
                               f'<p>{escape(project["steps"])}</p><p>완료 기준　{escape(project["done"])}</p>')
        if position == len(data["sections"]) - 1 or data["sections"][position + 1]["module"] != mid:
            edition.append(f'<p><b>장 적용 문제</b>　{escape(data["prompts"][mid-1])}</p>'
                           f'<p><b>해설</b>　{escape(data["explanations"][mid-1])}</p>')
        if target := section.get("related"):
            edition.append(f'<p class="source">함께 읽기　<a href="#{target}">{escape(labels[target])}</a></p>')
    edition.extend(['<h2 id="setup">실습 환경 준비</h2>', data["guides"]["setup"]])
    edition.append('<p><a href="https://jimmy-jung.github.io/Apple-Native-AI-Handbook/Apple-Native-AI-Atlas.zip">'
                   '실습 자료 ZIP 내려받기</a> · 압축을 풀면 Example과 TutorLab 폴더가 있다. '
                   '웹 모의 실험은 <a href="https://jimmy-jung.github.io/Apple-Native-AI-Handbook/">온라인 교재</a>에서 연다.</p>')
    # 장 순서가 바뀌어도 각 모듈의 참고 자료를 따라간다.
    references = {
        1: ("foundationmodels/detecting-available-apple-foundation-models", "Apple 모델별 지원 조건"),
        2: ("foundationmodels/languagemodelsession", "LanguageModelSession"),
        3: ("pcc", "Private Cloud Compute 접근 조건"),
        6: ("coreml", "Core ML"),
        4: ("mlx", "MLX 배열과 메모리"),
        5: ("repo", "Apple Core AI 모델과 Swift 패키지"),
        7: ("swiftlm", "MLX Swift LM"),
        8: ("rag", "검색 증강 생성 논문"),
        9: ("foundationmodels/tool", "Foundation Models의 Tool"),
        10: ("qlora", "QLoRA 논문"),
        11: ("speech", "Speech"),
        12: ("foundationmodels/generable", "Generable"),
        13: ("bkt", "지식 추적과 숙련도 추정 논문"),
        14: ("evaluations", "Evaluations"),
        15: ("metrickit", "MetricKit"),
    }
    edition.append('<h2>장별 참고 자료</h2><ol>')
    for chapter in chapters:
        key, label = references[chapter["id"]]
        edition.append(f'<li>{escape(chapter["title"])} · <a href="{escape(data["R"][key])}">{escape(label)}</a></li>')
    edition.append('</ol>')
    text = "\n".join(edition)
    css = (root / "src/web/print.css").read_text()
    (output / "print.html").write_text('<!doctype html><html lang="ko"><meta charset="utf-8">'
        '<link rel="icon" href="data:,"><title>Apple Native AI Engineering Handbook</title><meta name="author" content="JunyoungJung">'
        f'<style>{css}</style><body>{text}</body></html>')
    # GFM은 HTML 제목의 id를 보존하지 않으므로 목차용 앵커를 따로 둔다.
    text = re.sub(r'<(h[23]) id="([a-z0-9-]+)">', r'<a id="\2"></a><\1>', text)
    text = re.sub(r'<section class="(?:exercise|preface)">(.*?)</section>', r'\1', text, flags=re.S)
    text = re.sub(r'<ol class="lesson-flow"[^>]*>(.*?)</ol>',
                  lambda m: '<p><b>' + ' → '.join(re.findall(r'<li>(.*?)</li>', m[1])) + '</b></p>', text)
    subprocess.run(["pandoc", "-f", "html", "-t", "gfm", "--wrap=none", "-o", "Handbook.md"],
                   input=text, cwd=output, text=True, check=True)


def main():
    parser = ArgumentParser(description=__doc__)
    parser.add_argument("--output", required=True, type=Path)
    parser.add_argument("--offline", action="store_true", help="esbuild로 단일 HTML도 생성")
    parser.add_argument("--print-edition", action="store_true", help="Pandoc으로 인쇄·편집판도 생성")
    args = parser.parse_args()
    root = PROJECT_ROOT
    output = args.output.absolute()
    if root.is_relative_to(output.resolve()) or output.resolve().is_relative_to(root):
        parser.error("프로젝트 외부에 별도 출력 폴더를 지정하세요.")
    site = output / "site"
    if atlas_main(["build", str(root), "-o", str(site)]):
        raise SystemExit(1)
    if args.offline:
        offline(site, output / "Apple-Native-AI-Atlas.html")
    if args.print_edition:
        (output / "figures").mkdir(exist_ok=True)
        reader_edition(root, output)


if __name__ == "__main__":
    main()
