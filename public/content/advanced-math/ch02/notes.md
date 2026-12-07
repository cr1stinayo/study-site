> 重修第二得分点（2021–2024 级 A1 真题每卷固定 **4 小题 × 5 分 = 20 分**，几乎纯按公式求导，是最容易全拿满的 20 分！）

## 【2021–2024 真题四大必考题型】
1. **复合函数求导 / 求微分（5分）**：常考 $\ln\sqrt{\dfrac{a}{b}}$（先用对数性质拆开再求导，省 80% 计算量！）或反三角函数、幂指函数 $u(x)^{v(x)}$（取对数法）。
2. **隐函数求一阶、二阶导数（5分）**：如 $xy+e^y=e$ 求 $y''(0)$。先求 $y(0)$，再两边对 $x$ 求导一次代入算 $y'(0)$，最后再求导一次代入算 $y''(0)$！
3. **参数方程求二阶导数（5分）**：$\begin{cases}x=\varphi(t)\\y=\psi(t)\end{cases}$，必记分母多乘一个 $\dfrac{1}{x'(t)}$！
4. **有理分式拆项 / 莱布尼茨公式求 $n$ 阶导数（5分）**：如 $y=\dfrac{x^2+x+1}{x^2-5x+6}$ 先多项式除法+待定系数拆成 $\dfrac{A}{x-a}+\dfrac{B}{x-b}$，再套 $(x-a)^{-1}$ 的 $n$ 阶导公式。

---

## 1. 必须熟背的 16 个基本求导公式

- $(C)' = 0$，$(x^\mu)' = \mu x^{\mu-1}$，$\left(\dfrac{1}{x}\right)' = -\dfrac{1}{x^2}$，$(\sqrt{x})' = \dfrac{1}{2\sqrt{x}}$
- $(a^x)' = a^x\ln a$，$(e^x)' = e^x$，$(\log_a x)' = \dfrac{1}{x\ln a}$，$(\ln x)' = \dfrac{1}{x}$
- $(\sin x)' = \cos x$，$(\cos x)' = -\sin x$，$(\tan x)' = \sec^2 x$，$(\cot x)' = -\csc^2 x$
- $(\sec x)' = \sec x\tan x$，$(\csc x)' = -\csc x\cot x$
- $(\arcsin x)' = \dfrac{1}{\sqrt{1-x^2}}$，$(\arccos x)' = -\dfrac{1}{\sqrt{1-x^2}}$，$(\arctan x)' = \dfrac{1}{1+x^2}$

---

## 2. 四类必考题型保分模板

### 模板 1：幂指函数 $y = u(x)^{v(x)}$ 求导
两边取自然对数 $\ln y = v(x)\ln u(x)$，或直接改写为 $y = e^{v(x)\ln u(x)}$ 再用复合求导：
$$y' = u(x)^{v(x)}\left[v'(x)\ln u(x) + v(x)\frac{u'(x)}{u(x)}\right]$$

### 模板 2：参数方程二阶导数（极易漏掉 $\frac{1}{x'(t)}$！）
$$\frac{\mathrm{d}y}{\mathrm{d}x} = \frac{y'(t)}{x'(t)}, \qquad \frac{\mathrm{d}^2 y}{\mathrm{d}x^2} = \frac{\mathrm{d}}{\mathrm{d}t}\!\left(\frac{y'(t)}{x'(t)}\right)\cdot \frac{1}{x'(t)} = \frac{y''(t)x'(t) - y'(t)x''(t)}{[x'(t)]^3}$$

### 模板 3：高阶导数三大核心公式
1. $\left[(ax+b)^{-1}\right]^{(n)} = \dfrac{(-1)^n n!\, a^n}{(ax+b)^{n+1}}$
2. $(e^{ax})^{(n)} = a^n e^{ax}$；$(\sin ax)^{(n)} = a^n \sin\!\left(ax + \dfrac{n\pi}{2}\right)$
3. **莱布尼茨公式**（常用于 $(x^2+a)e^{bx}$ 或 $x^2\sin x$）：
   $$(uv)^{(n)} = \sum_{k=0}^n C_n^k u^{(k)} v^{(n-k)} = u^{(n)}v + n u^{(n-1)}v' + \frac{n(n-1)}{2}u^{(n-2)}v'' + \cdots$$
   （把**低次多项式放在 $v$**，求导 2–3 次就变 0 了！）

### 模板 4：微分与导数关系
$$\mathrm{d}y = f'(x)\,\mathrm{d}x$$
求 $\left.\mathrm{d}y\right|_{x=x_0}$ 时**末尾千万别忘了乘以 $\mathrm{d}x$**！
