'use strict';
const assert=require('node:assert/strict');
async function verifyProtectionV2(page,origin){
 const cases=[
 ['wp022','open','電源側仍可能帶電'],
 ['wp023','off','不代表已確認無電'],
 ['wp024','198','圈內代數和 20 mA'],
 ['wp025','grounded','排除 SELV'],
 ['wp026','unknown','供電狀態未知'],
 ['wp027','both','不能判定已無電'],
 ['wp028','hazard','保持距離'],
 ['wp028','breath','依119指示立即 CPR'],
 ['wp029','rotation','護目鏡不能阻止工件旋轉']
 ];
 for(const [id,mode,expected] of cases){
  assert.equal((await page.goto(origin+'/literature/'+id+'/')).status(),200);
  const root=page.locator('[data-protection-lab]');assert.equal(await root.count(),1);
  await page.waitForFunction(()=>document.querySelector('[data-protection-lab]').dataset.protectionReady==='1');
  await root.locator('[data-protection-mode]').selectOption(mode);
  assert.ok((await root.locator('[data-protection-status]').textContent()).includes(expected),id+' '+expected);
  assert.ok(await root.locator('svg').isVisible());
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),id+' overflow');
 }
 console.log('PASS protection V2 eight articles');
}
module.exports={verifyProtectionV2};
