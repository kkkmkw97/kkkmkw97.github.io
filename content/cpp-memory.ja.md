---
title: 現代 C++ のメモリ管理とスマートポインタ
date: 2026-03-14
category: コンピュータ
tags: ["C++", "メモリ管理", "RAII"]
summary: C++11 のスマートポインタ (unique_ptr, shared_ptr, weak_ptr) と RAII 原則、そしてアルゴリズムコードで連続メモリが効く理由を解説します。
---

# 現代 C++ のメモリ管理とスマートポインタ

現代の C++ では、生の `new` と `delete` はアンチパターンと見なされています。言語のリソース管理の要は **RAII**（Resource Acquisition Is Initialization）です。

## 1. RAII とスマートポインタの種類

C++11 で導入された標準のスマートポインタは 3 種類です。

1. **`std::unique_ptr`**：専有所有権。コピーはできず、ムーブ (`std::move`) のみ。生ポインタと比較してオーバーヘッドはゼロ。
2. **`std::shared_ptr`**：参照カウントによる共有所有権。最後の所有者がオブジェクトを解放します。
3. **`std::weak_ptr`**：`shared_ptr` が管理するオブジェクトを、生存期間を延ばさずに観測します。循環参照の定番の解決策です。

```cpp
#include <memory>
#include <iostream>

struct Resource {
    Resource() { std::cout << "Resource allocated\n"; }
    ~Resource() { std::cout << "Resource released\n"; }
};

void demo() {
    auto ptr = std::make_unique<Resource>();
    // スコープを抜けると自動的に破棄される —
    // 手動の後片付けも、リークもありません。
}
```

## 2. アルゴリズム向けの最適化

アルゴリズム中心のコードでは、データ構造のメモリ配置は漸近計算量と同じくらい重要です。連続した `std::vector<int64_t>` は要素をメモリ上に隣接させて配置するため、行列乗算の際に CPU キャッシュが実際に活かされます。行列累乗のコードが木や連結構造ではなくフラットなベクトルの上に書かれることが多いのは、このためです。

> **関連記事**
>
> - [行列累乗と線形漸化式](article.html?post=fibonacci-matrix)
