// JunyoungJung · 2026-12-16
async (page) => {
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  const results = await page.evaluate(async () => {
    const checks = []
    const go = async (key) => {
      if (location.hash === '#' + key) return
      await new Promise((r) => {
        addEventListener('hashchange', r, { once: true })
        location.hash = key
      })
    }
    for (let i = 1; i <= 15; i++) {
      for (const suffix of ['-s1', '-review']) {
        if (i === 4 && suffix === '-s1') await go('memory-1')
        else await go('m' + i + suffix)
        const quiz = document.querySelector(
          '.quiz[data-module="' + i + '"][data-kind="' + (suffix === '-review' ? 'apply' : 'predict') + '"]'
        )
        if (!quiz) {
          checks.push('missing ' + i + suffix)
          continue
        }
        for (const v of [1 - Number(quiz.dataset.right), Number(quiz.dataset.right)]) {
          quiz.querySelector('[data-answer="' + v + '"]').click()
          if (
            !quiz
              .querySelector('.feedback')
              .textContent.startsWith(v === Number(quiz.dataset.right) ? '맞습니다' : '다시')
          )
            checks.push(i + suffix)
        }
      }
      await go('j' + (i - 1))
      const buttons = document.querySelectorAll('main [data-branch]')
      if (buttons.length !== 2) checks.push('J' + i)
      for (const b of buttons) {
        b.click()
        if (!b.closest('.diagnosis').querySelector('.feedback a')) checks.push('branch ' + i)
      }
    }
    return checks
  })
  return { results, errors }
}
