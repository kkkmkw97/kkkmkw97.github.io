---
title: Writing Articles in Markdown
date: 2026-01-01
category: Notes
tags: ["Guide", "Markdown", "MathJax"]
summary: How articles on this site are written: front matter, headings, code blocks, LaTeX formulas and links between articles.
---

# Writing Articles in Markdown

Every article on this site is a Markdown file in the `content/` folder. This page doubles as the authoring guide.

## Front matter

The block between the two `---` lines is metadata. It feeds the article index, the category filter and the RSS feed.

```markdown
---
title: Writing Articles in Markdown
date: 2026-01-01
category: Notes
tags: ["Guide", "Markdown", "MathJax"]
summary: Shown on the home page and in the archive.
---
```

## Text and lists

- **Bold**, *italic* and `inline code` work as usual.
- Ordered lists:

1. First item
2. Second item

## Code blocks

Fenced code blocks keep their language tag:

```javascript
console.log("Hello, World!");
```

## Mathematics

Inline math uses `$…$` and display math uses `$$…$$`, rendered by MathJax:

$$\sum_{n=1}^{\infty} \frac{1}{n^2} = \frac{\pi^2}{6}$$

## Linking to other articles

Link to another article by its `id`. Both forms work — the reader rewrites `.md` links automatically:

```markdown
[Matrix exponentiation](article.html?post=fibonacci-matrix)
[Matrix exponentiation](content/fibonacci-matrix.md)
```

## Translations

The English file is `content/<id>.md`. A Japanese version lives at `content/<id>.ja.md`, a Traditional Chinese one at `content/<id>.zh-TW.md`. When a translation is missing, the reader falls back to the English original.
