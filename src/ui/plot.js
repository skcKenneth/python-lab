const palettes=[
 ['孔雀霧金','Peacock & gold','#327985','#8F702D'],
 ['靛紫冰橙','Indigo & orange','#65588B','#B16433'],
 ['桑葚煙粉','Mulberry & smoke','#794B68','#576A78'],
 ['勃艮第灰','Burgundy & slate','#713E50','#526879'],
 ['紫煙薄荷','Violet & mint','#7866A0','#39796E'],
 ['月白莓霧','Moonberry mist','#8B5D78','#3C7181'],
 ['海鹽珊瑚','Salt & coral','#5878A6','#B74F59'],
 ['薄荷淺海藍','Mint sea','#227169','#356E93'],
 ['霧海玫瑰','Misty rose','#527F94','#A0546D'],
 ['霧藍青瓷','Misty porcelain','#4F6D8A','#42775C']
]
export function styleBlock({width,font,line,palette}){
 const [,,a,b]=palettes[palette]
 return `import matplotlib.pyplot as plt
fig = plt.gcf()
fig.set_size_inches(${width} / 25.4, 2.4)
colors = ["${a}", "${b}"]
for ax in fig.axes:
    ax.tick_params(labelsize=${font})
    ax.xaxis.label.set_size(${font})
    ax.yaxis.label.set_size(${font})
    for j, line in enumerate(ax.lines):
        line.set_linewidth(${line})
        line.set_color(colors[j % 2])
    if ax.get_legend() is not None:
        ax.legend(frameon=False, fontsize=${font})`
}
export function palettePanel(s,i){
 const t=(z,e)=>i?e:z
 const range=(name,label,min,max,step)=>'<label>'+label+'<input name="'+name+'" type="range" min="'+min+'" max="'+max+'" step="'+step+'" value="'+s[name]+'"><output>'+s[name]+'</output></label>'
 return '<div id="styles">'+range('width',t('圖寬 mm','Width mm'),70,183,1)+range('font',t('字級 pt','Text pt'),6,14,1)+range('line',t('線寬 pt','Line pt'),0.5,3,0.1)+
 '<label>'+t('線色','Strokes')+'<select name="palette">'+palettes.map((p,j)=>'<option value="'+j+'" '+(j===s.palette?'selected':'')+'>'+p[i]+'</option>').join('')+'</select></label><small>'+t('配色按白底加深。移動控制項後才套用預覽設定。核對時以手寫程式為準。','Strokes adjusted for white. Move a control to style the preview. Checks use your code.')+'</small><details open><summary>'+t('對應的 Python 設定','Matching Python settings')+'</summary><pre id="styletxt">'+styleBlock(s)+'</pre></details></div>'
}
