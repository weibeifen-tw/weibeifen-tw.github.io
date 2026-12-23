# 檢查正式 Jekyll 產生的網站（自我測試用）：網站地圖、註腳、證據卡、歷史版本、撤回清單、搜尋索引
# 用法：ruby .github/scripts/research_site_check.rb <_site 目錄>
Encoding.default_external = Encoding::UTF_8
require 'json'
require 'yaml'
require 'cgi'
S = ARGV[0] || '_site'; fails = []; ok = []
t = ->(name, cond) { (cond ? ok : fails) << name }
sm = File.read(File.join(S, 'sitemap.xml')) rescue ''
t.('網站地圖有現行文章', sm.include?('/literature/ind-test-a/'))
t.('網站地圖有專書首頁', sm.include?('/literature/indigenous/'))
t.('網站地圖沒有歷史版本', !sm.include?('/literature/ind-test-a/v1.0/'))
t.('網站地圖沒有撤回網址', !sm.include?('/v0.9/'))
a = File.read(File.join(S, 'literature/ind-test-a/index.html'))
t.('註腳：正文有 class="footnote" 連到 #fn:1', a.match?(/<a href="#fn:1" class="footnote"/))
t.('註腳：註腳有返回連結 reversefootnote', a.include?('class="reversefootnote"'))
t.('註腳：雙向 id（fn:1、fnref:1）', a.include?('id="fn:1"') && a.include?('id="fnref:1"'))
t.('目錄有出現（標題有 id）', a.include?('class="r-toc" data-static-toc') && !a.include?('data-toc-mode='))
t.('證據卡 EV-001～004 顯示、L3 EV-005 不顯示', %w[EV-001 EV-002 EV-003 EV-004].all? { |i| a.include?(%(id="ev-#{i}")) } && !a.include?('id="ev-EV-005"'))
t.('L1／L2 連結隱藏、EV-001 連結顯示', !a.include?('example.org/EV-003') && !a.include?('example.org/EV-004') && a.include?('example.org/EV-001'))
t.('未核讀標示為「尚未核讀」', a.include?('尚未核讀'))
v = File.read(File.join(S, 'literature/ind-test-a/v1.0/index.html'))
t.('舊版 noindex', v.include?('noindex'))
t.('舊版 EV-001 對得上→連結', v.include?('data-ev="EV-001"'))
t.('舊版 EV-002 對不上→歷史引用對應無法確認', !v.include?('data-ev="EV-002"') && v.include?('歷史引用對應無法確認'))
t.('舊版有比較區', v.include?('id="compare"'))
home = File.read(File.join(S, 'literature/indigenous/index.html'))
t.('專書首頁七卷書架，不設全書目錄', home.scan(/class="bk"/).size == 7 && !home.include?('id="wb-catalog-dialog"'))
t.('撤回清單 withdrawn.json', JSON.parse(File.read(File.join(S, 'withdrawn.json')))['urls'] == ['/literature/ind-test-a/v0.9/'])
s = JSON.parse(File.read(File.join(S, 'assets/search.json')))
t.('搜尋有文章、沒有歷史版本', s['arts'].any? { |x| x['u'].include?('ind-test-a') } && s['arts'].none? { |x| x['u'].include?('/v1.0') })
p = File.read(File.join(S, 'literature/phil-test/index.html'))
t.('其他分類文章沒有專書介面', !p.include?('ev-panel') && !p.include?('ind-pos'))
(1..7).each do |i|
  page = File.read(File.join(S, 'literature/indigenous', "v0#{i}", 'index.html'))
  t.("卷冊 #{i} 目錄存在", page.include?('ind-volume-toc'))
end
catalog = JSON.parse(File.read('_data/indigenous_catalog.json'))
(1..7).each do |i|
  page = File.read(File.join(S, 'literature/indigenous', "v0#{i}", 'index.html'))
  expected = catalog.select { |c| c['volume'] == i }.flat_map { |c| c['pieces'].map { |p| "#{c['no']}.#{p['piece']}" } }
  actual = page.scan(/data-ind-piece="([^"]+)"/).flatten
  puts "卷冊 #{i}：實際 #{actual.size} / 預期 #{expected.size}，缺少 #{(expected-actual).join(',')}，多出 #{(actual-expected).join(',')}"
  t.("卷冊 #{i} 逐篇篇號完整且依序", actual == expected)
  t.("卷冊 #{i} 籌備中篇目無連結", page.scan(/<div data-ind-piece="[^"]+"><div class="chapter toc ind-pending"[^>]*>.*?<\/div><\/div>/m).none? { |row| row.match?(/<a\b/) })
end
all_vols = (1..7).map { |i| File.read(File.join(S, 'literature/indigenous', "v0#{i}", 'index.html')) }.join
t.('210篇目錄全部顯示', all_vols.scan(/data-ind-piece="/).size == 210)
t.('籌備中篇目沒有文章連結', !all_vols.match?(/<a[^>]*class="ind-pending"/))
idx = a[/<script id="wb-research-index" type="application\/json">\s*(.*?)<\/script>/m, 1]
registry = JSON.parse(idx)
t.('獨立研究索引與內嵌索引完全一致', JSON.parse(File.read(File.join(S,'assets/research-metadata.json'))) == registry)
%w[index.html novel/shanhai/index.html t/shanhai01/index.html taiwan/index.html era/index.html].each do |path|
  t.("#{path} 不附帶研究索引", !File.read(File.join(S,path)).include?('id="wb-research-index"'))
end
puts "研究會員索引實際網址：#{registry.keys.sort.join(', ')}"
expected_registry = (1..7).map { |i| "/literature/indigenous/v0#{i}/" } + ['/literature/ind-test-a/', '/literature/ind-test-b/', '/literature/phil-test/']
engineering = YAML.safe_load(File.read('_data/engineering_book.yml'))['volumes']
engineering.each do |vol|
  id = format('engineering-v%02d', vol['no'])
  url = format('/literature/engineering/v%02d/', vol['no'])
  expected_registry << url
  t.("工程卷冊 #{id} 索引", registry[url] == {'id'=>id, 'title'=>vol['title'], 'kind'=>'volume', 'track'=>false})
  page = File.read(File.join(S, url.delete_prefix('/'), 'index.html'))
  actual = page.scan(/<a class="lit-card[^"]*" href="([^"]+)"/).flatten
  expected = vol['articles'].map { |slug| "/literature/#{slug}/" }
  t.("工程卷冊 #{id} 篇章順序及公開數量", actual == expected && page.include?("#{expected.size} 篇已公開"))
  expected.each_with_index do |article_url, index|
    expected_registry << article_url
    row = registry[article_url]
    t.("工程索引 #{article_url} 卷冊與順序", row && row['id'] == id && row['kind'] == 'article' && row['rank'] == index + 1 && row['no'] == (index + 1).to_s && row['track'] == false)
    article_page = File.read(File.join(S, article_url.delete_prefix('/'), 'index.html'))
    toc = article_page[/<nav aria-label="卷冊篇章">(.*?)<\/nav>/m, 1].to_s
    links = toc.scan(/<a href="([^"]+)"/).flatten
    t.("工程文章 #{article_url} 目錄與卷冊一致", links == expected && toc.include?("href=\"#{article_url}\" aria-current=\"page\""))
    t.("工程文章 #{article_url} 篇號一致", article_page.match?(/冊・第 #{index + 1} 篇<\/p>/))
    prev = expected[index - 1] if index > 0
    next_url = expected[index + 1] || url
    t.("工程文章 #{article_url} 上下篇順序", (index == 0 ? !article_page.match?(/<a\b[^>]*class="r-prev"[^>]*>/) : article_page.include?("class=\"r-prev\" href=\"#{prev}\"")) && article_page.include?("class=\"r-next\" href=\"#{next_url}\""))
  end
end
t.('研究會員索引僅包含現行公開卷冊與文章', registry.keys.sort == expected_registry.sort)
t.('其他研究領域不加入專書進度', registry['/literature/phil-test/'] && registry['/literature/phil-test/']['track'] == false && registry['/literature/phil-test/']['kind'] == 'article')
(1..7).each do |i|
  page = File.read(File.join(S, 'literature/indigenous', "v0#{i}", 'index.html'))
  summary = page[/<ul class="ind-chapter-summary">(.*?)<\/ul>/m, 1].to_s
  actual = summary.scan(/<li>(.*?)<\/li>/m).flatten.map { |title| CGI.unescapeHTML(title) }
  expected = catalog.select { |c| c['volume'] == i }.map { |c| c['title'] }
  t.("原住民族卷冊 #{i} 簡介章節完整且依序", actual == expected)
end
t.('研究文章與卷冊有收藏留言入口', a.include?('research-actions') && all_vols.scan(/class="research-actions r-acts"/).size == 7)
t.('其他研究領域保留文章互動入口', p.include?('research-actions') && p.include?('act like') && p.include?('act cmt') && p.include?('act share'))
t.('搜尋包含七卷公開目錄', (1..7).all? { |i| s['arts'].any? { |x| x['u'] == "/literature/indigenous/v0#{i}/" } })
t.('研究文章參考資料及卷冊勘誤入口', a.include?('research-refs') && !a.include?('research-errata-form') && File.read(File.join(S,'literature/indigenous/v01/index.html')).include?('volume-errata'))
t.('其他研究分類不新增勘誤入口', !p.include?('research-errata'))
t.('勘誤表單未開放', !a.include?('research-errata-form') && !File.read(File.join(S,'literature/indigenous/v01/index.html')).include?('research-errata-form'))
t.('勘誤功能預設關閉', File.read(File.join(S,'assets/js/research-errata.js')).include?('var ENABLED=false;'))
t.('正式輸出不含勘誤功能啟用旗標', !File.read(File.join(S,'assets/js/research-errata.js')).include?('var ENABLED=true;'))
ok.each { |n| puts "通過 #{n}" }; fails.each { |n| puts "失敗 #{n}" }
puts "正式 Jekyll 輸出檢查：通過 #{ok.size}、失敗 #{fails.size}"; exit(fails.empty? ? 0 : 1)
