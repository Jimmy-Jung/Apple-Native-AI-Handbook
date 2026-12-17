// JunyoungJung · 2026-12-16
const main = $('#main'),
  tools = $('#book-tools'),
  controls = $('#page-controls')
let activePage = null,
  pager = null,
  requestedJump = false,
  toolTab = null
const readingTop = () => $('#bar').offsetHeight
const narrow = () => matchMedia('(max-width:1119px)').matches
const compact = () => matchMedia('(max-width:900px)').matches
main.tabIndex = -1
$('#bar').after($('#warning'))
history.scrollRestoration = 'manual'

function bodyHTML(p) {
  return p.body
    .replace(/<p>({{swift:\d+}})<\/p>/g, '$1')
    .replace('{{figure}}', () => p.c.m.graphic)
    .replace(/{{swift:(\d+)}}/g, (_, v) => excerpt(P[v]))
    .replace(/{{lab:(\w+)}}/g, (_, key) => lab(key, true))
}
function remember() {
  if (!activePage?.c || !pager) return
  state.offsets[activePage.key] = Math.round(pager.offset())
  state.last = activePage.key
  save()
}
function createLeaf(p) {
  if (!p.c) {
    const first = sections[0]
    const intro = introArticle({
      id: p.key, title: p.title, caption: 'Apple Native AI · 수학 튜터 만들기',
      html: '<div class="lessonText">' + p.body + '</div>',
      next: '#' + first.key, nextTitle: first.num + ' ' + first.title
    })
    intro.classList.add('leaf')
    intro.dataset.key = p.key
    intro.tabIndex = -1
    return intro
  }
  const holder = document.createElement('template')
  holder.innerHTML = lesson(p)
  const leaf = holder.content.firstElementChild
  for (const pre of leaf.querySelectorAll('pre[data-language="swift"]')) {
    pre.innerHTML = swiftCode(pre.textContent)
  }
  if (p.c) explainTerms(p.c, [leaf.querySelector('.lessonText')])
  if (p === pages.at(-1)) leaf.insertAdjacentHTML('beforeend', '<footer id="end">' + finish() + '</footer>')
  for (const element of leaf.querySelectorAll('[data-live]')) updateExperiment(element)
  return leaf
}
function openPage(p, key) {
  activePage = p
  if (p.c) state.last = p.key
  mastery = 0.4
  toolTab ??= p.action || p.labId || (p.c && (p === p.c.pages[0] || p.key === p.c.workshop)) ? 'sim' : 'words'
  panel()
  rebuildNav()
  pager = scrollReader({
    root: main,
    sections: pages,
    start: p.pos,
    top: readingTop,
    create: createLeaf,
    offset: requestedJump ? 0 : Number(state.offsets[p.key]) || 0,
    leave(node) {
      if (node.querySelector('[data-sim="8"]')) mastery = 0.4
    },
    change(next) {
      activePage = next
      history.replaceState(null, '', '#' + next.key)
      $('#workspace-pages .continue').href = '#' + next.key
      $('#workspace-rail a').href = '#' + next.key
      // 위쪽에 추가된 절의 계산 결과가 펼쳐져도 현재 절의 위치를 고정한다.
      const current = main.querySelector('[data-key="' + next.key + '"]')
      const top = current.getBoundingClientRect().top
      if ($('#params') && !$('#est').children.length) calc()
      if ($('#budget') && !$('#trace').children.length) advance(0)
      if ($('#goal') && !$('#suggest').children.length) choose()
      scrollBy(0, current.getBoundingClientRect().top - top)
      remember()
      rebuildNav()
      panel()
    }
  })
  initLab()
  const leaf = main.querySelector(`[data-key="${p.key}"]`)
  const target = key.endsWith('-s9')
    ? leaf.querySelector('.memo')
    : leaf.querySelector('[data-anchor="' + CSS.escape(key) + '"]')
  if (target) {
    if (target.matches('details')) target.open = true
    if (key === 'citation-check' || target.matches('.trouble')) target.querySelector('details').open = true
    scrollBy(0, target.getBoundingClientRect().top - readingTop() - 12)
  } else pager.jump(requestedJump ? 0 : Number(state.offsets[p.key]) || 0)
  leaf.focus({ preventScroll: true })
  remember()
}
function render() {
  closeShelf()
  $('.book-basics')?.close()
  if (pager) {
    remember()
    pager.stop()
    pager = null
  }
  activePage = null
  let key = location.hash.slice(1) || resume()?.key || 'intro'
  if (key.startsWith('book/')) key = key.slice(5)
  const wantsMemo = key.endsWith('/memo')
  if (wantsMemo) key = key.slice(0, -5)
  if (wantsMemo && ['intro', 'how', 'setup'].includes(key)) key = 'notes'
  const target =
    key === 'citation-check'
      ? byModule(8)
      : /^try-v\d+$/.test(key)
        ? exerciseFor(+key.slice(5))
        : /^fix-m\d+$/.test(key)
          ? byModule(+key.slice(5))
          : null
  const p = target
    ? pageIndex.get(target.workshop)
    : pageIndex.get(key.replace(/-toc$/, '').replace(/-s9$/, '-review'))
  navigation(p ? 'intro' : category(key), p ? p.key : key, p?.key || resume()?.key || 'intro')
  if (p) tocAnchor = locateChapter(p.c)
  header(p)

  if (p) {
    openPage(p, key)
    if (wantsMemo && p.c) editMemo()
  } else {
    const last = resume()
    main.innerHTML =
      (last && key !== 'home'
        ? link(last.key, '← 이어서 읽기　' + last.num + ' ' + last.title, 'return')
        : '') + (supplement(key) ?? reference(key))
    initLab()
    calculate(main.querySelector('[data-model]'))
    main.focus({ preventScroll: true })
    const anchor = document.getElementById(key)
    if (anchor && main.contains(anchor)) anchor.scrollIntoView()
    else scrollTo(0, 0)
    document.title = (main.querySelector('h1')?.textContent || '차례') + ' · Apple Native AI'
  }
  requestedJump = false
  if (p && key.endsWith('-toc') && compact()) $('#toc-toggle').click()
}

$('#toc-veil').onclick = closeShelf
addEventListener('resize', () => {
  if (!activePage) return
  resizePanel($('#shelf'), $('#toc-toggle'), compact())
  resizePanel(tools, $('#open-tools'), narrow())
})
addEventListener('pagehide', remember)
addEventListener('hashchange', render)
let saveTimer
addEventListener(
  'scroll',
  () => {
    if (!activePage) return
    clearTimeout(saveTimer)
    saveTimer = setTimeout(remember, 150)
  },
  { passive: true }
)
document.addEventListener('input', (e) => {
  const id = e.target.dataset.note
  if (!id) return
  state.notes[id] = e.target.value
  save()
  document.querySelectorAll('[data-note="' + id + '"]').forEach((el) => {
    if (el !== e.target) el.value = e.target.value
    const status = el.id === 'memo' ? $('#saved') : el.nextElementSibling
    status.textContent = persist ? '브라우저에 저장됨' : '현재 창에서만 유지'
  })
})
document.addEventListener('click', (e) => {
  const practice = e.target.closest('.book-practice')
  if (practice) {
    pager.activate(practice.closest('.leaf'))
    toolTab = 'sim'
    panel()
    openTools(practice)
    tools.querySelector('[data-tab=sim]').focus({ preventScroll: true })
    return
  }
  if (e.target.closest('[data-help]')) {
    $('#meaning').innerHTML =
      `<div class="row spread"><h2>교재 사용법</h2><button class="icon" aria-label="닫기" onclick="this.closest('dialog').close()">${icon('close')}</button></div>${data.guides.how}<div class="row wrap">${link('setup', '실습 환경 준비') + link('intro', '들어가며')}</div><div class="row wrap">${link('home', '전체 차례') + link('table', '기술 비교') + link('swift', 'Swift 예제')}</div>`
    $('#meaning').showModal()
    return
  }
  const button = e.target.closest('.read-toggle')
  if (button) {
    const p = pageIndex.get(button.closest('.leaf').dataset.key)
    updateRead(p, !state.read[p.key])
    return
  }
  const id = e.target.dataset.complete
  if (id) {
    state.done[id] = !state.done[id]
    save()
    e.target.textContent = state.done[id] ? '✓ 학습 완료 · 되돌리기' : '학습 완료 표시'
  }
  const a = e.target.closest('a')
  if (!a || !a.getAttribute('href')?.startsWith('#') || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
  remember()
  requestedJump = !a.matches('.return,.continue')
  document.querySelectorAll('dialog[open]').forEach((d) => d.close())
  if (a.getAttribute('href') === location.hash) {
    e.preventDefault()
    if (a.matches('.word') && a.closest('.entry')) {
      a.closest('.entry').scrollIntoView()
      requestedJump = false
    } else render()
  }
})
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeShelf()
})
Object.assign(window, {
  copy,
  fullFigure,
  calc,
  advance,
  loop,
  choose,
  exportNotes,
  restore,
  filterIssues
})
render()
