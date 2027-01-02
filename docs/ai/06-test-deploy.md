# 06 測試、部署與維護
- 測試尺寸：320、360、390、430、767、768、820、1023、1024、1280、1440、1920。
- 效能目標：LCP ≤2.5 s、INP ≤200 ms、CLS ≤0.1、Lighthouse 90+；改版前後同條件比較，實驗室與真實數據分開記，量不到就寫量不到。
- 部署：`.github/workflows/deploy-pages.yml`（Pages Source＝GitHub Actions）在 main 推送、手動、或「排程發章」完成後執行；研究驗證或簽章不通過就不部署。合併前另有「建置檢查」。
- 其他 workflow：supabase-keepalive（每 3 天）、schedule-chapters（只能手動執行；站長決定何時發章）。Threads 自動發文已退役（workflow 已移除），脆由站長手動發。
- 備份：每週手動匯出（後台「統計」）；每日／每月政策缺口保留待解決。

## V3.0 建置與驗收
- `build-check.yml` 共用一次 npm 安裝；PR #104 整合來源測試，release guard 內部驗證 15-case rollback。建置產物檢查與特殊 T03/G01 分支專屬條件保留。
- `deploy-pages.yml` 亦接收「發布章節」完成事件。main/PR 站長簽章 strict 與發布清單驗證不變。
- 07-D7 整合資源回歸檢查 32 張退役圖片、替代 WebP、路由 CSS、本地媒體、PWA 圖示。
- 合併、部署、線上驗證需分開記錄；PR 成功不代表已部署。特殊分支專屬測試未執行時須明示；不得用常規 CI 成功替代正式資料庫或實機驗證。

- P07：全站接收器回歸仍執行原有安全、閱讀、工程教材及會員測試，新增直／橫向、共用外框、正文例外與螢幕選取測試。P08 僅 `feat/site-receiver-p01` 在全部 CI 通過後產生隔離預覽包與截圖；不使用 Pages 發布權限、不連正式 Supabase、不公開管理頁。
