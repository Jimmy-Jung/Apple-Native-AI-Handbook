// JunyoungJung · 2026-12-16
const runs = []
function logExperiment(v, summary) {
  runs.unshift([v, summary, new Date().toLocaleTimeString('ko-KR')])
  if (runs.length > 30) runs.pop()
}
const labs = {
  availability: ['모델 준비 확인', 1],
  session: ['누적 응답 비교', 2],
  route: ['기술 선택', 3],
  lab: ['메모리 계산', 4],
  ranking: ['검색 순위 결합', 8],
  loop: ['도구 호출 루프', 9],
  metrics: ['첫 응답과 생성 속도', 15]
}
function experimentsFor(c) {
  const direct = Object.entries(labs)
    .filter(([, v]) => v[1] === c.id)
    .map(([key, [label]]) => link(key, label, ''))
    .join('')
  const practice = c.projects.map((v) => link('try-v' + v, 'V' + v + ' · ' + P[v].title, '')).join('')
  return (
    direct +
    practice +
    link(c.workshop, pageIndex.get(c.workshop).title, '') +
    link('fix-m' + c.id, '예상과 다를 때', '') +
    link(c.pages.at(-1).key, '장 적용 문제', '')
  )
}
function modelControls(key) {
  const check = (name, text) => `<label><input type="checkbox" name="${name}"> ${text}</label>`
  const slider = (name, title, min, max, value, step = 1) =>
    `<label>${title}<input type="range" name="${name}" min="${min}" max="${max}" value="${value}" step="${step}"></label>`
  const cases = {
    availability: check('model', '모델 준비 완료') + check('language', '언어 지원'),
    session: slider('frame', '응답 순서', 1, 4, 2),
    metrics:
      slider('first', '첫 토큰까지 걸린 시간 (ms)', 50, 2000, 350, 50) +
      slider('rate', '이후 생성 속도 (토큰/초)', 1, 100, 25),
    ranking:
      slider('rank', '32쪽의 단어 검색 순위', 1, 5, 2) + check('semantic', '의미 검색에서 32쪽을 1위로 발견') +
      slider('constant', '순위에 더하는 상수 k', 1, 60, 60)
  }
  return cases[key] ? `<div class="box" data-model="${key}">${cases[key]}<output></output></div>` : ''
}
function panelLab(c) {
  if (!c) return ''
  const key = Object.keys(labs).find((k) => labs[k][1] === c.id)
  const box = key && modelControls(key)
  if (box) return `<b>${labs[key][0]} · 모의 실험</b>${box}`
  return chapterExperiment(c)
}
function labView(key) {
  const [title, id] = labs[key]
  const tabs = Object.entries(labs)
    .map(([k, [label]]) => link(k, label, k === key ? 'pill on' : 'pill'))
    .join('')
  return (
    heading('시뮬레이터', title, '합성 입력으로 규칙을 비교합니다. 기기나 실제 모델을 호출하지 않습니다.') +
    '<div class="row">' +
    tabs +
    '</div>' +
    (modelControls(key) || lab(key, true)) +
    link('m' + id, chapterName(id), 'pill')
  )
}
function calculate(box) {
  if (!box) return
  const value = (name) => Number(box.querySelector('[name=' + name + ']').value)
  const on = (name) => box.querySelector('[name=' + name + ']').checked
  let text
  switch (box.dataset.model) {
    case 'availability':
      text = !on('model')
        ? '모델을 준비하는 동안 V5 교재 검색을 제공합니다.'
        : !on('language')
          ? '선택한 언어를 지원하지 않습니다. 검산과 교재 검색은 사용할 수 있습니다.'
          : '두 조건을 만족했습니다. 실제 요청의 성공과 오류는 별도로 확인합니다.'
      break
    case 'session': {
      const frames = ['양', '양변', '양변에서', '양변에서 3을 빼요.'].slice(0, value('frame'))
      text = `도착한 값　${frames.join(' → ')}<br>이어 붙이면　${frames.join('')}<br>교체하면　${frames.at(-1)}`
      break
    }
    case 'metrics':
      text = `첫 출력 ${value('first')}ms · 초당 ${value('rate')}토큰<br>총 101토큰을 받는 시간은 ${value('first') / 1000}초 + 100 ÷ ${value('rate')} = ${(value('first') / 1000 + 100 / value('rate')).toFixed(2)}초입니다. 첫 토큰과 이후 100개를 나눠 계산했습니다.`
      break
    case 'ranking': {
      const rank = value('rank'), k = value('constant'),
        semantic = on('semantic')
      const score = 1 / (k + rank) + (semantic ? 1 / (k + 1) : 0)
      const other = 1 / (k + (rank === 1 ? 2 : 1))
      const a = 1 / (k + 1), b = 2 / (k + 4)
      text = `단어 검색 ${rank}위 · 32쪽 점수 1/(${k}+${rank})${semantic ? ' + 1/' + (k + 1) : ''} = ${score.toFixed(5)}
        <br>19쪽 점수 ${other.toFixed(5)} · ${score > other ? '32' : '19'}쪽부터 확인합니다. 19쪽은 단어 검색에서만 발견했고 32쪽이 1위일 때는 2위입니다.
        <p><b>8.3절의 반례 · k = ${k}</b><br>한 목록에서 1위인 A는 ${a.toFixed(5)}, 두 목록에서 각각 4위인 B는 ${b.toFixed(5)}입니다.
        ${a === b ? '두 문서가 동점입니다.' : (a > b ? 'A' : 'B') + '를 먼저 읽습니다.'}</p>
        <small>TutorLab V5에는 단어 검색만 구현되어 있습니다.</small>`
    }
  }
  box.querySelector('output').innerHTML = text
}
document.addEventListener('input', (e) => calculate(e.target.closest('[data-model]')))
function supplement(key) {
  if (Object.hasOwn(labs, key)) return labView(key)
  if (key === 'evidence')
    return (
      heading('학습', '근거 찾기', '학생이 “곱이 0이면 왜 한 인수가 0이 되나요?”라고 물었습니다. 같은 내용을 다른 말로 찾을 때 검색 결과가 어떻게 달라지는지 확인하세요.') +
      '<h2>1. 검색이 실패하는 표현 찾기</h2><p>‘영인수 성질’을 검색한 다음 ‘인수분해’로 바꿔 보세요. 의미가 통해도 교재에 같은 단어가 없으면 V5가 문장을 찾지 못합니다.</p>' +
      simulator(5) +
      '<h2>2. 두 검색 결과의 기준 비교하기</h2><p>단어 검색은 표현을, 의미 검색은 벡터의 방향을 비교할 수 있습니다. 다음 모의 실험에서 의미 검색 결과를 켜고 32쪽과 19쪽의 순서를 비교하세요.</p>' +
      link('foundation-0', '벡터와 내적부터 보기', 'textlink') +
      '<h2>3. 순위 합산하기</h2>' + modelControls('ranking') +
      link('m8-30', 'RRF 계산식 확인', 'textlink') +
      '<h2>4. 코드와 대조하기</h2><p>TutorLab V5는 단어를 나누고 문장에 들어 있는지 확인합니다. 위 실험에서 추가한 의미 검색이 실제 코드에 있는지 비교해 보세요.</p>' +
      link('v5', 'V5 코드와 완료 기준', 'pill') +
      '<h2>5. 답변을 뒷받침하는 문장 고르기</h2><p>32쪽에서 인용할 문장을 먼저 고르세요. 검색된 쪽에 근거가 없다면 설명을 만들어 내지 말고 학생에게 필요한 조건을 물어보세요.</p>' +
      link('citation-check', '인용 확인') + link('m8-s2', '교재에서 읽기', 'pill')
    )
  if (key === 'learn' || key.startsWith('learn/')) return coursePage(key)
  if (key === 'swift')
    return (
      heading(
        'Swift 예제',
        'TutorLab 코드 읽기',
        '실습을 선택하면 실제 프로젝트에서 발췌한 코드와 완료 기준을 함께 볼 수 있습니다.'
      ) +
      P.map((v) => list('v' + v.id, 'V' + v.id, v.title, v.file + ' · ' + v.line + '행')).join('') +
      list('m6-s5', 'ML', 'Core ML 예측', 'Example/Run.swift')
    )
  if (key === 'playground') {
    mastery = 0.4
    return (
      heading(
        '실습',
        'Playground',
        '브라우저에서 합성 입력을 바꿔 보세요. 아래 실험은 네트워크나 기기 모델을 사용하지 않습니다.'
      ) + simulated.map(simulator).join('')
    )
  }
  if (key === 'runs')
    return (
      heading(
        '기록',
        '실험 기록',
        'V5·V8·V9 실행 요약을 최근 30건까지 표시합니다. 새로고침하면 사라집니다.'
      ) +
      (runs.map(([v, text, time]) => list('try-v' + v, 'V' + v, esc(text), time)).join('') ||
        link('playground', '첫 실험 시작', 'btn'))
    )
  if (key === 'foundations')
    return (
      heading(
        '탐색',
        '기초 지식맵',
        '궁금한 주제를 골라 예제를 따라가세요. Swift 코드의 결과를 예측한 뒤 확인 문제를 풀고 해설과 비교해 보세요.'
      ) +
      [...new Set(topics.map((t) => t[0]))]
        .map(
          (group) =>
            '<h2>' +
            group +
            '</h2>' +
            topics
              .map(([g, t, d, ids], i) =>
                g === group
                  ? list(
                      'foundation-' + i,
                      '기초',
                      t,
                      d + ' · ' + ids.map((id) => byModule(id).n + '장').join(' / ')
                    )
                  : ''
              )
              .join('')
        )
        .join('')
    )
  if (/^foundation-\d+$/.test(key) && topics[key.slice(11)]) {
    const [group, title, desc, ids, lesson, swift, practice] = topics[key.slice(11)]
    return (
      heading(group, title, desc) +
      '<div class="foundation-lesson">' + lesson +
      codeBlock('Swift · 직접 확인하기', swift) +
      practice + '</div>' +
      '<h2>교재에서 이어 보기</h2><div class="row">' +
      ml(ids) +
      '</div>' +
      link('foundations', '전체 기초 지식맵', '')
    )
  }
}
