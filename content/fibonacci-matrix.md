---
title: Matrix Exponentiation and Linear Recurrences
date: 2026-08-20
category: Algorithms
tags: ["Algorithms", "Linear Algebra", "Fast Exponentiation"]
summary: Solve Fibonacci-style and higher-order linear recurrences in O(log n) time with matrix exponentiation, then connect the result to generating functions.
---

# Matrix Exponentiation and Linear Recurrences

For any linear recurrence, **matrix exponentiation** turns an $O(n)$ iteration into an $O(K^3 \log n)$ computation, where $K$ is the order of the recurrence.

## 1. A matrix form of the Fibonacci sequence

Define the sequence

$$F_0 = 0, \quad F_1 = 1, \quad F_n = F_{n-1} + F_{n-2} \quad (n \ge 2)$$

Stack two consecutive terms into a column vector and the recurrence becomes a single matrix multiplication:

$$\begin{pmatrix} F_{n} \\ F_{n-1} \end{pmatrix} = \begin{pmatrix} 1 & 1 \\ 1 & 0 \end{pmatrix} \begin{pmatrix} F_{n-1} \\ F_{n-2} \end{pmatrix}$$

Iterating from the base case gives the closed matrix form

$$\begin{pmatrix} F_{n} \\ F_{n-1} \end{pmatrix} = \begin{pmatrix} 1 & 1 \\ 1 & 0 \end{pmatrix}^{n-1} \begin{pmatrix} F_{1} \\ F_{0} \end{pmatrix}$$

## 2. Fast exponentiation in $O(\log n)$

By squaring the matrix repeatedly (binary exponentiation) we only need $O(\log n)$ multiplications. Each multiplication of two $K \times K$ matrices costs $O(K^3)$, so the total is $O(K^3 \log n)$ — for Fibonacci, $K = 2$.

```cpp
// Matrix exponentiation: computes base^exp (mod mod) by repeated squaring.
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

## 3. Going further

Matrix exponentiation answers "what is the $n$-th term?" quickly, but it does not explain *why* the recurrence behaves the way it does. The closed form hides in the **ordinary generating function (OGF)** of the sequence.

> **Further reading**
>
> - [Generating Functions: From Recurrence to Closed Form](article.html?post=generating-function)
> - [Modern C++ Memory Management and Smart Pointers](article.html?post=cpp-memory)
