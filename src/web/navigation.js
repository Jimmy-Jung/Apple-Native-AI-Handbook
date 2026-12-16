// JunyoungJung · 2026-12-16
import { icon } from './icons.js'

import { createNavigation } from './reading-ui.js'

const groups = [
  [
    '학습',
    'book',
    [
      ['intro', '교재 읽기'],
      ['evidence', '근거 찾기'],
      ['learn', '입문 수업'],
      ['code', '실전 프로젝트']
    ]
  ],
  [
    '탐색',
    'map',
    [
      ['map', '지식맵'],
      ['foundations', '기초 지식맵'],
      ['book', '개념 사전'],
      ['atlas', '아키텍처'],
      ['fix', '문제 해결'],
      ['play', '참고 자료']
    ]
  ],
  [
    '실습',
    'lab',
    [
      ['playground', 'Playground'],
      ['lab', '시뮬레이터']
    ]
  ],
  [
    '기록',
    'save',
    [
      ['notes', '나의 학습'],
      ['runs', '실험 기록']
    ]
  ]
]
const workspace = createNavigation(
  groups.map(([title, icon, pages]) => ({ title, icon, pages })),
  'Apple Native AI',
  { help: `<button class="icon" data-help aria-label="사용 방법" title="사용 방법">${icon('help', 20)}</button>` }
)
export function navigation(page, route, resume) {
  workspace.remember('intro', '#' + resume)
  workspace.show(page, '#' + route, { intro: '#' + resume })
  if (groups[0][2].some(([id]) => id === page)) {
    document.querySelector('#workspace-pages a').classList.add('continue')
  }
}

export function category(k) {
  if (k.startsWith('map/')) return 'map'
  if (k.startsWith('learn/')) return 'learn'
  if (k === 'setup') return 'code'
  if (k === 'how') return 'intro'
  if (k === 'table') return 'play'
  if (k === 'swift') return 'code'
  if (k === 'home') return 'intro'
  if (/^v\d+$/.test(k)) return 'code'
  if (/^j\d+$/.test(k)) return 'fix'
  if (/^t\d+$/.test(k)) return 'play'
  if (/^m\d+-s8$|^play-/.test(k)) return 'play'
  if (/^m\d+-|^p\d$/.test(k)) return 'book'
  if (['loop', 'route', 'metrics', 'ranking', 'session', 'availability'].includes(k)) return 'lab'
  if (k.startsWith('foundation-')) return 'foundations'
  return groups.some((g) => g[2].some(([id]) => id === k)) ? k : 'home'
}
