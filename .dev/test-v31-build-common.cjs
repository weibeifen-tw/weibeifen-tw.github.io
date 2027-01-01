'use strict';
const fs=require('node:fs'),cp=require('node:child_process'),assert=require('node:assert/strict'),yaml=require('js-yaml');
const base='51b865a3b7e42a575b15da991c99814d010f2d20';
const paths=[".github/workflows/build-check.yml",".github/workflows/deploy-pages.yml",".github/workflows/research-selftest.yml"];
const ranges=[["      - name: 從核准 SVG 封面產生 JPEG 社群分享圖","      - name: 工程教材全冊瀏覽器驗收"],["      - name: 從核准 SVG 封面產生 JPEG 社群分享圖","      - name: 作品及章節 SEO 與 JPEG 分享圖驗收"],["      - name: GitHub Pages 官方 Jekyll 建置（含假資料）","      - name: 檢查正式輸出：網站地圖"]];
const replacements=["      - name: 共用網站建置（分享圖、Jekyll、內容版本化）\n        uses: ./.github/actions/build-site\n\n","      - name: 共用網站建置（分享圖、Jekyll、內容版本化）\n        uses: ./.github/actions/build-site\n\n","      - name: 共用網站建置（隔離假資料）\n        uses: ./.github/actions/build-site\n        with:\n          generate-og: 'false'\n          fingerprint-self-test: 'false'\n"];
const read=p=>fs.readFileSync(p,'utf8');
for(let i=0;i<paths.length;i++){
 const before=cp.execFileSync('git',['show',base+':'+paths[i]],{encoding:'utf8'});
 const a=before.indexOf(ranges[i][0]),b=before.indexOf(ranges[i][1],a);
 assert.ok(a>=0&&b>a,paths[i]);
 const expected=before.slice(0,a)+replacements[i]+before.slice(b);
 const actual=read(paths[i]);
 const v4Step="      - name: V4 全站共用閱讀版型一致性\n        run: CHROME_PATH=\"$(command -v google-chrome || command -v chromium)\" node .dev/test-v4-shared-reader.cjs\n\n";
 if(i===0){assert.equal(actual.split(v4Step).length,2,'V4 mandatory reader gate');}
 const p01Old="          n=$(grep -o 'class=\"bk\"' _site/index.html | wc -l); echo \"首頁書架小說：$n\"; test \"$n\" -gt 0",p01New="          n=$(grep -o 'class=\"bk\"' _site/fiction/index.html | wc -l); echo \"小說首頁書架：$n\"; test \"$n\" -gt 0\n          node .dev/test-p01-receiver.cjs";
 if(i===0)assert.equal(actual.split(p01New).length,2,'P01 novel shelf and receiver gates');
 const p01FontMoves=[["          const home=fs.readFileSync('_site/index.html','utf8');","          const home=fs.readFileSync('_site/fiction/index.html','utf8');"],["          for(const p of ['member/index.html','novel/shanhai/index.html','t/shanhai01/index.html']){","          for(const p of ['index.html','member/index.html','novel/shanhai/index.html','t/shanhai01/index.html']){"]];
 if(i===0)for(const [oldPath,newPath] of p01FontMoves)assert.equal(actual.split(newPath).length,2,'P01 font regression route');
 const comparable=i===0?p01FontMoves.reduce((s,[oldPath,newPath])=>s.replace(newPath,oldPath),actual.replace(v4Step,'').replace(p01New,p01Old)):actual;
 if(i===0)assert.equal(comparable,expected.replace('      - name: T03 Chromium 隔離瀏覽器整合','      - name: V3.1 10 共用建置與安全關卡一致性\n        run: node .dev/test-v31-build-common.cjs\n\n      - name: T03 Chromium 隔離瀏覽器整合'));
 else assert.equal(actual,expected,paths[i]+' unchanged triggers, gates, permissions and tests');
}
const action=yaml.load(read('.github/actions/build-site/action.yml'));
assert.equal(action.runs.using,'composite');
assert.deepEqual(Object.keys(action.inputs).sort(),['fingerprint-self-test','generate-og']);
assert.equal(action.inputs['generate-og'].default,'true');
assert.equal(action.inputs['fingerprint-self-test'].default,'true');
const [og,jekyll,self,version]=action.runs.steps;
assert.equal(action.runs.steps.length,4);
assert.equal(og.if,"inputs.generate-og == 'true'");
assert.equal(og.run,'python3 -m venv /tmp/wb-og-venv\n/tmp/wb-og-venv/bin/python -m pip install --disable-pip-version-check "CairoSVG==2.8.2" "Pillow==12.0.0"\n/tmp/wb-og-venv/bin/python .github/scripts/generate_novel_og.py\n');
assert.equal(jekyll.uses,'actions/jekyll-build-pages@v1');
assert.deepEqual(jekyll.with,{source:'./',destination:'./_site'});
assert.equal(self.if,"inputs.fingerprint-self-test == 'true'");
assert.equal(self.run,'python3 .github/scripts/fingerprint_assets.py --self-test');
assert.equal(version.run,'# The official Jekyll container writes output as root; restrict ownership repair to generated files.\nsudo chown -R --no-dereference "$(id -u):$(id -g)" _site\npython3 .github/scripts/fingerprint_assets.py _site\n');
for(const step of [og,self,version])assert.equal(step.shell,'bash');
console.log('PASS shared build action and exact unchanged security gates, triggers, tests and permissions');
