---
title: 行列累乗と線形漸化式
date: 2026-08-20
category: アルゴリズム
tags: ["アルゴリズム", "線形代数", "高速累乗"]
summary: 行列累乗でフィボナッチ数列や高次の線形漸化式を O(log n) で解き、生成関数との関係まで掘り下げます。
---

# 行列累乗と線形漸化式

線形漸化式は、**行列累乗**を使うことで $O(n)$ の反復を $O(K^3 \log n)$ に落とせます。ここで $K$ は漸化式の階数です。

## 1. フィボナッチ数列の行列表示

数列を次のように定義します。

$$F_0 = 0, \quad F_1 = 1, \quad F_n = F_{n-1} + F_{n-2} \quad (n \ge 2)$$

連続する 2 項を列ベクトルにまとめると、漸化式は 1 回の行列乗算で書けます。

$$\begin{pmatrix} F_{n} \\ F_{n-1} \end{pmatrix} = \begin{pmatrix} 1 & 1 \\ 1 & 0 \end{pmatrix} \begin{pmatrix} F_{n-1} \\ F_{n-2} \end{pmatrix}$$

初期値から繰り返すと、閉じた行列形が得られます。

$$\begin{pmatrix} F_{n} \\ F_{n-1} \end{pmatrix} = \begin{pmatrix} 1 & 1 \\ 1 & 0 \end{pmatrix}^{n-1} \begin{pmatrix} F_{1} \\ F_{0} \end{pmatrix}$$

## 2. 高速累乗 $O(\log n)$

行列を繰り返し 2 乗する（バイナリ法）と、乗算回数は $O(\log n)$ 回で済みます。$K \times K$ 行列同士の乗算が $O(K^3)$ なので、全体では $O(K^3 \log n)$。フィボナッチの場合は $K = 2$ です。

```cpp
// 行列累乗: 繰り返し 2 乗法で base^exp (mod mod) を計算する。
Matrix power(Matrix base, int64_t exp, int64_t mod) {
    Matrix res = Matrix::identity(base.size);
    while (exp > 0) {
        if (exp & 1) res = (res * base) % mod;
        base = (base * base) % mod;
        exp >>= 1;
    }
    return res;
}
```

## 3. さらに先へ

行列累乗は「$n$ 項目は何か」に速く答えてくれますが、漸化式が*なぜ*そう振る舞うかの説明はしてくれません。その閉形式は、数列の**通常型生成関数 (OGF)** の中に隠れています。

> **関連記事**
>
> - [生成関数：漸化式から閉形式へ](article.html?post=generating-function)
> - [現代 C++ のメモリ管理とスマートポインタ](article.html?post=cpp-memory)
