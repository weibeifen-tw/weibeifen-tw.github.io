# 小說索引自動生成
每次新增作品並更新 _data/novels.yml 後，在 repository 根目錄執行：

    ruby .github/scripts/sync_novel_toc.rb --write .

工具只新增缺少的 assets/toc/<作品ID>.json，不覆蓋或刪除既有檔案。
若已有不一致設定或下架作品留下孤立設定檔，會報錯，需人工核對。
提交新設定檔與作品資料到同一個 PR，正式 GitHub Pages 不需自訂外掛。

建置使用 --check，只讀檢查；原章節發布授權清單及 published: false 規則不變。
本工具不修改正文、授權清單、會員資料或 Supabase，也不會自動發布小說。
