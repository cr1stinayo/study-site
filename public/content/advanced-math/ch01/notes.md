> 重修第一得分点（2021–2024 级 A1 真题每卷必考 **24–30 分**，几乎占及格线一半！必须稳拿至少 24 分。）

## 【2021–2024 真题高频考法统计】
1. **分式 / 有界函数 $\times$ 无穷小（6分）**：如 $\lim\limits_{x\to\infty}\dfrac{x+\cos x+\sin 2x}{x}$，上下同除最高次幂 $x$。
2. **分段点 / 含 $\arctan\frac{1}{x}$、$e^{\frac{1}{x}}$、$|x|$ 的左右极限（6分）**：2021A/B 必考！务必分 $x\to 0^-$ 与 $x\to 0^+$ 分别求。
3. **$1^\infty$ 型第二重要极限（6分）**：2021B、2022A/B、2023B、2024A 几乎年年考！直接套公式 $\lim (1+\alpha)^{\beta} = e^{\lim \alpha\beta}$。
4. **夹逼准则求和极限（6分）**：2022A/B、2023B、2024A 连续考！特征是分母次方较高（如 $2n^3-i^2$ 或 $\sqrt{n^4+i}$）导致无法写成定积分。
5. **定积分定义求数列和极限（6分）**：2024A 等考！特征是能凑出 $\dfrac{1}{n}\sum\limits_{i=1}^n f\!\left(\dfrac{i}{n}\right) \to \int_0^1 f(x)\mathrm{d}x$。
6. **变限积分 $\dfrac{0}{0}$ 型洛必达极限（6分）**：2024A 考！先变量替换消掉被积函数中的 $x$，再洛必达求导。

---

## 1. 左右极限的关键分界点（考前必背）

遇到 $x\to 0$ 含以下三项时，**必须拆左右极限**：
- $\lim\limits_{x\to 0^-} e^{\frac{1}{x}} = 0$，$\lim\limits_{x\to 0^+} e^{\frac{1}{x}} = +\infty$（此时分子分母同除 $e^{\frac{1}{x}}$）。
- $\lim\limits_{x\to 0^-} \arctan\dfrac{1}{x} = -\dfrac{\pi}{2}$，$\lim\limits_{x\to 0^+} \arctan\dfrac{1}{x} = +\dfrac{\pi}{2}$。
- $\lim\limits_{x\to 0^-} \dfrac{|x|}{x} = -1$，$\lim\limits_{x\to 0^+} \dfrac{|x|}{x} = +1$；同理 $\lim\limits_{x\to 0^\pm} \dfrac{|\sin x|}{x} = \pm 1$。

---

## 2. 常用等价无穷小（$x\to 0$ 时）

| 原式 | 等价无穷小 | 原式 | 等价无穷小 |
|---|---|---|---|
| $\sin x,\; \tan x,\; \arcsin x,\; \arctan x$ | $\sim x$ | $1 - \cos x$ | $\sim \dfrac{1}{2}x^2$ |
| $\ln(1+x)$ | $\sim x$ | $e^x - 1$ | $\sim x$ |
| $a^x - 1$ | $\sim x\ln a$ | $(1+x)^\alpha - 1$ | $\sim \alpha x$ |
| $\tan x - \sin x$ | $\sim \dfrac{1}{2}x^3$ | $x - \sin x$ | $\sim \dfrac{1}{6}x^3$ |

> ⚠️ **重修避坑**：等价无穷小只能替换**乘除因子**，**加减项之间不能直接替换**（除非用泰勒展开到不同阶抵消，例如 $\sqrt{1+x^2}+\sqrt{1-x^2}-2$ 应分子有理化或泰勒展开到 $x^4$）。

---

## 3. 三大必考极限求法套路

### 套路 A：$1^\infty$ 型极限三步曲
若 $\lim u(x) = 1$ 且 $\lim v(x) = \infty$，要求 $\lim [u(x)]^{v(x)}$：
1. 凑成 $\lim\big[1 + (u(x)-1)\big]^{v(x)}$；
2. 记 $\alpha = u(x)-1 \to 0$，直接写出：
   $$\lim [u(x)]^{v(x)} = e^{\lim (u(x)-1)\cdot v(x)}$$
3. 算出指数极限 $A$，答案即为 $e^A$。

### 套路 B：夹逼准则 vs 定积分定义（如何一眼区分？）
- **用夹逼准则**：把求和中的分母全部换成**最大分母**（得下界）和**最小分母**（得上界），如果两端极限算出来**相等且不为 $0$**，就是夹逼准则！
  - 示例：$\sum\limits_{i=1}^n \dfrac{n^2+n+i}{2n^3-i^2}$ 放缩为 $n\cdot\dfrac{n^2+n+1}{2n^3-1} \le x_n \le n\cdot\dfrac{n^2+n+n}{2n^3-n^2} \to \dfrac{1}{2}$。
- **用定积分定义**：提出公因子 $\dfrac{1}{n}$ 后，余下通项可完全写成 $\dfrac{i}{n}$ 的函数 $f\!\left(\dfrac{i}{n}\right)$：
  $$\lim_{n\to\infty}\frac{1}{n}\sum_{i=1}^n f\!\left(\frac{i}{n}\right) = \int_0^1 f(x)\,\mathrm{d}x$$

---

## 4. 函数的连续性与间断点分类

1. **连续定义**：$\lim\limits_{x\to x_0^-} f(x) = \lim\limits_{x\to x_0^+} f(x) = f(x_0)$。
2. **间断点分类**：
   - **第一类间断点**（左右极限**都存在**）：
     - **可去间断点**：左右极限相等但不等于 $f(x_0)$（或无定义）；
     - **跳跃间断点**：左右极限都存在但不相等。
   - **第二类间断点**（左右极限**至少有一个不存在**）：如无穷间断点（$\frac{1}{x}$）、振荡间断点（$\sin\frac{1}{x}$）。
