// JunyoungJung · 2026-12-16 · playwright-cli run-code --filename=...
async (page) => {
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  const reports = []
  for (const width of [390, 1360]) {
    await page.setViewportSize({ width, height: 844 })
    await page.goto('http://127.0.0.1:8764/#intro')
    await page.reload()
    reports.push(
      await page.evaluate(async () => {
        const { data } = await import(
          document.querySelector('script[src*="app.js"]').src.replace('app.js', 'book-data.js')
        )
        const bad = [],
          wide = [],
          blocks = [],
          anchors = []
        let tested = 0
        async function open(key) {
          if (location.hash === '#' + key) return
          await new Promise((resolve) => {
            window.addEventListener('hashchange', () => resolve(), { once: true })
            location.hash = key
          })
        }
        for (const { id } of data.sections) {
          await open(id)
          const el = document.querySelector('[data-key="' + id + '"]')
          if (!el || document.querySelector('#toc-list [aria-current]')?.hash !== '#' + id) bad.push(id)
          if (document.documentElement.scrollWidth > innerWidth + 1) wide.push(id)
          if (!el?.querySelector('.lessonText')?.textContent.trim() || el?.innerText.includes('{{'))
            blocks.push(id)
          tested++
        }
        const extras = [
          'home',
          'map',
          'atlas',
          'book',
          'table',
          'fix',
          'play',
          'learn',
          'evidence',
          'foundations',
          'playground',
          'swift',
          'notes',
          'runs',
          'lab',
          'route',
          'loop',
          'metrics',
          'ranking',
          'availability',
          'session',
          'code',
          ...data.P.map((v) => 'v' + v.id),
          ...data.J.map((j, i) => 'j' + i),
          ...data.topics.map((t, i) => 'foundation-' + i),
          ...data.M.map((m) => 'm' + m.id + '-s7'),
          ...data.T.map((t, i) => 't' + i)
        ]
        for (const key of extras) {
          await open(key)
          if (!document.querySelector('main h1')) bad.push(key)
          if (document.documentElement.scrollWidth > innerWidth + 1) wide.push(key)
        }
        for (const v of data.P) {
          await open('try-v' + v.id)
          if (!document.querySelector('[data-anchor="try-v' + v.id + '"]')) anchors.push(v.id)
        }
        return { width: innerWidth, tested, extras: extras.length, bad, wide, blocks, anchors }
      })
    )
  }
  return { reports, errors: [...new Set(errors)] }
}
