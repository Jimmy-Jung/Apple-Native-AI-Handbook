// JunyoungJung · 2026-12-16
// 절 ID는 진도와 주소에, 모듈 ID와 용어 번호는 기존 개념 사전 링크에 사용한다.
const guideNames = { how: '이 책을 읽는 방법', setup: '실습 환경 준비' }
const oldOpening = { intro: '이 책에서 만들 것', ...guideNames }
function guidePage(key) {
  return heading(key === 'how' ? '사용 방법' : '실전 프로젝트', guideNames[key], '') +
    data.guides[key] + '<div class="row">' + (key === 'how'
      ? link('intro', '들어가며') + link('setup', '실습 환경 준비')
      : link('v0', 'V0 첫 실행 환경 기록') + link('code', '실전 프로젝트')) + '</div>'
}
function previousGuideNotes() {
  const rows = Object.entries(oldOpening).filter(([key]) => state.notes[key] || state.bookmarks[key])
  if (!rows.length) return ''
  return '<h2>이전 판의 안내 기록</h2>' + rows.map(([key, title]) =>
    `<section class="study-block">${link(key, esc(title), 'textlink')}${state.bookmarks[key] ? ' · 북마크' : ''}
      <textarea data-note="${key}" aria-label="${title} 메모">${esc(state.notes[key] || '')}</textarea><small role="status"></small></section>`
  ).join('')
}
function memoEntries() {
  return [
    ...sections.map(p => [p.key, p.num + ' 메모', p.title, 'book/' + p.key + '/memo']),
    ...chapters.map(c => ['m' + c.id, c.n + '장 메모', c.title, 'm' + c.id + '-s9']),
    ...P.map(v => ['v' + v.id, 'V' + v.id + ' 메모', v.title, 'v' + v.id]),
    ...Object.entries(oldOpening).map(([key, title]) => [key, '이전 메모', title, 'notes'])
  ]
}

const levels = ['미학습', '학습 중', '이해 완료', '복습 필요']
const termKey = (c, i) => 'm' + c.id + '-' + i
const conceptIndex = new Map()
for (const c of chapters) {
  c.m.terms.forEach(([name, definition], i) => {
    const related = c.pages.filter(p => p.concepts.includes(i))
    conceptIndex.set(termKey(c, i), { name, definition, related })
  })
}
const pageLink = p => link(p.key, p.num + ' ' + esc(p.title), 'textlink')
const pathDiagram = (m, i) => `<div class="study-path">${m.paths[i].map(esc).map(text => `<span>${text}</span>`).join('<b aria-hidden="true">→</b>')}</div>`
function conceptLinks(p) {
  const m = p.c.m
  return p.concepts.map(i =>
    `<details><summary>${esc(m.terms[i][0])}</summary><p>${esc(m.terms[i][1])}</p>${link(termKey(p.c, i), '개념 사전에서 보기', 'textlink')}</details>`
  ).join('')
}
function sectionReview(p) {
  const m = p.c.m, [i] = p.concepts
  return `<section class="study-block" aria-label="절별 개념 확인">
    <div class="study-heading"><b>${link(termKey(p.c, i), esc(m.terms[i][0]), 'textlink')}</b>
    ${link('map/' + p.key, '지식맵', 'textlink')}</div>
    ${pathDiagram(m, i)}
    <details class="recall"><summary>개념 확인 · 이 흐름을 튜터에 적용하면?</summary>
      <p>${esc(m.examples[i])}</p><p>${esc(m.terms[i][1])}</p>
      ${link('foundation-' + p.foundation, '기초 설명 · ' + topics[p.foundation][1], 'textlink')}
    </details></section>`
}
function sectionLab(p) {
  const m = p.c.m
  const indexes = p.concepts.slice(0, 3)
  const correct = indexes[0]
  indexes.sort((a,b) => a - b)
  const choices = indexes.map(i => `<button class="study-choice" data-choice="${i}">${esc(m.terms[i][0])}</button>`).join('')
  return `<div class="study-question"><b>사례에 쓰인 개념 찾기</b><p>${esc(m.examples[correct])}</p>${choices}
    <p role="status"></p></div>${panelLab(p.c)}<div class="lab-links">${experimentsFor(p.c)}</div>`
}
function dictionarySearch() {
  return `<label class="study-search">용어와 예시 검색<input type="search" id="term-query" placeholder="예: KV Cache, 검색 순위"></label>
    <div role="status" id="term-count"></div>`
}
document.addEventListener('input', e => {
  if (e.target.id !== 'term-query') return
  const query = e.target.value.toLowerCase().trim()
  let total = 0
  for (const group of main.querySelectorAll('[data-dictionary]')) {
    const m = byModule(+group.dataset.dictionary).m
    let count = 0
    for (const a of group.querySelectorAll('a')) {
      const i = Number(a.hash.split('-')[1])
      a.hidden = ![...m.terms[i], m.examples[i], ...m.paths[i]].join(' ').toLowerCase().includes(query)
      if (!a.hidden) count++
    }
    group.hidden = !count
    total += count
  }
  $('#term-count').textContent = total ? total + '개 개념' : '검색 결과가 없습니다.'
})
function conceptPage(c, i, filter) {
  const m = c.m, key = termKey(c, i)
  const {name, definition, related} = conceptIndex.get(key)
  const targets = related.length ? related : [c.pages[0]]
  const status = state.levels[key] || levels[0]
  return `<div class="row">${link(filter || 'book', '← 개념 사전', 'textlink')}${link('m' + c.id + '-s7', chapterName(c.id), 'textlink')}</div>
    <div id="${key}" class="study-detail">${heading('P' + m.terms[i][2], esc(name), esc(definition))}
    ${pathDiagram(m, i)}<h2>적용 예</h2><p>${esc(m.examples[i])}</p>
    <h2>${related.length ? '연결된 절' : '이 장의 시작'}</h2>
    ${targets.map(p => `<div class="study-heading">${pageLink(p)}${link('map/' + p.key,'지식맵','textlink')}</div>`).join('')}
    ${c.id === 8 && [13,19,20,21,30].includes(i) ? link('ranking','검색 순위 결합 실험','pill') : ''}
    <h2>이해 상태</h2><div class="row">${levels.map(l => `<button class="pill" data-level="${key}" aria-pressed="${status === l}">${l}</button>`).join('')}</div></div>`
}
function mapDirectory() {
  const current = resume() || sections[0]
  return `<h2>부와 장으로 찾기</h2>${link('map/' + current.key, current.num + '절 지식맵 보기', 'pill')}
    ${parts.map((part, i) => `<details class="study-folder"><summary>${i+1}부　${part}</summary>
      ${chapters.filter(c => c.part === i+1).map(c => `<h3>${chapterName(c.id)}</h3>
      ${c.pages.map(p => link('map/' + p.key, p.num + ' ' + esc(p.title), 'study-row')).join('')}`).join('')}</details>`).join('')}`
}
function sectionMap(p) {
  const c = p.c
  const entries = p.concepts.map(i => {
    const key = termKey(c,i)
    const {name, related} = conceptIndex.get(key)
    return `<div class="study-block">${link(key,esc(name),'textlink')}${pathDiagram(c.m,i)}
      ${related.filter(x => x !== p).map(pageLink).join(' · ')}</div>`
  })
  return link('map', '← 전체 구조', 'textlink') + heading(chapterName(c.id), p.num + ' ' + p.title, '') +
    pageLink(p) + '<h2>선수 지식</h2>' + link('foundation-' + p.foundation,topics[p.foundation][1],'textlink') +
    '<h2>개념별 흐름</h2>' + entries.join('') +
    '<h2>구현과 검증</h2><div class="row">' + experimentsFor(c) + '</div>'
}

const course = [
  {
    id: 'start', title: '교실에서 모델이 준비되지 않았다면', route: 'availability', action: '모델 준비 확인',
    task: '네트워크가 끊긴 교실에서 학생이 2x + 3 = 11의 풀이를 보냈습니다. 모델 준비를 끈 상태에서 어떤 기능을 계속 제공할 수 있을까요?',
    choices: ['모델이 준비될 때까지 질문을 막는다', '앱에서 검산하고 저장된 교재를 찾는다'], answer: 1,
    why: '식에 값을 대입하는 계산과 기기에 있는 예제 교재의 검색은 모델을 호출하지 않습니다.'
  },
  {
    id: 'validate', title: '학생의 답을 식에 대입하기', route: 'try-v8', action: 'V8 검산하기',
    task: '학생은 x = 7이라고 답했습니다. 7과 4를 각각 대입해 보세요. 검산만으로 확인할 수 있는 사실은 무엇일까요?',
    choices: ['7을 넣으면 왼쪽은 17이 된다', '학생은 반드시 이항할 때 부호를 틀렸다'], answer: 0,
    why: '검산으로 양변이 다르다는 사실은 알 수 있습니다. 이항과 뺄셈 중 어디서 틀렸는지는 직전 풀이를 봐야 합니다.'
  },
  {
    id: 'evidence', title: '힌트를 뒷받침할 문장 찾기', route: 'evidence', action: '근거 찾기',
    task: '학생이 다른 문제에서 인수분해도 물었습니다. 예제 교재에서 ‘인수분해’와 ‘외계어’를 차례로 찾아보세요. 검색 결과가 비었다면 어떻게 답할까요?',
    choices: ['직전에 찾은 쪽을 인용한다', '근거를 찾지 못했다고 알리고 단서를 더 묻는다'], answer: 1,
    why: '이전 질문의 검색 결과는 새 질문의 근거가 될 수 없습니다. 쪽수와 실제 문장을 대조한 뒤 인용하세요.'
  },
  {
    id: 'loop', title: '두 후보를 검산하는 데 필요한 호출 수', route: 'loop', action: '호출 한도 바꾸기',
    task: '한 번에 후보 하나를 검산하는 도구입니다. 이번에는 후보가 3과 4입니다. 호출 한도를 1회로 낮추고 3을 검사한 결과가 모델로 돌아간 뒤의 상태를 관찰하세요.',
    choices: ['남은 호출이 없어 두 번째 검산을 중단한다', '결과를 돌려주면 호출 한도가 초기화된다'], answer: 0,
    why: '결과를 받은 모델은 다음 요청을 만들 수 있지만, 실행 전에 앱이 남은 예산을 다시 확인합니다.'
  },
  {
    id: 'compare', title: '바꾼 힌트가 다른 문제도 돕는지 확인하기', route: 'try-v9', action: 'V9 결과 비교',
    task: '새 힌트로 맞힌 문제 수가 그대로입니다. 전에는 맞혔지만 이번에 틀린 문제가 있는지 확인하려면 어떤 값이 필요할까요?',
    choices: ['두 버전의 평균 정답률', '같은 문항 ID의 변경 전후 결과'], answer: 1,
    why: '한 문항의 개선이 다른 문항의 실패를 가릴 수 있습니다. 새로 실패한 문항을 골라 이전 힌트와 나란히 읽어 보세요.'
  }
]
const courseCount = () => course.filter(s => state.course[s.id]).length
function coursePage(key) {
  const requested = key.split('/')[1]
  const pending = course.findIndex(s => !state.course[s.id])
  const i = /^\d+$/.test(requested) && course[+requested] ? +requested : Math.max(0, pending)
  const step = course[i]
  const complete = state.course[step.id]
  const nav = course.map((s,n) => `<a href="#learn/${n}" class="pill" ${i === n ? 'aria-current="step"' : ''}>${state.course[s.id] ? '✓ ' : ''}${n+1}단계</a>`).join('')
  const exercise = { start: () => modelControls('availability'), validate: () => simulator(8),
    evidence: () => simulator(5), loop: () => lab('loop', true), compare: () => simulator(9) }
  return `<h1>입문 수업</h1><p id="course-progress">${course.length}단계 중 ${courseCount()}개 완료</p>
    <nav class="row" aria-label="입문 수업 단계">${nav}</nav>
    <h2>${i+1}. ${step.title}</h2><p>${step.task}</p>${exercise[step.id]()}
    <section class="study-question" data-step="${i}"><h3>이해 확인</h3>
    ${step.choices.map((t,n) => `<button class="study-choice" data-response="${n}" aria-pressed="${!!complete && n === step.answer}">${esc(t)}</button>`).join('')}
    <p role="status">${complete ? '완료 · ' + step.why : ''}</p>
    <div class="study-heading">${link(step.route, step.action, 'textlink')}
    <span class="next-step" ${complete ? '' : 'hidden'}>${nextLesson(i)}</span></div></section>`
}
function nextLesson(i) {
  for (let n = 1; n <= course.length; n++) {
    const j = (i + n) % course.length
    if (!state.course[course[j].id]) return link('learn/' + j, (j+1) + '단계로 이동')
  }
  return link('code', '실전 프로젝트 시작')
}
function studyProgress() {
  const marked = [...conceptIndex].filter(([key]) => levels.slice(1).includes(state.levels[key]))
  return `<h2>입문 수업</h2>${link('learn', courseCount() + ' / ' + course.length + (courseCount() === course.length ? ' · 다시 보기' : ' · 이어서 학습하기'), 'textlink')}
    <h2>개념별 이해 상태</h2>${marked.length ? levels.slice(1).map(level => {
      const items = marked.filter(([key]) => state.levels[key] === level)
      return items.length ? `<h3>${level} · ${items.length}</h3><div class="row">${items.map(([key,t]) => link(key,esc(t.name),'pill')).join('')}</div>` : ''
    }).join('') : link('book','개념 사전에서 이해 상태 기록하기','textlink')}`
}
function projectProgress() {
  const remaining = P.find(v => !state.done['v' + v.id])
  return `<h2>단계별 실습</h2><p>11개 중 ${P.filter(v => state.done['v'+v.id]).length}개 완료 · 코드와 실행 결과를 대조하고 각 실습에서 완료를 표시하세요.</p>
    <nav class="row" aria-label="TutorLab 실습">${P.map(v => link('v'+v.id, done('v'+v.id)+'V'+v.id,'pill')).join('')}</nav>
    ${remaining ? link('v' + remaining.id, 'V' + remaining.id + ' · ' + remaining.title + ' 시작하기', 'study-row') : link('notes','학습 기록 보기','study-row')}`
}
function projectSteps(v) {
  return `<nav class="study-heading" aria-label="실습 순서">
    ${v.id ? link('v'+(v.id-1),'← V'+(v.id-1),'textlink') : link('setup','실습 준비','textlink')}
    ${P[v.id+1] ? link('v'+(v.id+1),'V'+(v.id+1)+' · '+P[v.id+1].title+' →','textlink') : link('notes','학습 기록 보기','textlink')}</nav>`
}
document.addEventListener('click', e => {
  const button = e.target.closest('button')
  if (!button) return
  const {choice, response, level} = button.dataset
  if (level && conceptIndex.has(level)) {
    state.levels[level] = button.textContent
    for (const b of main.querySelectorAll('[data-level]')) b.setAttribute('aria-pressed', b === button)
    save()
  }
  const box = button.closest('.study-question')
  if (!box) return
  for (const b of box.querySelectorAll('.study-choice')) b.setAttribute('aria-pressed', b === button)
  const output = box.querySelector('[role=status]')
  if (choice !== undefined) {
    const m = activePage.c.m
    const good = +choice === activePage.concepts[0]
    output.textContent = (good ? '맞습니다. ' : '다시 생각해 보세요. ') + m.terms[+choice][0] + ' · ' + m.terms[+choice][1]
  }
  if (response !== undefined) {
    const i = +box.dataset.step, step = course[i]
    const good = +response === step.answer
    output.textContent = (good ? '맞습니다. ' : '다시 생각해 보세요. ') + step.why
    if (!good) return
    state.course[step.id] = true
    save()
    $('#course-progress').textContent = course.length + '단계 중 ' + courseCount() + '개 완료'
    main.querySelector('[aria-current=step]').textContent = '✓ ' + (i+1) + '단계'
    const next = box.querySelector('.next-step')
    next.innerHTML = nextLesson(i)
    next.hidden = false
  }
})
