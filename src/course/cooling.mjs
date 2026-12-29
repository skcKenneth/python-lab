// Four connected modelling chapters. Only the two labelled cup series use
// digitised experimental observations. Other constants are practice cases.
export const cupData = {
  porcelain: [77,74.3,70.9,68,64.9,62.3,60,57.6,55.6,54,52.9],
  ps: [77,73,69.3,65.7,62.3,59.6,57.3,55.3,53.3,51.9,50.3]
}
const source='I. C. C. Nóbrega, I. H. L. Costa, A. C. Macedo, Y. M. Ishihara & D. W. Lachenmeier (2020), Foods 9, 1047, Fig. 3 · https://doi.org/10.3390/foods9081047 · CC BY 4.0 https://creativecommons.org/licenses/by/4.0/'
const setups=`# ${source}
# 圖中三次量度的平均值，近似讀數 / Approximate digitised means of three trials
A = 25.0
minutes = list(range(11))
porcelain = ${JSON.stringify(cupData.porcelain)}
ps = ${JSON.stringify(cupData.ps)}`
const P = s => {
 const p=s.split(' | ')
 if(p.length!==2 || !p[0] || !p[1]) throw new Error('Missing bilingual copy: '+s)
 return p
}
const unit=(title,body,example,...tasks)=>({title:P(title),body:P(body),example,tasks})
const lesson=(n,title,intro,lessons,quiz,capstone)=>({n,title:P(title),intro:P(intro),lessons,quiz,...(capstone?{capstone}:{})})
function task(title,sig,goal,guide,body,bad,cases,h1,h2,setup='',review='',atol='1e-8'){
 const [zh,en]=P(goal), name=sig.split('(')[0]
 const code=s=>'def '+sig+':\n'+s.split('\n').map(l=>'    '+l).join('\n')
 const prompt=[`寫出 ${sig}。${zh} 數值絕對容差 ${atol}。`,`Write ${sig}. ${en} Absolute tolerance ${atol}.`]
 const tests=`import numpy as _np, math as _m
def _check(value, expected, label):
    if isinstance(expected,tuple):
        assert len(value)==len(expected), label + " 段數不符 / number of groups"
        for x, y in zip(value,expected):
            _check(x,y,label)
        return
    x, y = _np.asarray(value), _np.asarray(expected)
    assert x.shape == y.shape, label + " 形狀不符 / shape mismatch"
    assert _np.isrealobj(x) and x.dtype.kind in "iuf" and _np.isfinite(x).all(), label + " 需要有限實數 / finite real numbers required"
    assert _np.allclose(x, y, rtol=0, atol=${atol}), label + " 檢查單位、符號及精度 / Check units, signs and accuracy"
`+cases.map(([args,expected])=>`_check(${name}(${args}), ${expected}, ${JSON.stringify(name+'('+args+')')})`).join('\n')
 return {title:P(title),prompt,starter:code(guide+'\nreturn ...'),solution:code(body),wrong:code(bad),tests,hints:[P(h1),P(h2)],...(setup?{setup}:{}),...(review?{review:P(review)}:{})}
}
const ch11=lesson(11,'從熱平衡到解析解 | From heat balance to a closed form',
'把一杯水看成單一溫度。這一章先釐清量度單位，再由能量守恆推導預測。時間以分鐘計，除非題目另有指明。練習用的數值是教學設定。 | Treat a cup of water as one temperature. Set units first, then derive a prediction from energy balance. Time is in minutes unless stated otherwise. Values in these exercises are illustrative.',[
unit('先定義系統 | Define the system',
'溫度計量到的是水溫 $T$。若杯內混合均勻、室溫 $A$ 穩定，便可用一個數 $D=T-A$ 表示水與環境的溫差。攝氏與開爾文的零點不同，但溫差數值相同。\\n\\n每分鐘冷卻率 $k$ 乘上分鐘數才是無單位的量。比較兩杯水時，先確認水量、起始溫度、室溫和計時起點。 | A thermometer reads water temperature $T$. For well-mixed water and stable ambient temperature $A$, the excess $D=T-A$ describes the thermal gap. Celsius and kelvin have different origins but identical increments.\\n\\nMultiplying the per-minute rate $k$ by minutes gives a dimensionless number. Before comparing cups, check volume, initial temperature, room temperature and time origin.'.replaceAll('\\n','\n'),
'room = 22\nfor water in [12, 22, 42]:\n    print(water - room)',
task('有方向的溫差 | Signed excess','excess(T, room)','回傳水溫減室溫的溫差（°C）。保留負號。 | Return water temperature minus room temperature in °C. Keep the sign.',
'delta = ...','return T - room','return abs(T-room)',[['77,25',52],['9,20',-11],['22,22',0]],'水比環境冷時應為負。 | Colder water gives a negative answer.','把室溫當成新的零點。 | Use room temperature as the new zero.'),
task('把秒換成分鐘 | Convert the clock','exposure(rate, seconds)','rate 的單位為每分鐘。回傳無單位的累積量 $kt$。 | Given a rate per minute, return dimensionless exposure $kt$.',
'minutes = ...','return rate * seconds / 60','return rate * seconds',[['0.1, 90',.15],['0.04, 0',0],['0.5, 30',.25]],'先看時間單位。 | Align time units first.','一分鐘有 60 秒，保留小數。 | Divide seconds by 60 without rounding.'),
task('熱容量 | Heat capacity','capacity(grams, c)','c 為 J/(kg·K)，回傳這份水的熱容量（J/K）。 | Given specific heat c in J/(kg·K), return total heat capacity in J/K.',
'kg = ...','return grams / 1000 * c','return grams * c',[['50,4180',209],['200,4200',840]],'熱容量等於質量乘比熱。 | Multiply mass by specific heat.','把克換成千克才乘。 | Use kilograms before multiplying.')),
unit('建立右端函數 | Form the rate equation',
'設有效熱容量為 $C$（J/K），有效熱導為 $G$（J/(min·K)）。在短時間 $\\Delta t$ 內，流失的熱量約為 $G(T-A)\\Delta t$，所以 $C\\Delta T\\approx-G(T-A)\\Delta t$。\n\n兩邊除以 $C\\Delta t$，取時間步長趨近零的極限，得到 $T\\prime=-k(T-A)$，其中 $k=G/C$。這個常數把多種散熱過程合併；若蒸發或室溫大幅改變，需重新檢查假設。 | Let effective heat capacity $C$ be in J/K and effective conductance $G$ in J/(min·K). The loss over $\\Delta t$ is approximately $G(T-A)\\Delta t$, giving $C\\Delta T\\approx-G(T-A)\\Delta t$.\n\nDivide by $C\\Delta t$ and take the small-step limit to obtain $T\\prime=-k(T-A)$ with $k=G/C$. This parameter combines loss mechanisms. Check the assumptions again if evaporation or room temperature changes substantially.',
'for d in [-10, 0, 10]:\n    print(d, -0.04 * d)',
task('變化率 | Rate of change','slope(T, A, k)','回傳目前的水溫變化率（°C/min）。 | Return the current rate of change of water temperature (°C/min).','gap = T - A','return -k*(T-A)','return k*(T-A)',[['70,20,0.1',-5],['10,20,0.2',2],['20,20,0.1',0]],'水溫高於室溫時斜率為負。 | Hotter water has a negative slope.','溫差乘上負的比例常數。 | Multiply the gap by the negative rate.'),
task('由散熱反推速率 | Infer a rate','rate(G, C)','G 以 W/K、C 以 J/K 給出。回傳每分鐘的 k。 | With G in W/K and C in J/K, return k per minute.','per_second = ...','return 60 * G / C','return G / C',[['0.25,200',.075],['0.5,300',.1]],'一瓦等於每秒一焦耳。 | One watt is one joule per second.','先求每秒速率，再乘 60。 | Convert a per-second rate by multiplying by 60.'),
task('外加熱源 | Add a heat source','heated(T, A, k, Q, C)','每分鐘加入 Q 焦耳，C 的單位為 J/K。回傳淨斜率（°C/min）。 | Supply Q joules per minute to a cup with capacity C in J/K. Return the net slope in °C/min.','loss = k * (T-A)','return Q/C - k*(T-A)','return Q - k*(T-A)',[['45,25,0.1,400,200',0],['25,25,.1,30,100',.3],['55,25,.05,0,200',-1.5]],'把加熱與散熱分開計。 | Separate heat supply and loss.','用熱容量把輸入功率換成升溫率。 | Divide input power by heat capacity.')),
unit('解與反解 | Solve and invert',
'當室溫不變，$D=T-A$ 滿足 $D\\prime=-kD$。若 $D(0)\\ne 0$，分離變數後積分得 $\\log|D(t)|-\\log|D(0)|=-kt$。溫差保持原來的符號，故 $T(t)=A+(T_0-A)e^{-kt}$。若初溫就是室溫，常值解也符合此式。\n\n當 $k>0$，解從初值單調靠近室溫。要找指定溫度的時間，先隔離指數，確認比值在可達範圍，再取對數。 | With constant ambient temperature, $D=T-A$ satisfies $D\\prime=-kD$. For nonzero initial excess, separate variables and integrate to get $\\log|D(t)|-\\log|D(0)|=-kt$. The sign of the excess persists, so $T(t)=A+(T_0-A)e^{-kt}$. The equilibrium solution also satisfies this formula.\n\nFor $k>0$, temperature approaches ambient monotonically. To recover a time, isolate the exponential, check that the ratio is reachable and take a logarithm.',
'import math\nfor elapsed in [0, 1, 2, 3]:\n    print(math.exp(-elapsed))',
task('預測水溫 | Predict temperature','exact(t, T0, A, k)','回傳 t 分鐘時的解析溫度（°C）。 | Return the analytic temperature in °C after t minutes.','import math\nratio = ...','import math\nreturn A+(T0-A)*math.exp(-k*t)','import math\nreturn T0*math.exp(-k*t)',[['0,70,20,.1',70],['10,70,20,.1','20+50/_m.e'],['2,3,12,.5','12-9/_m.e']],'先求剩餘溫差。 | Find the remaining thermal gap.','指數衰減作用於初始溫差，最後加回室溫。 | Decay the initial excess and restore ambient.'),
task('溫差減半 | Half of the excess','half_time(k)','給定正 k，回傳溫差首次減半的分鐘數。 | For positive k, return minutes until the excess first halves.','import math\nratio = 0.5','import math\nreturn math.log(2)/k','return 0.5/k',[['.1','10*_m.log(2)'],['.25','4*_m.log(2)']],'要減半的是溫差。 | Halve the excess rather than the reading.','令指數等於 0.5，取自然對數。 | Set the exponential to 0.5 and take natural logs.'),
task('指定溫度 | Time to target','cross(T0, A, k, target)','設 T0>A 且 k>0。回傳降至 target 所需分鐘數，有限時間不可達時回傳 -1。 | Assume T0>A and k>0. Return minutes to target or -1 if unreachable in finite future time.','import math\nratio = (target-A)/(T0-A)','import math\nr = (target-A)/(T0-A)\nreturn -math.log(r)/k if 0 < r <= 1 else -1','return (T0-target)/k',[['70,20,.1,45','10*_m.log(2)'],['80,25,.2,25',-1],['75,25,.2,80',-1],['75,25,.2,75',0]],'室溫是極限。初值在零分鐘可達。 | Room temperature is a limit. The initial reading is reached at zero.','先檢查比值是否在 (0,1]，再算對數。 | Check the ratio is in (0,1] before using log.'))
],task('章測 · 兩次量度 | Quiz · Two readings','forecast(T0, T1, A, dt, horizon)','同一杯水在第 0、dt 分鐘的讀數為 T0、T1，T0>T1>A，dt>0。回傳 [每分鐘速率, 從零時起 horizon 分鐘的溫度]。 | A cup reads T0 and T1 at 0 and dt minutes, with T0>T1>A and dt>0. Return [rate per minute, temperature at horizon minutes from zero].','import math\nratio = ...\nk = ...','import math\nk = -math.log((T1-A)/(T0-A))/dt\nreturn [k, A+(T0-A)*math.exp(-k*horizon)]','return [0,T1]',[['80,50,20,5,10','[_m.log(2)/5,35]'],['65,55,25,2,4','[_m.log(4/3)/2,47.5]']],'從兩次溫差消去初值係數。 | Take the ratio of the two excesses.','除以相隔分鐘數求 k，預測用 horizon。 | Divide the negative log by elapsed minutes, then use horizon.','','解釋恆定室溫同充分混合的假設。 | Explain the assumptions of steady ambient temperature and thorough mixing.'))


const ch12=lesson(12,'步長與求解器 | Steps and solvers',
'同一條微分方程可以用不同算法近似。固定初值、參數和觀測時間，再比較準確度及工作量。以下時間以分鐘計，溫度以 °C 計。 | Approximate the same differential equation in several ways. Hold initial conditions, parameters and observation times fixed to compare accuracy and work. Use minutes and °C.',[
unit('Euler 的一步 | An Euler step',
'泰勒展開給出 $T(t+h)=T(t)+hT\\prime(t)+O(h^2)$。以左端斜率代替整段的變化率，得到 $T_{n+1}=T_n-hk(T_n-A)$。在固定時段內，足夠小的步長通常帶來一階全域誤差。\n\n每步把溫差乘上 $1-hk$。若 $1<hk<2$，數值解交替越過室溫，雖然幅度變小，卻不符合單調降溫。要保持非負溫差，需 $0\\le hk\\le1$。 | Taylor expansion gives $T(t+h)=T(t)+hT\\prime(t)+O(h^2)$. Using the left slope for a whole step yields $T_{n+1}=T_n-hk(T_n-A)$. On a fixed interval this is first-order accurate for sufficiently small steps.\n\nEach step multiplies the gap by $1-hk$. For $1<hk<2$ the numerical solution oscillates around ambient even though the gap shrinks in magnitude. To keep an initially positive gap nonnegative, require $0\\le hk\\le1$.',
'for z in [0.2, 1, 1.5, 2.1]:\n    print([round((1-z)**i, 3) for i in range(5)])',
task('下一個讀數 | One step ahead','euler(T, A, k, h)','用顯式 Euler 算一步，回傳新溫度。 | Take one explicit Euler step and return the new temperature.','slope = ...','return T - h*k*(T-A)','return T - k*(T-A)',[['70,20,.1,.5',67.5],['12,21,.2,2',15.6]],'用現在的水溫計斜率。 | Use the current reading for the slope.','將斜率乘步長再加回原值。 | Multiply slope by step size and add to the old value.'),
task('完整軌跡 | Keep a trajectory','path(T, A, k, h, n)','回傳初值加 n 個顯式 Euler 步的溫度序列，n 可為 0。 | Return an ordered temperature sequence from the initial value through n explicit Euler steps. Allow n=0.','values = [T]\nfor _ in range(n):\n    ...','values = [T]\nfor _ in range(n):\n    T -= h*k*(T-A)\n    values.append(T)\nreturn values','return [T]*n',[['80,20,.1,2,3','[80,68,58.4,50.72]'],['25,20,.2,1,0','[25]']],'要有 n+1 個讀數。 | Expect n+1 readings.','更新後才加入列表，下一步沿用新溫度。 | Append each updated value and use it for the next slope.'),
task('最大步長 | Largest monotone step','h_limit(k)','對正 k，回傳 Euler 不會越過室溫的最大步長。允許一步到達室溫。 | For positive k, return the largest Euler step avoiding overshoot. Reaching ambient in one step is allowed.','factor_at_limit = 0','return 1/k','return 2/k',[['.2',5],['2',.5]],'溫差的乘數不可為負。 | The gap multiplier must stay nonnegative.','求 $1-hk=0$ 的 h。 | Solve $1-hk=0$ for h.')),
unit('斜率加權 | Four slopes in RK4',
'令 $f(t,T)$ 為溫度變化率。計算 $a=f(t,T)$，再用 $b=f(t+h/2,T+ha/2)$ 及 $c=f(t+h/2,T+hb/2)$ 估兩個中點斜率，最後 $d=f(t+h,T+hc)$。以 $h(a+2b+2c+d)/6$ 更新溫度。斜率本身未乘步長。\n\n對線性降溫方程，設 $z=kh$。代入四個斜率，溫差的乘數是 $1-z+z^2/2-z^3/6+z^4/24$，與 $e^{-z}$ 的前五項相同。固定時段的小步長誤差為四階，每步要計四次斜率。 | Write the rate as $f(t,T)$. Take $a=f(t,T)$, two midpoint slopes $b=f(t+h/2,T+ha/2)$ and $c=f(t+h/2,T+hb/2)$, then $d=f(t+h,T+hc)$. Add $h(a+2b+2c+d)/6$ to the old value. The slopes themselves do not include the step.\n\nWith $z=kh$, substitution for linear cooling gives the gap multiplier $1-z+z^2/2-z^3/6+z^4/24$. It matches five terms of $e^{-z}$. Global error is fourth order at small steps, with four slope evaluations per step.',
'import math\nz = 0.2\nprint(1-z, 1-z+z*z/2, math.exp(-z))',
task('四個斜率 | Evaluate the four slopes','stages(T, A, k, h)','回傳一次經典 RK4 的 [a,b,c,d]，各項單位為 °C/min。 | Return the four classical RK4 slopes [a,b,c,d], each in °C/min.','def f(x): return -k*(x-A)\na = f(T)\nb = ...','def f(x): return -k*(x-A)\na = f(T)\nb = f(T+h*a/2)\nc = f(T+h*b/2)\nd = f(T+h*c)\nreturn [a,b,c,d]','return [-k*(T-A)]*4',[['70,20,.1,2','[-5,-4.5,-4.55,-4.09]'],['12,20,.25,1','[2,1.75,1.78125,1.5546875]']],'兩個中點斜率可以不同。 | The two midpoint slopes may differ.','每個試算溫度都以原來的 T 為起點。 | Start each trial state from the original T.'),
task('斜率合成 | Combine the slopes','combine(T, h, slopes)','slopes 依次為 a,b,c,d。回傳 RK4 一步後的溫度。 | Given slopes in the order a,b,c,d, return the temperature after one RK4 step.','a,b,c,d = slopes','a,b,c,d = slopes\nreturn T+h*(a+2*b+2*c+d)/6','return T+h*sum(slopes)/4',[['70,2,[-5,-4.5,-4.55,-4.09]',60.93666666666667],['2,3,[1,2,2,1]',7]],'中間斜率權重較高。 | Give the middle slopes more weight.','權重 1、2、2、1 的總和為 6。 | The weights 1,2,2,1 sum to six.'),
task('四階遞推 | Iterate the RK4 map','rk_end(T, A, k, h, n)','對線性降溫取 n 個 RK4 步，回傳末溫。可用四階乘數。 | Take n classical RK4 steps for linear cooling. Return the final temperature. The fourth-degree multiplier is allowed.','z = k*h\nfactor = ...','z = k*h\nr = 1-z+z**2/2-z**3/6+z**4/24\nreturn A+(T-A)*r**n','return A+(T-A)*(1-k*h)**n',[['80,20,.2,1,4','20+60*(.8187333333333333)**4'],['7,12,.25,2,3','12-5*(.6067708333333334)**3']],'以一次 RK4 乘數更新溫差。 | Apply the one-step RK4 multiplier to the excess.','乘數取 n 次方後才加回室溫。 | Raise the multiplier to n before restoring ambient.')),
unit('使用 SciPy 求解 | Solve with SciPy',
'把一維方程寫成長度一的向量，傳給 scipy.integrate.solve_ivp。函數接受時間 t 和狀態 y，回傳同形變化率。t_span 是積分區間，t_eval 是希望讀取結果的時刻。求解器自行選步，兩者不等同。\n\n檢查 success，再取 y[0]。rtol 控制相對尺度，atol 提供接近零時的絕對尺度。它們控制局部誤差估算，仍要在共同時刻以解析解檢查真正的全域誤差。 | Pass a one-component state to scipy.integrate.solve_ivp. The right-hand side accepts time t and state y and returns a rate of the same shape. t_span is the integration interval. t_eval lists output times. The solver chooses its own internal steps.\n\nCheck success before reading y[0]. Relative tolerance rtol scales with the state, and atol sets an absolute scale near zero. These govern estimates of local error. Compare against an analytic solution at shared times to measure global error.',
'from scipy.integrate import solve_ivp\nr = solve_ivp(lambda t,y: [2*t], (0,2), [0], t_eval=[0,1,2])\nprint(r.success, r.y[0])',
task('向量介面 | Vector interface','rhs(t, y, A, k)','y 只有一個水溫。按 solve_ivp 介面回傳長度一的變化率序列。 | Given a state y containing one temperature, return a length-one sequence of derivatives compatible with solve_ivp.','T = y[0]','return [-k*(y[0]-A)]','return -k*(y[0]-A)',[['0,[50],20,.1','[-3]'],['3,[18],20,.5','[1]']],'輸入輸出維度須相同。 | Match the state dimension.','把斜率放進單元素列表。 | Wrap the derivative in a one-item list.'),
task('不等距輸出 | Irregular observations','sample(T0, A, k, ts)','用 solve_ivp 回傳各指定時刻的溫度一維序列。ts 嚴格遞增，由 0 開始，末值為正。 | Use solve_ivp to return a one-dimensional sequence of temperatures at strictly increasing times ts, from zero to a positive endpoint.','from scipy.integrate import solve_ivp\ninterval = (0, ts[-1])','from scipy.integrate import solve_ivp\ns = solve_ivp(lambda t,y: -k*(y-A), (0,ts[-1]), [T0], t_eval=ts, rtol=1e-11, atol=1e-12)\nif not s.success: raise RuntimeError(s.message)\nreturn s.y[0]','return [T0]*len(ts)',[['70,20,.1,[0,.5,4]','[70,20+50*_m.exp(-.05),20+50*_m.exp(-.4)]'],['0,20,.2,[0,2]','[0,20-20*_m.exp(-.4)]']],'把 ts 傳入 t_eval。 | Pass ts as t_eval.','用嚴格容差，例如 rtol=1e-11、atol=1e-12，再取 y[0]。 | Try rtol=1e-11 and atol=1e-12, then extract y[0].'),
task('檢查局部尺度 | Inspect local scale','scale(y, rtol, atol)','回傳給定狀態 y 各分量對應的 $atol+rtol\\,|y_i|$。 | Return the scale $atol+rtol\\,|y_i|$ for each component of y.','values = []','return [atol+rtol*abs(x) for x in y]','return [rtol*x for x in y]',[['[0,-20,80],.001,.01','[.01,.03,.09]'],['[3],.02,.1','[.16]']],'負值亦要正的尺度。 | Negative states also require a positive scale.','每項取絕對值，再乘 rtol 和加上 atol。 | Apply abs before scaling and adding atol.'))
],task('章測 · 同一時刻比較 | Quiz · One common endpoint','compare(T, A, k, h, n)','回傳 n 步後 [Euler 溫度, RK4 溫度, 解析溫度]。以同一初始狀態開始，n 是正整數。 | Starting all methods from the same state, return [Euler, RK4, analytic] temperatures after n positive steps.','import math\nz = k*h\neuler, rk4 = T, T','import math\nz = k*h\nr = 1-z+z*z/2-z**3/6+z**4/24\nreturn [A+(T-A)*x**n for x in [1-z,r,math.exp(-z)]]','return [T,T,T]',[['80,20,.2,1,4','[20+60*.8**4,20+60*.8187333333333333**4,20+60*_m.exp(-.8)]'],['20,10,.25,2,2','[12.5,10+10*.6067708333333334**2,10+10/_m.e]']],'比較的是同一時刻，步數乘步長。 | Use the same endpoint, n times h.','三個乘數都作用在同一初始溫差。 | Apply all three multipliers to the same initial excess.','','相同步數下，兩種數值方法各要算幾次斜率？ | How many slope evaluations does each numerical method use for the same step count?'))


const fitBody='import math\nx = [math.log((v-A)/(y[0]-A)) for v in y]\nreturn -sum(t*z for t,z in zip(ts,x))/sum(t*t for t in ts)'
const ch13=lesson(13,'由觀測估計參數 | Estimate parameters from observations',
'兩種杯都盛有 50 mL 熱水，初溫 77°C，室溫 25°C。porcelain 是瓷杯，ps 是聚苯乙烯杯。每分鐘的數值由下列論文圖 3 讀出，約至 0.1°C，代表三次試驗的近似平均值，並非逐次原始資料。沒有擷取標準差。\n'+source+' | Both cups held 50 mL water, initially 77°C in a 25°C room. porcelain and ps denote porcelain and polystyrene. Values digitised from Figure 3 to about 0.1°C are approximate means of three runs. Individual observations and SDs are unavailable in this transcription.\n'+source,[
unit('留起未來資料 | Hold out the future',
'在時間序列上隨機抽點，可能把未來資料混進估計過程。先固定分界時刻，再進行估參、選模型和評估。這裏把第 0 至 5 分鐘用於估計，第 6 至 10 分鐘只作最後評估。兩種杯各自估計參數。\n\n按時鐘切分，不要假定六筆資料必然代表六分鐘。在不等距觀測下，索引不等於時間。 | Randomly selecting time points can leak future information into estimation. Set the cutoff before fitting or choosing models. Fit each cup separately on minutes 0–5 and reserve minutes 6–10 for final evaluation.\n\nSplit by timestamp. With irregular observations, six rows do not necessarily span six minutes.',
'times = [0, 1, 1.5, 4, 7]\nprint([t for t in times if t <= 2])',
task('按時刻切分 | Time split','split(ts, y, cut)','ts 遞增且與 y 等長。回傳兩段溫度列表 (時間 ≤ cut，時間 > cut)。 | Given increasing ts and equally long y, return two temperature lists (time ≤ cut, time > cut).','early, late = [], []\nfor t,v in zip(ts, y):\n    ...','early, late = [], []\nfor t,v in zip(ts,y):\n    (early if t<=cut else late).append(v)\nreturn early, late','return y[:cut], y[cut:]',[['minutes, porcelain, 5','(porcelain[:6],porcelain[6:])'],['[0,1,3,8],[77,72,64,50],2','([77,72],[64,50])']],'分界點屬於前段。 | The cutoff belongs to the early window.','同步遍歷時間與讀數。 | Iterate over paired timestamps and readings.',setups),
task('有效估參時刻 | Eligible fit times','eligible(ts, y, A, cut)','依原序回傳時間 ≤ cut 且水溫嚴格高於室溫的時刻列表。 | In input order, return times at or before cut whose readings are strictly above ambient.','chosen = []','return [t for t,v in zip(ts,y) if t<=cut and v>A]','return [t for t in ts if t<=cut]',[['minutes, ps, A, 5','[0,1,2,3,4,5]'],['[0,2,4,6],[40,25,21,26],25,4','[0]']],'對數只能接受正的溫差。 | A logarithm needs a positive gap.','用 and 結合兩個篩選條件。 | Combine the filters with and.',setups),
task('兩杯的留出資料 | Held-out pairs','paired(ts, x, y, cut)','按原序回傳所有時間 > cut 的 [時刻, x 溫度, y 溫度] 列。 | Return rows [time, temperature x, temperature y] for all times strictly after cut in original order.','rows = []','return [[t,a,b] for t,a,b in zip(ts,x,y) if t>cut]','return list(zip(ts,x,y))',[['minutes,porcelain,ps,8','[[9,54,51.9],[10,52.9,50.3]]'],['[0,3,5],[1,2,3],[5,6,7],3','[[5,3,7]]']],'三組資料用同一個時間條件。 | Apply the same time condition to both series.','用 zip 同步取三個值。 | Use zip over all three lists.',setups)),
unit('固定截距的回歸 | Regression through the origin',
'對 $T_i>A$，令 $z_i=\\log[(T_i-A)/(T_0-A)]$。若初值視為已知，模型預測 $z_i=-kt_i$。最小化 $S=\\sum_i(z_i+kt_i)^2$，對 k 求導，令 $2\\sum_i t_i(z_i+kt_i)=0$，便得 $\\hat k=-\\sum_i t_i z_i/\\sum_i t_i^2$。至少一個時刻必須非零。\n\n對數變換使同樣的溫度誤差在接近室溫時影響更大。直接在攝氏尺度以非線性最小二乘擬合，結果可以不同。 | For $T_i>A$ define $z_i=\\log[(T_i-A)/(T_0-A)]$. With a known initial value, predict $z_i=-kt_i$. Minimise $S=\\sum_i(z_i+kt_i)^2$. Setting its derivative $2\\sum_i t_i(z_i+kt_i)$ to zero gives $\\hat k=-\\sum_i t_i z_i/\\sum_i t_i^2$. At least one time must be nonzero.\n\nThe log transform gives a fixed temperature error more influence near ambient. A nonlinear least-squares fit in °C can therefore differ.',
'import math\nfor gap in [40, 10, 2]:\n    print(math.log((gap+1)/gap))',
task('標準化溫差 | Normalised log gap','log_gap(T, T0, A)','兩個溫度皆高於室溫，回傳溫差比的自然對數。 | Both temperatures exceed ambient. Return the natural log of current excess divided by initial excess.','import math\nr = ...','import math\nreturn math.log((T-A)/(T0-A))','import math\nreturn math.log(T/T0)',[['50,75,25','-_m.log(2)'],['77,77,25',0]],'兩個溫度都要先減室溫。 | Subtract ambient from both readings.','溫度下降時比值小於 1，對數為負。 | The log is negative after cooling.'),
task('手寫估參 | Fit by hand','fit(ts, y, A)','ts 由 0 開始，y 全高於 A。把 y[0] 視為已知初值，用溫差比對數的過原點回歸，回傳每分鐘冷卻率。 | ts starts at zero and y stays above A. Fix y[0] and fit a through-origin regression of log excess ratios. Return the cooling rate per minute.','import math\nnumerator = 0\ndenominator = 0',fitBody,'return (y[0]-y[-1])/ts[-1]',[['minutes[:6],porcelain[:6],A',.06534053068412653],['minutes[:6],ps[:6],A',.08184653489905852],['[0,2,4],[60,40,30],20','_m.log(2)/2']],'初值用第一筆讀數，截距固定為零。 | Fix the initial temperature at the first reading.','分子是時間與對數溫差比乘積的負和，分母是時間平方和。 | Negate the sum of time times log ratio, then divide by the sum of squared times.',setups),
task('攝氏尺度擬合 | Fit in Celsius','fit_c(ts, y, A)','用 scipy.optimize.least_squares 在攝氏尺度擬合非負 k。ts[0]=0，初溫固定為 y[0]。回傳 k。 | Use scipy.optimize.least_squares to fit nonnegative k on the Celsius scale. Set ts[0]=0 and fix initial temperature at y[0]. Return k.','import numpy as np\nfrom scipy.optimize import least_squares\nt = np.array(ts)','import numpy as np\nfrom scipy.optimize import least_squares\nt = np.array(ts)\ndef residual(k):\n    return A+(y[0]-A)*np.exp(-k*t)-np.array(y)\nfit = least_squares(residual, [0.08], bounds=(0,np.inf))\nif not fit.success: raise RuntimeError(fit.message)\nreturn fit.x[0]',fitBody,[['minutes[:6],porcelain[:6],A',.06505879],['minutes[:6],ps[:6],A',.08179627]],'回傳整條殘差向量給求解器。 | Give the solver a vector of residuals.','可用 [0.08] 作初始猜測，取結果的 x[0]。 | Try [0.08] as the initial guess and read x[0].',setups,'比較兩個目標函數看重哪一類誤差。 | Compare which errors each objective emphasises.','1e-6')),
unit('讀懂殘差 | Read the residuals',
'本課定義 $r_i=\\hat T(t_i)-T_i$，正數表示預測偏熱。平均殘差反映偏向，但可正負抵消。平均絕對誤差 $\\mathrm{MAE}=\\sum|r_i|/n$ 與均方根誤差 $\\mathrm{RMSE}=\\sqrt{\\sum r_i^2/n}$ 都以 °C 表示。\n\n若誤差隨時間有規律地增大，可檢查室溫假設及冷卻率是否固定。單一曲線的五個留出時刻彼此相關，不能當成五次獨立實驗。 | Here $r_i=\\hat T(t_i)-T_i$, so a positive residual means a warm prediction. A mean residual measures bias but opposite signs can cancel. Mean absolute error $\\mathrm{MAE}=\\sum|r_i|/n$ and root mean squared error $\\mathrm{RMSE}=\\sqrt{\\sum r_i^2/n}$ are both in °C.\n\nA growing trend suggests checking room conditions or the constant-rate assumption. Five held-out times on a single trajectory are related observations, not five independent experiments.',
'r = [-2, 2]\nprint(sum(r)/len(r), sum(map(abs,r))/len(r))',
task('殘差方向 | Residual signs','residuals(pred, obs)','回傳逐點預測值減觀測值的列表，單位為 °C。 | Return a list of pointwise predictions minus observations in °C.','pairs = zip(pred,obs)','return [p-y for p,y in zip(pred,obs)]','return [y-p for p,y in zip(pred,obs)]',[['[56,52,49],[55,53,49]','[1,-1,0]'],['[3],[5]','[-2]']],'預測偏低時結果應為負。 | Underprediction is negative.','逐對相減，保留時序。 | Subtract each pair in order.'),
task('比較兩種誤差 | Compare two errors','scores(r)','非空殘差序列 r，回傳 [MAE, RMSE]。 | For nonempty residuals r, return [MAE, RMSE].','import math\nn = len(r)','import math\nn=len(r)\nreturn [sum(map(abs,r))/n, math.sqrt(sum(x*x for x in r)/n)]','return [sum(r)/len(r)]*2',[['[-3,4,0]','[7/3,_m.sqrt(25/3)]'],['[-1,1]','[1,1]']],'先取絕對值或平方，才平均。 | Take magnitudes or squares before averaging.','均方根最後才開平方。 | Take the square root at the end.'),
task('最大偏差的時刻 | Locate the worst miss','worst(ts, r)','回傳絕對殘差最大的時刻。並列時取第一筆。 | Return the timestamp with the largest absolute residual, taking the first tie.','indices = range(len(r))','return ts[max(range(len(r)), key=lambda i: abs(r[i]))]','return ts[r.index(max(r))]',[['[6,7,8],[-2,2,1]',6],['[4,5,9],[.2,-3,1]',5]],'比較大小時忽略方向。 | Compare magnitudes.','先找索引，再用索引讀取時刻。 | Find the index before reading the time.'))
],task('章測 · 不偷看未來 | Quiz · Keep the future unseen','predict10(y, A)','y 是 0 至 10 分鐘每分鐘讀數。只用 0 至 5 分鐘的過原點對數擬合，回傳第 10 分鐘預測溫度。 | y holds readings at minutes 0 to 10. Use only minutes 0–5 for a through-origin log fit. Return the prediction for minute 10.','import math\ntrain = y[:6]','import math\nk = -sum(t*math.log((y[t]-A)/(y[0]-A)) for t in range(6))/55\nreturn A+(y[0]-A)*math.exp(-10*k)','return y[10]',[['porcelain,A',52.05409585447108],['ps,A',47.93762027942857],['porcelain[:6]+[40]*5,A',52.05409585447108]],'改動後五個數字不應改變預測。 | Changing the last five entries must leave the prediction unchanged.','0 至 5 的平方和是 55。 | Squared times 0 through 5 sum to 55.',setups,'兩杯的末溫預測相差幾多？這是材質單獨造成的嗎？ | How far apart are the predicted endpoints? Can you isolate the effect of material?'))


function chart(title,goal,guide,body,tests,h1,h2,review,setup=setups){
 return {title:P(title),prompt:P(goal),starter:'import matplotlib.pyplot as plt\nfig, ax = plt.subplots()\n'+guide,solution:'import matplotlib.pyplot as plt\nfig, ax = plt.subplots(layout="constrained")\n'+body,wrong:'import matplotlib.pyplot as plt\nfig, ax = plt.subplots()\nax.plot([0,1],[0,1])',tests:'import numpy as _np\nassert ax.get_xlabel().strip() and ax.get_ylabel().strip(), "請標示雙軸 / Label both axes"\n'+tests,hints:[P(h1),P(h2)],review:P(review),setup}
}
const ch14=lesson(14,'把模型放到測試台 | Put the model to the test',
'即使求解器幾乎沒有數值誤差，預測仍可偏離量度值。先固定參數測試算法，再固定算法測試預測。比較兩種杯時，使用同一個估計窗口。 | Even a highly accurate solver can miss the observations. Fix parameters to test solvers, then fix the solver to test predictions. Compare cups using the same estimation window.',[
unit('加密時間網格 | Refine the grid',
'在同一終點 $t_*$，令 $E(h)=|T_h(t_*)-T(t_*)|$。若 $E(h)\\approx Ch^p$，則 $E(h)/E(h/2)\\approx2^p$。對比值取二為底的對數，便可估計收斂階。當誤差接近浮點精度，這個估計會不穩定。\n\n同一時刻的解析解是這條方程的基準。比較計算成本時，除了步數，也要記錄每步的右端函數調用次數。 | At a common endpoint $t_*$ let $E(h)=|T_h(t_*)-T(t_*)|$. If $E(h)\\approx Ch^p$, then $E(h)/E(h/2)\\approx2^p$. Take a base-two logarithm to estimate order. Roundoff can spoil the estimate when errors approach machine precision.\n\nThe exact solution at that time benchmarks this equation. Count right-hand-side calls per step when comparing computational work.',
'import math\nfor ratio in [2,4,8,16]:\n    print(ratio, math.log2(ratio))',
task('實測收斂階 | Observed order','order(coarse, fine)','輸入兩個正的絕對誤差，步長由 h 減半。回傳估計收斂階。 | Given positive absolute errors at h and h/2, return the estimated order.','import math\nratio = ...','import math\nreturn math.log2(coarse/fine)','return coarse/fine',[['.16,.01',4],['.02,.01',1],['.25,.5',-1]],'誤差減半對應一階。 | Halving the error gives order one.','以 2 為底，粗網格誤差放在分子。 | Use base two and put the coarse error on top.'),
task('固定終點 | Fix the endpoint','error(T, A, k, end, n)','由 0 到 end 均分為 n>0 步。回傳 Euler 末溫與解析末溫的絕對差。 | Divide [0,end] into n positive equal steps. Return the absolute Euler error at the endpoint.','import math\nh = end/n','import math\nz=k*end\nreturn abs((T-A)*((1-z/n)**n-math.exp(-z)))','return abs(T-A)',[['75,25,.1,10,2','50*abs(.25-1/_m.e)'],['15,20,.2,2,4','5*abs(.9**4-_m.exp(-.4))']],'保持 end 不變，只調整步數。 | Change n while keeping the endpoint fixed.','比較兩個乘數的 n 步效果。 | Compare the full-interval multipliers.'),
task('相同斜率預算 | Equal slope budget','budget(calls)','給定非負整數次斜率調用上限，回傳 [Euler 可完成步數, 經典 RK4 可完成步數]。 | Given a nonnegative integer call budget, return complete step counts [Euler, classical RK4].','per_rk = 4','return [calls, calls//4]','return [calls,calls]',[['31','[31,7]'],['2','[2,0]'],['100','[100,25]']],'一個 RK4 步需要四次。 | Each RK4 step needs four calls.','只計算完整步，用整除。 | Floor division counts complete steps.')),
unit('預測誤差來自哪裏？ | Where does prediction error come from?',
'設 $T_h$ 為數值預測，$T_*$ 是同一組估計參數的解析解，$y$ 是觀測。帶符號的差可以拆成 $T_h-y=(T_h-T_*)+(T_*-y)$。兩項方向可能相反，所以取絕對值後一般不能相加。\n\n後一項混合了模型簡化、參數估計、量度和讀圖誤差。用保留時段檢查，並和「維持第 5 分鐘溫度」這個簡單基準比較。 | Let $T_h$ be the numerical forecast, $T_*$ the exact solution for the fitted parameters and $y$ an observation. The signed error decomposes as $T_h-y=(T_h-T_*)+(T_*-y)$. Opposite signs can cancel, so magnitudes generally do not add.\n\nThe second term includes simplification, estimation, measurement and figure-reading errors. Check the held-out window against a baseline that keeps the minute-five temperature fixed.',
'num, model, obs = 52.6, 52.8, 52.5\nprint(num-model, model-obs, num-obs)',
task('帶符號分解 | Signed decomposition','parts(num, exact, obs)','回傳 [數值解減解析解, 解析解減觀測, 總偏差]。 | Return [numerical minus exact, exact minus observed, total signed error].','solver = ...\nmodel = ...','return [num-exact,exact-obs,num-obs]','return [abs(num-exact),abs(exact-obs),abs(num-obs)]',[['50,53,52','[-3,1,-2]'],['53,51,53','[2,-2,0]']],'正負號有意義。 | Retain the signs.','第一項加第二項等於第三項。 | The first two terms sum to the third.'),
task('持平預測 | Persistence forecast','baseline(y)','y 有第 0 至 10 分鐘的資料。以第 5 分鐘讀數預測第 6 至 10 分鐘，回傳 MAE。 | Given readings at minutes 0–10, forecast minutes 6–10 using the minute-five reading. Return MAE.','anchor = y[5]','return sum(abs(y[5]-v) for v in y[6:])/5','return y[5]-y[-1]',[['porcelain',6.28],['ps',5.98],['[7,7,7,7,7,7,6,7,8,9,7]',.8]],'所有預測都等於同一個數。 | All five predictions are identical.','分母只計五個留出點。 | Divide by the five held-out observations.',setups),
task('相對於基準 | Skill over baseline','skill(model_mae, base_mae)','回傳相對誤差減幅（百分數），base_mae>0。若模型較差，保留負值。 | Return percentage reduction in MAE for positive base_mae. Keep negative values for a worse model.','change = ...','return 100*(1-model_mae/base_mae)','return model_mae/base_mae*100',[['2,8',75],['6,5',-20],['1,1',0]],'沒有改善時應為 0。 | No change scores zero.','以基準作分母，最後乘 100。 | Use baseline as denominator and multiply by 100.')),
unit('把證據畫清楚 | Plot the evidence',
'同一座標軸上比較兩種杯時，圖例、線型、標記都要能辨識。示範圖採用孔雀霧金的深青與加深金色，避免單靠顏色分組。溫度用 °C，時間用 min。圖中只畫由論文圖 3 讀取的近似均值，沒有足夠資料還原逐次誤差。\n\n近似讀數最後一位不代表量度精度。報告時要寫出分界時間、杯種、環境及誤差定義。 | Use a legend, line styles and markers when comparing cups. Pair a deep teal and darkened gold from the Peacock and Mist Gold palette with distinct shapes. Label °C and min. Only digitised approximate means are plotted. These cannot reconstruct the individual observations.\n\nThe final digit is not a measure of instrument precision. Report the time split, cup type, room conditions and definition of error.',
'import matplotlib.pyplot as plt\nfig, ax = plt.subplots(figsize=(3.5,2.35),layout="constrained")\nax.plot([0,1,2], [4,3,1], "o-", color="#327985", label="A")\nax.plot([0,1,2], [4,2,0], "s--", color="#8F702D", label="B")\nax.set(xlabel="Time (min)", ylabel="Excess (°C)")\nax.legend(frameon=False)\nplt.show()',
chart('比較兩杯 | Compare the cups','建立 fig, ax。在 ax 依次用 plot 畫出瓷杯和聚苯乙烯杯全部 11 個均值，橫軸為分鐘，縱軸為溫度。線型及標記均要有別，加雙軸名稱、單位和圖例。 | Create fig, ax. Use plot on ax for all 11 means of porcelain then polystyrene against minutes. Use different line styles and markers. Label both axes with units and add a legend.',
'colors = ["#327985", "#8F702D"]',
'ax.plot(minutes, porcelain, "o-", color="#327985", label="Porcelain")\nax.plot(minutes, ps, "s--", color="#8F702D", label="PS")\nax.set(xlabel="Time (min)", ylabel="Temperature (°C)")\nax.legend(frameon=False)',
`assert len(ax.lines)==2 and ax.get_legend() is not None, "兩線及圖例 / Need two series and a legend"
for line,y in zip(ax.lines,[porcelain,ps]):
    assert _np.allclose(line.get_xdata(),minutes) and _np.allclose(line.get_ydata(),y), "檢查序列 / Check series"
a,b=ax.lines
assert a.get_linestyle()!=b.get_linestyle() and a.get_marker()!=b.get_marker(), "區分兩組 / Use different markers and line styles"`,
'先用 plot 畫兩條曲線。 | Call plot twice.','分別試 o- 和 s--，再加 legend。 | Try o- and s--, then call legend.','縮到單欄後，能否在灰階辨認杯種？ | Can you distinguish the cups in grayscale at column width?'),
chart('留出殘差圖 | Held-out residual plot','建立 fig, ax。瓷杯以 k=0.06534053068412653 預測。第一條線用 plot 加標記畫第 6 至 10 分鐘的預測減量度值，再用 axhline 畫零線。兩軸加名稱及單位。 | Create fig, ax. Use k=0.06534053068412653 for porcelain. First plot marked residuals (forecast minus reading) at minutes 6–10. Then add an axhline at zero. Label both axes with units.',
'k = 0.06534053068412653\ntimes = minutes[6:]',
'import math\nk=0.06534053068412653\nr = [A+52*math.exp(-k*t)-porcelain[t] for t in minutes[6:]]\nax.plot(minutes[6:],r,"o-",color="#327985")\nax.axhline(0, color="#414141",ls="--")\nax.set(xlabel="Time (min)", ylabel="Residual (°C)")',
`assert len(ax.lines)==2, "殘差線與零線 / Residuals and a zero line"
a,b = ax.lines
assert _np.allclose(a.get_xdata(),minutes[6:]) and _np.allclose(a.get_ydata(),25+52*_np.exp(-.06534053068412653*_np.arange(6,11))-porcelain[6:]), "檢查符號與時段 / Check sign and times"
assert a.get_marker() not in [None,"None",""] and _np.allclose(b.get_ydata(),0), "標記及零線 / Markers and zero line"`,
'瓷杯初始溫差是 52°C。 | Porcelain starts 52°C above ambient.','預測值為 $25+52e^{-kt}$。 | The forecast is $25+52e^{-kt}$.','哪兩個時刻之間殘差轉向？ | Between which times does the residual change sign?'),
chart('留出誤差摘要 | Held-out MAE summary','建立 fig, ax。以 ax.bar 畫兩柱，依次顯示瓷杯和聚苯乙烯杯第 6 至 10 分鐘的 MAE。用提供的速率 rates。縱軸由 0 開始，兩軸加名稱。 | Create fig, ax. Use ax.bar for two bars giving MAE at minutes 6–10, porcelain first, then polystyrene. Use supplied rates. Start the y-axis at zero and label both axes.',
'import math\nscores = []\nfor k,y in zip(rates,[porcelain,ps]):\n    ...',
'import math\nscores=[]\nfor k,y in zip(rates,[porcelain,ps]):\n    scores.append(sum(abs(25+52*math.exp(-k*t)-y[t]) for t in range(6,11))/5)\nax.bar(["Porcelain","PS"],scores,color=["#327985","#8F702D"])\nax.set(xlabel="Cup",ylabel="MAE (°C)",ylim=(0,None))',
`assert len(ax.patches)==2 and abs(ax.get_ylim()[0])<1e-8, "兩柱由零起 / Two bars with zero baseline"
assert _np.allclose([p.get_height() for p in ax.patches],[.32877082118877327,1.4215333751831096]), "核對兩杯留出 MAE / Check held-out MAEs"`,
'每杯先求五個絕對誤差。 | Compute five absolute errors per cup.','分別求平均，再按指定次序畫柱。 | Average each group and plot in the requested order.','五個連續時刻是否五次獨立實驗？ | Are five consecutive times independent experiments?',setups+'\nrates = [0.06534053068412653, 0.08184653489905852]'))
],task('章測 · 哪杯預測較準？ | Quiz · Which forecast is closer?','holdout(y, k, A)','用首筆為初溫，回傳第 6 至 10 分鐘的 [MAE, RMSE]，溫度序列從第 0 分鐘開始。 | Use the first reading as initial temperature and return [MAE, RMSE] over minutes 6–10 of a series starting at minute 0.','import math\nerrors = []','import math\ne = [A+(y[0]-A)*math.exp(-k*t)-y[t] for t in range(6,11)]\nreturn [sum(map(abs,e))/5, math.sqrt(sum(x*x for x in e)/5)]','return [0,0]',[['porcelain,0.06534053068412653,A','[.32877082118877327,.4240646866846837]'],['ps,0.08184653489905852,A','[1.4215333751831096,1.577131382044696]']],'末段評估時，時間仍由零開始。 | Keep the original clock for late observations.','只對五個誤差求平均。 | Average only five errors.',setups,'解釋為何杯種之間的差異不能單獨歸因於材質。 | Explain why material alone cannot be isolated from this comparison.'),
{...chart('綜合挑戰 · 預測十分鐘後的水溫 | Capstone · Forecast the tenth minute',
'用第 0 至 5 分鐘的溫差比對數作過原點回歸。寫 report(y,A) 回傳 [k, 第 10 分鐘解析預測, 後五分鐘 MAE, 10 個一分鐘 Euler 步的末溫, 同步長 RK4 末溫]，容差 1e-7。y 是由 0 至 10 分鐘的溫度。建立 fig, ax，依次以 plot 畫兩杯第 6 至 10 分鐘的解析預測（瓷杯先），再用 scatter 疊加對應均值，標雙軸及圖例。 | Fit log excess ratios through the origin on minutes 0–5. Write report(y,A) returning [k, analytic forecast at 10, MAE on minutes 6–10, endpoint after 10 one-minute Euler steps, RK4 endpoint at the same step], tolerance 1e-7. y contains minutes 0–10. Create fig, ax. Plot analytic forecasts for minutes 6–10 with plot, porcelain then PS, and overlay each observed mean series with scatter. Label both axes and add a legend.',
'import math\ndef report(y,A):\n    train = y[:6]\n    return ...',
`import math
def report(y,A):
    k = -sum(t*math.log((y[t]-A)/(y[0]-A)) for t in range(6))/55
    gap = y[0]-A
    pred = [A+gap*math.exp(-k*t) for t in range(6,11)]
    mae = sum(abs(p-o) for p,o in zip(pred,y[6:]))/5
    r = 1-k+k*k/2-k**3/6+k**4/24
    return [k, pred[-1], mae, A+gap*(1-k)**10, A+gap*r**10]
for y,label,color,style,mark in [(porcelain,"Porcelain","#327985","-","o"),(ps,"PS","#8F702D","--","s")]:
    k = report(y,A)[0]
    curve = [A+(y[0]-A)*math.exp(-k*t) for t in minutes[6:]]
    ax.plot(minutes[6:],curve,ls=style,color=color,label=label+" model")
    ax.scatter(minutes[6:],y[6:],marker=mark,color=color,label=label+" data")
ax.set(xlabel="Time (min)",ylabel="Temperature (°C)")
ax.legend(frameon=False,fontsize=8)`,
`assert len(ax.lines)==2 and len(ax.collections)==2 and ax.get_legend() is not None, "兩條線、兩組點及圖例 / Two lines, two scatter series and legend"
for i,(y,room,k) in enumerate([(porcelain,25,.06534053068412653),(ps,25,.08184653489905852),([65,54,46,43,37,34,32,30,28,27,26],20,None)]):
    yy = _np.asarray(y,dtype=float)
    ts = _np.arange(11)
    if k is None:
        k = -_np.linalg.lstsq(ts[:6,None],_np.log((yy[:6]-room)/(yy[0]-room)),rcond=None)[0][0]
    pred = room+(yy[0]-room)*_np.exp(-k*ts[6:])
    eu = rk = y[0]
    for _ in range(10):
        eu -= k*(eu-room)
        a = -k*(rk-room)
        b = -k*(rk+a/2-room)
        c = -k*(rk+b/2-room)
        d = -k*(rk+c-room)
        rk += (a+2*b+2*c+d)/6
    result = _np.asarray(report(y,room))
    assert result.shape==(5,) and _np.allclose(result,[k,pred[-1],_np.abs(pred-yy[6:]).mean(),eu,rk],rtol=0,atol=1e-7), "檢查估參、留出 MAE 及步長 / Check fit, held-out MAE and step size"
    if i<2:
        assert _np.allclose(ax.lines[i].get_xdata(),ts[6:]) and _np.allclose(ax.lines[i].get_ydata(),pred), "核對預測線 / Check model curves"
        assert _np.allclose(ax.collections[i].get_offsets(),_np.column_stack([ts[6:],yy[6:]])), "核對量度點 / Check measured points"`,
'先用純函數處理一杯水，再重用同一個函數畫兩杯的圖。 | Finish a pure function for one cup, then reuse it to plot both.',
'一步一分鐘，Euler 的乘數是 1−k。RK4 在這裏可用四階乘數。 | With a one-minute step Euler multiplies by 1−k. Use the fourth-order multiplier for RK4.',
'寫出熱平衡假設，對照 SciPy。哪種杯的誤差較大？分別指出數值解與實測預測的誤差來源，並交代讀圖限制。 | State heat-balance assumptions and compare with SciPy. Which cup shows larger errors? Distinguish solver error from prediction error and explain digitisation limits.')})
export default [ch11,ch12,ch13,ch14]
