---
title: 矩陣快速冪與線性遞迴關係
date: 2026-08-20
category: 演算法
tags: ["演算法", "線性代數", "快速冪"]
summary: 利用矩陣乘法在 O(log n) 時間內求解費波那契數列與高階線性遞迴，並結合生成函數深入剖析。
---

# 矩陣快速冪與線性遞迴關係

對於線性遞迴式，**矩陣快速冪**能把 $O(n)$ 的迭代降為 $O(K^3 \log n)$，其中 $K$ 是遞迴式的階數。

## 1. 費波那契數列的矩陣表示

定義數列

$$F_0 = 0, \quad F_1 = 1, \quad F_n = F_{n-1} + F_{n-2} \quad (n \ge 2)$$

把相鄰兩項排成列向量，遞迴式就變成一次矩陣乘法：

$$\begin{pmatrix} F_{n} \\ F_{n-1} \end{pmatrix} = \begin{pmatrix} 1 & 1 \\ 1 & 0 \end{pmatrix} \begin{pmatrix} F_{n-1} \\ F_{n-2} \end{pmatrix}$$

從初始值迭代，得到封閉的矩陣形式

$$\begin{pmatrix} F_{n} \\ F_{n-1} \end{pmatrix} = \begin{pmatrix} 1 & 1 \\ 1 & 0 \end{pmatrix}^{n-1} \begin{pmatrix} F_{1} \\ F_{0} \end{pmatrix}$$

## 2. 快速冪演算法 $O(\log n)$

對矩陣反覆平方（二進制快速冪），只需 $O(\log n)$ 次乘法。每次 $K \times K$ 矩陣相乘耗時 $O(K^3)$，總複雜度為 $O(K^3 \log n)$——費波那契的情形 $K = 2$。

```cpp
// 矩陣快速冪：以反覆平方計算 base^exp (mod mod)。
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

## 3. 更深入的探討

矩陣快速冪能快速回答「第 $n$ 項是多少」，卻沒有解釋遞迴式*為什麼*有這樣的行為。它的封閉形式其實藏在數列的**普通生成函數 (OGF)** 裡。

> **延伸閱讀**
>
> - [生成函數：從遞迴到封閉形式](article.html?post=generating-function)
> - [現代 C++ 記憶體管理與智慧指標](article.html?post=cpp-memory)
