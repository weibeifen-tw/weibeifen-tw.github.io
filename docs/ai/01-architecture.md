# 01 架構與共用規範
- `_config.yml`：permalink `/t/:title/`（章節）、collection `literature`（研究文章，`/literature/:name/`）、exclude 開發文件。
- `_layouts/default.html`：全站外框（頂部列、搜尋 sbox、抽屜導覽 drawer、通知 inbox、頁尾、SW 註冊）。
- `_layouts/thread.html`：章節頁；`_layouts/literature-article.html`：研究文章頁。
- 全站 JS：`assets/app.js`（搜尋、抽屜、閱讀設定、分享、WBAvatar）；會員相關只在需要時載入。
- PWA：`manifest.webmanifest`、`sw.js`、`offline.html`。

- 思想接收器 P03：所有瀏覽頁由 default 版型包入 `_includes/receiver-shell.html`；正式小說章節、研究正文／歷史版及後臺例外。內頁保留原生 URL，支援漸進式跨文件轉場；選項及螢幕位置保存於當次 history entry，不更動 Supabase、閱讀同步或發布規則。
