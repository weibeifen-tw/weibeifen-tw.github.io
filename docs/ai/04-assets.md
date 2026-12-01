# 04 SVG、圖片與資源
- `assets/covers/<id>.svg`：小說封面（3:4，不得改動作品視覺）。
- `assets/comics/<id>-1..3.webp`：作品頁貼文圖（novel-post.html 用 site.static_files 動態判斷，搜尋不到檔名≠沒用到）。
- `assets/stories/`：限動／備用圖（缺漫畫時才用）；`gongdi.webp`、`shanhai-*.webp` 有引用。
- `assets/avatars/`、`assets/icons/`、`assets/og/`、`assets/img/`。
- 刪除任何資源前：查原始碼＋渲染輸出（.dev/render.js）＋sw.js＋manifest，並先做外部備份。

## V3.0 清理規則
- `post_images` 可明確指定作品貼圖；角色 `avatar`／`story` 欄位及 Liquid、JS 動態路徑均需查核。
- 無文字引用只是候選證據。使用官方 Jekyll `_site`、PWA、manifest 與動態識別碼驗證；確認替代圖片內容，保留復原點，遵守既有外部備份要求。
- PR #100、#101、#102 已清理 32 張圖片，PR #103 整合回歸。保留舊 favicon-48.png、動態作品圖片與現行路由 CSS。外部舊圖片網址無法保證仍可使用。
