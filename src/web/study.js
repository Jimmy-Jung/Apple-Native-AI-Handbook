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
    link(sectionKey(c), '본문에서 직접 확인하기', '') +
    link('fix-m' + c.id, '예상과 다를 때', '') +
    link('m' + c.id + '-review', '적용 문제', '')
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
      slider('rank', '32쪽의 단어 검색 순위', 1, 5, 2) + check('semantic', '의미 검색에서 32쪽을 1위로 발견')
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
      const rank = value('rank'),
        semantic = on('semantic')
      const score = 1 / (60 + rank) + (semantic ? 1 / 61 : 0),
        other = 1 / (rank === 1 ? 62 : 61)
      text = `단어 검색 ${rank}위 · 32쪽 점수 1/(60+${rank})${semantic ? ' + 1/61' : ''} = ${score.toFixed(5)}<br>19쪽 점수 ${other.toFixed(5)} · ${score > other ? '32' : '19'}쪽부터 확인합니다. 19쪽은 단어 검색에서만 발견했고 32쪽이 1위일 때는 2위입니다. TutorLab V5에는 단어 검색만 구현되어 있습니다.`
    }
  }
  box.querySelector('output').innerHTML = text
}
document.addEventListener('input', (e) => calculate(e.target.closest('[data-model]')))
function supplement(key) {
  if (Object.hasOwn(labs, key)) return labView(key)
  if (key === 'evidence')
    return (
      heading(
        '교재 검색 실험',
        '근거 찾기',
        '예제 교재에서 ‘인수분해’를 찾은 다음, ‘외계어’로 바꿔 보세요. 검색 결과에 쪽수가 있을 때와 근거가 없을 때 튜터가 어떻게 답해야 할까요?'
      ) +
      simulator(5) +
      '<h2>검색 결과를 답변에 쓰기 전에</h2><p>검색 순위가 높아도 학생의 질문에 맞는 문장인지 확인해야 합니다. 원문에 없는 설명은 인용에서 빼고, 근거가 부족하면 추가로 필요한 조건을 물어보세요.</p><div class="row wrap">' +
      link('ranking', '검색 순위 비교') +
      link('citation-check', '인용 확인') +
      link('m8-s1', '교재에서 읽기') +
      '</div>'
    )
  if (key === 'learn')
    return (
      heading(
        '입문 수업',
        '한 문제로 시작하기',
        '학생이 2x + 3 = 11을 풀어 x = 7을 얻었습니다. 풀이를 확인한 뒤 어떤 힌트를 줄지 결정해 보세요.'
      ) +
      [
        ['map', '전체 흐름 보기', '학생의 질문이 모델과 도구를 오가는 순서를 살펴봅니다.'],
        ['try-v8', '답안 검산', '7과 4를 차례로 넣고 검산 결과와 숙련도 변화를 비교합니다.'],
        ['try-v5', '교재 검색', '영인수 성질과 인수분해로 같은 내용을 찾아봅니다.'],
        ['loop', '도구 호출', '예산을 1회로 바꾸면 두 번째 후보를 검산할 수 있을까요?'],
        ['try-v9', '회귀 비교', '전체 정답 수가 같더라도 새로 틀린 문항을 찾아봅니다.']
      ]
        .map(([k, t, d], i) => list(k, '0' + (i + 1), t, d))
        .join('')
    )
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
        'Playground',
        '교재 검색과 검산',
        '브라우저에서 합성 입력을 바꿔 보세요. 아래 실험은 네트워크나 기기 모델을 사용하지 않습니다.'
      ) + simulated.map(simulator).join('')
    )
  }
  if (key === 'runs')
    return (
      heading(
        '실험 기록',
        '이번 학습의 실행 결과',
        'V5·V8·V9 실행 요약을 최근 30건까지 표시합니다. 새로고침하면 사라집니다.'
      ) +
      (runs.map(([v, text, time]) => list('try-v' + v, 'V' + v, esc(text), time)).join('') ||
        link('playground', '첫 실험 시작', 'btn'))
    )
  if (key === 'foundations')
    return (
      heading(
        '기초 지식맵',
        '개념에서 실습까지',
        '기초 개념을 고르면 작은 수로 계산하고 Swift 표현과 관련 장을 대조할 수 있습니다.'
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
    const [group, title, desc, ids, example, swift] = topics[key.slice(11)]
    return (
      heading(group, title, desc) +
      flow(['입력', '계산', '적용']) +
      '<p>' +
      example +
      '</p><div class="source"><div>Swift · 계산 예시</div><pre>' +
      swiftCode(swift) +
      '</pre></div><h2>교재에서 이어 보기</h2><div class="row">' +
      ml(ids) +
      '</div>' +
      link('foundations', '전체 기초 지식맵', '')
    )
  }
}
