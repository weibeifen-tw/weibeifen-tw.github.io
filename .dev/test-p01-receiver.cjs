'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict');
const read=f=>fs.readFileSync('_site/'+f,'utf8');
const home=read('index.html'),fiction=read('fiction/index.html');
for(const route of ['fiction','literature/philosophy','literature/society','literature/engineering','literature/science','literature/literary','literature/indigenous']){
 assert.ok(fs.existsSync('_site/'+route+'/index.html'),route);
 assert.ok(home.includes('href="/'+route+'/" data-receiver-channel'),route+' in fallback');
}
assert.equal((home.match(/data-receiver-channel>/g)||[]).length,7);
assert.ok(!home.includes('id="ex-shelf"')&&fiction.includes('id="ex-shelf"'));
assert.ok(!home.includes('assets/js/home.js')&&fiction.includes('assets/js/home.js'));
assert.ok(home.includes('assets/js/receiver.js')&&!fiction.includes('assets/js/receiver.js'));
assert.ok(home.includes('assets/css/receiver.css')&&!fiction.includes('assets/css/receiver.css'));
assert.ok(!home.includes('assets/css/bookshelf.css')&&fiction.includes('assets/css/bookshelf.css'));
assert.ok(home.includes('href="/member/" aria-label="個人書櫃"')&&home.includes('data-receiver-search'));
for(const route of ['/fiction/characters/','/taiwan/','/era/'])assert.ok(fiction.includes('href="'+route+'"'),route);
assert.ok(read('novels/index.html').includes('/taiwan/')&&read('characters/index.html').includes('/taiwan/'),'old redirects preserved');
assert.ok(fs.existsSync('_site/fiction/characters/index.html'));
console.log('PASS P01 receiver, seven real routes, migrated shelf, private data boundary and legacy aliases');

// P02 uses the same built-page gate, with real browser actions on an isolated local server.
require('node:child_process').execFileSync(process.execPath,[require('node:path').join(__dirname,'test-p02-receiver-browser.cjs')],{stdio:'inherit'});
