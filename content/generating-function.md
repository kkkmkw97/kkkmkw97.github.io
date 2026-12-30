---
title: "Generating Functions: From Recurrence to Closed Form"
date: 2026-07-12
category: Mathematics
tags: ["Mathematics", "Generating Functions", "Recurrences"]
summary: Use generating functions to derive a closed form from a recurrence, with partial fractions and an algebraic tour of the Binet formula.
---

# Generating Functions: From Recurrence to Closed Form

## 1. What is a generating function?

For a sequence $\{a_n\} = a_0, a_1, a_2, \dots$ the **ordinary generating function (OGF)** is the formal power series

$$G(x) = \sum_{n=0}^{\infty} a_n x^n = a_0 + a_1 x + a_2 x^2 + \dots$$

Here $x$ is nothing but a placeholder: we care about the *algebraic* properties of the series, not whether it converges for any particular value of $x$.

## 2. Solving a linear recurrence

Take the Fibonacci sequence with $F_0 = 0$, $F_1 = 1$ and

$$F_n = F_{n-1} + F_{n-2} \quad (n \ge 2)$$

Multiply both sides by $x^n$ and sum over $n \ge 2$:

$$\sum_{n=2}^{\infty} F_n x^n = x \sum_{n=2}^{\infty} F_{n-1} x^{n-1} + x^2 \sum_{n=2}^{\infty} F_{n-2} x^{n-2}$$

Since $G(x) = F_0 + F_1 x + \sum_{n=2}^{\infty} F_n x^n = x + \sum_{n=2}^{\infty} F_n x^n$, this rearranges into a single equation:

$$G(x) - x = x\,G(x) + x^2 G(x) \implies G(x) = \frac{x}{1 - x - x^2}$$

## 3. Partial fractions and Binet's formula

Factor the denominator as $1 - x - x^2 = (1 - \phi_1 x)(1 - \phi_2 x)$, split $G(x)$ into partial fractions and expand each term as a geometric series. Reading off the coefficient of $x^n$ yields the closed form

$$F_n = \frac{1}{\sqrt{5}} \left[ \left(\frac{1+\sqrt{5}}{2}\right)^n - \left(\frac{1-\sqrt{5}}{2}\right)^n \right]$$

> **Related articles**
>
> When you only need a numeric answer for a huge $n$, competitive programmers usually reach for **matrix exponentiation** instead, which runs in $O(\log n)$.
> See [Matrix Exponentiation and Linear Recurrences](article.html?post=fibonacci-matrix).
