// JunyoungJung · 2026-12-16
import { icon } from './icons.js'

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
const last = new Map()
export function navigation(page, route, resume) {
  const group = groups.find((g) => g[2].some(([id]) => id === page)) || groups[0]
  last.set(group, route)
  if (page !== 'intro') last.set(groups[0], group === groups[0] ? route : resume)
  const rail = document.querySelector('#workspace-rail')
  rail.innerHTML =
    '<img width="34" height="34" src="mark.svg" alt="Apple Native AI">' +
    groups
      .map(
        (g) =>
          `<a href="#${last.get(g) || g[2][0][0]}" ${group === g ? 'aria-current="page"' : ''}>${icon(g[1], 21)}<span>${g[0]}</span></a>`
      )
      .join('')
  rail.insertAdjacentHTML(
    'beforeend',
    `<button class="icon" data-help aria-label="사용 방법" title="사용 방법">${icon('help', 20)}</button>`
  )
  const tabs = document.querySelector('#workspace-pages')
  tabs.setAttribute('aria-label', group[0] + ' 메뉴')
  tabs.innerHTML = group[2]
    .map(
      ([key, title]) =>
        `<a href="#${key === 'intro' ? resume : key}" class="${key === 'intro' ? 'continue' : ''}" ${key === page ? 'aria-current="page"' : ''}>${title}</a>`
    )
    .join('')
  const selected = tabs.querySelector('[aria-current]')
  if (selected) tabs.scrollLeft = selected.offsetLeft - (tabs.clientWidth - selected.offsetWidth) / 2
  document.body.dataset.page = page
}

export function category(k) {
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
