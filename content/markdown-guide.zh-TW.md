---
title: 用 Markdown 撰寫文章
date: 2026-01-01
category: 筆記
tags: ["指南", "Markdown", "MathJax"]
summary: 本站文章的撰寫方式：Front Matter、標題、程式碼區塊、LaTeX 公式與文章間連結。
---

# 用 Markdown 撰寫文章

本站所有文章都是 `content/` 資料夾中的 Markdown 檔案。這篇文章同時也是撰寫指南。

## Front Matter

兩條 `---` 之間的區塊是中繼資料，用於文章索引、分類篩選與 RSS 訂閱。

```markdown
---
title: 用 Markdown 撰寫文章
date: 2026-01-01
category: 筆記
tags: ["指南", "Markdown", "MathJax"]
summary: 顯示於首頁與文章一覽。
---
```

## 文字與清單

- **粗體**、*斜體* 與 `行內程式碼` 如常使用。
- 有序清單：

1. 第一項
2. 第二項

## 程式碼區塊

圍欄式程式碼區塊會保留語言標籤：

```javascript
console.log("Hello, World!");
```

## 數學公式

行內公式使用 `$…$`，展示公式使用 `$$…$$`，由 MathJax 渲染：

$$\sum_{n=1}^{\infty} \frac{1}{n^2} = \frac{\pi^2}{6}$$

## 連結到其他文章

以 `id` 連結到其他文章。兩種寫法皆可——閱讀器會自動改寫 `.md` 連結：

```markdown
[矩陣快速冪](article.html?post=fibonacci-matrix)
[矩陣快速冪](content/fibonacci-matrix.md)
```

## 翻譯

英文檔案為 `content/<id>.md`。日文版放在 `content/<id>.ja.md`，繁體中文版放在 `content/<id>.zh-TW.md`。缺少翻譯時，閱讀器會退回英文原文。
