// JunyoungJung · 2026-12-16
import { introArticle, outline, toolPanel, bindBasics } from './reading-ui.js'
import hljs from './highlight-core.min.js'
import swift from './highlight-swift.min.js'
import { dialogs } from './dialogs.js'
import { data } from './book-data.js'
import { navigation, category } from './navigation.js'
import { scrollReader } from './scroll-reader.js'
import { icon } from './icons.js'
import { setupShelf, closeShelf, openOverlay, resizePanel } from './shelf.js'
import { trackPanel, showPosition, showProgress } from './shelf.js'

document.body.insertAdjacentHTML('beforeend', dialogs)
const {
  M,
  P,
  J,
  V,
  R,
  T,
  A,
  loopSVG,
  knowledge,
  parts,
  book,
  lessons,
  tests,
  guidance,
  termIDs,
  prompts,
  criteria,
  outcomes,
  explanations,
  incidentIDs,
  simulated,
  topics
} = data
const chapters = data.chapters.map((c, i) => ({ ...c, n: i + 1, m: M[c.id - 1], pages: [] }))
const byModule = (id) => chapters.find((c) => c.id === id)
const chapterName = (id) => {
  const c = byModule(id)
  return c.n + '장 · ' + c.title
}

hljs.registerLanguage('swift', swift)

function swiftCode(source) {
  const { value } = hljs.highlight(source, { language: 'swift', ignoreIllegals: true })
  return `<code class="language-swift">${value}</code>`
}
function codeBlock(label, code) {
  return `<div class="handbook-code"><div><span>${esc(label)}</span><button type="button" onclick="copy(this)">코드 복사</button></div><pre>${swiftCode(code)}</pre></div>`
}
function excerpt(v) {
  return codeBlock(`TutorLab　/　V${v.id} · ${v.file} ${v.line}행`, v.code)
}
const pages = data.sections.map(({ id: key, title, module, body, labId, concepts, foundation }, pos) => {
  const c = byModule(module)
  const p = { key, title, c, body, labId, concepts, foundation, pos, num: c ? c.n + '.' + (c.pages.length + 1) : '' }
  if (c) c.pages.push(p)
  return p
})
const pageIndex = new Map(pages.map((p) => [p.key, p]))
for (const c of chapters) pageIndex.set('m' + c.id, c.pages[0])
for (const alias of ['m4-s3', 'm4-s5']) pageIndex.set(alias, pageIndex.get('m4-s2'))

const sections = pages.filter((p) => p.c)
