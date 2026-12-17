// JunyoungJung · 2026-12-16 · playwright-cli run-code --filename=...
async (page) => {
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  const reports = []
  for (const width of [390, 1024, 1360]) {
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
          anchors = [],
          layout = []
        let tested = 0,
          codeBlocks = 0,
          figures = 0
        function checkLayout(root, key) {
          for (const details of root.querySelectorAll('details:has(pre)')) details.open = true
          for (const pre of root.querySelectorAll('pre')) {
            const box = pre.closest('.handbook-code')
            const button = box?.querySelector('button')
            const swift = pre.querySelector('code.language-swift')
            const output = box?.querySelector('div > span')?.textContent === 'Mac에서 확인한 출력'
            if (output ? pre.querySelector('span') : !swift?.querySelector('.hljs-keyword, .hljs-meta'))
              layout.push([key, 'syntax'])
            if (key.startsWith('foundation-') && pre.textContent !== data.topics[key.slice(11)][5])
              layout.push([key, 'source'])
            if (/^v\d+$/.test(key) && pre.textContent !== data.P[key.slice(1)].code)
              layout.push([key, 'source'])
            if (key === 'foundation-0') {
              const colors = ['keyword', 'title', 'type', 'number'].map((name) => {
                const token = pre.querySelector('.hljs-' + name)
                return token && getComputedStyle(token).color
              })
              if (colors.includes(null) || new Set([...colors, getComputedStyle(pre).color]).size !== 5)
                layout.push([key, 'colors'])
            }
            if (
              !button ||
              !pre.clientWidth ||
              button.getBoundingClientRect().bottom > pre.getBoundingClientRect().top + 1 ||
              pre.clientWidth < box.clientWidth - 1 ||
              pre.scrollWidth > pre.clientWidth + 1 ||
              box.scrollWidth > box.clientWidth + 1 ||
              getComputedStyle(button).whiteSpace !== 'nowrap'
            )
              layout.push([key, 'code'])
            codeBlocks++
          }
          for (const svg of root.querySelectorAll('figure svg')) {
            const rect = svg.getBoundingClientRect()
            if (!rect.width) continue
            const frame = svg.closest('figure').getBoundingClientRect()
            if (
              rect.top < frame.top - 1 ||
              rect.bottom > frame.bottom + 1 ||
              getComputedStyle(svg).transform !== 'none'
            )
              layout.push([key, 'figure'])
            figures++
          }
          if (key === 'm6-s1') {
            const model = root.querySelector('.model-diagram')
            const diagram = model?.querySelector('svg')?.getBoundingClientRect()
            const slim = model?.querySelector('.slim')?.getBoundingClientRect()
            if (
              !diagram ||
              !slim ||
              !!diagram.width === !!slim.width ||
              (innerWidth === 390 && !slim.width) ||
              (innerWidth === 1360 && !diagram.width) ||
              diagram.width > model.clientWidth + 1
            )
              layout.push([key, 'model'])
          }
        }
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
          if (id !== 'intro') {
            const task = el?.querySelector('.lesson-task')
            const related = el?.querySelector('.connection a')
            if (!task?.querySelector('details > summary') || !task.querySelector('details > p') ||
                !related || !data.sections.some(s => '#' + s.id === related.hash))
              blocks.push(id + ' 과제·연결')
          }
          if (el) checkLayout(el, id)
          tested++
        }
        const extras = [
          'how', 'setup', 'map/folders',
          ...Array.from({length: 5}, (_, i) => 'learn/' + i),
          ...data.sections.filter(s => s.module).map(s => 'map/' + s.id),
          ...data.M.flatMap(m => m.terms.map((_,i) => 'm' + m.id + '-' + i)),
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
          checkLayout(document.querySelector('main'), key)
          if (!document.querySelector('main h1')) bad.push(key)
          if (/^m[0-9]+-[0-9]+$/.test(key) && !document.getElementById(key)) bad.push(key)
          if (key.startsWith('map/') && key !== 'map/folders' &&
              !document.querySelector('main .study-block')) bad.push(key)
          if (document.documentElement.scrollWidth > innerWidth + 1) wide.push(key)
        }
        for (const v of data.P) {
          await open('try-v' + v.id)
          if (!document.querySelector('[data-anchor="try-v' + v.id + '"]')) anchors.push(v.id)
        }
        return {
          width: innerWidth,
          tested,
          extras: extras.length,
          bad,
          wide,
          blocks,
          anchors,
          codeBlocks,
          figures,
          layout
        }
      })
    )
  }
  return { reports, errors: [...new Set(errors)] }
}
