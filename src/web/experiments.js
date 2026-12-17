// JunyoungJung · 2026-12-17
function lab(k, inline = false) {
  const tabs = ['lab', 'loop', 'route'],
    labels = ['메모리 계산', '도구 호출 루프', '기술 선택']
  const menu =
    heading(
      '실습',
      '실험실',
      '입력 조건을 바꿔 결과를 비교하세요. 아래 수치와 호출은 원리를 보여 주는 모의 실험입니다.'
    ) +
    `<div class="row chips">${tabs.map((t, i) => link(t, labels[i], t === k ? 'pill on' : 'pill')).join('')}</div>`
  return (
    (inline ? '<small>모의 실험 · 실제 기기에서 측정한 결과와 다를 수 있다.</small>' : menu) +
    [
      `<div class="box"><h3>가중치와 KV 캐시</h3><div class="grid2"><label>파라미터 수 · <b id="np"></b><input id="params" class="scale" type="range" min="0.1" max="20" step="0.1" value="7" oninput="calc()"></label><label>문맥 길이 · <b id="nt"></b><input id="tokens" class="scale" type="range" min="512" max="32768" step="512" value="4096" oninput="calc()"></label></div><div class="row">${[4, 8, 16].map((v) => `<label><input type="radio" name="bits" onchange="calc()" value="${v}" ${v === 4 ? 'checked' : ''}> ${v} bit</label>`).join('')}</div><div id="est"></div></div><p>배치 1, 32층, KV 헤드 8개, 헤드 차원 128, FP16 캐시를 가정합니다. 전체 길이 캐시를 보존하는 가상 모델입니다. 실제 AFM 구조를 나타내지 않습니다.</p><p>가중치 = 파라미터 수 × 비트 수 ÷ 8<br>KV = 32 × 토큰 수 × 8 × 128 × 2(K와 V) × 2바이트</p>${ml([4, 7])}`,
      `<div class="box"><h3>2x + 3 = 11에 3과 4를 대입해 줘</h3>${loopSVG}<label>도구 예산 <select id="budget" onchange="advance(0)"><option value="2">2회</option><option value="1">1회</option></select></label><div id="trace"></div><div class="row"><button id="prev" onclick="advance(-1)">이전</button><button class="btn primary" id="next" onclick="advance(1)">다음 단계 →</button><button onclick="advance(0)">초기화</button><button id="cancel" onclick="loop(true)">취소</button></div></div><p>여기서는 모델이 두 번 순차 호출한다고 가정합니다. 실제 도구 선택과 순서는 달라질 수 있습니다. 세션은 모델의 다음 판단으로 결과를 돌려보내고 앱은 각 진입에서 권한과 잔여 예산을 확인합니다.</p>${pl([3])}`,
      `<div class="box"><h3>어떤 기능을 만들까요?</h3><select id="goal" onchange="choose()">${['짧은 요약', '학생과 멀티턴 대화', '고난도 수학 추론', '답안 유형 분류', '이미지 문제', '필기 수식', '교재 검색', '임베딩 추출', '자체 언어 모델', '학습한 분류기', '실시간 음성 대화', '오프라인 수업', '민감한 학습 기록', '대규모 문맥'].map((x, i) => '<option value="' + i + '">' + x + '</option>').join('')}</select>
       <p><label><input id="route-consent" type="checkbox" onchange="choose()"> 이번 질문의 전송에 동의</label></p>
       <p><label><input id="ready" type="checkbox" onchange="choose()"> PCC 서명·연결·모델 준비 확인</label></p>
       <p><label><input id="route-quota" type="checkbox" onchange="choose()"> 사용 한도 남음</label></p>
       <div id="suggest" aria-live="polite"></div></div>`
    ][tabs.indexOf(k)]
  )
}
function calc() {
  let p = +$('#params').value,
    n = +$('#tokens').value,
    b = +document.querySelector('[name=bits]:checked').value
  $('#np').innerText = p + 'B'
  $('#nt').innerText = n.toLocaleString()
  let w = (p * b) / 8,
    v = (32 * n * 8 * 128 * 4) / 1e9
  $('#est').innerHTML =
    `<hr><small>가중치와 전체 KV 이론 합계 · 10진 단위</small><div class="metric">${(w + v).toFixed(3)} GB</div>${[
      ['가중치', w],
      ['KV 캐시', v]
    ]
      .map(
        ([t, x]) =>
          `<div class="line">${t}<b>${x.toFixed(3)} GB</b></div><div class="bar"><i style="width:${(x * 100) / (w + v)}%"></i></div>`
      )
      .join(
        ''
      )}<small>KV ${Math.round((v * 1e9) / 1048576)} MiB · 활성값, 스케일, 임시 버퍼, 앱 메모리는 제외했습니다.</small>`
}
let step = 0
function advance(delta) {
  step = delta ? step + delta : 0
  loop()
}
function loop(cancel = false) {
  const b = +$('#budget').value,
    seq = [
      ['앱', '식과 두 후보를 확정한다.'],
      ['모델', 'checkCandidate(x: 3) 호출 요청'],
      ['앱', '예산을 1회 차감하고 2 × 3 + 3 = 9를 계산한다.'],
      ['세션 → 모델', '도구가 반환한 “양변이 다릅니다.”를 전달한다.'],
      ['모델', 'checkCandidate(x: 4) 추가 요청'],
      ...(b === 1
        ? [['한도 종료', '실행을 거절한다. 두 번째 값은 미검증 상태다.']]
        : [
            ['앱', '남은 1회를 차감하고 2 × 4 + 3 = 11을 계산한다.'],
            ['세션 → 모델', '도구가 반환한 “양변이 같습니다.”를 전달한다.'],
            ['최종 응답', '3은 양변이 다르고 4는 양변이 같다. 더 필요한 도구가 없어 종료한다.']
          ])
    ]
  let end = step >= seq.length - 1 || cancel
  $('#trace').innerHTML =
    `<div class="track"><i style="width:${((step + 1) * 100) / seq.length}%"></i></div><small>사용 횟수 ${step < 2 ? 0 : step < 5 ? 1 : b} / ${b}</small>` +
    seq
      .slice(0, step + 1)
      .map(([a, s], i) => `<p class="${i === step ? '' : 'faded'}"><b>${pad(i + 1)} · ${a}</b>　${s}</p>`)
      .join('') +
    (cancel
      ? '<p>취소 요청 · 새 호출을 막고 이후 결과를 폐기합니다. 이미 수행한 검산은 되돌리지 않습니다.</p>'
      : '')
  $('#prev').disabled = step === 0 || cancel
  $('#next').disabled = end
  $('#cancel').disabled = end
}
function choose() {
  const i = +$('#goal').value
  let [m, s] = [
    [2, 'SystemLanguageModel로 시작해 근거 누락을 검사합니다.'],
    [2, 'LanguageModelSession으로 이전 질문을 이어가고 문맥 잔량을 확인합니다.'],
    [13, '수식 검산기를 먼저 통과시킵니다.'],
    [6, '풀이 특징과 오답 유형이 있으면 Core ML 분류기를 비교합니다.'],
    [11, 'Vision으로 영역을 찾고 지원 모델에서 이미지와 확정 식을 대조합니다.'],
    [11, '획과 위치를 보존하고 수식 구조를 학생에게 확인받습니다.'],
    [8, '문제 번호는 FTS, 표현 차이는 의미 검색으로 보완합니다.'],
    [8, 'Natural Language 언어 지원 또는 전용 임베딩 모델을 확인합니다.'],
    [7, '지원 모델은 Core AI 변환을 확인하고 MLX Swift와 실측 비교합니다.'],
    [5, '신규 신경망은 Core AI, 기존 패키지는 Core ML부터 검증합니다.'],
    [11, 'Speech 전사와 TTS 구간을 분리하고 오프라인 자산을 확인합니다.'],
    [1, '자산을 준비한 뒤 비행기 모드에서 모델과 검색을 재검증합니다.'],
    [13, '기록은 기기에 두고 최소한의 힌트 상태만 구성합니다.'],
    [8, '먼저 근거를 다시 선별해 입력을 줄입니다.']
  ][i]
  let route
  if (!$('#route-consent').checked) route = '전송에 동의하지 않아 PCC를 제외합니다. 기기에서 가능한 작업을 계속합니다.'
  else if (!$('#ready').checked) route = 'PCC 서명과 연결, 모델의 준비 상태를 확인하세요. 지금은 기기에서 계속합니다.'
  else if (!$('#route-quota').checked) route = '사용 한도에 도달했습니다. 원격 요청을 멈추고 기기에서 교재를 검색합니다.'
  else if ([2, 13].includes(i)) route = '허용한 내용만 PCC로 검토할 수 있습니다. 연결이 끊기면 기기에서 가능한 작업을 안내합니다.'
  else route = '세 조건이 모두 충족됐습니다. 이 과제는 기기에서 먼저 처리합니다.'
  $('#suggest').innerHTML = `<hr><h3>검토할 경로</h3><p>${s}</p><p>${route}</p>` + ml([m])
}
let mastery = 0.4
const validInteger = (s) => /^[+-]?[0-9]+$/.test(s) && Number.isSafeInteger(Number(s))
function solve(v, x) {
  if (v === 5) {
    const segmenter = typeof Intl.Segmenter === 'function' ? new Intl.Segmenter('ko') : null
    const words = [
      ...new Set(x.split(/\s+/).filter((w) => Array.from(segmenter ? segmenter.segment(w) : w).length > 1))
    ]
    const hits = book
      .map(([p, t]) => [p, t, words.filter((w) => t.includes(w)).length])
      .filter((a) => a[2])
      .sort((a, b) => b[2] - a[2] || a[0].localeCompare(b[0]))
    return (
      '<b>' +
      (hits.length ? hits.length + '쪽 일치' : '근거 없음') +
      '</b>검색에 쓴 단어　' +
      (words.map(esc).join(' · ') || '없음') +
      (hits.length
        ? hits.map(([p, t, s]) => '<div><strong>' + p + ' · ' + s + '점</strong><br>' + t + '</div>').join('')
        : '<div>교재에 적힌 다른 표현으로 검색해 보세요.</div>')
    )
  }
  if (v === 8) {
    if (!validInteger(x)) return '예제 범위의 정수를 입력하세요.'
    const ok = Number(x) === 4,
      known = mastery * (ok ? 0.9 : 0.1),
      unknown = (1 - mastery) * (ok ? 0.2 : 0.8),
      p = known / (known + unknown),
      before = mastery
    mastery = p + (1 - p) * 0.1
    return (
      '<b>' +
      (ok ? '정답' : '양변을 다시 확인하세요.') +
      '</b>추정 숙련도　' +
      (before * 100).toFixed(1) +
      '% → ' +
      (mastery * 100).toFixed(1) +
      '%'
    )
  }
  let base = 0,
    tuned = 0,
    ids = new Set(),
    lost = [],
    gain = []
  for (const line of x.split(/\r?\n/).filter(Boolean)) {
    const f = line.split(',').map((s) => s.trim()),
      [id, y, a, b] = f
    if (f.length !== 4 || !id || ids.has(id) || !f.slice(1).every(validInteger))
      return '행마다 고유 ID와 정수 3개를 쉼표로 구분하세요.'
    ids.add(id)
    const was = +a === +y,
      now = +b === +y
    base += was
    tuned += now
    if (was && !now) lost.push(esc(id))
    if (!was && now) gain.push(esc(id))
  }
  return ids.size
    ? '<b>기본 ' +
        base +
        '/' +
        ids.size +
        '　→　튜닝 ' +
        tuned +
        '/' +
        ids.size +
        '</b>회귀 ' +
        (lost.join(', ') || '없음') +
        '　·　새로 맞힘 ' +
        (gain.join(', ') || '없음')
    : '문항을 입력하세요.'
}
function scoreExperiment() {
  return `<div class="activity demo" data-live="score"><div class="stamp">모의 실험 · Core ML 예제</div>
 <h3>점수가 같아도 힌트가 달라질까?</h3><p>답이 7인 경우다. 이전 오류 수를 고정하고 기준만 움직여 보자.</p>
 <label>이전 오류 <b></b><input aria-label="이전 오류 수" type="range" min="0" max="5" value="2"></label>
 <label>힌트 기준 <b></b><input aria-label="힌트 기준" type="range" min="0" max="100" value="65"></label><div class="feedback" role="status"></div></div>`
}
function tokenExperiment() {
  return `<div class="activity demo" data-live="tokens"><div class="stamp">모의 실험 · 입력 비교</div><h3>어디부터 달라질까?</h3><p>Mac의 예시 입력은 [1, 42, 9]다. 앱 쪽 토큰을 바꿔서 같은 위치의 숫자부터 대조해 보자.</p><label>앱의 토큰 ID<input value="1, 42, 8, 9" maxlength="120" type="text"></label><div class="feedback" role="status"></div></div>`
}
function cardExperiment() {
  return `<div class="activity demo" data-live="card"><div class="stamp">모의 실험 · 힌트 제출 기준</div><h3>언제 제출을 열어도 될까?</h3><p>정답을 감춰야 하는 수업이다. 아래 두 조건을 바꾸면서 제출 가능 여부를 살펴보자.</p>
 <label><input type="checkbox" checked> 질문과 개념이 모두 채워졌다.</label>
 <label><input type="checkbox" checked> 질문에 정답이 드러난다.</label><div class="feedback" role="status"></div></div>`
}
function updateExperiment(panel) {
  const [a, b] = panel.querySelectorAll('input')
  let text
  if (panel.dataset.live === 'score') {
    const score = 50 + 10 * Number(a.value)
    panel.querySelectorAll('b')[0].textContent = a.value + '회'
    panel.querySelectorAll('b')[1].textContent = (b.value / 100).toFixed(2)
    text = `모델 점수 ${(score / 100).toFixed(2)}　→　${score >= +b.value ? '부호 확인' : '중간 식 요청'}`
  } else if (panel.dataset.live === 'tokens') {
    const tokens = a.value.split(',').map((s) => s.trim()),
      mac = [1, 42, 9]
    const i = mac.findIndex((t, n) => t !== Number(tokens[n]))
    text = tokens.some((t) => !/^\d+$/.test(t) || !Number.isSafeInteger(+t))
      ? '쉼표로 구분한 음이 아닌 정수를 입력하세요.'
      : i === -1 && tokens.length === mac.length
        ? '입력 일치'
        : '처음 다른 인덱스 ' + (i === -1 ? mac.length : i) + ' (0부터 시작)'
  } else
    text = !a.checked
      ? '제출 보류 · 필수 값이 더 필요합니다.'
      : b.checked
        ? '제출 보류 · 정답을 숨긴 질문을 다시 준비합니다.'
        : '제출 가능 · 학생의 선택을 기다립니다.'
  panel.querySelector('.feedback').textContent = text
}

const samples = { 5: '영인수 성질', 8: '4', 9: 'A,4,4,3\nB,7,6,7\nC,2,2,2' }
function simulator(v) {
  const [title, hint, rule] = guidance[v],
    chips = v === 5 ? ['영인수 성질', '인수분해', '괄호', '외계어'] : v === 8 ? ['4', '7'] : []
  const input =
    v === 9
      ? `<textarea rows="3" maxlength="4000" aria-label="문항별 합성 데이터">${samples[v]}</textarea>`
      : `<input type="text" aria-label="${v === 5 ? '교재 검색어' : '대입할 정수'}" maxlength="120" value="${samples[v]}">`
  return `<form class="activity demo" data-sim="${v}" data-anchor="try-v${v}">
 <div class="stamp">브라우저 모의 실험 · V${v}<button type="reset">초기화</button></div>
 <h3>${title}</h3><p>${hint}</p><div class="runline">${input}<button class="btn" type="submit">${v === 5 ? '검색' : v === 8 ? '검산' : '비교'}</button></div>
 <div class="row">${chips.map((x) => `<button class="pill" type="button" data-sample="${x}">${x}</button>`).join('')}
 ${v === 9 ? '<button class="pill" type="button" data-sample="fixed">A의 마지막 값을 4로 바꾼 예제 실행</button>' : ''}</div>
 <div class="history" aria-live="polite"></div>
 <p class="small">${rule}</p>
 ${v === 5 ? `<details><summary>실습 교재 세 쪽 대조하기</summary>${book.map(([p, t]) => `<p><b>${p}</b>　${t}</p>`).join('')}</details>` : ''}
 <small>합성 예제만 입력하세요. 입력은 이 화면에만 남고 실행 요약은 탭을 닫거나 새로고침하면 사라집니다.</small></form>`
}
function runExperiment(form, sample) {
  const v = +form.dataset.sim,
    input = form.querySelector('input,textarea')
  if (sample !== undefined) input.value = sample === 'fixed' ? samples[9].replace('A,4,4,3', 'A,4,4,4') : sample
  const value = input.value.normalize('NFC'),
    history = form.querySelector('.history')
  const result = document.createElement('div')
  result.className = 'feedback'
  result.innerHTML = `<small>입력　${esc(value.replaceAll('\n', ' / ') || '(빈 값)')}</small>${solve(v, value)}`
  history.prepend(result)
  logExperiment(v, result.querySelector('b')?.textContent || '입력 형식 확인')
  if (history.childElementCount > 5) history.lastElementChild.remove()
  revealFeedback(result)
}
document.addEventListener('submit', (e) => {
  if (!e.target.matches('form[data-sim]')) return
  e.preventDefault()
  runExperiment(e.target)
})
document.addEventListener('reset', (e) => {
  if (!e.target.matches('form[data-sim]')) return
  if (e.target.dataset.sim === '8') mastery = 0.4
  e.target.querySelector('.history').replaceChildren()
})
document.addEventListener('input', (e) => {
  const panel = e.target.closest('[data-live]')
  if (panel) updateExperiment(panel)
})
document.addEventListener('click', (e) => {
  const b = e.target.closest('button')
  if (!b) return
  if (b.hasAttribute('data-sample')) runExperiment(b.form, b.dataset.sample)
  if (b.hasAttribute('data-answer')) answerQuestion(b)
  if (b.hasAttribute('data-branch')) diagnose(b)
})
function initLab() {
  if ($('#params')) calc()
  if ($('#budget')) advance(0)
  if ($('#goal')) choose()
}
