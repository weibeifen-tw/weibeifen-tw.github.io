'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),yaml=require('js-yaml');
const root=path.join(__dirname,'..'),source=yaml.load(fs.readFileSync(path.join(root,'_data/novels.yml'),'utf8'));
const expected=Object.fromEntries(Object.entries(source).map(([id,n])=>[id,Object.fromEntries(Object.entries(n).filter(([k])=>['title','split'].includes(k)))]));
const omitted=['reading_info','world_note','fiction_note','history','visuals','stories','comic_alts','series_note'];
const previous=Object.fromEntries(Object.entries(source).map(([id,n])=>[id,Object.fromEntries(Object.entries(n).filter(([k])=>!omitted.includes(k)))]));
for(const p of ['index.html','member/index.html','shelf/index.html','novel/shanhai/index.html','t/shanhai01/index.html','admin/index.html']){
const h=fs.readFileSync(path.join(root,'_site',p),'utf8'),m=h.match(/<script id="novels" type="application\/json">([\s\S]*?)<\/script>/);
assert.ok(m,p);assert.deepEqual(JSON.parse(m[1]),expected,p);
console.log(p+' novel JSON bytes '+Buffer.byteLength(m[1]));
}
console.log('Previous compact novel JSON bytes '+Buffer.byteLength(JSON.stringify(previous)));
