> 本章与第 4 章共同构成“三、计算积分（20分）”，且**反常积分、变限积分求导、对称区间奇偶性**是 ZZU A1 真题年年必考题！

## 【2021–2024 真题高频考法】
1. **变限积分求导（必考，常嵌入极限或积分大题）**：2024A 卷一-4、三-4、四-2 连续出现了 **3 次变限积分**！
2. **含变限积分的定积分（5分）**：如 $\int_0^1 x f(x)\,\mathrm{d}x$（其中 $f(x)=\int_1^{x^2}e^{-t^2}\mathrm{d}t$），先将 $x$ 凑成 $\mathrm{d}(\frac{x^2}{2})$ 再用**分部积分法**变成 $f'(x)$！
3. **无穷区间 / 无界瑕点反常积分（5分）**：如 $\int_1^{+\infty}\dfrac{1}{x^3+x}\mathrm{d}x$（2024A 卷），拆项积分后对上限取 $\lim\limits_{b\to+\infty}$。
4. **分段函数 / 绝对值定积分 & 奇偶对称性简化**：对称区间 $[-a, a]$ 上“奇零偶倍”。

---

## 1. 变限积分求导万能公式（考前必背）

设 $\Phi(x) = \int_{\varphi_1(x)}^{\varphi_2(x)} f(t)\,\mathrm{d}t$，则：
$$\Phi'(x) = f\big(\varphi_2(x)\big)\cdot \varphi_2'(x) - f\big(\varphi_1(x)\big)\cdot \varphi_1'(x)$$

> ⚠️ **必考变式**：如果被积函数里**直接含有 $x$**（如 $\int_0^x t f(x^2-t^2)\mathrm{d}t$ 或 $\int_0^x (x-t)f(t)\mathrm{d}t$）：
> **绝对不能直接对里面求导！** 必须先做两件事之一：
> - **令 $u = x^2-t^2$**（或 $u=x-t$）换元消去被积函数内的 $x$；
> - 或者把 $x$ 提出来写成 $x\int_0^x f(t)\mathrm{d}t - \int_0^x tf(t)\mathrm{d}t$，再用乘法求导法则！

---

## 2. 对称区间与点火（Wallis）公式

1. **对称区间 $[-a, a]$**：
   - 若 $f(x)$ 为**奇函数**，则 $\int_{-a}^a f(x)\,\mathrm{d}x = 0$（见到 $\int_{-a}^a$ 先看奇偶性，一半项直接变 0！）；
   - 若 $f(x)$ 为**偶函数**，则 $\int_{-a}^a f(x)\,\mathrm{d}x = 2\int_0^a f(x)\,\mathrm{d}x$。
2. **常用 $\int_0^{\pi/2} \sin^n x\,\mathrm{d}x$（Wallis 公式）**：
   $$\int_0^{\pi/2} \sin^n x\,\mathrm{d}x = \int_0^{\pi/2} \cos^n x\,\mathrm{d}x = \begin{cases} \dfrac{n-1}{n}\cdot\dfrac{n-3}{n-2}\cdots\dfrac{1}{2}\cdot\dfrac{\pi}{2}, & n\text{ 为偶数} \\[8pt] \dfrac{n-1}{n}\cdot\dfrac{n-3}{n-2}\cdots\dfrac{2}{3}\cdot 1, & n\text{ 为奇数} \end{cases}$$

---

## 3. 反常积分的敛散性与计算注意事项

- **无穷限积分**：$\int_a^{+\infty} f(x)\,\mathrm{d}x = \lim\limits_{b\to+\infty}\int_a^b f(x)\,\mathrm{d}x$。
- **重要 $p$-积分结论（判断敛散性秒杀）**：
  - $\int_1^{+\infty} \dfrac{1}{x^p}\,\mathrm{d}x$：当 **$p > 1$ 时收敛**，$p \le 1$ 时发散；
  - $\int_0^1 \dfrac{1}{x^p}\,\mathrm{d}x$（瑕点 $x=0$）：当 **$p < 1$ 时收敛**，$p \ge 1$ 时发散。
- **换元别忘换上下限**：定积分采用换元法 $x=\varphi(t)$ 时，必须同步更换新的积分上下限，**不需要回代**！
