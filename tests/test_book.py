"""JunyoungJung · 2026-12-16 · 실제 패키지와 핸드북 원고의 연결 검사."""
import re
from pathlib import Path
from unittest import TestCase

from atlas import build_site
from apple_native_ai.book import manuscript
from apple_native_ai.practice_excerpts import practice_excerpts

ROOT = Path(__file__).resolve().parents[1]


class HandbookTests(TestCase):
    @classmethod
    def setUpClass(cls):
        cls.data = manuscript(ROOT)

    def test_entry_point_and_assets(self):
        files = build_site(ROOT)
        self.assertTrue({"app.js", "book-data.js", "index.html", "shelf.js", "scroll-reader.js"} <= files.keys())
        for name, raw in files.items():
            self.assertFalse(name.startswith(("/", ".")))
            if name.endswith(".js"):
                for module in re.findall(r"^import .*? from './([\w.-]+.js)\?v=[0-9a-f]+'", raw.decode(), re.M):
                    self.assertIn(module, files)
        self.assertIn("Apple Native AI", files["index.html"].decode())
        self.assertNotIn("Tutor Atlas", files["index.html"].decode())

    def test_contents_and_legacy_ids(self):
        book = self.data
        self.assertEqual(len(book["parts"]), 5)
        self.assertEqual([c["id"] for c in book["chapters"]], [1, 2, 3, 6, 4, 5, *range(7, 16)])
        ids = [s["id"] for s in book["sections"]]
        self.assertEqual(ids[:2], ["intro", "m1-s1"])
        self.assertEqual(set(book["guides"]), {"how", "setup"})
        self.assertEqual(sum(bool(p["module"]) for p in book["sections"]), 108)
        self.assertEqual(len(ids), 109)
        self.assertIn("memory-1", ids)
        self.assertIn("m8-s6", ids)
        self.assertEqual(len(book["M"][3]["terms"][18]), 3)
        self.assertIn("KV Cache", book["M"][3]["terms"][18][0])
        self.assertEqual(sum("{{figure}}" in s["body"] for s in book["sections"]), 15)
        self.assertEqual(len(book["J"]), 15)

    def test_section_learning_links(self):
        book = self.data
        for item in book["sections"][1:]:
            module = book["M"][item["module"] - 1]
            self.assertIn("concepts", item)
            for i in item["concepts"]:
                self.assertTrue(module["examples"][i])
                self.assertEqual(len(module["paths"][i]), 3)
            self.assertTrue(book["topics"][item["foundation"]][1])
        by_key = {s["id"]: s for s in book["sections"]}
        self.assertNotEqual(by_key["m8-s2"]["concepts"], by_key["m8-s3"]["concepts"])
        self.assertIn("Reciprocal Rank Fusion (RRF)",
                      [book["M"][7]["terms"][i][0] for i in by_key["m8-s3"]["concepts"]])

    def test_concept_lessons(self):
        items = self.data["sections"][1:]
        by_key = {s["id"]: s for s in items}
        self.assertEqual(len({s["exercise"] for s in items}), len(items))
        for item in items:
            with self.subTest(section=item["id"]):
                self.assertNotRegex(item["title"], r"^(실습 ·|Swift ·|핵심 정리와 연습 문제|직접 확인하기)")
                self.assertNotIn("<h1>", item["body"])
                self.assertNotIn("{{", item["exercise"])
                self.assertRegex(item["exercise"], r"(?s)^<p>.+?</p>\s*<details><summary>해설 보기</summary><p>.+?</p></details>$")
                self.assertIn(item["related"], by_key)
                self.assertNotEqual(item["id"], item["related"])
        for chapter in self.data["chapters"]:
            self.assertEqual(by_key[chapter["workshop"]]["module"], chapter["id"])

    def test_foundation_lessons(self):
        self.assertEqual(len(self.data["topics"]), 12)
        for _, title, _, _, lesson, swift, practice in self.data["topics"]:
            with self.subTest(topic=title):
                self.assertIn("<h2>", lesson)
                self.assertNotIn("**", lesson + practice)
                self.assertNotIn("```", swift)
                self.assertIn("<h2>확인 문제</h2>", practice)
                self.assertRegex(practice, r"(?s)<details>\s*<summary>해설 보기</summary>\s*<p>.+?</p>\s*</details>")

    def test_source_and_labs(self):
        projects = self.data["P"]
        self.assertEqual(len(projects), 11)
        self.assertIn("static func search", projects[5]["code"])
        self.assertEqual(self.data["simulated"], [5, 8, 9])
        for i, topic in enumerate(self.data["M"]):
            self.assertEqual(len(topic["terms"]), len(topic["paths"]))
            self.assertEqual(len(topic["terms"]), len(topic["examples"]))
            self.assertTrue(set(topic["refs"]) <= self.data["R"].keys())
            self.assertTrue(all(0 <= j < 15 for j in self.data["incidentIDs"][i]))

    def test_changed_excerpt_is_rejected(self):
        with self.assertRaisesRegex(ValueError, "V5"):
            practice_excerpts(ROOT, [dict(self.data["P"][5], line=13)])

    def test_excerpts_stay_in_tutor_lab(self):
        with self.assertRaisesRegex(ValueError, "경로"):
            practice_excerpts(ROOT, [dict(self.data["P"][5], file="../Example/Run.swift")])
