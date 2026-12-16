// JunyoungJung · 2026-12-16
async (page) => {
  const reports = []
  for (const [width, height] of [[390, 844], [1360, 844], [1920, 1360], [1920, 2160]]) {
    await page.setViewportSize({ width, height })
    await page.goto('http://127.0.0.1:8764/#intro')
    await page.reload()
    reports.push(
      await page.evaluate(async () => {
        const frame = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))
        const { data } = await import(
          document.querySelector('script[src*="app.js"]').src.replace('app.js', 'book-data.js')
        )
        const ids = data.sections.map((s) => s.id)
        const failures = []
        const before = document.querySelector('#book-count').textContent
        const sequence = [...ids.slice(1), ...ids.slice(0, -1).reverse()]
        for (const key of sequence) {
          const el = document.querySelector('[data-key="' + key + '"]')
          if (!el) {
            failures.push('missing ' + key)
            break
          }
          scrollBy(0, el.getBoundingClientRect().top - document.querySelector('#bar').offsetHeight)
          await frame()
          const current = document.querySelector('#toc-list [aria-current]')?.hash
          if (current !== '#' + key) failures.push([key, current])
        }
        if (before !== document.querySelector('#book-count').textContent) failures.push('스크롤로 읽음 수 변경')
        return { width: innerWidth, height: innerHeight, moves: sequence.length, failures: failures.slice(0, 6) }
      })
    )
  }
  return reports
}
