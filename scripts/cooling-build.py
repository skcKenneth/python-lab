"""Build parallel, offline-ready notebooks from one set of methods and data."""
import json
from pathlib import Path
import subprocess

ROOT = Path(__file__).resolve().parents[1]
DEST = ROOT / "public" / "notebooks"
DEST.mkdir(exist_ok=True, parents=True)
DATA = json.loads(subprocess.check_output([
    "node", "--input-type=module", "-e",
    "import {cupData} from './src/course/cooling.mjs';console.log(JSON.stringify(cupData))"
], cwd=ROOT))
books = [[], []]
def add(kind, zh, en=None):
    for cells,text in zip(books,(zh,en if en is not None else zh)):
        cell = {"cell_type":kind,"id":f"cup-{len(cells)+1:02}","metadata":{},"source":text.strip().splitlines(True)}
        if kind=="code":
            cell.update(outputs=[], execution_count=None)
        cells.append(cell)
def md(zh,en): add("markdown",zh,en)
def code(text): add("code",text)

md("""# 兩杯水，十分鐘
**研究實驗 01　｜　牛頓冷卻模型的建立與驗證**

兩杯熱水由相同溫度開始。只看頭五分鐘，你會預測第十分鐘哪杯較熱？如果數值解更精確，對實測溫度的預測也一定更準嗎？

先在紙上寫下你的判斷。再由上至下執行儲存格，依次比較解析解、手寫 Euler 與 RK4、SciPy 求解器和圖中量度值。最後一節有另一個實驗設計題。

**環境**　使用 Python 3.12、NumPy 2.4.6、SciPy 1.18.0、Matplotlib 3.11.0 和 Jupyter。使用新環境時可先在終端機執行 `python -m pip install jupyterlab numpy==2.4.6 scipy==1.18.0 matplotlib==3.11.0`，再執行 `jupyter lab`。數據已內嵌，執行時毋須連線。只有最後的選用輸出會另存圖檔。""",
"""# Two cups, ten minutes
**Research lab 01 · Building and validating a Newton cooling model**

Two cups start at the same temperature. Using only the first five minutes, which would you predict to be warmer at minute ten? Does a more accurate numerical solution necessarily give a better forecast of a measurement?

Write down your predictions first. Run the cells in sequence to compare the analytic solution, hand-written Euler and RK4, SciPy integration and measurements read from a figure. Finish with an independent design challenge.

**Environment** · Use Python 3.12, NumPy 2.4.6, SciPy 1.18.0, Matplotlib 3.11.0 and Jupyter. In a fresh environment run `python -m pip install jupyterlab numpy==2.4.6 scipy==1.18.0 matplotlib==3.11.0`, then `jupyter lab`. Data are embedded for offline use. Only optional figure export writes separate files.""")
add("code","ZH = True","ZH = False")
code("""import sys, math, json
import numpy as np
import scipy
from scipy.integrate import solve_ivp
from scipy.optimize import least_squares
import matplotlib as mpl
import matplotlib.pyplot as plt
from matplotlib import font_manager
from IPython.display import display
print(sys.version.split()[0], np.__version__, scipy.__version__, mpl.__version__)""")
citation = """
I. C. C. Nóbrega, I. H. L. Costa, A. C. Macedo, Y. M. Ishihara & D. W. Lachenmeier (2020).
[Serving Temperatures of Best-Selling Coffees in Two Segments of the Brazilian Food Service Industry Are “Very Hot”](https://doi.org/10.3390/foods9081047), *Foods* 9(8), 1047, [Figure 3](https://www.mdpi.com/2304-8158/9/8/1047#fig_body_display_foods-09-01047-f003).
© 2020 the authors · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
"""
md("""## 01　先查觀測資料
這個對照實驗量度的是 50 mL 熱水，容器為瓷杯和聚苯乙烯杯（PS）。兩杯初溫都是 77°C，室溫為 25°C。下表由原圖讀取每分鐘三次實驗的平均溫度，四捨五入至一位小數。末位只表示轉錄精度。沒有逐次讀數，也沒有擷取圖中的標準差。

**來源與改動**　把原圖的時間與溫度位置轉成數列，以下曲線、擬合與誤差均為本課重新計算。""" + citation + """
**讀圖核對**　原圖像高 2230 像素、寬 3333 像素，原點在左上。以 77°C 和 50°C 的網格線（約第 330 和 1889 行）作兩點線性校正，逐分鐘找出各標記中心。可在下格改變中心位置，檢查溫度轉換。""",
"""## 01 · Audit the observations
The controlled experiment used 50 mL of hot water in porcelain and polystyrene (PS) cups. Both started at 77°C in a room at 25°C. Each digitised point approximates a mean of three trials. Values are rounded to one decimal place. The last digit describes transcription precision. We do not have individual trials or transcribed standard deviations.

**Attribution and changes** · Temperatures were digitised from marker positions. All modelling, plots and error estimates below are new teaching analyses.""" + citation + """
**Check the transcription** · On the 3333 × 2230 source graphic, image rows increase downward from the top left. Calibrate two gridlines at approximately row 330 (77°C) and row 1889 (50°C). Read each minute's marker centres using that linear scale. Try perturbing a centre to see its influence.""")
code("""t = np.arange(11, dtype=float)
A = 25.0
obs = {name: np.array(values, dtype=float) for name, values in """+json.dumps(DATA)+""".items()}
# Source PNG SHA-256 43c89eeacf37ad0f2847606691a1f171aa2a951d19d19030d5cc32db6746a89a
rows = {'porcelain': [330,485,680,851,1026,1179,1314,1449,1564,1660,1719],
        'ps': [330,563,775,984,1179,1334,1467,1584,1697,1777,1873]}
for name, locations in rows.items():
    readout = 77 - (np.array(locations)-330)*27/1559
    np.testing.assert_allclose(np.round(readout,1), obs[name], atol=1e-10)
print('分鐘　瓷杯　PS (°C)' if ZH else 'min  Porcelain  PS (°C)')
for i, a, b in zip(t, *obs.values()):
    print(f'{i:3.0f}  {a:6.1f}   {b:5.1f}')
train = t <= 5
test = t > 5
assert train.sum()==6 and test.sum()==5""")
md(r"""## 02　從能量守恆出發
把杯與水視作一個溫度均勻的系統，假設有效熱容量 $C$、熱導 $G$ 和室溫 $A$ 恆定。以分鐘為單位時，$C$ 的單位為 J/K，$G$ 為 J/(min·K)。系統流失的熱量與溫差成正比。

$$ C\frac{dT}{dt}=-G(T-A),\qquad k=G/C>0. $$

令 $D=T-A$。由於 $A$ 恆定，$D'=-kD$。當初始溫差為正，兩邊除以 $D$ 後從 0 積分到 $t$，得到 $\log(D(t)/D(0))=-kt$。所以

$$T(t)=A+(T_0-A)e^{-kt}.$$

先驗證初值、平衡解及長時間極限。若室溫變動或蒸發顯著，哪一個推導步驟需要改動？""",
r"""## 02 · Start with energy balance
Treat the cup and water as a uniformly mixed system. Assume constant effective heat capacity $C$ in J/K, conductance $G$ in J/(min·K) and room temperature $A$. Suppose heat loss is proportional to the thermal gap.

$$ C\frac{dT}{dt}=-G(T-A),\qquad k=G/C>0. $$

Set $D=T-A$. Since $A$ is constant, $D'=-kD$. For a positive initial excess, divide by $D$ and integrate from 0 to $t$ to obtain $\log(D(t)/D(0))=-kt$. Hence

$$T(t)=A+(T_0-A)e^{-kt}.$$

Check the initial value, equilibrium and long-time limit. Which step would change if room temperature drifted or evaporation mattered?""")
code("""def exact(times, T0, room, k):
    return room + (T0-room)*np.exp(-k*np.asarray(times))
assert exact(0,77,A,.1)==77
assert exact(10,A,A,.1)==A
assert abs(exact(1000,77,A,.1)-A)<1e-10""")
md(r"""## 03　只用前五分鐘估參數
保留第 6 至 10 分鐘作驗證。對訓練時刻定義 $z_i=\log((T_i-A)/(T_0-A))$。採用已知初溫、截距固定為零的回歸，最小化 $\sum_i(z_i+kt_i)^2$。令導數 $2\sum_i t_i(z_i+kt_i)=0$，得

$$\hat k=-\frac{\sum_i t_i z_i}{\sum_i t_i^2}.$$

網頁主實驗採用這個估計。再用 SciPy 最小化攝氏溫度上的平方誤差。對數變換會放大接近室溫時的相對偏差。先選定估計方法，再查看預測誤差。""",
r"""## 03 · Estimate using only the first five minutes
Hold out minutes 6–10. For the calibration window define $z_i=\log((T_i-A)/(T_0-A))$. The known initial value fixes the intercept at zero. Minimise $\sum_i(z_i+kt_i)^2$. Set the derivative $2\sum_i t_i(z_i+kt_i)=0$ to obtain

$$\hat k=-\frac{\sum_i t_i z_i}{\sum_i t_i^2}.$$

This is the estimator used in the web challenge. Compare with a SciPy least-squares fit on the Celsius scale. The log transformation accentuates deviations near ambient. Choose the estimator before inspecting forecast errors.""")
code("""def fit_log(ts, readings, room):
    if ts[0]!=0 or np.any(readings<=room) or ts@ts==0:
        raise ValueError('Check timestamps and excess temperatures')
    z = np.log((readings-room)/(readings[0]-room))
    return float(-(ts@z)/(ts@ts))

rates = {}
for key,y in obs.items():
    x_train, y_train = t[train], y[train]
    rates[key] = fit_log(x_train, y_train, A)
    result = least_squares(lambda p: exact(x_train,y_train[0],A,p[0])-y_train,
                           [0.08],bounds=(0,np.inf))
    assert result.success
    print(f'{key:10}  k(log)={rates[key]:.8f}   k(°C)={result.x[0]:.8f}   min⁻¹')""")
md(r"""## 04　從零寫兩個求解器
Euler 用左端斜率，$T_{j+1}=T_j+h f(T_j)$。溫差乘數為 $1-kh$，若 $kh>1$，溫差就會反號。RK4 使用兩個中點斜率，將四個斜率以 $1:2:2:1$ 加權。

對本模型，代入斜率後得到 RK4 溫差乘數 $1-z+z^2/2-z^3/6+z^4/24$，其中 $z=kh$。和 $e^{-z}$ 比較，單步截斷誤差由五次項開始。在固定時段縮小步長，預期全域誤差為四階。試在看程式前先自己寫出兩個更新式。""",
r"""## 04 · Implement two solvers from scratch
Euler uses the left slope, $T_{j+1}=T_j+h f(T_j)$. Its excess multiplier is $1-kh$, so $kh>1$ reverses the gap sign. RK4 uses two midpoint slopes and weights all four slopes in the ratio $1:2:2:1$.

Substitution for this model gives the RK4 multiplier $1-z+z^2/2-z^3/6+z^4/24$, where $z=kh$. Comparing with $e^{-z}$ shows that the local error begins with a fifth-degree term. Expect fourth-order global error over a fixed interval as steps shrink. Try writing both updates before reading the code.""")
code("""def euler(f, T, h):
    return T + h*f(T)
def rk4(f, T, h):
    a = f(T)
    b = f(T+h*a/2)
    c = f(T+h*b/2)
    d = f(T+h*c)
    return T + h*(a+2*b+2*c+d)/6

def simulate(step, initial, k, room, end, n):
    h = end/n
    T = float(initial)
    for _ in range(n):
        T = step(lambda v: -k*(v-room), T, h)
    return T

for name,k in rates.items():
    y0 = obs[name][0]
    target = exact(10,y0,A,k)
    solver = solve_ivp(lambda time,state: -k*(state-A), (0,10), [y0],
                       t_eval=t,rtol=1e-11,atol=1e-12)
    assert solver.success
    print(name, 'SciPy |ΔT|max', np.max(np.abs(solver.y[0]-exact(t,y0,A,k))))
    np.testing.assert_allclose(solver.y[0], exact(t,y0,A,k), rtol=0, atol=1e-8)
    for method,work in [(euler,1),(rk4,4)]:
        previous = None
        print('method    n   calls   |ΔT| (°C)   order')
        for n in [10,20,40,80]:
            err = abs(simulate(method,y0,k,A,10,n)-target)
            order = math.log2(previous/err) if previous and err else float('nan')
            print(f'{method.__name__:6} {n:4} {work*n:5}    {err:.3e}   {order:5.2f}')
            previous=err""")


md(r"""## 05　把數值誤差和預測偏差分開
上表比較同一模型的末溫，$p=\log_2(E(h)/E(h/2))$ 估計收斂階。若只計斜率調用次數，可以比較 40 步 Euler 和 10 步 RK4。SciPy 的 t_eval 指定輸出時間，其內部步長由自適應算法決定。

接著才開啟留出資料。記 $T_*$ 為解析解，$T_h$ 為數值解，$y$ 為圖中讀數。帶符號的差滿足
$$T_h-y=(T_h-T_*)+(T_*-y).$$
後一項包括估參、模型、量度及讀圖偏差。計算五個留出時刻的平均絕對誤差（MAE）和均方根誤差（RMSE），並以第 5 分鐘的讀數維持不變作基準。""",
r"""## 05 · Separate integration error from forecast error
The previous table compares endpoints for one model. Estimate order with $p=\log_2(E(h)/E(h/2))$. Compare 40 Euler steps and 10 RK4 steps at equal slope-call count. SciPy's t_eval specifies output times while the adaptive algorithm chooses internal steps.

Now open the held-out observations. Write $T_*$ for the exact solution, $T_h$ for the numerical solution and $y$ for a digitised observation. Signed differences satisfy
$$T_h-y=(T_h-T_*)+(T_*-y).$$
The second term combines parameter, model, measurement and digitisation errors. Compute mean absolute error (MAE) and root mean squared error (RMSE) across the five held-out times. Use a constant minute-five reading as a persistence baseline.""")
code("""checkpoint = {}
expected = {
    'porcelain':[.065340530684,52.054095854,.328770821,51.456808063,52.054098690],
    'ps':[.081846534899,47.937620279,1.421533375,47.138904121,47.937627796]
}
for name,y in obs.items():
    k = rates[name]
    predicted = exact(t[test],y[0],A,k)
    residuals = predicted-y[test]
    mae = np.mean(abs(residuals))
    rmse = np.sqrt(np.mean(residuals**2))
    persistence = np.mean(abs(y[5]-y[test]))
    endpoints = [simulate(step,y[0],k,A,10,10) for step in (euler,rk4)]
    checkpoint[name] = [float(v) for v in (k,predicted[-1],mae,*endpoints)]
    np.testing.assert_allclose(checkpoint[name],expected[name],rtol=0,atol=1e-7)
    print(f'{name:10}   T(10)={predicted[-1]:.2f}   MAE={mae:.2f}   RMSE={rmse:.2f}   MAE(base)={persistence:.2f} °C')
print(json.dumps(checkpoint))""")
md("""## 06　用圖核對結論
左圖畫近似均值及解析預測，虛線分界設在 5 與 6 分鐘之間。右圖只顯示留出誤差。深青及深金色沿用孔雀霧金配色，以圓點、方塊及不同線型方便灰階閱讀。原圖提供的三次平均值不足以重建各次實驗，故此處不畫信賴區間。

採用雙欄寬度的教學設定。圖內文字優先用繁中字型，缺少字型時回退到英文標籤。""",
"""## 06 · Check the conclusion visually
The left panel shows digitised means and fitted model trajectories. The divider lies between minutes five and six. The right panel shows only held-out residuals. Teal and dark gold follow the Peacock and Mist Gold palette. Circle and square markers and different lines also distinguish groups in grayscale. Mean values cannot recover individual trials, so no confidence interval is drawn.

This teaching example uses a two-column canvas and a local plotting context.""")
code("""fonts = {f.name for f in font_manager.fontManager.ttflist}
tc = next((f for f in ['Microsoft JhengHei','Noto Sans CJK TC','PingFang TC','Source Han Sans TC'] if f in fonts), None)
zh_plot = ZH and tc is not None
labels = ['瓷杯','聚苯乙烯杯','時間 (min)','溫度 (°C)','預測值 − 讀數 (°C)'] if zh_plot else [
          'Porcelain','Polystyrene','Time (min)','Temperature (°C)','Forecast − reading (°C)']
style = {'font.family': ['DejaVu Sans',tc] if zh_plot else ['DejaVu Sans'],
         'font.size':9, 'axes.linewidth':.7, 'lines.linewidth':1.1,
         'lines.markersize':4, 'legend.frameon':False, 'axes.spines.top':False,
         'axes.spines.right':False, 'pdf.fonttype':42, 'svg.fonttype':'none',
         'savefig.bbox':None, 'figure.facecolor':'white'}
with mpl.rc_context(style):
    fig,axes = plt.subplots(1,2,figsize=(7.16,2.85),layout='constrained')
    left,right=axes
    dense=np.linspace(0,10,201)
    for i,(name,y) in enumerate(obs.items()):
        color,marker,ls = [('#327985','o','-'),('#8F702D','s','--')][i]
        k = rates[name]
        left.plot(dense,exact(dense,y[0],A,k),color=color,ls=ls)
        left.plot(t,y,color=color,marker=marker,ls='none',mfc='white',label=labels[i])
        right.plot(t[test],exact(t[test],y[0],A,k)-y[test],color=color,ls=ls,
                   marker=marker,mfc='white',label=labels[i])
    left.axvline(5.5,color='#626970',lw=.8,ls=':')
    left.set(xlabel=labels[2],ylabel=labels[3],xticks=range(0,11,2))
    left.legend(loc='lower left',fontsize=8)
    right.axhline(0,color='#626970',lw=.8,ls=':')
    right.set(xlabel=labels[2],ylabel=labels[4],xticks=range(6,11))
    right.legend(loc='lower left',fontsize=8)
    for ax,letter in zip(axes,'ab'):
        ax.set_title(letter,loc='left',weight='bold',size=10)
    display(fig)
    plt.close(fig)""")
md("""**選用輸出**　將下格的 export 改為 True 才會在目前資料夾寫入 PDF、SVG 同 450 dpi PNG；同名檔案會被覆蓋。保持圖幅，避免自動裁切。""",
"""**Optional export** · Only set export to True to write PDF, SVG and 450 dpi PNG in the current directory. This replaces files with matching names. Preserve physical dimensions by disabling automatic cropping.""")
code("""export = False
if export:
    with mpl.rc_context(style):
        for ext in ['pdf','svg','png']:
            fig.savefig(('cooling-zh.' if ZH else 'cooling-en.')+ext,dpi=450)""")
md("""## 07　獨立挑戰
1. 在新儲存格重寫估參函數，調換最後五個讀數次序。若估計的速率變了，檢查是否用了留出資料。
2. 改用攝氏尺度的估計重做誤差表。若把調過的方法再依同一批留出資料評分，還可以把它稱為獨立驗證嗎？
3. 設計另一個實驗，單獨比較材質。列出需要控制的杯壁厚度、形狀、起始狀態等因素。說明如何記錄每次量度和室溫。

### 自查
十分钟時，兩杯的解析預測約為 52.05°C 及 47.94°C。瓷杯的留出 MAE 約為 0.33°C，PS 杯約為 1.42°C。這些數字是在近似讀數上計算的檢查點。報告中應交代讀圖精度，避免誤解為溫度計有百分之一度精度。

Euler 及 RK4 的誤差在小步長時分別接近一階與四階。即使求解誤差已很小，PS 杯的預測仍偏低。這個實驗只支持對這兩種杯具和環境的比較，無法單獨判斷材質效應。五個連續讀數來自同一條時間序列，並非五次獨立試驗。""".replace("十分钟","十分鐘"),
"""## 07 · Independent challenge
1. Rewrite the estimator in a new cell. Reorder the final five observations. If the estimated rate changes, look for leakage from the evaluation window.
2. Recompute the error table with a Celsius-scale fit. If the held-out values guided your choice of method, would you still call the next evaluation on the same data independent?
3. Design a second experiment to isolate material. Consider wall thickness, geometry and initial conditions. Describe how you would record room conditions and individual trials.

### Self-check
Minute-ten forecasts are about 52.05°C and 47.94°C. Held-out MAEs are about 0.33°C for porcelain and 1.42°C for PS. These are numerical checks on approximate data. Report the digitisation limits and avoid implying hundredth-degree measurement precision.

Euler and RK4 approach first and fourth order respectively at small steps. The PS forecast remains too low even with tiny integration errors. The experiment supports a comparison under these particular conditions. It cannot isolate cup material. Five consecutive residuals from one trajectory do not represent five independent trials.""")
for lang,cells in zip(('zh','en'),books):
    notebook=dict(cells=cells,metadata={'kernelspec':dict(display_name='Python 3',language='python',name='python3'),
                                        'language_info':{'name':'python'}},nbformat=4,nbformat_minor=5)
    (DEST/f'cooling-{lang}.ipynb').write_text(json.dumps(notebook,ensure_ascii=False,indent=1)+'\n',encoding='utf8')
