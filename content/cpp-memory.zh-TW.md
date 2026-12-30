---
title: 現代 C++ 記憶體管理與智慧指標
date: 2026-03-14
category: 電腦
tags: ["C++", "記憶體管理", "RAII"]
summary: 深入探討 C++11 以後的智慧指標（unique_ptr、shared_ptr、weak_ptr）、RAII 原則，以及演算法程式碼中連續記憶體的重要性。
---

# 現代 C++ 記憶體管理與智慧指標

在現代 C++ 中，裸露的 `new` 與 `delete` 普遍被視為一種反模式。語言處理資源的核心思想是 **RAII**（Resource Acquisition Is Initialization）。

## 1. RAII 與智慧指標的種類

C++11 引入了三種標準智慧指標：

1. **`std::unique_ptr`**：獨佔所有權。不可複製，只能移動（`std::move`）。相較於裸指標零額外開銷。
2. **`std::shared_ptr`**：以引用計數實現共享所有權。最後一個擁有者負責釋放物件。
3. **`std::weak_ptr`**：觀察 `shared_ptr` 管理的物件而不延長其生命週期，是解決循環引用的標準做法。

```cpp
#include <memory>
#include <iostream>

struct Resource {
    Resource() { std::cout << "Resource allocated\n"; }
    ~Resource() { std::cout << "Resource released\n"; }
};

void demo() {
    auto ptr = std::make_unique<Resource>();
    // 離開作用域時自動銷毀 —
    // 不需手動清理，也不會洩漏。
}
```

## 2. 演算法與效能的最佳化

在以演算法為主的程式碼中，資料結構的記憶體配置與其漸近複雜度同樣重要。連續的 `std::vector<int64_t>` 讓元素在記憶體中相鄰，使 CPU 快取在矩陣相乘時真正發揮作用。這就是矩陣快速冪的程式碼通常建立在扁平向量、而非樹狀或鏈結結構之上的原因。

> **延伸閱讀**
>
> - [矩陣快速冪與線性遞迴關係](article.html?post=fibonacci-matrix)
