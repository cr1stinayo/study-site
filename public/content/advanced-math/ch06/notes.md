> 本章通常在“四、解答题第 2 题（10分）”中考查！特别注意 **2024 级 A1 最新真题**：把**旋转体体积**与**变限积分求导 $\to$ 一阶线性微分方程**结合在一起考查！

![定积分几何压轴题图解：切线围成区域面积与旋转体体积方法对比](img/ch06-area-volume.svg)

## 【2021–2024 真题高频考法】
1. **平面图形面积 & 绕 $x$ 轴 / $y$ 轴旋转体体积（10分）**。
2. **已知体积或面积关系反求曲线方程（10分，2024A 真题）**：
   - 先用微元法/定积分写出面积与体积表达式（积分限为 $a$ 到 $t$ 或 $0$ 到 $x$）；
   - 两边对上限求导化出微分方程；
   - 解**可分离变量微分方程**或**一阶线性微分方程**，并用初值条件定出常数 $C$！

---

## 1. 定积分几何应用核心公式表（必背）

### 1.1 平面图形面积 $A$
- **上下型（$x\in[a,b]$，$y_{\text{上}}(x)\ge y_{\text{下}}(x)$）**：$A = \int_a^b [y_{\text{上}}(x) - y_{\text{下}}(x)]\,\mathrm{d}x$
- **左右型（$y\in[c,d]$，$x_{\text{右}}(y)\ge x_{\text{左}}(y)$）**：$A = \int_c^d [x_{\text{右}}(y) - x_{\text{左}}(y)]\,\mathrm{d}y$
- **极坐标型（$r=r(\theta), \theta\in[\alpha,\beta]$）**：$A = \dfrac{1}{2}\int_\alpha^\beta r^2(\theta)\,\mathrm{d}\theta$

### 1.2 旋转体体积 $V$
由曲线 $y=f(x)\ge 0$ 与 $x=a, x=b, y=0$ 围成的曲边梯形：
- **绕 $x$ 轴旋转一周（圆盘法）**：$$V_x = \pi \int_a^b [f(x)]^2\,\mathrm{d}x$$
- **绕 $y$ 轴旋转一周（柱壳法，不用反解 $x(y)$！）**：$$V_y = 2\pi \int_a^b x f(x)\,\mathrm{d}x \quad (0\le a<b)$$
- **绕直线 $y=k$ 旋转**：$V = \pi \int_a^b |[f(x)-k]^2 - [g(x)-k]^2|\,\mathrm{d}x$（外圆减内圆）。

### 1.3 平面曲线弧长 $s$
- 直角坐标 $y=f(x)$：$s = \int_a^b \sqrt{1+[y'(x)]^2}\,\mathrm{d}x$
- 参数方程 $\begin{cases}x=\varphi(t)\\y=\psi(t)\end{cases}$：$s = \int_\alpha^\beta \sqrt{[\varphi'(t)]^2+[\psi'(t)]^2}\,\mathrm{d}t$

---

## 2. 微积分应用常结合的两类一阶微分方程（2024A 真题考点）

1. **可分离变量微分方程**：$\dfrac{\mathrm{d}y}{\mathrm{d}x} = f(x)g(y)$
   - 解法：分离变量 $\dfrac{\mathrm{d}y}{g(y)} = f(x)\,\mathrm{d}x$，两边直接积分并加 $C$。
2. **一阶线性微分方程**：$\dfrac{\mathrm{d}y}{\mathrm{d}x} + P(x)y = Q(x)$
   - **通解公式（考前必背！）**：
     $$y = e^{-\int P(x)\,\mathrm{d}x}\left[\int Q(x)\,e^{\int P(x)\,\mathrm{d}x}\,\mathrm{d}x + C\right]$$
   - **重要技巧（2024A 卷考法）**：如果关于 $y$ 不是线性的（如 $(2y-x)\frac{\mathrm{d}y}{\mathrm{d}x}=2y$），**倒过来写成 $\dfrac{\mathrm{d}x}{\mathrm{d}y} + \dfrac{1}{2y}x = 1$**，它就立刻变成了以 $x$ 为因变量、$y$ 为自变量的一阶线性微分方程！

---

## 3. 二阶常系数线性微分方程（2021/2022 真题高频大题）

方程：$y'' + py' + qy = f(x)$，特征方程：$r^2 + pr + q = 0$。

1. **齐次通解 $Y$（$f(x)=0$）**：
   - 两不等实根 $r_1\ne r_2$：$Y = C_1 e^{r_1 x} + C_2 e^{r_2 x}$
   - 两重实根 $r_1 = r_2 = r$：$Y = (C_1 + C_2 x)e^{rx}$
   - 共轭复根 $r_{1,2} = \alpha \pm \beta i$：$Y = e^{\alpha x}(C_1\cos\beta x + C_2\sin\beta x)$
2. **非齐次特解 $y^*$（$f(x)=P_m(x)e^{\lambda x}$）**：
   设 $y^* = x^k Q_m(x)e^{\lambda x}$，其中 $k$ 为 $\lambda$ 作为特征根的重数（不是根取 $0$，单根取 $1$，重根取 $2$），通解为 $y = Y + y^*$。
