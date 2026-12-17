// JunyoungJung · 2026-12-16
// 절의 위치로 직접 이동하지 않고 본문 위에서 휠만 돌려 1장 끝을 통과한다.
async (page) => {
  const reports = []
  const url = page.url().split('#')[0]
  const expected = ['m1-s1', 'm1-s2', 'm1-s3', 'm1-s4', 'm1-s5', 'm1-s6', 'm1-review', 'm2-s1']
  for (const height of [1360, 1440, 2160]) {
    const context = await page.context().browser().newContext({ viewport: { width: 1920, height } })
    try {
      const tab = await context.newPage()
      const errors = []
      tab.on('pageerror', (e) => errors.push(e.message))
      await tab.goto(url + '#m1-s1')
      await tab.locator('[data-key="m1-s1"]').waitFor()
      await tab.mouse.move(1100, height / 2)
      const seen = []
      // 긴 절에서도 실제 휠 입력으로 각 경계를 순서대로 지나는지 확인한다.
      for (let i = 0; i < 120; i++) {
        const { key, last, remaining } = await tab.evaluate(() => ({
          key: document.querySelector('#toc-list [aria-current]').dataset.section,
          last: document.querySelector('main').lastElementChild.dataset.key,
          remaining: document.documentElement.scrollHeight - innerHeight - scrollY
        }))
        if (key !== seen.at(-1)) seen.push(key)
        if (key === 'm2-s1') break
        if (remaining < 1) throw Error([height, '스크롤 중단', key, last].join(' · '))
        await tab.mouse.wheel(0, 240)
        await tab.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))))
      }
      if (seen.join() !== expected.join()) throw Error([height, ...seen].join(' · '))
      if ((await tab.locator('#book-progress').evaluate((bar) => bar.value)) !== 0)
        throw Error('스크롤로 읽음 수 변경')
      reports.push({ height, seen, errors })
    } finally {
      await context.close()
    }
  }
  return reports
}
