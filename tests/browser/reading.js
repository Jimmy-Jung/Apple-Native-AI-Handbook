// JunyoungJung · 2026-12-16
async (page) => {
  const errors = [],
    reports = []
  const url = page.url().split('#')[0]
  const check = (ok, what) => {
    if (!ok) throw Error(what)
  }
  for (const width of [390, 1360]) {
    const context = await page
      .context()
      .browser()
      .newContext({ viewport: { width, height: 844 } })
    try {
      const view = await context.newPage()
      view.on('pageerror', (e) => errors.push(e.message))
      view.setDefaultTimeout(3500)
      const el = (selector) => view.locator(selector)
      const go = async (key) => {
        await view.goto(url + '#' + key)
        await view.waitForFunction(
          (key) => document.querySelector('#toc-list [aria-current]')?.hash === '#' + key,
          key
        )
      }
      const progress = () => el('#book-progress').evaluate((e) => e.value)
      const state = () => view.evaluate(() => JSON.parse(localStorage.getItem('nativeai-handbook-1')))
      const section = 'm8-s1',
        button = el('[data-key="m8-s1"] .read-toggle')
      await go(section)
      check(!(await el('#book-tools').isVisible()), '기본 학습 도구')
      check((await progress()) === 0, '새 브라우저')
      await view.evaluate(() =>
        scrollBy(
          0,
          document.querySelector('[data-key="m8-s2"]').getBoundingClientRect().top -
            document.querySelector('#bar').offsetHeight
        )
      )
      await view.waitForFunction(() => location.hash === '#m8-s2')
      check((await state()).last === 'm8-s2' && (await progress()) === 0, '스크롤은 위치만 저장')
      await go(section)
      await button.click()
      check((await progress()) === 1 && (await button.getAttribute('aria-pressed')) === 'true', '직접 읽음')
      await view.reload()
      check((await progress()) === 1 && (await el('[data-section="m8-s1"] i svg').count()) === 1, '읽음 복원')
      await button.click()
      check((await progress()) === 0 && (await el('[data-section="m8-s1"] i svg').count()) === 0, '읽음 취소')
      await go('m15-review')
      await view.evaluate(() => scrollTo(0, document.body.scrollHeight))
      await view.waitForTimeout(260)
      check((await progress()) === 0, '마지막 절 자동 표시')
      await el('[data-key="m15-review"] .read-toggle').click()
      check((await progress()) === 1, '마지막 절 표시')
      await go('m8-s1')
      if (width === 390) await el('#toc-toggle').click()
      await el('#toc-search').click()
      await el('#toc-query').fill('2장')
      check((await el('#toc-list .toc-chapter').count()) === 1, '목차 검색')
      await el('#toc-here').click()
      check((await el('#toc-query').inputValue()) === '', '현재 절')
      if (width === 390) await view.keyboard.press('Escape')
      await el('#book-star').click()
      await el('#type-size').click()
      if (width === 1360) {
        await el('#focus-book').click()
        check(!(await el('#shelf').isVisible()), '집중 읽기')
        await el('#focus-book').click()
      }
      await view.reload()
      check(
        (await state()).bookmarks[section] && (await el('#type-size').getAttribute('aria-pressed')) === 'true',
        '설정 복원'
      )
      await el('#open-tools').click()
      await el('[data-tab="sim"]').click()
      await el('#book-tools [name=semantic]').check()
      check((await el('#book-tools output').innerText()).includes('32쪽부터'), '본문 안에서 순위 비교')
      await el('[data-tab="basics"]').click()
      await el('.basics-list a').first().click()
      check(await el('.book-basics h1').isVisible(), '기초 지식')
      const lesson = el('.book-basics .foundation-lesson')
      const swift = lesson.locator('.handbook-code pre code.language-swift')
      check(await swift.isVisible(), '기초 지식 Swift 예제')
      check(await swift.evaluate(code => {
        const keyword = code.querySelector('.hljs-keyword')
        return keyword && getComputedStyle(keyword).color !== getComputedStyle(code).color
      }), '기초 지식 팝업의 Swift 구문 강조')
      const answer = lesson.locator('details p').first()
      check(!(await answer.isVisible()), '풀이 전 해설 접기')
      await lesson.locator('summary').click()
      check(await answer.isVisible(), '기초 지식 해설 펼치기')
      await view.keyboard.press('Escape')
      check((await el('#book-tools').isVisible()) && !(await el('.book-basics').isVisible()), '학습 도구 유지')
      await el('[data-tab="memo"]').click()
      await el('#book-tools textarea').fill('읽는 위치 확인')
      await el('#close-tools').click()
      await go('m8-s3')
      const task = el('[data-key="m8-s3"] .lesson-task')
      check(!(await task.locator('details p').isVisible()), '순위 결합 문제 해설 접기')
      await task.locator('.book-practice').click()
      const constant = el('#book-tools [name=constant]')
      for (const [k, expected] of [[1, 'A를 먼저'], [2, '동점'], [60, 'B를 먼저']]) {
        await constant.fill(String(k))
        check((await el('#book-tools output').innerText()).includes(expected), 'RRF 상수 ' + k)
      }
      await el('#close-tools').click()
      await task.locator('summary').click()
      check((await task.locator('details p').innerText()).includes('2/6'), '동점 근거')
      await el('[data-key="m8-s3"] .connection a').click()
      await el('[data-section="m8-s5"][aria-current]').waitFor({state:'attached'})
      await view.goto(url + '#notes')
      await el('[href="#book/m8-s1/memo"]').click()
      check((await el('#book-tools textarea').inputValue()) === '읽는 위치 확인', '메모 바로 열기')
      await el('#close-tools').click()
      check((await progress()) === 1 && (await state()).read['m15-review'] === true, '취소한 기록 유지')
      await view.goto(url + '#evidence')
      await el('[data-sample="인수분해"]').click()
      check((await el('.history').innerText()).includes('p.32'), '근거 찾기')
      await el('[href="#citation-check"]').click()
      await el('[data-anchor="citation-check"] details[open]').waitFor()
      reports.push({ width, progress: await progress() })
    } finally {
      await context.close()
    }
  }
  return { reports, errors }
}
