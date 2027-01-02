'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),cp=require('node:child_process');
const baseline='2d213a3675e27e9f0df42eb2d463b9102af8b3dd';
const original=cp.execFileSync('git',['show',baseline+':_layouts/default.html'],{encoding:'utf8'});
const names=['site-seo','site-assets','site-header','site-drawer','site-data','site-scripts','site-pwa'];
let reconstructed=fs.readFileSync('_layouts/default.html','utf8');
const at=(rev,file)=>cp.execFileSync('git',['show',rev+':'+file],{encoding:'utf8'});
// V1.4 reviewed deltas, pinned to immutable commits; unrelated bytes remain protected.
const v14base='293eb2e491056de29a2b826a466b1aead4810afd';
const v14default='2a0db15cd1cf1aab77ae0a4d7b7bb51fa5b2a69b';
const p03base='00c7e9cb03a5276bab66bd1dc4617c7d2188c890';
assert.equal(at(p03base,'_layouts/default.html'),at(v14default,'_layouts/default.html'),'prior V1.4 exact reviewed delta');
assert.ok(reconstructed.includes('include receiver-shell.html content=wb_content')&&reconstructed.includes("page.collection == 'literature'")&&reconstructed.includes("page.url == '/admin/'"),'P03 shared layout and reading/admin exclusions');
assert.equal((reconstructed.match(/<main class="wrap">/g)||[]).length,1,'one preserved content entry');
const shell=fs.readFileSync('_includes/receiver-shell.html','utf8');assert.ok(shell.includes('{{ include.content }}')&&shell.includes('include site-header.html')&&shell.includes('include site-drawer.html'));

reconstructed=at(v14base,'_layouts/default.html');
for(const name of names){
 const marker='{% include '+name+'.html %}';
 assert.equal(reconstructed.split(marker).length,2,name+' must be included once');
 let part=fs.readFileSync('_includes/'+name+'.html','utf8');
 if(name==='site-assets'){
  // P03: verify only the explicit receiver stylesheet and reading-only theme change.
  const priorAssets=at(p03base,'_includes/site-assets.html');
  const receiverAsset="\n{% unless page.url == '/admin/' %}<link rel=\"stylesheet\" href=\"{{ '/assets/css/receiver.css' | relative_url }}?v={{ site.time | date: '%s' }}\">{% endunless %}\n";
  assert.ok(part.endsWith(receiverAsset));part=part.slice(0,-receiverAsset.length);
  const themeGate="d.dataset.theme={% if page.layout == 'thread' or page.collection == 'literature' or page.collection == 'lit_versions' or page.layout == 'lit-version' %}localStorage.getItem('wb:theme')||'day'{% elsif page.url == '/admin/' %}localStorage.getItem('wb:theme')||'day'{% else %}'day'{% endif %};";
  assert.ok(part.includes(themeGate));part=part.replace(themeGate,"d.dataset.theme=localStorage.getItem('wb:theme')||'day';");
  assert.equal(part,priorAssets,'unrelated asset and privacy gates preserved');
  // P01: reverse the three reviewed fiction route moves, protect all other bytes.
  for(const [before,after] of [["{% if page.url == '/' %}\n{%- comment -%} V3.1:","{% if page.url == '/fiction/' %}\n{%- comment -%} V3.1:"],["{% if page.url == '/' or page.url == '/literature/indigenous/' or page.url == '/literature/engineering/' %}","{% if page.url == '/fiction/' or page.url == '/literature/indigenous/' or page.url == '/literature/engineering/' %}"],["{%- if page.url == '/' or page.url == '/about/'","{%- if page.url == '/' or page.url == '/fiction/' or page.url == '/about/'"]]){assert.equal(part.split(after).length,2,'P01 scoped asset route');part=part.replace(after,before);}
  const fontBase=at('addad51c7b4cc792d0b7a3b8600926bbe7c393ef','_includes/site-assets.html');
  const fontSetup="{%- assign wb_serif_weights = '400;600;700' -%}\n{%- if page.url == '/' or page.url == '/about/' or page.url == '/privacy/' or page.url == '/support/' or page.url == '/offline/' -%}{%- assign wb_serif_weights = '600;700' -%}{%- endif -%}\n{%- capture wb_font_url -%}https://fonts.googleapis.com/css2?family=Noto+Sans+TC:wght@400;500;700&family=Noto+Serif+TC:wght@{{ wb_serif_weights }}&display=swap{%- endcapture -%}\n";
  const fontExpected=fontBase.replace("{% if page.url == '/' %}\n",fontSetup+"{% if page.url == '/' %}\n").replaceAll("https://fonts.googleapis.com/css2?family=Noto+Sans+TC:wght@400;500;700&family=Noto+Serif+TC:wght@{% if page.url == '/' %}600;700{% else %}400;600;700{% endif %}&display=swap",'{{ wb_font_url }}').replace("https://fonts.googleapis.com/css2?family=Noto+Sans+TC:wght@400;500;700&family=Noto+Serif+TC:wght@600;700&display=swap",'{{ wb_font_url }}');
  assert.equal(part,fontExpected,'only reviewed font URL and route weight changes');
  part=fontBase;
  const tocAsset="{% if page.layout == 'thread' or page.collection == 'literature' %}<link rel=\"stylesheet\" href=\"{{ '/assets/css/scroll-toc.css' | relative_url }}?v={{ site.time | date: '%s' }}\">{% endif %}\n";
  assert.ok(part.endsWith(tocAsset),'C shared stylesheet route');
  part=part.slice(0,-tocAsset.length);
  // V3.1 explicitly reviewed homepage font scheduling change; keep all other
  // template bytes protected by the original reconstruction assertion.
  const before=cp.execFileSync('git',['show','10755d236f16a5595ac29e7dbd15f30b9f833883:_includes/site-assets.html'],{encoding:'utf8'});
  const approved=cp.execFileSync('git',['show','bf1f91e00875c22366c488dc10e642981078eb98:_includes/site-assets.html'],{encoding:'utf8'});
  assert.notEqual(approved,before,'approved font change must exist');
  assert.equal(part,at('de513648052ca1deb7d0a6b183e2cadf930a3716','_includes/site-assets.html'),'V1.4 assets exact reviewed delta');
  part=before;
 }
 if(name==='site-header'){
  assert.equal(part,at('0cb59fb13d1914a6eaad9a294b73decb88a44310','_includes/site-header.html'),'V1.4 header exact reviewed delta');
  part=at(v14base,'_includes/site-header.html');
 }
 if(name==='site-data'){
  const novelBase=at('587712ccb95778fced26619a1e2ebdacabe5e6ba','_includes/site-data.html');
  const novelTag=novelBase.match(/<script id="novels" type="application\/json">([^\n]*)<\/script>\n/);
  assert.ok(novelTag,'previous novel metadata');
  assert.equal(fs.readFileSync('_includes/novel-metadata.json','utf8'),novelTag[1]+'\n','shared metadata same fields');
  const novelGate="{% if wb_char_novel == '/novel/' or page.layout == 'thread' or page.url == '/admin/' or page.url == '/shelf/' or page.url == '/member/' or page.url == '/favorites/' or page.url == '/my-comments/' %}\n<script id=\"novels\" type=\"application/json\">{% include novel-metadata.json %}</script>\n{% endif %}\n";
  assert.equal(part,novelBase.replace(novelTag[0],novelGate),'novel data route guard only');
  part=novelBase;
  const before=at('b368d9eb656e8dfc75f8f248e59a5aeefdeab418','_includes/site-data.html');
  const gate="{%- assign wb_char_novel = page.url | slice: 0, 7 -%}\n{%- assign wb_char_research = page.url | slice: 0, 12 -%}\n{% if wb_char_novel == '/novel/' or wb_char_research == '/literature/' or page.layout == 'thread' or page.url == '/admin/' or page.url == '/shelf/' %}\n",end="{% endif %}\n";
  const pos=before.indexOf('{% comment %} 共用小說資料');
  assert.equal(part,gate+before.slice(0,pos)+end+before.slice(pos),'character data route guard only');
  part=before;
 }
 if(name==='site-scripts'){
  const researchRoute="{% assign wb_research_prefix = page.url | slice: 0, 12 %}{% if wb_research_prefix == '/literature/' or page.url == '/shelf/' or page.url == '/member/' or page.url == '/favorites/' or page.url == '/my-comments/' %}{% include research-index.html %}{% endif %}\n";
  assert.equal(part.split(researchRoute).length,2,'research index consumer route');
  part=part.replace(researchRoute,"{% include research-index.html %}\n");
  const tocScript="{% if page.layout == 'thread' or page.collection == 'literature' %}<script src=\"{{ '/assets/js/scroll-toc.js' | relative_url }}?v={{ site.time | date: '%s' }}\"></script>{% endif %}\n";
  assert.ok(part.endsWith(tocScript),'C shared script route');
  part=part.slice(0,-tocScript.length);
  // V3.1 01b: the novel page module follows the existing novel-media route guard.
  const novelBefore="{% assign page_prefix = page.url | slice: 0, 7 %}{% if page_prefix == '/novel/' %}<script src=\"{{ '/assets/js/novel-media.js' | relative_url }}?v={{ site.time | date: '%s' }}\"></script>{% endif %}";
  const novelAfter="{% assign page_prefix = page.url | slice: 0, 7 %}{% if page_prefix == '/novel/' %}<script src=\"{{ '/assets/js/novel-page.js' | relative_url }}?v={{ site.time | date: '%s' }}\"></script><script src=\"{{ '/assets/js/novel-media.js' | relative_url }}?v={{ site.time | date: '%s' }}\"></script>{% endif %}";
  assert.equal(part.split(novelAfter).length,2,'novel-only script guard');
  part=part.replace(novelAfter,novelBefore);
  // V3.1 01a: reverse only the approved shelf-only route before byte-for-byte comparison.
  const shelfRoute="{% if page.url == '/shelf/' %}<script src=\"{{ '/assets/js/bookshelf.js' | relative_url }}?v={{ site.time | date: '%s' }}\"></script>{% endif %}\n";
  assert.equal(part.split(shelfRoute).length,2,'shelf-only script guard');
  part=part.replace(shelfRoute,'');
  // Member collections: only the two reviewed route guards may differ.
  const before=at(v14base,'_includes/site-scripts.html');
  const expected=before
   .replace("{% if page.url == '/member/' %}<script src=\"{{ '/assets/js/member-favorites.js'","{% if page.url == '/member/' or page.url == '/favorites/' %}<script src=\"{{ '/assets/js/member-favorites.js'")
   .replace("{% if page.url == '/member/' %}<script src=\"{{ '/assets/js/member-comments.js'","{% if page.url == '/member/' or page.url == '/my-comments/' %}<script src=\"{{ '/assets/js/member-comments.js'");
  assert.notEqual(expected,before,'reviewed collection route changes must exist');
  assert.equal(part,expected,'collection route guards exact reviewed delta');
  part=before;
 }
 reconstructed=reconstructed.replace(marker+'\n',()=>part);
}
assert.equal(reconstructed,original,'reassembled template must match original exactly');
console.log('PASS seven components reassemble byte-for-byte after reversing the reviewed V3.1, V1.4 and collection route deltas');
for(const file of ['index.html','novel/shanhai/index.html','t/shanhai01/index.html','member/index.html','shelf/index.html','admin/index.html','taiwan/index.html','era/index.html','literature/index.html']){
 const html=fs.readFileSync('_site/'+file,'utf8');
 for(const marker of ['<header class="top">','id="drawer"','window.BASE =','SKIP_WAITING','<footer class="foot">'])assert.equal(html.split(marker).length,2,file+' '+marker);
 assert.equal(html.includes('class="wb-receiver"'),!file.startsWith('t/')&&!file.startsWith('admin/'),file+' receiver route');
 const needsResearch=/^(literature\/|shelf\/|member\/|favorites\/|my-comments\/)/.test(file);
 assert.equal(html.includes('id="wb-research-index"'),needsResearch,file+' research index route');
 if(needsResearch)assert.ok(html.indexOf('id="wb-research-index"')<html.indexOf('assets/js/research-member.js'),file+' research index order');
 const needsNovels=/^(novel\/|t\/|admin\/|shelf\/|member\/|favorites\/|my-comments\/)/.test(file);
 assert.equal(html.includes('id="novels"'),needsNovels,file+' novel payload route');
 const needsChars=/^(novel\/|t\/|literature\/|admin\/|shelf\/)/.test(file);
 assert.equal(html.includes('id="chars"'),needsChars,file+' character payload route');
 if(needsChars)assert.ok(html.indexOf('id="chars"')<html.indexOf('assets/app.js'),file+' character data before app');
 assert.ok(html.indexOf('assets/js/reading-store.js')<html.indexOf('assets/app.js'),file+' reading store before app');
 assert.ok(html.indexOf('assets/js/reading-sync.js')<html.indexOf('assets/cloud.js'),file+' sync before cloud');
 const shelfScript=html.indexOf('assets/js/bookshelf.js');
 assert.equal(shelfScript>=0,file==='shelf/index.html',file+' shelf module only where needed');
 if(shelfScript>=0)assert.ok(html.indexOf('assets/app.js')<shelfScript&&shelfScript<html.indexOf('assets/cloud.js'),file+' shelf script ordering');
 const novelScript=html.indexOf('assets/js/novel-page.js');
 assert.equal(novelScript>=0,file.startsWith('novel/'),file+' novel module only on novel introduction');
 if(novelScript>=0)assert.ok(html.indexOf('assets/app.js')<novelScript&&novelScript<html.indexOf('assets/js/novel-media.js')&&novelScript<html.indexOf('assets/cloud.js'),file+' novel script ordering');
 console.log('PASS rendered layout '+file);
}

const core=fs.readFileSync('_site/assets/app.js','utf8'),shelfModule=fs.readFileSync('_site/assets/js/bookshelf.js','utf8');
assert.ok(!core.includes('window.WBRenderShelf = function')&&core.includes('window.WBCollectionTabs=function'),'common tabs retained; shelf renderer removed');
assert.ok(shelfModule.includes('window.WBRenderShelf = function')&&shelfModule.includes('window.WBReadingStore.onChange'),'shelf render and subscription retained');

const novelModule=fs.readFileSync('_site/assets/js/novel-page.js','utf8');
assert.ok(!core.includes("var feed = document.querySelector('.feed')")&&novelModule.includes('checkContinue')&&novelModule.includes('roles-only'),'novel behavior moved from global script');
