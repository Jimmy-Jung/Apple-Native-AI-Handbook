// JunyoungJung · 2026-12-16
async (page) => {
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  const check = (v, name) => {
    if (!v) throw Error(name)
  }
  const go = async (key) => {
    await page.evaluate((k) => {
      location.hash = k
    }, key)
    await page.waitForTimeout(85)
  }
  await page.setViewportSize({ width: 390, height: 844 })
  await go('m8-s1')
  await page.locator('#toc-toggle').click()
  check(await page.locator('#shelf').isVisible(), '모바일 목차')
  await page.locator('#toc-list [href="#m8-s2"]').click()
  await page.waitForTimeout(150)
  check(!(await page.locator('#shelf').isVisible()), '목차 닫기')
  await page.locator('#open-tools').click()
  await page.locator('[data-tab="memo"]').click()
  await page.locator('#book-tools textarea').fill('학습 기록 QA <tag>')
  await page.locator('#close-tools').click()
  await page.reload()
  await page.locator('#open-tools').click()
  await page.locator('[data-tab="memo"]').click()
  check((await page.locator('#note-m8-s2').inputValue()) === '학습 기록 QA <tag>', '메모 복원')
  await page.locator('#close-tools').click()
  await go('try-v5')
  await page.locator('[data-sample="인수분해"]').click()
  check((await page.locator('.history').innerText()).includes('p.32'), '검색')
  await page.locator('[data-sample="외계어"]').click()
  check((await page.locator('.history').innerText()).includes('근거 없음'), '빈 검색')
  await go('try-v8')
  await page.locator('[data-sample="4"]').click()
  check((await page.locator('.history').innerText()).includes('77.5%'), '검산')
  await go('try-v9')
  await page.locator('[data-sim="9"] [type=submit]').click()
  check((await page.locator('.history').innerText()).includes('회귀 A'), '회귀')
  await go('runs')
  check((await page.locator('main .list').count()) === 4, '기록')
  await go('m8-review')
  const quiz = page.locator('[data-key="m8-review"] .quiz')
  const right = await quiz.getAttribute('data-right')
  await quiz.locator('[data-answer="' + right + '"]').click()
  check((await quiz.innerText()).includes('맞습니다'), '적용')
  await go('loop')
  await page.locator('#next').click()
  check((await page.locator('#trace').innerText()).includes('checkCandidate'), '도구 요청')
  await page.locator('#budget').selectOption('1')
  for (let i = 0; i < 5; i++) await page.locator('#next').click()
  check((await page.locator('#trace').innerText()).includes('한도 종료'), '예산')
  await go('ranking')
  await page.locator('[name=semantic]').check()
  check((await page.locator('output').innerText()).includes('32쪽부터'), '순위 결합')
  await go('m4-s3')
  check(await page.locator('[data-anchor="m4-s3"]').isVisible(), '이전 링크')
  await go('m4-18')
  check(await page.locator('#m4-18').isVisible(), '용어')
  await go('notes')
  await page.locator('#json').setInputFiles({
    name: 'old.json',
    mimeType: 'application/json',
    buffer: Buffer.from(
      JSON.stringify({ notes: { m6: '기존 메모' }, done: { m6: true }, last: 'm6-s1', applied: { 6: true } })
    )
  })
  await page.waitForTimeout(200)
  check((await page.locator('main').innerText()).includes('기존 메모'), '이전 형식 노트')
  await page.locator('.return').click()
  await page.waitForTimeout(180)
  check(await page.locator('[data-key="m6-s1"]').count(), '이어서 읽기')
  return { errors }
}
