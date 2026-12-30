---
title: Modern C++ Memory Management and Smart Pointers
date: 2026-03-14
category: Computer Science
tags: ["C++", "Memory Management", "RAII"]
summary: A closer look at C++11 smart pointers (unique_ptr, shared_ptr, weak_ptr), the RAII principle, and why contiguous memory matters in algorithm code.
---

# Modern C++ Memory Management and Smart Pointers

In modern C++, raw `new` and `delete` are widely regarded as an anti-pattern. The core of the language's approach to resources is **RAII** — *Resource Acquisition Is Initialization*.

## 1. RAII and the smart-pointer family

C++11 introduced three standard smart pointers:

1. **`std::unique_ptr`** — exclusive ownership. Cannot be copied, only moved (`std::move`). Zero overhead compared to a raw pointer.
2. **`std::shared_ptr`** — shared ownership with a reference count. The last owner releases the object.
3. **`std::weak_ptr`** — observes a `shared_ptr`-managed object without keeping it alive; the standard fix for reference cycles.

```cpp
#include <memory>
#include <iostream>

struct Resource {
    Resource() { std::cout << "Resource allocated\n"; }
    ~Resource() { std::cout << "Resource released\n"; }
};

void demo() {
    auto ptr = std::make_unique<Resource>();
    // Leaving the scope destroys the object automatically —
    // no manual cleanup, no leak.
}
```

## 2. Optimising for the algorithm

In algorithm-heavy code the memory layout of a data structure matters as much as its asymptotic cost. A contiguous `std::vector<int64_t>` keeps elements adjacent in memory, so the CPU cache is actually exploited when the matrix is multiplied. That is why matrix-exponentiation code is usually written on top of a flat vector rather than a tree or a linked structure.

> **Further reading**
>
> - [Matrix Exponentiation and Linear Recurrences](article.html?post=fibonacci-matrix)
