> 本章与第 5 章合并构成试卷“三、计算积分（**4 小题 × 5 分 = 20 分**）”。不定积分是定积分的基础，记住**基本积分表 + 三大换元/分部套路**就能稳拿积分分！

## 【2021–2024 真题高频考法】
1. **无理根式整体换元（5分）**：如 $\int \dfrac{1}{x}\sqrt{\dfrac{1+x}{x}}\,\mathrm{d}x$（2024A 卷），直接令 $t = \sqrt{\dfrac{1+x}{x}}$（有几层根号就整体设 $t$ 去掉根号），转化为有理分式积分！
2. **分部积分拆项相互抵消（5分）**：如 $\int e^{\sin x}\dfrac{x\cos^3 x - \sin x}{\cos^2 x}\,\mathrm{d}x$（2024A 卷），拆成两项后，**只对第一项或第二项使用分部积分**，剩下的积分项恰好与另一项正负抵消（千万别两项都盲目分部，会算不出来！）。
3. **标准分部积分**：口诀 **“反对幂指三”**——谁在后面谁先凑进 $\mathrm{d}(\cdots)$ 里面。
   - 如 $\int x e^{ax}\mathrm{d}x$、$\int x\cos x\mathrm{d}x$：把指数/三角凑进 $\mathrm{d}$；
   - 如 $\int \ln x\,\mathrm{d}x$、$\int \arctan x\,\mathrm{d}x$：直接看作 $u\cdot 1$ 分部积分！

---

## 1. 考前必背核心积分公式（勿漏 $+C$！）

- $\int x^\mu\,\mathrm{d}x = \dfrac{x^{\mu+1}}{\mu+1}+C\; (\mu\ne -1)$，$\int \dfrac{1}{x}\,\mathrm{d}x = \ln|x|+C$
- $\int \dfrac{1}{x^2+a^2}\,\mathrm{d}x = \dfrac{1}{a}\arctan\dfrac{x}{a}+C$
- $\int \dfrac{1}{x^2-a^2}\,\mathrm{d}x = \dfrac{1}{2a}\ln\left|\dfrac{x-a}{x+a}\right|+C$
- $\int \dfrac{1}{\sqrt{a^2-x^2}}\,\mathrm{d}x = \arcsin\dfrac{x}{a}+C$
- $\int \dfrac{1}{\sqrt{x^2\pm a^2}}\,\mathrm{d}x = \ln\left|x+\sqrt{x^2\pm a^2}\right|+C$
- $\int \sec^2 x\,\mathrm{d}x = \tan x+C$，$\int \sec x\tan x\,\mathrm{d}x = \sec x+C$
- $\int \tan x\,\mathrm{d}x = -\ln|\cos x|+C$，$\int \sec x\,\mathrm{d}x = \ln|\sec x+\tan x|+C$

---

## 2. 三大解题套路模板

### 套路 1：第一换元（凑微分）常用配对
- $\sin x\,\mathrm{d}x = -\mathrm{d}(\cos x)$；$\cos x\,\mathrm{d}x = \mathrm{d}(\sin x)$
- $\dfrac{1}{x}\,\mathrm{d}x = \mathrm{d}(\ln x)$；$\dfrac{1}{\sqrt{x}}\,\mathrm{d}x = 2\,\mathrm{d}(\sqrt{x})$
- $e^{ax}\,\mathrm{d}x = \dfrac{1}{a}\,\mathrm{d}(e^{ax})$；$\sec^2 x\,\mathrm{d}x = \mathrm{d}(\tan x)$

### 套路 2：第二换元（去根号万能表）
| 出现根号 | 换元代换 | 变换后 |
|---|---|---|
| $\sqrt{ax+b}$ 或 $\sqrt[n]{\dfrac{ax+b}{cx+d}}$ | 令 $t = \sqrt{\cdots}$ | 消去根号变有理函数 |
| $\sqrt{a^2-x^2}$ | 令 $x = a\sin t$（$t\in(-\frac{\pi}{2},\frac{\pi}{2})$） | $\sqrt{a^2-x^2}=a\cos t$ |
| $\sqrt{x^2+a^2}$ | 令 $x = a\tan t$ | $\sqrt{x^2+a^2}=a\sec t$ |
| $\sqrt{x^2-a^2}$ | 令 $x = a\sec t$ | $\sqrt{x^2-a^2}=a\tan t$ |

### 套路 3：分部积分 $\int u\,\mathrm{d}v = uv - \int v\,\mathrm{d}u$
- 顺序记忆：**反（反三角）对（对数）幂（幂函数）三（三角）指（指数）**，越靠**右**越优先放进 $\mathrm{d}v$；
- 出现 $e^{ax}\sin bx$ 时连续分部两次后移项合并。
- **重修必提醒**：不定积分结果**必须加 $+C$**，换元后**必须把 $t$ 回代成 $x$**！
