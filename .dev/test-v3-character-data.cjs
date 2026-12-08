'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),yaml=require('js-yaml');
const root=path.join(__dirname,'..'),source=yaml.load(fs.readFileSync(path.join(root,'_data/characters.yml'),'utf8'));
const fields=['name','novel','also','color','avatar','glyph','handle','skip'];
const expected=Object.fromEntries(Object.entries(source).map(([id,ch])=>[id,Object.fromEntries(Object.entries(ch).filter(([k])=>fields.includes(k)))]));
for(const p of ['shelf/index.html','novel/shanhai/index.html','t/shanhai01/index.html','admin/index.html','literature/el001/index.html','literature/engineering/v04/index.html']){
const h=fs.readFileSync(path.join(root,'_site',p),'utf8'),m=h.match(/<script id="chars" type="application\/json">([\s\S]*?)<\/script>/);
assert.ok(m,p);assert.deepEqual(JSON.parse(m[1]),expected,p);
console.log(p+' character JSON bytes '+Buffer.byteLength(m[1]));
}
for(const p of ['index.html','member/index.html','taiwan/index.html','era/index.html','favorites/index.html','my-comments/index.html','privacy/index.html']){
 const h=fs.readFileSync(path.join(root,'_site',p),'utf8');
 assert.ok(!h.includes('id="chars"'),p+' unnecessary character JSON omitted');
 console.log('PASS '+p+' omitted character payload');
}
console.log('Original character JSON bytes '+Buffer.byteLength(JSON.stringify(source)));
