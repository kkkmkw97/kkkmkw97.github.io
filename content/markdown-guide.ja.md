---
title: Markdown で記事を書く
date: 2026-01-01
category: ノート
tags: ["ガイド", "Markdown", "MathJax"]
summary: このサイトの記事の書き方：フロントマター、見出し、コードブロック、LaTeX 数式、記事間リンク。
---

# Markdown で記事を書く

このサイトの記事はすべて `content/` フォルダ内の Markdown ファイルです。このページは執筆ガイドも兼ねています。

## フロントマター

2 本の `---` に挟まれたブロックがメタデータです。記事索引・カテゴリ絞り込み・RSS フィードに使われます。

```markdown
---
title: Markdown で記事を書く
date: 2026-01-01
category: ノート
tags: ["ガイド", "Markdown", "MathJax"]
summary: ホームとアーカイブに表示されます。
---
```

## テキストとリスト

- **太字**、*斜体*、`インラインコード` はいつも通り使えます。
- 番号付きリスト:

1. 1 つ目
2. 2 つ目

## コードブロック

フェンス付きコードブロックは言語タグを保持します。

```javascript
console.log("Hello, World!");
```

## 数式

インライン数式は `$…$`、ディスプレイ数式は `$$…$$` で書き、MathJax が描画します。

$$\sum_{n=1}^{\infty} \frac{1}{n^2} = \frac{\pi^2}{6}$$

## 他の記事へのリンク

他の記事へは `id` でリンクします。どちらの書式でも動作し、リーダーが `.md` リンクを自動的に書き換えます。

```markdown
[行列累乗](article.html?post=fibonacci-matrix)
[行列累乗](content/fibonacci-matrix.md)
```

## 翻訳

英語のファイルは `content/<id>.md` です。日本語版は `content/<id>.ja.md`、繁體中文版は `content/<id>.zh-TW.md` に置きます。翻訳がない場合、リーダーは英語の原文にフォールバックします。
