// JunyoungJung · 2026-12-16 · 교재를 스크롤해도 읽음 상태는 직접 누른 절에서만 바뀐다.
const control = (id, name, label) =>
  `<button class="icon" id="${id}" aria-label="${label}" title="${label}">${icon(name, 19)}</button>`
const chapterRow = () => $('#toc-list .toc-chapter.current')
let observedChapter, toolTrigger, treeObserver, tocAnchor
function updateHere() {
  const nav = $('#toc-list')
  if (!nav?.clientHeight) return
  const row = nav.querySelector('[aria-current]')?.getBoundingClientRect()
  const rect = nav.getBoundingClientRect()
  $('#toc-here').hidden = !!row && row.bottom > rect.top && row.top < rect.bottom
}
function reveal() {
  const nav = $('#toc-list')
  const current = nav?.querySelector('[aria-current]')
  if (!current || !nav.clientHeight) return
  const top = nav.getBoundingClientRect().top
  const y = current.getBoundingClientRect().top - top
  if (y < 0 || y + current.offsetHeight > nav.clientHeight) {
    const start = current.closest('.toc-part').getBoundingClientRect().top - top
    nav.scrollTop +=
      y + current.offsetHeight - start < nav.clientHeight * 0.75 ? start - 12 : y - nav.clientHeight * 0.38
  }
  updateHere()
}
function locateChapter(c) {
  const nav = $('#toc-list')
  const row = nav?.querySelector('[data-chapter="' + (c?.n ?? 0) + '"]')
  if (!row || !nav.clientHeight || $('#toc-query').value.trim()) return
  const offset = row.getBoundingClientRect().top - nav.getBoundingClientRect().top
  if (offset >= 0 && offset + row.offsetHeight <= nav.clientHeight) return offset
}
function checkMark(p) {
  return state.read[p.key] ? icon('check', 15) + '<span class="sr-only">읽음</span>' : ''
}
function drawTree(anchor) {
  const nav = $('#toc-list'),
    q = $('#toc-query').value.trim().toLowerCase()
  const number = q.match(/^(\d+)\s*([부장])$/)
  function matches(p) {
    const c = p.c
    if (number) return (number[2] === '장' ? c?.n : c?.part) === Number(number[1])
    const values = [p.num, p.title]
    if (c) values.push(parts[c.part - 1], c.title, c.m.en, c.m.figureTitle, ...c.m.terms.map((t) => t[0]))
    return values.join(' ').toLowerCase().includes(q)
  }
  function sections(ps) {
    return `<div class="toc-sections">${ps.map((p) => `<a data-section="${p.key}" href="#${p.key}" ${p === activePage ? 'aria-current="page"' : ''}><small>${p.c ? p.num : '·'}</small><span>${p.title}</span><i>${checkMark(p)}</i></a>`).join('')}</div>`
  }
  const intro = pages.slice(0, 3).filter(matches)
  const lead = intro.length
    ? `<div class="toc-part"><a class="toc-heading-link ${!activePage.c ? 'current' : ''}" href="#intro">들어가며</a>${q || !activePage.c ? sections(intro) : ''}</div>`
    : ''
  nav.innerHTML =
    lead +
      parts
        .map((title, i) => {
          const group = chapters.filter((c) => c.part === i + 1)
          const rows = group
            .map((c) => {
              const active = c === activePage.c
              const ps = q ? c.pages.filter(matches) : active ? c.pages : []
              if (q && !ps.length) return ''
              return `<a class="toc-chapter${active ? ' current' : ''}" data-chapter="${c.n}" href="#m${c.id}"><small>${c.n}장</small><span>${c.title}</span></a>${ps.length ? sections(ps) : ''}`
            })
            .join('')
          if (!rows) return ''
          return `<div class="toc-part"><a class="toc-heading-link${activePage.c?.part === i + 1 ? ' current' : ''}" href="#m${group[0].id}"><small>${i + 1}부</small><span>${title}</span></a>${rows}</div>`
        })
        .join('') || '<p>일치하는 절이 없습니다.</p>'
  if (anchor != null && chapterRow())
    nav.scrollTop += chapterRow().getBoundingClientRect().top - nav.getBoundingClientRect().top - anchor
  else nav.scrollTop = 0
  observedChapter = activePage.c
  if (!q) reveal()
  updateHere()
}
function updateCount() {
  const value = count(pages)
  showProgress('#book-count', value, `${pages.length}절 중 ${value}절 읽음`)
}
function rebuildNav() {
  if (!activePage) return
  const p = activePage
  showPosition(p.num, p.title)
  document.title = p.num + ' ' + p.title + ' · Apple Native AI'
  $('#book-star').setAttribute('aria-pressed', !!state.bookmarks[p.key])
  if (!$('#toc-list').children.length || observedChapter !== p.c) drawTree(tocAnchor ?? locateChapter(p.c))
  else {
    $('#toc-list [aria-current]')?.removeAttribute('aria-current')
    $('[data-section="' + p.key + '"]')?.setAttribute('aria-current', 'page')
    if (!$('#toc-query').value.trim()) reveal()
    updateHere()
  }
  tocAnchor = undefined
  updateCount()
}
function updateRead(p, value) {
  mark(p, value)
  const button = main.querySelector('[data-key="' + p.key + '"] .read-toggle')
  button.setAttribute('aria-pressed', value)
  button.innerHTML = icon('check', 17) + (value ? '읽음 표시 취소' : '읽음으로 표시')
  const marker = $('[data-section="' + p.key + '"] i')
  if (marker) marker.innerHTML = checkMark(p)
  updateCount()
  if ($('#end')) $('#end').innerHTML = finish()
}
function focusLabel() {
  const focused = document.body.classList.contains('focused')
  const btn = $('#focus-book')
  btn.setAttribute('aria-pressed', focused)
  btn.title = focused ? '집중 읽기 종료' : '집중 읽기'
  btn.setAttribute('aria-label', btn.title)
  btn.innerHTML = icon(focused ? 'close' : 'fit', 19)
}
function openTools(trigger = $('#open-tools')) {
  toolTrigger = trigger
  pager.preserve(() => {
    document.body.classList.remove('focused')
    if (narrow()) openOverlay(tools, $('#open-tools'), trigger)
    else {
      document.body.classList.add('tools-pinned')
      $('#open-tools').setAttribute('aria-expanded', 'true')
    }
    focusLabel()
  })
  $('#close-tools').focus({ preventScroll: true })
}
function editMemo() {
  toolTab = 'memo'
  panel()
  openTools()
  const editor = tools.querySelector('textarea')
  editor.focus({ preventScroll: true })
  editor.setSelectionRange(editor.value.length, editor.value.length)
}
function openBasics(first) {
  const dialog = document.createElement('dialog')
  dialog.className = 'book-basics'
  dialog.innerHTML = `<header class="row spread"><b>기초 지식</b><button class="icon" aria-label="닫기">${icon('close', 21)}</button></header><div class="basics-content"></div>`
  const content = dialog.lastElementChild,
    close = dialog.querySelector('button')
  function show(link) {
    dialog.setAttribute('aria-label', link.textContent.trim())
    content.innerHTML = supplement(link.hash.slice(1))
    content.scrollTop = 0
  }
  close.onclick = () => dialog.close()
  content.onclick = (e) => {
    const next = e.target.closest('a[href^="#foundation"]')
    if (!next || e.metaKey || e.ctrlKey || e.altKey || e.shiftKey) return
    e.preventDefault()
    e.stopPropagation()
    show(next)
    close.focus()
  }
  dialog.onkeydown = (e) => {
    e.stopPropagation()
    cycleTab(e, dialog)
  }
  dialog.onclose = () => dialog.remove()
  document.body.append(dialog)
  show(first)
  dialog.showModal()
}
function panel() {
  const p = activePage,
    c = p.c
  const tabs = [
    ['sim', 'lab', '실험'],
    ['basics', 'book', '기초 지식'],
    ['words', 'blocks', '관련 개념'],
    ['memo', 'pen', '메모']
  ]
  const basics = topics.map((t, i) => [t, i]).filter(([t]) => !c || t[3].includes(c.id))
  const related = (c?.m.related || [1, 6, 8, 9])
    .map((id) => {
      const other = byModule(id)
      return `<details><summary>${other.title}</summary><p>${outcomes[id - 1]}</p>${link(other.pages[0].key, other.pages[0].num + '절 읽기 ' + icon('arrow', 15), 'textlink')}</details>`
    })
    .join('')
  const content = {
    sim: c
      ? `${(toolTab === 'sim' && panelLab(c)) || `<p>${outcomes[c.id - 1]}</p>`}<div class="lab-links">${experimentsFor(c)}</div>`
      : link('learn', '첫 수업 시작하기', 'btn'),
    basics: `<nav class="basics-list"><b>기초 주제</b>${basics.map(([t, i]) => link('foundation-' + i, t[1] + icon('chev', 16), '')).join('')}${link('foundations', '기초 지식맵 전체 보기' + icon('chev', 16), '')}</nav>`,
    words:
      '<b>관련 개념</b>' + related + link(c ? 'm' + c.id + '-s7' : 'book', '개념 사전에서 보기', 'textlink'),
    memo: `<textarea id="note-${p.key}" aria-label="이 절의 메모" data-note="${p.key}" placeholder="읽다가 떠오른 생각을 적어 보세요.">${esc(state.notes[p.key] || '')}</textarea><p role="status">이 브라우저에 자동 저장됩니다.</p>`
  }
  tools.innerHTML = `<header class="row spread"><b>학습 도구</b>${control('close-tools', 'close', '학습 도구 접기')}</header>
 <div class="book-tabs">${tabs.map(([id, name, label]) => `<button data-tab="${id}" aria-pressed="${id === toolTab}">${icon(name, 15)}${label}</button>`).join('')}</div>
 <div class="tool-body">${toolTab === 'memo' || toolTab === 'sim' ? `<div class="small-label">${p.num} ${c ? '· ' + esc(c.m.en) : ''}</div>` : ''}<h3>${p.title}</h3>${content[toolTab]}</div>`
  calculate(tools.querySelector('[data-model]'))
  for (const experiment of tools.querySelectorAll('[data-live]')) updateExperiment(experiment)
  tools.querySelectorAll('.basics-list a').forEach((link) => {
    link.setAttribute('aria-haspopup', 'dialog')
    link.onclick = (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey || e.shiftKey) return
      e.preventDefault()
      e.stopPropagation()
      openBasics(link)
    }
  })
  $('#close-tools').onclick = () => {
    if (document.body.classList.contains('tools-open')) return closeShelf()
    pager.preserve(() => document.body.classList.remove('tools-pinned'))
    $('#open-tools').setAttribute('aria-expanded', 'false')
    const trigger = toolTrigger?.isConnected ? toolTrigger : $('#open-tools')
    trigger.focus({ preventScroll: true })
  }
  tools.querySelectorAll('[data-tab]').forEach(
    (button) =>
      (button.onclick = () => {
        toolTab = button.dataset.tab
        panel()
        tools.querySelector('[aria-pressed=true]').focus({ preventScroll: true })
      })
  )
}
function header(p) {
  treeObserver?.disconnect()
  const body = document.body.classList
  body.toggle('book-mode', !!p)
  body.toggle('has-shelf', !!p)
  controls.innerHTML = `<button class="icon" data-action="search" aria-label="통합 검색">${icon('search', 19)}</button>`
  if (!p) {
    toolTab = null
    body.remove('focused', 'large-type', 'tools-pinned')
    tools.replaceChildren()
    $('#shelf').replaceChildren()
    controls.insertAdjacentHTML(
      'beforeend',
      `<button data-help class="icon mobile-help" aria-label="사용 방법">${icon('help', 19)}</button>`
    )
    $('[data-action=search]').onclick = find
    return
  }
  controls.insertAdjacentHTML(
    'beforeend',
    `<button class="icon" id="type-size" aria-label="큰 글자">가<span>+</span></button>${control('book-star', 'save', '북마크') + control('focus-book', 'fit', '집중 읽기') + control('open-tools', 'blocks', '학습 도구 열기')}`
  )
  $('[data-action=search]').onclick = find
  const nav = setupShelf({
    label: '교재',
    reveal,
    search: control('toc-search', 'search', '목차 검색'),
    query:
      '<input hidden type="search" id="toc-query" aria-label="교재 목차 검색" placeholder="부, 장, 절, 용어, 그림 제목 검색">',
    footer: `<div class="row spread"><b id="book-count"></b><button class="textlink" id="toc-here" hidden>현재 절</button></div><progress id="book-progress" max="${pages.length}" aria-label="교재 진도"></progress>`
  })
  nav.onscroll = updateHere
  treeObserver = new ResizeObserver(updateHere)
  treeObserver.observe(nav)
  const input = $('#toc-query')
  input.oninput = () => drawTree()
  $('#toc-search').onclick = () => {
    input.hidden = !input.hidden
    if (input.hidden) {
      input.value = ''
      drawTree()
    } else input.focus()
  }
  $('#toc-here').onclick = () => {
    input.value = ''
    drawTree()
    nav.querySelector('[aria-current]')?.focus({ preventScroll: true })
  }
  const size = $('#type-size')
  function font() {
    body.toggle('large-type', state.size >= 20)
    size.setAttribute('aria-pressed', state.size >= 20)
  }
  font()
  size.onclick = () =>
    pager.preserve(() => {
      state.size = state.size >= 20 ? 17 : 20
      font()
      save()
    })
  $('#book-star').onclick = () => {
    const id = activePage.key
    if (state.bookmarks[id]) delete state.bookmarks[id]
    else state.bookmarks[id] = true
    $('#book-star').setAttribute('aria-pressed', !!state.bookmarks[id])
    save()
  }
  focusLabel()
  $('#focus-book').onclick = () =>
    pager.preserve(() => {
      body.toggle('focused')
      focusLabel()
      reveal()
    })
  trackPanel(tools, $('#open-tools'))
  $('#open-tools').onclick = () => openTools()
}
