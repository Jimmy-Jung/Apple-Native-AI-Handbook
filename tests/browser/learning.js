// JunyoungJung · 2026-12-16 · 새 브라우저에서 안내, 개념, 수업과 이전 기록을 확인한다.
async page => {
  const root = page.url().split('#')[0]
  const reports = [], errors = []
  for (const width of [390, 1360]) {
    const tab = await page.context().browser().newPage({ viewport: {width, height: 844} })
    tab.setDefaultTimeout(7000)
    tab.on('pageerror', e => errors.push(e.message))
    const el = selector => tab.locator(selector)
    const check = (ok, what) => { if (!ok) throw Error(width + ' · ' + what) }
    const go = async (key, selector) => {
      await tab.goto(root + '#' + key)
      await el(selector).first().waitFor({state: 'attached'})
      check(await tab.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), '너비 ' + key)
    }
    const saved = () => tab.evaluate(() => JSON.parse(localStorage.getItem('nativeai-handbook-1')))
    try {
      await go('intro', '.book-intro')
      check(await el('#toc-list [href="#intro"]').count() === 1, '서문 중복')
      check(await el('.book-intro .read-toggle').count() === 0, '서문 읽음')
      check(!await el('#book-star').isVisible() && !await el('#open-tools').isVisible(), '서문 도구')
      check(await el('#book-progress').getAttribute('max') === '108', '진도 분모')
      await el('.book-intro a[href="#m1-s1"]').click()
      await el('#open-tools').waitFor()
      await go('m8-s2', '[data-section="m8-s2"][aria-current]')
      await el('#open-tools').click()
      await el('[data-tab=words]').click()
      check((await el('#book-tools').innerText()).includes('Citation'), '인용 개념')
      await el('#close-tools').click()
      await go('m8-s3', '[data-section="m8-s3"][aria-current]')
      await el('#open-tools').click()
      await el('[data-tab=words]').click()
      check((await el('#book-tools').innerText()).includes('Cosine Similarity'), '검색 개념')
      await el('[data-tab=sim]').click()
      await el('[data-choice="21"]').click()
      check((await el('.study-question [role=status]').innerText()).includes('맞습니다'), '절별 사례')
      await el('[data-tab=memo]').click()
      await el('#book-tools textarea').fill('사전연결검사 <tag>')
      await el('#close-tools').click()
      await go('intro', '[data-section=intro][aria-current]')
      check((await saved()).last === 'm8-s3', '서문으로 이동 후 읽던 절 보존')
      await tab.goto(root)
      await tab.reload()
      await el('[data-section="m8-s3"][aria-current]').waitFor({state:'attached'})
      await el('#page-controls [data-action=search]').click()
      await el('#query').fill('사전연결검사')
      await el('#results [href="#book/m8-s3/memo"]').click()
      check(await el('#book-tools textarea').inputValue() === '사전연결검사 <tag>', '저장된 메모 찾기')
      await el('#close-tools').click()
      await go('map/m8-s3', '.study-block')
      await el('main [href="#m8-21"]').first().click()
      await el('[data-level="m8-21"]').last().click()
      check((await saved()).levels['m8-21'] === '복습 필요', '개념 상태')
      await go('book', '#term-query')
      await el('#term-query').fill('Hybrid Search')
      check(await el('[data-dictionary] a[href="#m8-21"]').isVisible(), '사전 검색')
      check(!await el('[data-dictionary] a[href="#m8-13"]').isVisible(), '사전 필터')
      await go('learn', '[data-step="0"]')
      await el('[data-response="0"]').click()
      check(!await el('.next-step').isVisible(), '오답으로 완료되지 않음')
      for (const [i,answer] of [1,0,1,0,1].entries()) {
        await el(`[data-step="${i}"] [data-response="${answer}"]`).click()
        if (i === 0) {
          await tab.reload()
          await el('[data-step="1"]').waitFor()
        } else if (i !== 4) await el('.next-step a').click()
      }
      check((await el('#course-progress').innerText()).includes('5개 완료'), '수업 완료')
      await el('.next-step a').click()
      await el('main a[href="#v0"]').first().click()
      await el('[data-complete=v0]').click()
      check((await saved()).done.v0, '프로젝트 완료')
      await go('how','main h1')
      check((await el('main h1').first().innerText()).includes('읽는 방법'), '사용법 유지')
      await go('setup','main h1')
      check((await el('main h1').first().innerText()).includes('실습 환경'), '실습 안내 유지')
      await go('notes','#json')
      check((await el('main').innerText()).includes('복습 필요'), '복습 목록')
      await el('#json').setInputFiles({name:'notes.json',mimeType:'application/json',buffer:Buffer.from(
        JSON.stringify({notes:{how:'옛 메모',setup:'환경 기록'}, bookmarks:{intro:true}, done:{}, read:{intro:true,how:true,setup:true}, last:'setup'})
      )})
      await el('textarea[data-note=how]').waitFor()
      check(await el('textarea[data-note=how]').inputValue() === '옛 메모', '이전 메모 보존')
      check((await saved()).last === 'm8-s3', '안내가 마지막 본문을 덮어쓰지 않음')
      reports.push({width, course:5, section:'m8-s3'})
    } finally { await tab.close() }
  }
  return {reports,errors}
}
