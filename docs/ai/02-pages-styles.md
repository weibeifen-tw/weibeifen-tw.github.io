# 02 頁面、版型與樣式
| 頁面 | 檔案 | 網址 |
|---|---|---|
| 首頁（思想接收器） | index.html、assets/css/receiver.css、assets/js/receiver.js | / |
| 小說首頁（原探索故事書架） | fiction.html、assets/js/home.js、assets/css/bookshelf.css | /fiction/ |
| 小說角色索引 | fiction-characters.html | /fiction/characters/ |
| 作品頁 | novel/<id>.html → _includes/novel-page.html、novel-post.html | /novel/<id>/ |
| 章節 | _posts/*.md（layout thread） | /t/<slug>/ |
| 舊角色轉址 | characters.html | /characters/ → /taiwan/ |
| 臺灣故事 | taiwan.html＋_includes/taiwan-map.html（/novels/ 轉址） | /taiwan/ |
| 互動年代 | era.html＋_includes/era-event.html、era-research.html | /era/ |
| 研究所 | literature.html＋_literature/ | /literature/ |
| 會員 | member.html、shelf.html、favorites.html、my-comments.html | /member/ 等 |
| 管理 | admin.html＋assets/admin.js | /admin/ |
- 樣式：`assets/style.css`（S04 起依功能拆分，見檔頭說明）。斷點：手機 ≤767（左上角選單，無底部導覽）、平板 768–1023（窄欄）、電腦 ≥1024（左欄）。

- P03–P06：共用外框與選取控制在 `assets/css/receiver.css`、`assets/js/receiver.js`；七專區入口橫幅在 `_includes/receiver-banner.html`。閱讀本身使用現有正文版型、背景及夜間模式。手機橫向與桌機使用橫向裝置。
