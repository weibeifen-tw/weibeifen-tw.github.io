---
title: CAD 二維製圖實作（一）｜應用幾何
date: 2026-12-28
updated: 2026-12-28
category: 工程技術
tags: [機電整合, 工程圖學, CAD, 實作紀錄]
article_type: knowledge
description: 應用幾何課堂練習、尺寸判讀與複合輪廓的繪製流程。
version: v1.1
revisions:
  - date: 2026-12-28
    version: v1.1
    note: 新增五張個人 CAD 實作成果照片及練習重點
  - date: 2026-12-28
    version: v1.0
    note: 建立課堂實作紀錄與題型索引
---

<link rel="stylesheet" href="/assets/css/engineering-article.css">

## 課堂實作紀錄

2026 年 12 月 28 日，機電整合課程進行 CAD 二維應用幾何練習。本篇整理題型與繪製方法，作為日後複習及補登個人作品的入口。

## 題型索引

| 題號 | 練習內容 |
| --- | --- |
| 3–6 | 對稱輪廓、長圓孔、圓孔與圓角 |
| 7–10 | 圓形分布、旋轉輪廓、角度與弧形槽 |
| 11–14 | 扳手形輪廓、相切圓弧與複合槽孔 |
| 15–18 | 隱藏線、多圓心定位與複合曲線 |
| 19–22 | 多段圓弧、圓角、孔位及旋轉對稱 |
| 23 | 剖面圖、沉孔及沉頭孔 |
| 24–25 | 多圓心與複合曲線輪廓 |

## 建議繪製順序

1. 先找水平、垂直中心線與基準點。
2. 依尺寸標註定位圓心、孔位及輪廓端點。
3. 建立輔助線與基礎圓、直線。
4. 依已知半徑、相切條件及角度建立連接圓弧。
5. 使用修剪、延伸、鏡射等功能完成輪廓。
6. 檢查尺寸、對稱、相切及輪廓是否閉合，再移除不需要的輔助線。

## 尺寸判讀與除錯

遇到未直接標註的長度時，先確認能否由其他尺寸、角度、對稱或相切條件推導。不能僅憑圖面外觀估算尺寸。若輪廓形狀異常，回到第一個定位錯誤的圓心、端點或輔助線，逐步檢查，而非直接修改最後一段曲線。

## 個人繪圖成果

2026 年 12 月 28 日｜Mastercam 2025 課堂實作成果，共五張照片、十一個圖形。以下為本人繪圖紀錄，圖形名稱依外觀暫定，非原題正式名稱；尚未逐題核對尺寸或驗收。

<figure style="margin:1.5rem 0">
  <a href="/assets/research/cad-practice-20261228/result-01.jpg"><img src="/assets/research/cad-practice-20261228/result-01.jpg" alt="八邊形長孔板與三凸耳圓環" loading="lazy" style="display:block;width:100%;height:auto"></a>
  <figcaption>成果 1｜八邊形長孔板與三凸耳圓環。練習重點：斜線、長圓孔及旋轉對稱。</figcaption>
</figure>

<figure style="margin:1.5rem 0">
  <a href="/assets/research/cad-practice-20261228/result-02.jpg"><img src="/assets/research/cad-practice-20261228/result-02.jpg" alt="多孔八邊形板與圓角矩形法蘭" loading="lazy" style="display:block;width:100%;height:auto"></a>
  <figcaption>成果 2｜多孔八邊形板與圓角矩形法蘭。練習重點：孔位定位、尺寸標註及同心圓。</figcaption>
</figure>

<figure style="margin:1.5rem 0">
  <a href="/assets/research/cad-practice-20261228/result-03.jpg"><img src="/assets/research/cad-practice-20261228/result-03.jpg" alt="四凸耳圓形法蘭與菱形孔板" loading="lazy" style="display:block;width:100%;height:auto"></a>
  <figcaption>成果 3｜四凸耳圓形法蘭與菱形孔板。練習重點：圓弧交接、修剪及旋轉對稱。</figcaption>
</figure>

<figure style="margin:1.5rem 0">
  <a href="/assets/research/cad-practice-20261228/result-04.jpg"><img src="/assets/research/cad-practice-20261228/result-04.jpg" alt="弧形槽板、星形板、雙孔法蘭與 U 形支架" loading="lazy" style="display:block;width:100%;height:auto"></a>
  <figcaption>成果 4｜弧形槽板、星形板、雙孔法蘭與 U 形支架。練習重點：複合輪廓、相切、弧形槽及鏡射。</figcaption>
</figure>

<figure style="margin:1.5rem 0">
  <a href="/assets/research/cad-practice-20261228/result-05.jpg"><img src="/assets/research/cad-practice-20261228/result-05.jpg" alt="複合圓弧連桿形零件" loading="lazy" style="display:block;width:100%;height:auto"></a>
  <figcaption>成果 5｜複合圓弧連桿形零件。練習重點：多種幾何組合及輪廓修剪。</figcaption>
</figure>

<details><summary>來源說明與查證限制</summary>
<p>題型索引依課堂提供的全華《第四章 應用幾何》習題 PDF（19 頁，第 3 至 25 題）整理。原出版社圖面未重製或上傳；操作流程為一般 CAD 練習建議，非教師逐字講述，也非已驗證的逐題標準解答。</p>
</details>
