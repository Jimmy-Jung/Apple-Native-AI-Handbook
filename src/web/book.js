// JunyoungJung · 2026-12-16
const $ = (q) => document.querySelector(q),
  esc = (t) =>
    String(t)
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;'),
  pad = (n) => String(n).padStart(2, '0')
const paths = {
  home: 'M3 10 12 3l9 7v11h-6v-7H9v7H3Z',
  map: 'M4 6h5v5H4zM15 3h5v5h-5zM14 16h5v5h-5zM9 8l6-2M7 11l7 7',
  book: 'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
  code: 'm7 7-5 5 5 5m10-10 5 5-5 5M14 4l-4 16',
  lab: 'M9 3h6m-5 0v7L4 20q0 1 1 1h14q1 0 1-1l-6-10V3M8 14h8',
  fix: 'M20 11a8 8 0 1 1-8-8 8 8 0 0 1 8 8ZM12 7v5m0 3v.1m5 2 5 5',
  table: 'M3 4h18v16H3zM3 10h18M9 10v10M3 15h18',
  play: 'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM10 8l6 4-6 4Z',
  notes: 'M4 4h11v3M4 4v17h16v-7M10 16l1-4 8-8 3 3-8 8Z',
  search: 'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0ZM15 15l6 6',
  arrow: 'M4 12h15m-6-6 6 6-6 6',
  menu: 'M3 6h18M3 12h18M3 18h18',
  way: 'M4 20V4m0 1q4-2 8 0t8 0v9q-4 2-8 0t-8 0',
  layers: 'M2 7 12 2l10 5-10 5ZM2 12l10 5 10-5M2 17l10 5 10-5'
}
const ico = (k, n = 18) =>
  `<svg width="${n}" height="${n}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[k]}"/></svg>`
const link = (id, title, kind = 'btn') => `<a class="${kind}" href="#${id}">${title}</a>`,
  out = (url, title) => `<a target="_blank" rel="noopener" href="${esc(url)}">${esc(title)} ↗</a>`
const refs = (keys) => `<div class="refs">${keys.map((k) => out(R[k], k)).join('')}</div>`
const list = (id, k, t, sub = '') =>
  `<a class="list" href="#${id}"><span class="mono">${k}</span><div class="mid"><strong>${done(id)}${t}</strong>${sub ? '<small>' + sub + '</small>' : ''}</div><span class="arrow">${ico('arrow')}</span></a>`
const flow = (a) => '<div class="flow">' + a.map((x) => '<span>' + x + '</span>').join('<b>→</b>') + '</div>'
const ml = (ids) => ids.map((n) => link('m' + n, chapterName(n), 'pill')).join(' '),
  pl = (ids) => ids.map((n) => link('v' + n, 'V' + n + ' · ' + P[n].title, 'pill')).join(' ')
const table = (cols, rows) =>
  `<div class="scroll"><table><thead><tr>${cols.map((x) => '<th>' + x + '</th>').join('')}</tr></thead><tbody>${rows.map((row) => '<tr>' + row.map((x) => '<td>' + x + '</td>').join('') + '</tr>').join('')}</tbody></table></div>`
const heading = (l, t, s) => `<div class="label">${l}</div><h1>${t}</h1><p class="intro">${s}</p>`
const part = (t, k, y) => `<div class="line homeTitle"><h2>${t}</h2>${link(k, y + ' →', 'link')}</div>`
function art() {
  let d = '',
    grid = ''
  const point = (i, j) => {
    let x = i / 60,
      y = j / 44,
      h =
        110 * Math.exp(-((x - 0.49) ** 2 * 21 + (y - 0.52) ** 2 * 8)) +
        75 * Math.exp(-((x - 0.74) ** 2 * 50 + (y - 0.36) ** 2 * 16)) +
        42 * Math.sin(x * 8 - y * 2) * Math.sin(Math.PI * y) * Math.sin(Math.PI * x)
    return [(70 + 365 * x + 146 * y).toFixed(1), (164 - 83 * x + 182 * y - h).toFixed(1)]
  }
  for (let j = 0; j <= 44; j++) {
    const pts = Array.from({ length: 61 }, (_, i) => point(i, j)).join(' ')
    d += `<polyline points="${pts}" fill="none" stroke="url(#s)" stroke-width="${j % 5 ? 1 : 1.65}"/>`
    for (let i = 0; i <= 60; i += 2) {
      let [x, y] = point(i, j)
      if (j < 44) grid += `M${x} ${y}L${point(i, j + 1).join(' ')}`
      if (j % 6 == 2 && i % 8 == 2) d += `<circle cx="${x}" cy="${y}" r="1.9" fill="#5940e0"/>`
    }
  }
  return `<svg aria-hidden="true" class="art" viewBox="0 0 560 360" preserveAspectRatio="xMidYMid meet"><defs><linearGradient id="s"><stop stop-color="#87f2d6"/><stop offset=".45" stop-color="#65d9c8"/><stop offset="1" stop-color="#ccefe2"/></linearGradient><pattern id="dots" width="16" height="16" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r=".85" fill="#8e80dc" opacity=".42"/></pattern></defs><rect width="560" height="360" fill="url(#dots)"/><g stroke="#d2f1de" stroke-dasharray="4 4" fill="none"><path d="M69 164v44l146 167 368-90 M224 144V53h58M431 109V38h-58M320 225v80h78"/></g><path d="${grid}" fill="none" stroke="#97efdc" stroke-width=".75" opacity=".5"/>${d}<g fill="white" stroke="#83ddd1" stroke-width="3"><circle cx="224" cy="144" r="5"/><circle cx="431" cy="109" r="5"/><circle cx="320" cy="225" r="5"/></g></svg>`
}
function mapPage() {
  return (
    '<div class="mapWrap">' +
    heading('탐색', '지식맵', '그림에서 관심 있는 영역을 선택하거나 목차에서 절별 개념과 실습을 찾아보세요.') +
    '<a class="pill" href="#map/folders">부와 장으로 찾기</a>' +
    '<div class="wideMap">' +
    knowledge[0] +
    '</div><div class="compactMap">' +
    knowledge[1] +
    '</div>' +
    '<p class="small">↓ 요청과 도구 실행　 ↑ 결과와 응답　 ·　아래 네 가지는 선택 가능한 모델 경로입니다.</p>' +
    '<div class="box tint"><h3>한 문제로 지도 읽기</h3><p>학생이 “2x + 3 = 11에서 x = 3이 맞나요?”라고 물었습니다. 앱이 문제의 식을 확인하고 하네스가 허용한 검산 도구를 세션에 제공합니다. 모델이 검산을 요청하면 도구는 9와 11이 다르다고 돌려줍니다. 모델이 다음 힌트를 제안하면 앱이 정답 노출 여부를 확인한 뒤 표시합니다.</p>' +
    '<p>기기 모델과 PCC는 서로 다른 실행 경로입니다. 자체 모델과 외부 제공자를 세션에 연결하려면 호환되는 구현이 필요합니다. 앱에서 Core AI나 MLX를 직접 사용할 수도 있습니다.</p><div class="row">' +
    link('loop', '도구 호출 따라가기') +
    link('route', '모델 선택 실험') +
    '</div></div>' +
    '<h2>그림에서 더 알아보기</h2><div class="row">' +
    ml([4, 5, 7, 10, 13, 14, 15]) +
    '</div><h3>학습 순서</h3><div class="row">' +
    link('t6', '시간별 로드맵') +
    link('t1', '세 가지 설계 비교') +
    link('book', '개념 사전 열기') +
    link('v0', '첫 실습 열기') +
    '</div></div>'
  )
}

function fullFigure(n) {
  const dialog = $('#figureView'),
    m = M[n - 1]
  $('#large').innerHTML = m.graphic
  $('#figTitle').textContent = m.figureTitle
  dialog.showModal()
  $('#large').scrollLeft = 0
}
function guideLinks(m) {
  const row = (title, items) =>
    items ? '<h3>' + title + '</h3><div class="guideLinks">' + items + '</div>' : ''
  const videosFor = V.filter((v) => v.m === m.id || (!V.some((a) => a.m === m.id) && m.related.includes(v.m)))
  let docs = refs(m.refs)
  if (m.id === 6)
    docs +=
      '<div class="sources"><a href="https://developer.apple.com/documentation/coreml/mlmodel" target="_blank" rel="noopener">MLModel · 모델을 불러오고 예측하기</a><a href="https://developer.apple.com/documentation/coreml/mlmodeldescription" target="_blank" rel="noopener">MLModelDescription · 입출력 명세 읽기</a><a href="https://developer.apple.com/documentation/coreml/mlfeatureprovider" target="_blank" rel="noopener">MLFeatureProvider · 이름으로 입력과 출력 찾기</a><a href="https://developer.apple.com/documentation/coreml/mldictionaryfeatureprovider" target="_blank" rel="noopener">MLDictionaryFeatureProvider · 딕셔너리로 입력 만들기</a><a href="https://developer.apple.com/documentation/coreml/mlmodel/prediction(from:)" target="_blank" rel="noopener">prediction(from:) · 입력 한 건으로 예측하기</a></div>'
  return (
    row(
      'Swift 실습',
      m.p
        .map((n) => link('v' + n, 'V' + n + '　' + P[n].title, '') + '<small>' + esc(P[n].done) + '</small>')
        .join('')
    ) +
    row('연결된 개념', m.related.map((n) => link('m' + n, chapterName(n), '')).join('')) +
    row(
      '문제 해결',
      J.map((j, i) => (j.m.includes(m.id) ? link('j' + i, 'J' + pad(i + 1) + '　' + j.t, '') : '')).join('') ||
        link('fix', '증상별 문제 해결 목록', '')
    ) +
    row(
      'WWDC 세션',
      videosFor.map((v) => link('play-' + v.id, esc(v.t), '')).join('') || link('play', 'WWDC 시청 가이드', '')
    ) +
    row('공식 문서와 참고 자료', docs)
  )
}
async function copy(button) {
  const pre = button.closest('.handbook-code').querySelector('pre')
  try {
    await navigator.clipboard.writeText(pre.textContent)
    button.innerText = '복사 완료'
  } catch {
    const r = document.createRange()
    r.selectNodeContents(pre)
    getSelection().removeAllRanges()
    getSelection().addRange(r)
    button.innerText = '⌘C로 복사'
  }
}

function project(v) {
  return (
    link('code', '← 프로젝트', 'link') +
    heading('V' + v.id + ' / ' + v.en, v.title, v.dep) +
    flow(v.m.map((n) => byModule(n).n + '장').concat('V' + v.id)) +
    link('try-v' + v.id, '본문에서 실습하기', 'pill') +
    '<h2>실험 순서</h2><p>' +
    v.steps +
    '</p><div class="box tint"><strong>완료 기준</strong><p>' +
    v.done +
    '</p></div><h3>Swift 실습 코드</h3><small>Xcode 27.2</small>' +
    excerpt(v) +
    '<h3>확장 과제</h3><p>' +
    v.more +
    '</p><h3>관련 모듈</h3><div class="row">' +
    ml(v.m) +
    '</div>' +
    note('v' + v.id) +
    projectSteps(v) +
    '<hr>' +
    link('code', '실습 목록') +
    ' ' +
    link('notes', '노트 보기')
  )
}
function diagrams(rows) {
  return rows
    .map(
      (a) =>
        '<details><summary>' +
        pad(A.indexOf(a) + 1) +
        ' · ' +
        a.title +
        '</summary>' +
        (A.indexOf(a) === 7 ? loopSVG : flow(a.nodes)) +
        '<p>' +
        a.note +
        '</p>' +
        ml([a.m]) +
        '</details>'
    )
    .join('')
}
function videos(vs) {
  return vs
    .map(
      (v) =>
        `<details><summary><span class="label">WWDC${v.id.slice(2, 4)} · P${v.p}</span> &nbsp; ${esc(v.t)}</summary><div>${link('m' + v.m, chapterName(v.m), 'link')} · V${M[v.m - 1].p[0]}</div><div class="refs">${v.ch.map(([t, s]) => '<div>' + out(v.url + '?time=' + t, Math.floor(t / 60) + ':' + pad(t % 60) + '  ' + s) + '</div>').join('')}</div></details>`
    )
    .join('')
}
function exportNotes() {
  let a = document.createElement('a')
  a.href = URL.createObjectURL(new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' }))
  a.download = 'NativeAI-Notes.json'
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 1000)
}
const note = (k) =>
  `<h2>학습 기록</h2><label for="memo" class="small">처음 세운 가설, 확인한 결과, 바꿀 판단을 적으세요. 실제 학생 정보는 입력하지 마세요.</label><textarea id="memo" data-note="${k}">${esc(state.notes[k] || '')}</textarea><div class="line"><span class="hint" id="saved"></span><button class="btn ${done(k) ? 'on' : 'primary'}" data-complete="${k}">${done(k) ? '✓ 학습 완료 · 되돌리기' : '학습 완료 표시'}</button></div>`
const resourcesMenu = [
  ['book', '개념 사전'],
  ['table', '기술 비교표'],
  ['code', '실전 프로젝트'],
  ['fix', '문제 해결'],
  ['play', 'WWDC와 공식 문서'],
  ['map', '지식맵'],
  ['lab', '시뮬레이터']
]
const base = 'nativeai-handbook-1'
let state = { course: {}, levels: {}, done: {}, notes: {}, read: {}, bookmarks: {}, offsets: {}, applied: {} },
  persist = true
try {
  const saved = JSON.parse(localStorage.getItem(base))
  if (saved && typeof saved === 'object') {
    for (const key of ['course', 'levels', 'read', 'notes', 'done', 'offsets', 'applied', 'bookmarks']) {
      if (saved[key] && typeof saved[key] === 'object' && !Array.isArray(saved[key])) state[key] = saved[key]
    }
    if (pageIndex.get(saved.last)?.c) state.last = saved.last
    if ([16, 18, 20, 22].includes(saved.size)) state.size = saved.size
  }
} catch {
  persist = false
}
for (const c of chapters)
  if (state.done['m' + c.id]) {
    // 절별 기록이 없던 이전 버전의 장 완료만 이관한다.
    for (const p of c.pages) state.read[p.key] ??= true
    state.done['m' + c.id] = c.pages.every((p) => state.read[p.key])
  }
function save() {
  try {
    localStorage.setItem(base, JSON.stringify(state))
  } catch {
    persist = false
  }
  $('#warning').hidden = persist
}
const done = (k) => (state.done[k] || state.read[k] ? '✓ ' : '')
const count = (ps) => ps.filter((p) => state.read[p.key]).length
const resume = () => pageIndex.get(state.last)
function mark(p, value) {
  state.read[p.key] = value
  if (p.c) state.done['m' + p.c.id] = p.c.pages.every((x) => state.read[x.key])
  save()
}
function cover() {
  return `<div class="cover"><div class="eyebrow">SWIFT　 /　 2026.12</div><h1>Apple Native AI<br>Engineering Handbook</h1><p>Swift로 만드는 중학교 수학 AI 튜터</p>${art()}<small>JunyoungJung　·　5부 15장</small></div>
 ${homeRoutes()}
 <div class="directory"><h2>차례</h2>${link('intro', '들어가며', '')}${parts
   .map(
     (t, i) =>
       `<h3>제${i + 1}부　${t}</h3>${chapters
         .filter((c) => c.part === i + 1)
         .map((c) =>
           link(
             c.pages[0].key,
             `<span>${c.n}장</span><div>${c.title}<div class="small">${outcomes[c.id - 1]}${state.applied[c.id] ? '　✓ 적용 확인' : ''}</div></div><small>${count(c.pages)} / ${c.pages.length}</small>`,
             ''
           )
         )
         .join('')}`
   )
   .join('')}<h3>학습 자료</h3>${resourcesMenu.map(([id, t]) => link(id, t, '')).join('')}</div>`
}
const appliedCount = () => chapters.filter((c) => state.applied[c.id]).length
const exerciseFor = (v) => chapters.find((c) => c.projects.includes(v))
function quiz(c, transfer = false) {
  const [topic, scene, q, yes, no, why, wrong] = lessons[c.n - 1]
  const pass = transfer && state.applied[c.id]
  const title = transfer ? prompts[c.id - 1] : q
  const answers = transfer ? [criteria[c.id - 1], wrong] : [yes, no]
  const right = Number((c.n % 3 === 1) !== transfer)
  if (right) answers.reverse()
  const [name, description] = c.m.terms[termIDs[c.id - 1]]
  return `<div class="activity quiz" data-module="${c.id}" data-right="${right}" data-kind="${transfer ? 'apply' : 'predict'}">
 <div class="stamp">${transfer ? '다른 상황에 적용하기' : '먼저 생각해 보기'}<span>${pass ? '✓ 적용 확인' : topic}</span></div>
 ${
   transfer
     ? ''
     : `<p>${scene}</p>${c.id === 8 ? `<blockquote>실습 교재 32쪽　${book[2][1]}</blockquote>` : ''}
 <details><summary>개념 먼저 보기 · ${esc(name)}</summary>${esc(description)}<p class="small">예시　${esc(c.m.examples[termIDs[c.id - 1]])}</p></details>`
 }
 <h3>${title}</h3>
 ${answers.map((a, i) => `<button class="answer" aria-pressed="${!!pass && i === right}" data-answer="${i}"><span>${i + 1}</span>${esc(a)}</button>`).join('')}
 <div class="feedback" role="status" ${pass ? '' : 'hidden'}>${pass ? '맞습니다. ' + esc(explanations[c.id - 1]) : ''}</div></div>`
}
function answerQuestion(button) {
  const panel = button.closest('.quiz'),
    c = byModule(+panel.dataset.module)
  const ok = button.dataset.answer === panel.dataset.right,
    apply = panel.dataset.kind === 'apply'
  for (const b of panel.querySelectorAll('button.answer')) b.setAttribute('aria-pressed', String(b === button))
  const output = panel.querySelector('.feedback')
  output.hidden = false
  output.textContent =
    (ok ? '맞습니다. ' : '다시 생각해 보세요. ') + (apply ? explanations[c.id - 1] : lessons[c.n - 1][5])
  if (apply && ok) {
    state.applied[c.id] = true
    panel.querySelector('.stamp span').textContent = '✓ 적용 확인'
    save()
    rebuildNav()
    if ($('#end')) $('#end').innerHTML = finish()
  }
  revealFeedback(output)
}
function revealFeedback(el) {
  const r = el.getBoundingClientRect()
  if (r.bottom > innerHeight - 16) scrollBy(0, Math.min(r.bottom - innerHeight + 24, r.top - readingTop()))
}
function diagnosis(i, expanded = false) {
  const [question, a, , b] = tests[i]
  return `<details class="diagnosis" data-case="${i}" ${expanded ? 'open' : ''}><summary>${expanded ? '관찰한 결과 선택' : esc(J[i].t)}</summary>
 <h3>${question}</h3>${[a, b].map((text, k) => `<button class="answer" aria-pressed="false" data-branch="${k}"><span>${k + 1}</span>${text}</button>`).join('')}
 <div class="feedback" role="status" hidden></div></details>`
}
function diagnose(button) {
  const panel = button.closest('.diagnosis'),
    i = +panel.dataset.case,
    b = +button.dataset.branch
  for (const el of panel.querySelectorAll('.answer')) el.setAttribute('aria-pressed', String(el === button))
  const result = panel.querySelector('.feedback')
  const v = { 0: [5, 1], 1: [7, 8], 2: [1, 10], 11: [1, 1] }[i]?.[b] ?? J[i].p
  result.hidden = false
  const target =
    i === 9 && b === 1
      ? link('citation-check', '인용 검증 과제', '')
      : link('try-v' + v, '관련 실습 V' + v + ' · ' + P[v].title, '')
  result.innerHTML = `<strong>이렇게 확인하세요</strong><br>${esc(tests[i][2 + 2 * b])}<div class="row">${target}${ml(J[i].m)}</div>`
  revealFeedback(result)
}
function troubleshoot(c) {
  return `<div class="trouble" data-anchor="fix-m${c.id}"><div class="stamp">${ico('fix')} 예상과 다를 때</div>
 ${incidentIDs[c.id - 1].map((i) => diagnosis(i)).join('')}</div>`
}
function practice(v) {
  return `<details class="practice" ${simulated.includes(v.id) ? '' : `data-anchor="try-v${v.id}"`}>
 <summary>TutorLab V${v.id}　${v.title}</summary><small>${v.dep} · ${v.file} ${v.line}행</small>
 <p>${v.steps}</p><details><summary>Swift 코드와 대조하기</summary>${excerpt(v)}</details>
 <details><summary>완료 기준과 확장 과제</summary><p>${v.done}</p><p><b>확장 과제</b>　${v.more}</p></details>
 <div class="row">${link('v' + v.id, '실습 기록 열기', '')}${link('setup', '실행 환경 보기', '')}</div></details>`
}
function chapterExperiment(c) {
  const other = { 6: scoreExperiment, 7: tokenExperiment, 12: cardExperiment }
  return other[c.id]?.() || ''
}
function workshop(c) {
  return (
    chapterExperiment(c) +
    c.projects.map((v) => (simulated.includes(v) ? simulator(v) : '') + practice(P[v])).join('') +
    (c.id === 14 ? `<p>${link('try-v9', 'V9에서 문항별 회귀 직접 비교하기', 'pill')}</p>` : '')
  )
}
function homeRoutes() {
  const last = resume()
  return `<div class="routes">
 <a class="continue" href="#${last?.key || 'intro'}">${ico('book', 23)}<div><strong>${last ? '이어서 읽기' : '처음부터 읽기'}</strong><small>${last ? last.num + '　' + last.title : '한 문제로 시작하는 5부 15장'}</small></div>${ico('arrow')}</a>
 <a href="#code">${ico('lab', 23)}<div><strong>실습부터 시작</strong><small>TutorLab 실습 11개</small></div>${ico('arrow')}</a>
 <a href="#fix">${ico('fix', 23)}<div><strong>문제 해결</strong><small>증상 15개로 원인 찾기</small></div>${ico('arrow')}</a></div>
 <div class="quick"><b>모델 없이 실험하기</b>${['교재 검색', '답안 검산', '회귀 비교'].map((t, i) => link('try-v' + simulated[i], t, 'pill')).join('')}</div>`
}
function labDirectory() {
  const groups = [
    ['모델 없이 먼저 실험하기', simulated],
    ['첫 대화부터 성능 측정까지', [0, 1, 2, 3, 10]],
    ['별도 준비가 필요한 실습', [4, 6, 7]]
  ]
  return (
    heading(
      '학습',
      '실전 프로젝트',
      '실습을 선택하면 해당 장의 실습 위치로 이동한다. V5·V8·V9는 브라우저에서 예제 규칙을 시험할 수 있다.'
    ) +
    `<div class="row">${link('setup', 'TutorLab 실행 준비', 'pill')}${link('lab', '모의 실험실', 'pill')}</div>` +
    projectProgress() +
    groups
      .map(
        ([title, ids]) =>
          `<h2>${title}</h2>${ids
            .map((id) => {
              const v = P[id],
                c = exerciseFor(id)
              return list(
                'try-v' + id,
                'V' + id,
                v.title,
                c.n +
                  '장 · ' +
                  v.dep +
                  (id === 4
                    ? ' · 원격 실행 권한'
                    : id === 6
                      ? ' · .aimodel 파일'
                      : id === 7
                        ? ' · 예제 사진'
                        : '')
              )
            })
            .join('')}`
      )
      .join('')
  )
}
function issueDirectory() {
  return (
    heading(
      '탐색',
      '문제 해결',
      '증상을 선택한 뒤 직접 관찰한 결과에 따라 다음 확인 방법을 찾는다.'
    ) +
    `<input id="symptom" type="search" aria-label="증상 검색" placeholder="검색, 첫 글자, V5, 발열…" oninput="filterIssues(this.value)">
 <div id="caseList">${issueLinks('')}</div>`
  )
}
function issueLinks(text) {
  const words = text.trim().toLowerCase().split(/\s+/)
  return (
    J.map((j, i) =>
      words.every((w) =>
        [j.t, j.c, j.s, ...tests[i], 'V' + j.p, ...j.m.map(chapterName)].join(' ').toLowerCase().includes(w)
      )
        ? list('j' + i, 'J' + pad(i + 1), j.t, j.c)
        : ''
    ).join('') || '<p>일치하는 증상이 없습니다. 검색어를 줄여 보세요.</p>'
  )
}
function filterIssues(text) {
  $('#caseList').innerHTML = issueLinks(text)
}
function issueDetail(i) {
  const j = J[i]
  return (
    link('fix', '← 증상 목록', 'link') +
    heading('문제 해결　/　' + pad(i + 1), j.t, '') +
    diagnosis(i, true) +
    `<details><summary>가능한 원인과 확인 순서</summary><strong>${j.c}</strong><p>${j.s}</p></details><h3>관련 개념</h3><div class="row">${ml(j.m)}</div><h3>관련 실습</h3>${link('try-v' + j.p, 'V' + j.p + ' · ' + P[j.p].title, 'pill')}<h3>추가 자료</h3>${refs(M[j.m[0] - 1].refs)}`
  )
}
function memo(id, title) {
  return `<details class="memo" ${state.notes[id] ? 'open' : ''}><summary>${title}${state.notes[id] ? ' · 기록 있음' : ''}</summary><label for="note-${id}">예상한 결과와 관찰한 차이를 적어 보세요. 실제 학생 정보는 입력하지 마세요.</label><textarea id="note-${id}" data-note="${id}">${esc(state.notes[id] || '')}</textarea><small role="status"></small></details>`
}
function readButton(p) {
  const read = !!state.read[p.key]
  return `<button class="btn read-toggle" aria-pressed="${read}">${icon('check', 17)}${read ? '읽음 표시 취소' : '읽음으로 표시'}</button>`
}
function lesson(p) {
  const c = p.c, first = p === c.pages[0], last = p === c.pages.at(-1)
  const practice = p.key === c.workshop
  const path = `<b>${c.part}부</b> ${parts[c.part - 1]} ${icon('chev', 14)} ${c.n}장　${c.title}`
  const related = pageIndex.get(p.related)
  const experiment = p.action
    ? `<button class="book-practice" aria-controls="book-tools">${icon('lab', 16)} ${esc(p.action)} ${icon('arrow', 15)}</button>`
    : ''
  return `<article class="reading textbook leaf" data-key="${p.key}" data-book-id="${p.key}" tabindex="-1">
    <div class="book-part">${path}</div>
    <h1><span>${p.num}</span> ${esc(p.title)}${first ? ` <small>${esc(c.m.en)}</small>` : ''}</h1>
    <div class="lessonText">${bodyHTML(p)}</div>
    <section class="lesson-task" ${practice && c.id === 8 ? 'data-anchor="citation-check"' : ''}>
      <h2>직접 해 보기</h2>
      ${p.exercise.replace('<details>', experiment + '<details>')}
    </section>
    ${practice ? workshop(c) + troubleshoot(c) : ''}
    ${first ? `<details class="extra"><summary>이 장의 질문 · ${esc(lessons[c.n - 1][0])}</summary>${quiz(c)}</details>` : ''}
    ${last ? quiz(c, true) + memo('m' + c.id, '장 전체 메모') : ''}
    <details class="extra"><summary>참고 자료와 실습</summary>
      <div class="row wrap">${link('map/' + p.key, '이 절의 지식맵', 'textlink')}
      ${link(c.workshop, '실습으로 이동', 'textlink')}
      ${link('m' + c.id + '-s7', '개념 사전', 'textlink')}</div>
      ${guideLinks(c.m)}
    </details>
    <div class="book-mark">${readButton(p)}</div>
    ${related ? `<aside class="connection"><b>함께 읽기</b> ${pageLink(related)}</aside>` : ''}
    </article>`
}
function finish() {
  const first = sections.find((p) => !state.read[p.key])
  return `<h1>${first ? '읽기 기록' : '마지막 장까지 읽었습니다'}</h1><p>${sections.length}절 중 ${count(sections)}절을 읽었습니다. 적용 문제는 ${appliedCount()}개 장에서 맞혔습니다.</p><div class="row">${first ? link(first.key, '첫 번째 안 읽은 절로 이동') : ''}${link('notes', '학습 노트')}${link('home', '전체 차례')}</div>`
}
function dictionary(filter = '') {
  const level = filter ? Number(filter.slice(1)) : -1
  return (
    `<h1>개념 사전</h1>${dictionarySearch()}<p>P0는 시작 전, P1은 구현 중, P2는 역할 파악, P3는 심화 학습용입니다.</p>
 <div class="row">${['', 'p0', 'p1', 'p2', 'p3'].map((f) => link(f || 'book', f ? f.toUpperCase() : '전체', 'pill ' + (f === filter ? 'on' : ''))).join('')}</div>` +
    chapters
      .map((c) => {
        const rows = c.m.terms
          .map(([name, , priority], i) =>
            level < 0 || level === priority
              ? link(`m${c.id}-${i}${filter ? '-' + filter : ''}`, esc(name), 'pill')
              : ''
          )
          .join('')
        return rows ? `<section data-dictionary="${c.id}"><h3>${chapterName(c.id)}</h3><div class="row">${rows}</div></section>` : ''
      })
      .join('')
  )
}
function glossary(c, filter = '') {
  const m = c.m,
    groups = new Map(m.groups)
  return (
    link(filter || 'book', '← 개념 사전', '') +
    `<h1>${chapterName(c.id)}</h1><div class="row">${link(c.pages[0].key, '본문 읽기', 'pill')}${filter ? link('m' + m.id + '-s7', '필터 해제', 'pill') : m.groups.map(([n, t]) => link(`m${m.id}-g${n}`, t, 'pill')).join('')}</div>` +
    m.terms
      .map(([t, d, p], i) => {
        if (filter && filter !== 'p' + p) return ''
        const id = 'm' + m.id + '-' + i + (filter ? '-' + filter : '')
        return (
          (!filter && groups.has(i + 1) ? `<h3 id="m${m.id}-g${i + 1}">${groups.get(i + 1)}</h3>` : '') +
          `<div class="entry" id="${id}"><b>${link(id, esc(t), 'word')} <small>P${p}</small></b><div class="chain">${m.paths[i].map((z) => '<span>' + esc(z) + '</span>').join('→')}</div>${esc(d)}<small>적용 예　${esc(m.examples[i])}</small></div>`
        )
      })
      .join('')
  )
}
function explainTerms(c, blocks) {
  const pool = new Map()
  for (const m of [c.m, ...M])
    m.terms.forEach(([t], i) => {
      for (const alias of [t, ...t.split(' / '), t.match(/\(([^)]+)\)$/)?.[1]])
        if (alias && alias.length >= 3 && !pool.has(alias.toLowerCase())) pool.set(alias.toLowerCase(), [m, i])
    })
  const words = Array.from(pool.keys())
    .sort((a, b) => b.length - a.length)
    .map((s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
  const re = new RegExp('(?<![a-z0-9])(' + words.join('|') + ')(?![a-z0-9])', 'ig')
  for (const block of blocks) {
    const walker = document.createTreeWalker(block, NodeFilter.SHOW_TEXT),
      nodes = []
    while (walker.nextNode())
      if (!walker.currentNode.parentElement.closest('svg,pre,a,button,code,h2,h3,summary,select,script,.box'))
        nodes.push(walker.currentNode)
    const seen = new Set()
    for (const node of nodes) {
      let at = 0,
        fr = document.createDocumentFragment()
      for (const hit of node.data.matchAll(re)) {
        const [m, i] = pool.get(hit[0].toLowerCase()),
          id = 'm' + m.id + '-' + i
        if (seen.has(id)) continue
        seen.add(id)
        const b = document.createElement('button')
        b.className = 'term'
        b.textContent = hit[0]
        b.ariaLabel = hit[0] + ' 용어 설명'
        b.onclick = () => {
          const [t, d] = m.terms[i]
          $('#meaning').innerHTML =
            `<div class="line"><strong>${esc(t)}</strong><button onclick="this.closest('dialog').close()">닫기</button></div><p>${esc(d)}</p><div class="note">${esc(m.examples[i])}</div>${link(id, '사전에서 읽기 →', '')}`
          $('#meaning').showModal()
        }
        fr.append(node.data.slice(at, hit.index), b)
        at = hit.index + hit[0].length
      }
      if (at) {
        fr.append(node.data.slice(at))
        node.replaceWith(fr)
      }
    }
  }
}
function find() {
  if (!$('#search').open) $('#search').showModal()
  $('#query').value = ''
  results()
  $('#query').focus()
}
function results() {
  let q = $('#query').value.trim().toLowerCase(),
    hits = []
  function add(id, k, t, s = '', extra = '') {
    if (q.split(/\s+/).every((w) => (k + t + s + extra).toLowerCase().includes(w)))
      hits.push(list(id, k, esc(t), esc(s)))
  }
  J.forEach((j, i) => add('j' + i, 'J' + pad(i + 1), j.t, j.c, j.s + tests[i].join(' ')))
  for (const [id, label, title, target] of memoEntries()) {
    if (state.notes[id]) add(target, label, title, state.notes[id])
  }
  course.forEach((step, i) => add('learn/' + i, '입문 수업', step.title, step.task))
  for (const [key, label] of Object.entries(guideNames)) add(key, '안내', label, '', data.guides[key].replace(/<[^>]*>/g, ' '))
  for (const p of pages) {
    const c = p.c,
      extra = !c
        ? ''
        : p === c.pages[0]
          ? lessons[c.n - 1].join(' ') + ' M' + pad(c.id)
          : p === c.pages.at(-1)
            ? prompts[c.id - 1] + criteria[c.id - 1]
            : ''
    add(
      p.key,
      p.num,
      p.title,
      c?.title || '들어가며',
      (p.body + (p.exercise || '')).replace(/{{swift:(\d+)}}/g, (_, i) => P[i].code).replace(/<[^>]*>/g, ' ') + extra
    )
  }
  topics.forEach((t, i) => add('foundation-' + i, '기초', t[1], t[2]))
  for (const m of M)
    m.terms.forEach(([t, d, p], i) =>
      add(
        'm' + m.id + '-' + i,
        'P' + p,
        t,
        d + ' · ' + byModule(m.id).n + '장',
        m.examples[i] + m.paths[i].join(' ')
      )
    )
  P.forEach((v) => add('v' + v.id, 'V' + v.id, v.title, v.en, v.steps))
  V.forEach((v) => add('play-' + v.id, 'WWDC', v.t, v.id, v.ch.flat().join(' ')))
  A.forEach((a) => add('atlas', 'MAP', a.title, a.note))
  T.forEach((t, i) => add('t' + i, 'REF', t.title, '', t.rows.flat().join(' ')))
  $('#results').innerHTML = q
    ? hits.join('') || '<p>결과가 없습니다. 단어를 짧게 바꿔 보세요.</p>'
    : list('j2', 'J03', '대화가 길어지면 실패한다') +
      list('m4-18', '5장', 'KV Cache') +
      list('v3', 'V3', '도구 호출과 실행 예산')
}
$('#query').oninput = results
$('#results').onclick = (e) => {
  if (e.target.closest('a')) $('#search').close()
}
document.addEventListener('keydown', (e) => {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault()
    find()
  }
})
function notes() {
  const bookmarks = sections.filter((p) => state.bookmarks[p.key])
  const records = sections
    .map((p) => [p.key, p.num, p.title])
    .concat(
      chapters.map((c) => ['m' + c.id, c.n + '장', c.title]),
      P.map((v) => ['v' + v.id, 'V' + v.id, v.title])
    )
  return (
    `<h1>나의 학습</h1><p>${count(sections)}절 읽음 · ${chapters.filter((c) => state.done['m' + c.id]).length}장 읽음 · 적용 확인 ${appliedCount()}장 · 실습 ${P.filter((v) => state.done['v' + v.id]).length}개 완료</p>
 <p>메모와 진도는 현재 브라우저에 저장됩니다. 파일이나 접속 주소, 브라우저를 바꾸기 전에 기록을 내보내세요. 가져오면 기존 메모에 새 기록을 합칩니다.</p>
 <div class="row"><button class="btn" onclick="exportNotes()">기록 내보내기</button><button class="pill" onclick="document.getElementById('json').click()">가져오기</button><input hidden type="file" id="json" accept=".json" onchange="restore(this.files[0])"></div>
 ${studyProgress()}
 ${previousGuideNotes()}
 <h2>북마크와 메모</h2>
 ${bookmarks.map((p) => list(p.key, p.num, p.title, '북마크 읽기')).join('')}
 ${sections
   .filter((p) => state.notes[p.key])
   .map((p) => list('book/' + p.key + '/memo', p.num, p.title, '메모 편집 · ' + esc(state.notes[p.key])))
   .join('')}
 ${!bookmarks.length && !sections.some((p) => state.notes[p.key]) ? '<p>교재에서 북마크를 누르거나 메모를 남기면 여기에 표시됩니다.</p>' : ''}
 <h2>적용 문제</h2><div class="row">${chapters.map((c) => link(c.pages.at(-1).key, c.n + '장' + (state.applied[c.id] ? ' ✓' : ''), 'pill')).join('')}</div>
 <h2>읽은 절과 장·실습 기록</h2>` +
    (records
      .filter(([id]) => (state.notes[id] && !pages.some((p) => p.key === id)) || done(id))
      .map(([id, l, t]) => list(/^m\d+$/.test(id) ? id + '-review' : id, l, t, esc(state.notes[id] || '')))
      .join('') || '<p>각 절 끝에서 읽음으로 표시할 수 있습니다.</p>')
  )
}
async function restore(file) {
  if (!file) return
  try {
    const obj = JSON.parse(await file.text())
    if (!obj.notes || !obj.done) throw Error()
    const valid = ['how', 'setup', ...pages.map((p) => p.key), ...chapters.map((c) => 'm' + c.id), ...P.map((v) => 'v' + v.id)]
    for (const id of valid) {
      const t = obj.notes[id]
      if (typeof t === 'string' && t && state.notes[id] !== t && !state.notes[id]?.endsWith('\n\n' + t))
        state.notes[id] = [state.notes[id], t].filter(Boolean).join('\n\n')
      if (obj.done[id] === true) state.done[id] = true
      if (obj.bookmarks?.[id] === true && (pageIndex.has(id) || Object.hasOwn(guideNames, id))) state.bookmarks[id] = true
    }
    for (const p of pages)
      if (obj.read?.[p.key] === true || (p.c && obj.read?.[p.key] == null && obj.done['m' + p.c.id] === true))
        state.read[p.key] = true
    for (const c of chapters) state.done['m' + c.id] = count(c.pages) === c.pages.length
    for (const c of chapters) if (obj.applied?.[c.id] === true) state.applied[c.id] = true
    for (const p of pages) {
      const y = obj.offsets?.[p.key]
      if (Number.isFinite(y) && y >= 0) state.offsets[p.key] = y
    }
    for (const id of ['how', 'setup']) if (obj.read?.[id] === true) state.read[id] = true
    for (const step of course) if (obj.course?.[step.id] === true) state.course[step.id] = true
    for (const id of conceptIndex.keys()) {
      if (levels.includes(obj.levels?.[id])) state.levels[id] = obj.levels[id]
    }
    if (pageIndex.get(obj.last)?.c) state.last = obj.last
    if ([16, 18, 20, 22].includes(obj.size)) state.size = obj.size
    save()
    render()
  } catch {
    alert('내보낸 노트 JSON 파일인지 확인하세요.')
  }
}
function reference(k) {
  let x = '',
    id = Number(k.slice(1)),
    cat
  const match = k.match(/^m(\d+)-(s[789]|g\d+|\d+)(?:-(p[0-3]))?$/)
  if (match && byModule(+match[1])) {
    const c = byModule(+match[1])
    if (conceptIndex.has('m' + c.id + '-' + match[2])) return conceptPage(c, +match[2], match[3])
    return match[2] === 's8' ? `<h1>${c.n}장 참고 자료</h1>${guideLinks(c.m)}` : glossary(c, match[3])
  }
  if (k === 'book' || /^p[0-3]$/.test(k)) return dictionary(k === 'book' ? '' : k)
  if (Object.hasOwn(guideNames, k)) return guidePage(k)
  if (k === 'map/folders') return '<h1>지식맵</h1>' + link('map', '전체 구조', 'textlink') + mapDirectory()
  if (k.startsWith('map/') && pageIndex.get(k.slice(4))?.c) return sectionMap(pageIndex.get(k.slice(4)))
  if (k === 'finish') return finish()
  if (k === 't6') {
    const t = T[6],
      rows = t.rows.map(([when, path, goal], i) => {
        const route =
          i < 5
            ? chapters
                .filter((c) => c.part === i + 1)
                .map((c) => link(c.pages[0].key, c.n + '장', ''))
                .join(' · ')
            : path.replace(/V(\d+)/g, (_, v) => link('v' + v, 'V' + v, '')).replace('P0', link('p0', 'P0', ''))
        return [when, route, goal]
      })
    return (
      link('table', '← 기술 비교표', '') +
      heading('참고 자료', t.title, t.lead) +
      table(t.cols, rows) +
      refs(t.refs)
    )
  }
  if (/^v\d+$/.test(k) && P[id]) {
    cat = 'code'
    x = project(P[id])
  } else if (/^j\d+$/.test(k) && J[id]) return issueDetail(id)
  else if (/^t\d+$/.test(k) && T[id]) {
    cat = 'table'
    let t = T[id]
    x =
      link('table', '← 레퍼런스', 'link') +
      heading('Reference ' + pad(id + 1), t.title, t.lead) +
      table(t.cols, t.rows) +
      '<h3>자료</h3>' +
      refs(t.refs)
  } else if (['lab', 'loop', 'route'].includes(k)) {
    cat = 'lab'
    x = lab(k)
  } else if (k.startsWith('play-')) {
    cat = 'play'
    x =
      link('play', '← 전체 세션', 'link') +
      heading('WWDC', '검색한 세션', '영상의 해당 챕터로 이동하세요.') +
      videos(V.filter((v) => k === 'play-' + v.id)).replace('<details>', '<details open>')
  } else if (k === 'play')
    x =
      heading(
        '탐색',
        '참고 자료',
        '주제를 펼친 뒤 챕터를 누르면 Apple 영상의 해당 시점부터 볼 수 있습니다. P0 세션부터 시작하세요.'
      ) +
      link('table', '기술 비교표') +
      videos(V) +
      '<h2>공식 문서</h2>' +
      refs(Object.keys(R))
  else if (k === 'map') x = mapPage() + part('22가지 설계 흐름', 'atlas', '전체 보기') + diagrams(A.slice(0, 3))
  else if (k === 'atlas') {
    cat = 'map'
    x =
      heading('ATLAS / 22 FLOWS', '아키텍처', '각 단계를 읽고 모듈로 이동해 원리와 실습을 확인하세요.') +
      diagrams(A)
  } else if (k === 'notes') x = notes()
  else if (k === 'fix') x = issueDirectory()
  else if (k === 'table')
    x =
      heading('참고 자료', '기술 레퍼런스', '버전과 기기 제약은 공식 지원표에서 다시 확인하세요.') +
      T.map((t, i) => list('t' + i, pad(i + 1), t.title)).join('')
  else if (k === 'code') x = labDirectory() + link('swift', 'Swift 예제 보기')
  else return cover()
  return x
}
