// Synthetic examples model the academic-plotting style presets.
const imports = `import numpy as np
import matplotlib as mpl
import matplotlib.pyplot as plt
from io import BytesIO
zh = globals().get('LAB_LANG','en') == 'zh'`
const xy=(x,y)=>`${imports}
x = np.array([${x}])
y = np.array([${y}])
xlabel = "時間 (min)" if zh else "Time (min)"
ylabel = "溫度 (°C)" if zh else "Temperature (°C)"`
const labels = 'ax.set(xlabel=xlabel, ylabel=ylabel)'
const material = [
  '模擬數據。可直接用已載入的 numpy (np)、matplotlib (mpl)、pyplot (plt) 和 BytesIO。建立 fig、ax，保留圖表以供預覽。',
  'The data are synthetic. numpy (np), matplotlib (mpl), pyplot (plt) and BytesIO are provided. Create fig and ax and leave the figure open for preview.'
]
const axisText = [
  '用提供的 xlabel（時間，min）及 ylabel（溫度，°C）為兩軸加標籤。數值及圖幅容差 1e−6，圖幅以英寸核對。',
  'Use the supplied xlabel (time, min) and ylabel (temperature, °C) for the axes. Numeric and canvas tolerance is 1e−6, with size checked in inches.'
]
const common = `import numpy as _np
from matplotlib.colors import to_hex as _hex
assert ax in fig.axes, "請在 fig 的 ax 作圖 / Plot on ax within fig"
def _near(a,b,msg):
    assert _np.shape(a)==_np.shape(b) and _np.allclose(a,b,rtol=0,atol=1e-6), msg
def _size(w,h):
    _near(fig.get_size_inches(), [w,h], "核對實際圖幅 / Check canvas in inches")
def _line(index,xx,yy):
    assert len(ax.lines)>index, "缺少曲線 / Missing curve"
    obj = ax.lines[index]
    _near(obj.get_xdata(),xx,"核對橫軸數據 / Verify x data")
    _near(obj.get_ydata(),yy,"核對縱軸數據 / Verify y data")
    return obj
def _axes():
    assert ax.get_xlabel() in ("時間 (min)","Time (min)") and ax.get_ylabel() in ("溫度 (°C)","Temperature (°C)"), "核對單位 / Check units"
def _pair(xx,a,b,colors,names):
    for j,(v,c,name,style,m) in enumerate(zip([a,b],colors,names,["-","--"],["o","s"])):
        line=_line(j,xx,v)
        assert _hex(line.get_color()).upper()==c, "檢查組別與顏色 / Match group colours"
        assert line.get_linestyle()==style and line.get_marker()==m, "檢查線型和標記 / Check dashes and markers"
        assert line.get_label()==name, "檢查資料系列名稱 / Check series label"
    legend=ax.get_legend()
    assert legend is not None and sorted(t.get_text() for t in legend.get_texts())==sorted(names), "圖例需要兩組 / Identify both groups in a legend"`
const indent = s => s.replace(/^/gm,'    ')
const make = (title,prompt,setup,starter,hints,solution,tests,wrong,review,standard=true) => {
  if(wrong===solution) throw Error('Missing error: '+title[1])
  return {title, prompt:prompt.map((text,i)=>[material[i],text,...(standard?[axisText[i]]:[])].join('\n')),setup,starter,hints,solution,tests:common+'\n'+tests,wrong,review}
}
const numerical = [
  '標記有沒有和量度時刻對齊？印成實際尺寸時，刻度和軸標籤能否分開閱讀？',
  'Do the markers coincide with sampling times? Inspect ticks and axis labels at final print size.'
]

const profileExample = `${imports}

def figure_size(width_mm, height_mm):
    return width_mm / 25.4, height_mm / 25.4

def style_context(pt, lw):
    return mpl.rc_context({
        "font.size":pt, "axes.labelsize":pt,
        "xtick.labelsize":pt, "ytick.labelsize":pt,
        "lines.linewidth":lw, "axes.linewidth":0.7,
        "axes.spines.top":False, "axes.spines.right":False,
        "axes.grid":False, "legend.frameon":False,
        "font.family":mpl.rcParams["font.family"], "lines.markersize":3.5,
    })

with style_context(9, 1.1):
    fig, ax = plt.subplots(figsize=figure_size(88.9,54), layout="constrained")
    ax.plot([0,2,4], [1,3,2], color="#713E50", marker="o")
    ax.set(xlabel="時間 (s)" if zh else "Time (s)",
           ylabel="速度 (m/s)" if zh else "Speed (m/s)")
    print(fig.get_size_inches() * 25.4)`

const layouts = {
  title:['以實際尺寸設定版面','Design at final print size'],
  body:[
    'Figure 是整幅畫布，Axes 是其中一個繪圖區。plt.subplots() 一次建立兩者。傳給 figsize 的單位是英寸，毫米要除以 25.4。layout="constrained" 讓座標軸、刻度與圖例在指定畫布內排列。\n\n以下採用 academic-plotting 的教學預設。IEEE 單欄例子寬 3.5 英寸，雙欄 7.16 英寸，字號 9 pt，曲線 1.1 pt。Nature 主圖例子寬 89 或 183 mm，字號 7 pt，曲線 0.9 pt。這些是練習起點，投稿前另核對目標期刊的規定。\n\n用 mpl.rcParams 查看預設值。把設定字典交給 mpl.rc_context，在 with 區段內建立畫布和曲線，離開區段後便還原環境。如果要用繁中標籤，先確認電腦已經安裝繁中文字型，並將 font.family 設為 ["DejaVu Sans", "Noto Sans TC"] 等實際可用的字型列表。網頁環境已預載繁中字型。先確定版面才選配色。下例把 figure_size 和 style_context 抽成函數，方便日後收進自己的 publication_style.py。示範數據為模擬值。',
    'A Figure is the whole canvas. An Axes is one plotting region. plt.subplots() creates both. figsize uses inches, so divide millimetres by 25.4. layout="constrained" fits labels, ticks and legends inside the chosen canvas.\n\nThese exercises use academic-plotting teaching presets. The IEEE examples use widths of 3.5 or 7.16 inches, 9 pt text and 1.1 pt lines. The Nature main-figure examples use 89 or 183 mm, 7 pt text and 0.9 pt lines. Check the target journal separately before submission.\n\nInspect defaults with mpl.rcParams. Pass a dictionary to mpl.rc_context and create the plot inside its with block to restore the original settings afterwards. For Chinese labels, install a suitable font and set font.family to available names such as ["DejaVu Sans", "Noto Sans TC"]. The lab preloads a Traditional Chinese font. Set the layout independently of colour. Below, figure_size and style_context are reusable functions for a future publication_style.py. The examples use synthetic data.'
  ],
  example:profileExample,
  tasks:[]
}

function layoutTask(title,x,y,width,height,pt,lw,variant) {
  const w = variant===1 ? width/25.4 : width
  const h = variant===1 ? height/25.4 : height
  const dims = variant===1 ? `${width}/25.4, ${height}/25.4` : `${width}, ${height}`
  const prompt=[
    `用 ax.plot 畫 x=[${x}]、y=[${y}]。圖幅 ${width} × ${height} ${variant===1?'mm':'英寸'}，兩軸標籤與刻度字號 ${pt} pt，曲線 ${lw} pt，${['加圓點 o。','隱藏上框和右框，關閉格線。','橫軸刻度只顯示每個觀測時刻，標記用正方形 s。'][variant]}用局部設定維持原有全域預設值。`,
    `Use ax.plot for x=[${x}], y=[${y}]. Set a ${width} × ${height} ${variant===1?'mm':'inch'} canvas, ${pt} pt axis labels and tick labels, and a ${lw} pt line. ${['Use circle markers o.','Hide the top and right spines and turn off the grid.','Place x ticks at the sample times only and use square markers s.'][variant]} Leave global defaults unchanged.`
  ]
  const prefix=`with mpl.rc_context({"axes.labelsize": ${pt}, "xtick.labelsize": ${pt},
                     "ytick.labelsize": ${pt}, "lines.linewidth": ${lw}}):`
  const solution=prefix+'\n'+indent(`fig, ax = plt.subplots(figsize=(${dims}), layout="constrained")
ax.plot(x, y, color="#327985", marker="${variant===2?'s':'o'}", markersize=3.5)
${labels}${['','\nax.spines[["top","right"]].set_visible(False)\nax.grid(False)','\nax.set_xticks(x)'][variant]}`)
  const setup=xy(x,y)+'\n_input_rc = {k:mpl.rcParams[k] for k in ("font.size","axes.labelsize","xtick.labelsize","ytick.labelsize","lines.linewidth")}'
  const checks=`_axes()
_size(${w},${h})
obj=_line(0,[${x}],[${y}])
_near(obj.get_linewidth(),${lw},"檢查線寬 / Check line width")
for tag in [ax.xaxis.label,ax.yaxis.label,*ax.get_xticklabels(),*ax.get_yticklabels()]:
    _near(tag.get_fontsize(),${pt},"軸標籤和刻度的字號 / Axis and tick label sizes")
assert all(mpl.rcParams[k]==v for k,v in _input_rc.items()), "不要更改全域設定 / Keep defaults local"
${['assert obj.get_marker()=="o", "檢查圓點 / Check circular markers"','assert not any(ax.spines[s].get_visible() for s in ["top","right"]) and not any(a.get_visible() for a in ax.get_xgridlines()+ax.get_ygridlines()), "檢查外框和格線 / Check spines and grid"','_near(ax.get_xticks(),[1,3,6,9,12],"核對取樣時刻 / Check sample times")\nassert obj.get_marker()=="s", "需要正方形 / Use squares"'][variant]}`
  return make(title,prompt,setup,`with mpl.rc_context({}):
    fig, ax = plt.subplots(layout="constrained")
    ax.plot(x, y)
    ${labels}`,[
    ['在 with 區段裏設定線寬，圖幅則交給 subplots。','Set line width in a with block and canvas size in subplots.'],
    [['用 marker="o" 指定圓點。','Use marker="o" for circular points.'],['毫米除以 25.4，用 ax.spines[["top","right"]].set_visible(False) 隱藏兩條邊。','Divide mm by 25.4 and hide two edges with ax.spines[["top","right"]].set_visible(False).'],['ax.set_xticks(x) 保留不等距時刻。','ax.set_xticks(x) retains irregular times.']][variant]
  ],solution,checks,solution.replace(`figsize=(${dims})`,'figsize=(4, 3)'),numerical)
}
layouts.tasks.push(
  layoutTask(['IEEE 單欄曲線','IEEE single-column curve'],[0,1,2,3],[21,25,27,26],3.5,2.3,9,1.1,0),
  layoutTask(['Nature 主圖的毫米尺寸','A Nature main figure in millimetres'],[0,2,5,8],[67,59,54,50],89,55,7,0.9,1),
  layoutTask(['兩欄寬的時間軸','An irregular time axis across two columns'],[1,3,6,9,12],[22,19,21,23,19],7.16,2.5,9,1.1,2)
)


const canvas='fig, ax = plt.subplots(figsize=(3.5,2.45), layout="constrained")'
const draft=canvas+'\nax.plot(x,y)\n'+labels
const gray=[
  '把畫面轉成灰階或列印。遮住顏色後，能否只靠線型、標記和圖例認出各組？',
  'View in grayscale or print the chart. Can you identify each group by line style, marker and legend alone?'
]
const pairs = (x, a, b, col, names, extra='') => {
  const setup=xy(x,a)+`\ny2 = np.array([${b}])`
  const solution=`${canvas}
ax.plot(x,y, color="${col[0]}", marker="o", linestyle="-", label="${names[0]}")
ax.plot(x,y2, color="${col[1]}", marker="s", linestyle="--", label="${names[1]}")
${labels}
ax.legend(frameon=False, fontsize=8)${extra}`
  const tests=`_axes()
_pair([${x}],[${a}],[${b}],${JSON.stringify(col)},${JSON.stringify(names)})`
  return {setup,solution,tests,wrong:solution.replace('linestyle="--"','linestyle="-"')}
}
const cups = pairs([0,1,3,6],[75,70,62,57],[75,72,65,62],['#327985','#8F702D'],['A','B'])
const rooms = pairs([0,2,4,9],[19,22,21,23],[23,21,22,19],['#65588B','#C0895D'],['S2','S1'],'\nax.set_xticks(x)')
const band=`${canvas}
ax.plot(x,y,color="#794B68",marker="o",label="平均值" if zh else "Mean")
ax.fill_between(x,y-sd,y+sd,color="#B286A1",alpha=0.25,label="±1 標準差" if zh else "±1 SD")
${labels}
ax.legend(frameon=False,fontsize=8)`
const palette = {
  title:['配色、線型與不確定度','Colour, line style and uncertainty'],
  body:[
    '配色要跟隨組別。孔雀霧金的原本金色 #B79A57 適合填色，細線用較深的 #8F702D 配 #327985。靛紫冰橙可用 #65588B 同加深的 #C0895D。兩組曲線即使用了不同顏色，轉為灰階時仍可能難以分辨。再加圓點實線與方形虛線，並維持相同圖例。\n\n下例用 series_style 回傳字典，再用 ** 把字典展開為 ax.plot 的參數。把組別當成鍵，交換畫線次序也不會交換顏色。模擬資料只用來學習畫圖。\n\n若資料提供樣本標準差 sd，可用 ax.fill_between(x, y-sd, y+sd, alpha=0.25) 表示平均值上下各一個標準差。圖例要寫清楚 SD。標準誤和信賴區間另有定義，不能把標準差當成兩者。沒有實際統計量便不要添加陰影。',
    'Attach colour to a group. In Peacock and Mist Gold, reserve the original #B79A57 for fills and try darker #8F702D with #327985 for thin strokes. Indigo and Iced Orange pairs #65588B with a darkened #C0895D. Different colours can merge in grayscale. Combine circles with a solid line and squares with a dashed line, and keep the legend consistent.\n\nBelow, series_style returns a dictionary. The ** operator unpacks it into ax.plot keyword arguments. Keying styles by group keeps colours stable even when draw order changes. The sample data are synthetic.\n\nGiven sample standard deviations sd, ax.fill_between(x, y-sd, y+sd, alpha=0.25) shades one standard deviation around each mean. Label this SD explicitly. Standard errors and confidence intervals have different meanings. Leave out the band if no uncertainty statistic is available.'
  ],
  example:`${imports}

def series_style(group):
    styles = {"U":("#713E50","o","-"), "V":("#526879","s","--")}
    color, marker, line = styles[group]
    return dict(color=color, marker=marker, linestyle=line, label=group)

fig, ax = plt.subplots(layout="constrained")
for group, readings in [("V",[3,2,1]),("U",[1,4,2])]:
    ax.plot([0,1,2], readings, **series_style(group))
ax.set(xlabel="時間 (s)" if zh else "Time (s)",
       ylabel="電壓 (V)" if zh else "Voltage (V)")
ax.legend(frameon=False)`,
  tasks:[
    make(['杯具比較｜孔雀霧金','Compare two cups in peacock and gold'],
      ['依次用 ax.plot 畫兩組曲線並加圖例。x=[0,1,3,6]。A 組 y=[75,70,62,57] 用 #327985 圓點實線，B 組 y2=[75,72,65,62] 用 #8F702D 方形虛線。標籤用 A 和 B。',
       'Draw two curves with ax.plot in order and add a legend. For x=[0,1,3,6], draw A using y=[75,70,62,57] as a #327985 solid line with circles and B using y2=[75,72,65,62] as a #8F702D dashed line with squares. Label them A and B.'],
      cups.setup,draft,[['每個組別各用一次 plot。','Use one plot call per group.'],['用 marker="s"、linestyle="--" 和 label="B"，最後呼叫 legend。','Set marker="s", linestyle="--" and label="B", then call legend.']],
      cups.solution,cups.tests,cups.wrong,gray),
    make(['交叉曲線｜靛紫冰橙','Crossing traces in indigo and orange'],
      ['用 ax.plot 畫兩個房間的溫度。先畫 S2（y=[19,22,21,23]，#65588B 圓點實線），再畫 S1（y2=[23,21,22,19]，#C0895D 方形虛線）。圖例名稱為 S2、S1。橫軸刻度只用 x=[0,2,4,9]。',
       'Plot room S2 first (y=[19,22,21,23], #65588B solid with circles), then S1 (y2=[23,21,22,19], #C0895D dashed with squares) using ax.plot. Include S2 and S1 in the legend. Use only x=[0,2,4,9] as x ticks.'],
      rooms.setup,draft,[['不要按名稱排序。','Respect the given order.'],['ax.set_xticks(x) 保留最後一段的長度。','Use ax.set_xticks(x) to show the final interval.']],
      rooms.solution,rooms.tests+'\n_near(ax.get_xticks(),[0,2,4,9],"檢查時間刻度 / Verify time ticks")',rooms.wrong,gray),
    make(['標準差帶｜桑葚煙粉','A smoky rose standard deviation band'],
      ['x=[0,2,4,6]，每個時刻有 3 個模擬重複量度。用 ax.plot 畫平均值 y=[62,57,53,50]，線色 #794B68。用一次 fill_between 畫平均值上下各一個樣本標準差 sd=[2,1,2,1]，填色 #B286A1，alpha=0.25。圖例用 Mean 和 ±1 SD，或「平均值」和「±1 標準差」。',
       'Each x=[0,2,4,6] has 3 simulated replicates. Use ax.plot for means y=[62,57,53,50] in #794B68. With one fill_between call draw the mean ± one sample SD using sd=[2,1,2,1], fill #B286A1 and alpha=0.25. Legend labels are Mean and ±1 SD.'],
      xy([0,2,4,6],[62,57,53,50])+'\nsd = np.array([2,1,2,1])',draft,
      [['陰影兩邊都跟隨平均值。','Both edges follow the mean.'],['把 y-sd 和 y+sd 傳給 fill_between。','Pass y-sd and y+sd to fill_between.']],
      band,`_axes()
assert _hex(_line(0,[0,2,4,6],[62,57,53,50]).get_color()).upper()=="#794B68", "平均線顏色 / Mean colour"
assert len(ax.collections)==1, "只需一條陰影帶 / Use one band"
_b=ax.collections[0]
assert _hex(_b.get_facecolor()[0]).upper()=="#B286A1", "陰影填色 / Fill colour"
_near(_b.get_facecolor()[0,3],.25,"透明度 / Opacity")
_v=_b.get_paths()[0].vertices
for _t,_m,_s in zip([0,2,4,6],[62,57,53,50],[2,1,2,1]):
    _ys=_v[_v[:,0]==_t,1]
    assert _ys.size, "缺少量度時刻 / Missing time"
    _near([min(_ys),max(_ys)],[_m-_s,_m+_s],"核對標準差帶 / Check the SD band")
assert ax.get_legend() is not None, "加入圖例 / Add a legend"
_names={t.get_text() for t in ax.get_legend().get_texts()}
assert _names in ({"Mean","±1 SD"},{"平均值","±1 標準差"}), "標示 SD / Identify SD"`,
      band.replace('y-sd,y+sd','y-2*sd,y+2*sd'),
      ['若每個時刻改為量度 30 次，標準差同平均值標準誤會如何不同？','If there were 30 repeats, how would the SD differ from the standard error of the mean?'])
  ]
}


function exportTask(format, title, x, y, size, requirement, hint, options, saveOptions, inspect, defect) {
  const code=`with mpl.rc_context({${options}"savefig.bbox": None}):
    fig, ax = plt.subplots(figsize=(${size}), layout="constrained")
    ax.plot(x,y,color="#526879",marker="o")
    ${labels}
    buf = BytesIO()
    fig.savefig(buf, format="${format}"${saveOptions})`
  return make(title,[
    `用 ax.plot 畫 x=[${x}] 和 y=[${y}]，圖幅 ${size[0]} × ${size[1]} 英寸。用 BytesIO 建立名為 buf 的記憶體檔案，輸出 ${format.toUpperCase()}，保留完整圖幅。${requirement[0]}`,
    `Draw x=[${x}] and y=[${y}] with ax.plot on a ${size[0]} × ${size[1]} inch canvas. Export ${format.toUpperCase()} into a BytesIO named buf, preserving the entire canvas. ${requirement[1]}`
  ],xy(x,y),draft+'\nbuf = BytesIO()\n# 輸出至 buf / Export to buf',
    [['在相同的 rc_context 裏建立畫布和輸出。','Create and save the plot within the same rc_context.'],hint],
    code,`_axes()
_size(${size})
_line(0,[${x}],[${y}])
assert isinstance(buf,BytesIO), "用 BytesIO 儲存 / Store in BytesIO"
_bytes=buf.getvalue()
${inspect}`,code.replace(...defect),
    ['預覽會隨畫面縮放。如何從輸出檔核實實際圖幅？','The preview may scale with the screen. How can you verify size from the exported file?'])
}

const outputs = {
  title:['輸出尺寸與可編輯文字','Export dimensions and editable text'],
  body:[
    '點陣圖的像素數等於英寸乘以 dpi。例如 3.5 × 2 英寸在 450 dpi 時有 1575 × 900 像素。PDF 與 SVG 的圖幅通常可用點數核對，每英寸 72 pt。線條可以保持向量，嵌入的照片仍然有解析度限制。\n\n在 mpl.rc_context 設定 pdf.fonttype 為 42，讓 PDF 使用 TrueType 嵌字方式。svg.fonttype 設為字串 "none" 可保留 SVG 的文字物件，接收端仍要有對應字型。savefig.bbox 設為 None 可保留畫布大小。避免自動裁切改變圖幅。\n\n練習把檔案寫到 BytesIO，buf.getvalue() 可讀取內容。這個 export_figure 函數是簡化版。可把它和之前的 style_context、figure_size、series_style 一同整理為 publication_style.py，記下數據來源、版面和配色以供重用。',
    'Raster dimensions in pixels equal inches times dpi. A 3.5 × 2 inch canvas at 450 dpi gives 1575 × 900 pixels. PDF and SVG often report dimensions in points, with 72 pt per inch. Vector strokes can scale freely, while embedded photographs retain their original resolution limits.\n\nSet pdf.fonttype to 42 inside mpl.rc_context to embed TrueType fonts. Set svg.fonttype to the string "none" for text objects. The reader still needs the corresponding fonts. Set savefig.bbox to None and avoid automatic cropping when canvas dimensions matter.\n\nUse BytesIO for an in-memory export and buf.getvalue() to read its contents. Combine the simplified export_figure below with style_context, figure_size and series_style from earlier examples in your own publication_style.py. Keep notes on data provenance, layout and palette.'
  ],
  example:`${imports}

def export_figure(fig, fmt):
    stream = BytesIO()
    with mpl.rc_context({"pdf.fonttype":42, "svg.fonttype":"none",
                         "savefig.bbox":None}):
        fig.savefig(stream, format=fmt, dpi=450)
    return stream.getvalue()

fig, ax = plt.subplots(figsize=(3.5,2.4),layout="constrained")
ax.plot([1,3,5],[9,6,7],marker="s",color="#526879")
ax.set(xlabel="日期 (d)" if zh else "Day (d)",
       ylabel="雨量 (mm)" if zh else "Rainfall (mm)")
print(len(export_figure(fig,"png")))`,
  tasks:[
    exportTask('png',['控制點陣圖像素','Control raster dimensions'],[1,4,7],[25,22,20],[3.5,2],
      ['使用 450 dpi，輸出應為 1575 × 900 像素。','Use 450 dpi for 1575 × 900 pixels.'],
      ['在 fig.savefig 指定 format 和 dpi。','Specify format and dpi in fig.savefig.'],'',', dpi=450',
      `import struct
assert _bytes.startswith(bytes.fromhex("89504e470d0a1a0a")), "PNG 格式 / PNG signature"
assert struct.unpack(">II",_bytes[16:24])==(1575,900), "像素數 / Pixel dimensions"`,['dpi=450','dpi=120']),
    exportTask('svg',['讓 SVG 保留文字','Retain editable SVG labels'],[0,2,4],[35,31,28],[4,2.5],
      ['文字保留為 SVG text 物件，畫布 288 × 180 pt。','Keep SVG text objects on a 288 × 180 pt canvas.'],
      ['設定 "svg.fonttype": "none"。','Set "svg.fonttype" to "none".'],'"svg.fonttype":"none", ','',
      `import xml.etree.ElementTree as _et
_root=_et.fromstring(_bytes)
assert _root.tag.endswith("svg") and _root.findall(".//{*}text"), "保留可編輯文字 / Retain editable text"
_near([float(_root.get(k).removesuffix("pt")) for k in ["width","height"]],[288,180],"SVG 尺寸 / SVG size")`,['"none"','"path"']),
    exportTask('pdf',['嵌入 PDF 字型','Embed PDF fonts'],[0,3,6],[31,30,32],[3.5,2.5],
      ['用 pdf.fonttype=42 嵌入 TrueType 字型。畫布 252 × 180 pt。','Use pdf.fonttype=42 to embed TrueType fonts. Page dimensions are 252 × 180 pt.'],
      ['儲存時 rc_context 要仍然生效。','Save while rc_context is still active.'],'"pdf.fonttype":42, ','',
      String.raw`import re
assert _bytes.startswith(b"%PDF-") and b"/FontFile2" in _bytes, "檢查 TrueType 嵌字 / Check TrueType embedding"
_box=re.search(rb"/MediaBox\s*\[\s*0(?:\.0*)?\s+0(?:\.0*)?\s+([\d.]+)\s+([\d.]+)",_bytes)
assert _box, "找不到 PDF 圖幅 / Missing PDF MediaBox"
_near([float(n) for n in _box.groups()],[252,180],"PDF 尺寸 / PDF size")`,['"pdf.fonttype":42','"pdf.fonttype":3'])
  ]
}

const station = pairs([1,3,5,8],[20,22,24,22],[24,21,20,19],['#327985','#8F702D'],['A','B'])
const quizCode=`with mpl.rc_context({"font.size":9, "axes.labelsize":9,
                     "lines.linewidth":1.1, "lines.markersize":3.5}):
${indent(station.solution)}`
const quiz=make(['章測｜兩站溫度比較','Quiz · Two weather stations'],
  ['圖幅 3.5 × 2.45 英寸，兩軸標籤 9 pt，曲線 1.1 pt。用 ax.plot 依次畫 x=[1,3,5,8] 的 A 站 y=[20,22,24,22]（#327985，圓點實線）、B 站 y2=[24,21,20,19]（#8F702D，方形虛線）。以 A、B 作圖例，移除圖例邊框。',
   'Use a 3.5 × 2.45 inch canvas, 9 pt axis labels and 1.1 pt lines. At x=[1,3,5,8], use ax.plot for A with y=[20,22,24,22] (#327985, solid with circles), then B with y2=[24,21,20,19] (#8F702D, dashed with squares). Use a frameless legend labelled A and B.'],
  station.setup,draft,[['先設定版面，再逐組畫線。','Set the layout, then draw the series.'],['用 legend(frameon=False) 移除外框。','Use legend(frameon=False) to remove the frame.']],
  quizCode,station.tests+`
_size(3.5,2.45)
_near([ax.xaxis.label.get_fontsize(),ax.yaxis.label.get_fontsize()],[9,9],"字號 / Font size")
_near([line.get_linewidth() for line in ax.lines],[1.1,1.1],"線寬 / Line widths")
assert not ax.get_legend().get_frame_on(), "移除圖例框 / Remove legend frame"`,quizCode.replace('1.1','2.1'),gray)


const rows='[("B",3,"28"), ("A",2,None), ("B",2,"25"), ("A",1,"20"), ("B",1,"21"), ("A",3,"21"), ("A",2,"bad"), ("B",1,"23"), ("A",1,"24"), ("B",2,"23"), ("A",2,"26"), ("A",3,"23"), ("B",3,"26"), ("A",2,"24")]'
const stageCode=`def daily(records):
    df = pd.DataFrame(records, columns=["site","day","temp"])
    df["temp"] = pd.to_numeric(df["temp"], errors="coerce")
    valid = df.loc[np.isfinite(df["temp"])]
    return valid.groupby(["day","site"])["temp"].mean().unstack().sort_index()

summary = daily(rows)
with mpl.rc_context({"font.size":9, "axes.labelsize":9, "lines.linewidth":1.1}):
    fig, ax = plt.subplots(figsize=(3.5,2.45),layout="constrained")
    for name, color, marker, line in [("A","#713E50","o","-"),("B","#526879","s","--")]:
        ax.plot(summary.index, summary[name], color=color, marker=marker,
                linestyle=line, label=name, markersize=3.5)
    ax.set(xlabel=day_label, ylabel=temp_label)
    ax.set_xticks(summary.index)
    ax.legend(frameon=False,fontsize=8)`
const capstone=make(['綜合挑戰｜由原始紀錄到比較圖','Capstone · From sensor logs to a comparison plot'],
  [`另已提供 pandas (pd)。rows 每項代表（站名、日序、溫度 °C）。\n${rows}\n實作 daily(records)，排除無法轉為數字及非有限的溫度，按日、站計算平均。每個日站組合至少一筆有效值。回傳 pandas DataFrame，索引為升序日序，欄名為 A、B。用 rows 呼叫函數，將結果存為 summary。數值絕對容差 1e−6。\n再以 ax.plot 依次畫 A（#713E50，圓點實線）、B（#526879，方形虛線）。圖幅 3.5 × 2.45 英寸，橫軸刻度只放日序，標籤使用提供的 day_label 和 temp_label。加入站名圖例。`,
   `pandas (pd) is also available. Each entry in rows gives (station, day, temperature in °C).\n${rows}\nImplement daily(records) to discard unparseable and nonfinite temperatures and compute daily means by station. Every day-station pair has at least one valid value. Return a pandas DataFrame indexed by ascending day, columns A and B. Set summary to the result of calling daily(rows). Numeric absolute tolerance is 1e−6.\nThen use ax.plot for A (#713E50 solid circles), followed by B (#526879 dashed squares). Use a 3.5 × 2.45 inch canvas with ticks at the observed days only, the provided day_label and temp_label, and a station legend.`],
  `${imports}
import pandas as pd
rows = ${rows}
day_label = "日序 (d)" if zh else "Day (d)"
temp_label = "日均溫 (°C)" if zh else "Mean temperature (°C)"`,
  `def daily(records):
    df = pd.DataFrame(records,columns=["site","day","temp"])
    return ...

summary = daily(rows)
fig, ax = plt.subplots(layout="constrained")
ax.set(xlabel=day_label,ylabel=temp_label)`,
  [['同一個站每一日有幾多筆有效數據？請勿將缺值補零。','Count valid records by station and day. Do not fill missing data with zeros.'],['以 day、site 分組，用 unstack() 將站名轉為欄。','Group by day and site, then unstack() the station names into columns.']],
  stageCode,`import pandas as _pd
for _frame,_days,_expected in [(summary,[1,2,3],[[22,22],[25,24],[22,27]]),
    (daily([("B",4,2),("A",1,"2"),("B",1,"inf"),("A",4,0),("B",1,"3"),("B",1,"6")]),[1,4],[[2,4.5],[0,2]])]:
    assert isinstance(_frame,_pd.DataFrame) and list(_frame.columns)==["A","B"], "檢查表格欄位 / Check frame columns"
    _near(_frame.index.to_numpy(), _days, "按日升序 / Sort days")
    _near(_frame.to_numpy(dtype=float),_expected,"檢查有效日均值 / Check daily means")
_size(3.5,2.45)
_pair([1,2,3],[22,25,22],[22,24,27],["#713E50","#526879"],["A","B"])
_near(ax.get_xticks(),[1,2,3],"日序刻度 / Day ticks")
assert ax.get_xlabel() in ["日序 (d)","Day (d)"] and ax.get_ylabel() in ["日均溫 (°C)","Mean temperature (°C)"], "加上單位 / Include units"`,
  stageCode.replace('errors="coerce")','errors="coerce").fillna(0)'),
  ['手算 A 站第 2 日均溫。若錯把缺值當零，圖的走勢有何變化？檢查灰階下能否辨認兩條線，考慮第一日重疊的標記如何說明。','Check station A on day 2 by hand. How would zero-filling change the trend? Inspect grayscale legibility and explain the overlapping markers on day 1.'],false)

export default {
  n:10,title:['Matplotlib 科研繪圖','Scientific plotting with Matplotlib'],
  intro:['從畫布尺寸到組別配色，親手建立可重用的出版風格。每張圖都要核對數據、標籤和輸出尺寸。','Build a reusable plotting style, from physical dimensions to group colours. Check data, labels and export size on every figure.'],
  lessons:[layouts,palette,outputs],quiz,capstone
}
