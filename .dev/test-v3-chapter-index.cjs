const fs = require('node:fs');
const assert = require('node:assert/strict');
const root = '_site/assets/';
const all = JSON.parse(fs.readFileSync(root+'posts.json','utf8'));
const groups = new Map();
for (const p of Object.values(all)) {
  if (!p.n) continue;
  if (!groups.has(p.n)) groups.set(p.n, []);
  groups.get(p.n).push({ch:p.ch,t:p.t,u:p.u,d:p.d});
}
const fullBytes = fs.statSync(root+'posts.json').size;
let count=0;
for (const [id, expected] of groups) {
  const path=root+'toc/'+id+'.json';
  const actual=Object.values(JSON.parse(fs.readFileSync(path,'utf8')));
  assert.deepEqual(actual,expected,id+' TOC mismatch');
  assert.ok(fs.statSync(path).size < fullBytes,id+' TOC not smaller');
  console.log(id+' TOC bytes '+fs.statSync(path).size+' / '+fullBytes);
  count++;
}
for (const name of fs.readdirSync(root+'toc')) {
  if (!name.endsWith('.json')) continue;
  const id=name.slice(0,-5);
  assert.deepEqual(Object.values(JSON.parse(fs.readFileSync(root+'toc/'+name,'utf8'))),groups.get(id)||[],id);
}
assert.ok(count>0);
console.log('TOC groups passed: '+count);

const duplicates = new Map();
for (const p of Object.values(all)) {
  if (!duplicates.has(p.n)) duplicates.set(p.n,new Map());
  const g=duplicates.get(p.n); g.set(p.ch,(g.get(p.ch)||0)+1);
}
const expectedSplit = [...duplicates].filter(([id,g])=>[...g.values()].some(n=>n>1)).map(([id])=>id).sort();
const shelf=fs.readFileSync('_site/shelf/index.html','utf8');
const match=shelf.match(/window\.SPLIT = "([^"]*)"\.split\(","\);/);
assert.ok(match,'shelf must retain split index');
assert.deepEqual(match[1].split(',').filter(Boolean).sort(),expectedSplit,'shelf split index must preserve duplicate chapter behavior');
for (const p of ['index.html','member/index.html','novel/shanhai/index.html','t/shanhai01/index.html','admin/index.html']) {
  assert.ok(!fs.readFileSync('_site/'+p,'utf8').includes('window.SPLIT ='),p+' must not generate shelf-only split index');
}
console.log('Shelf split scope passed');
