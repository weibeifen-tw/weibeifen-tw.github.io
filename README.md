# 未備份

畝 MU 的原創小說網站：[weibeifen.com](https://weibeifen.com/)。

架構：GitHub Pages／Jekyll、原生 HTML／CSS／JavaScript、Supabase、PWA。

## 維護入口

- [PROGRESS.md](PROGRESS.md)：最新開發進度與歷史紀錄。
- [開發規範與六區索引](docs/ai/README.md)：依任務選讀。
- [小說資料及發布](docs/ai/03-content.md)、[圖片資源](docs/ai/04-assets.md)、[測試與部署](docs/ai/06-test-deploy.md)。

## 新增章節

在 `_posts/YYYY-MM-DD-<slug>.md` 建立章節，參考同作品現有格式（layout: thread、novel、character、chapter、title、date、teaser）。預設加上 `published: false`。章節日期是故事時間，不是公開日期；段落之間空一行，分隔符可使用單獨一行的 `***`。

只有經站長授權的章節可公開。立即發布使用 Actions 的「發布章節」輸入代號；定時發布只可依站長指定設定 `release_at`。舊「排程發章」僅手動執行，不再每天自動搬移章節。授權清單為 `.github/release/authorized.txt`，發布與建置流程均驗證。

## 新增角色與小說

角色在 `_data/characters.yml`；頭像放 `assets/avatars/`，`avatar` 填檔名，無頭像時使用 `glyph`。作品在 `_data/novels.yml`，另需依現有作品結構核對作品頁、章節索引、封面、地圖／年代資料及發布授權。不得以固定章節數量限制作品。

## 部署

先建立開發分支與 PR，通過必要建置及安全驗證，再合併 main。合併與正式部署成功是不同狀態，需分別確認。勿直接修改正式 Supabase 或降低安全門檻。
