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
