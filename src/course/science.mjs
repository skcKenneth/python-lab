// All measurements in these exercises are synthetic. Reference checks use a second, unseen input.
import plotting from './science-plot.mjs'

const np = 'import numpy as np'
const pd = np + '\nimport pandas as pd'
const sci = pd + '\nfrom scipy.interpolate import interp1d'
const indent = text => text.split('\n').map(line => '    ' + line).join('\n')
const code = (imports, signature, body) => `${imports}\n\ndef ${signature}:\n${indent(body)}`

function problem(title, signature, prompt, first, second, skeleton, answer, bug, checks, imports = np, review) {
  const starter = code(imports, signature, skeleton)
  const solution = code(imports, signature, answer)
  const wrong = code(imports, signature, bug)
  const tests = `import numpy as _np
def _check(f):
    def near(actual, target, message):
        a, b = _np.asarray(actual), _np.asarray(target)
        assert a.shape == b.shape, f"{message} · 形狀 / shape {a.shape} ≠ {b.shape}"
        assert _np.allclose(a,b,rtol=0,atol=1e-8,equal_nan=True), message
${indent(checks)}
_check(${signature.split('(')[0]})`
  return {
    title, prompt:[
      `實作 ${signature}。${prompt[0]}\n教學數據均為模擬。數值答案的絕對容差為 1e−8，缺值位置須一致。`,
      `Implement ${signature}. ${prompt[1]}\nAll data are synthetic. Numeric checks allow absolute error up to 1e−8 and require matching missing positions.`
    ], starter,hints:[first,second],solution,wrong,tests,...(review?{review}:{})
  }
}

const arrayShape = {
  title:['從一串讀數建立矩陣','From readings to matrices'],
  body:[
    '先為每個維度命名。兩個測站各量三次，若每一列代表一站，陣列形狀就是 (2, 3)。np.asarray(data, dtype=float) 把巢狀列表轉成可運算的浮點陣列。a.ndim 是維度數，a.shape 列出每軸長度，a.size 是元素總數。\n\nreshape 按指定形狀重排，元素總數必須相同。預設先填滿一列再填下一列，用 −1 讓 NumPy 推算其中一軸。a[:, 1] 取所有列的第二欄，得到一維結果。a[:, 1:2] 保留二維。a.T 交換二維矩陣的兩軸。切片和轉置可能共用原資料，若要修改結果但保留輸入，先用 .copy()。\n\n圖像第 0 軸常代表由上往下的列。檢查四角的值，比只核對形狀更容易發現方向錯誤。',
    'Name each dimension first. Two stations sampled three times form a (2, 3) array when each row represents a station. np.asarray(data, dtype=float) converts nested lists to a numeric array. Read a.ndim for the number of axes, a.shape for their lengths and a.size for the total element count.\n\nreshape keeps the element count fixed. By default it fills one row before moving to the next. Use −1 to infer one dimension. a[:, 1] extracts the second column as a vector, while a[:, 1:2] keeps two dimensions. a.T swaps the axes of a matrix. Slices and transposes may share data with the original, so use .copy() before changing a slice that should be independent.\n\nIn an image, axis 0 often runs down the rows. Inspect all four corner values to catch orientation mistakes that a shape check can miss.'
  ],
  example:`import numpy as np
pixels = np.arange(12).reshape(3, 4)
print(pixels)
print(pixels[::2, :2])
corner = pixels[:2, :2].copy()
corner[0, 0] = -1
print(corner, pixels[0, 0])`,
  tasks:[
    problem(['交錯記錄的感應器','Interleaved sensors'],'channels(raw, n)',
      ['raw 是一維數列，依時刻排列，每個時刻有 n 個通道的讀數，長度是正整數 n 的倍數。回傳二維 NumPy 陣列，每列一個通道。例如 channels([1,8,2,9], 2) 應回傳 [[1,2],[8,9]]。','raw lists all n channels at each time in order. Its length is divisible by positive integer n. Return a 2D NumPy array with one row per channel. Example ([1,8,2,9], 2) → [[1,2],[8,9]].'],
      ['先讓每一列代表同一時刻。','First form one row for each time.'],['reshape(-1, n) 後交換兩軸。','Apply reshape(-1, n), then swap axes.'],
      'a = np.asarray(raw)\nreturn ...','return np.asarray(raw).reshape(-1, n).T','return np.asarray(raw).reshape(n, -1)',
      `a = f([1,8,2,9], 2)
assert isinstance(a, _np.ndarray), "回傳陣列 / Return an ndarray"
near(a, [[1,2],[8,9]], "通道次序 / Channel order")
near(f([1,2,3,4,5,6],3), [[1,4],[2,5],[3,6]], "改變通道數 / Vary channel count")
near(f([3,7],1), [[3,7]], "單通道 / One channel")`),
    problem(['保留中央像素','Preserve the image centre'],'interior(image, k)',
      ['image 是二維矩陣，k 是非負整數，兩軸長度都大於 2k。從四邊各移去 k 格，回傳不與原圖共用記憶體的二維 NumPy 陣列。k=0 時保留整幅圖。','image is a matrix. Nonnegative integer k is less than half of both dimensions. Remove k pixels from every edge and return a 2D NumPy array independent of the input. Keep the full image for k=0.'],
      ['負零等於零，a[0:-0] 是空的。','Negative zero equals zero, so a[0:-0] is empty.'],['從兩軸長度減去 k 當停止位置，最後複製。','Use each axis length minus k for the stop index. Copy the result.'],
      'a = np.asarray(image)\nrows, cols = a.shape\nreturn ...','a = np.asarray(image)\nh, w = a.shape\nreturn a[k:h-k, k:w-k].copy()','return np.asarray(image)[k:-k,k:-k].copy()',
      `a = _np.arange(20).reshape(4,5)
for k, expected in [(1, [[6,7,8],[11,12,13]]), (0, _np.arange(20).reshape(4,5))]:
    out=f(a,k)
    assert isinstance(out,_np.ndarray) and not _np.shares_memory(a,out), "需要獨立副本 / Make an independent copy"
    near(out,expected,"檢查四邊 / Check all edges")
near(f(_np.arange(25).reshape(5,5).tolist(),2), [[12]], "剩一格 / One pixel remains")`),
    problem(['抽取紀錄，保留欄位','Keep the channel dimension'],'sample(data, j, step)',
      ['data 是二維時間 × 通道矩陣，j 是有效的零起始欄號。從第 0 列起每隔 step 列取一次第 j 欄，step 為正整數。回傳形狀 (取樣數, 1) 的 NumPy 陣列。','data is a 2D time-by-channel matrix. For a valid zero-based column j, take rows 0, step, 2×step, … with positive integer step. Return a NumPy array with shape (sample_count, 1).'],
      ['兩個維度各自用切片。','Slice both dimensions.'],['用 j:j+1 保持欄軸。','Use j:j+1 to keep the column axis.'],
      'a = np.asarray(data)\nreturn ...','return np.asarray(data)[::step, j:j+1]','return np.asarray(data)[::step, j]',
      `b = f([[8,7],[6,5],[4,3]],1,2)
assert isinstance(b,_np.ndarray), "回傳陣列 / Return an array"
near(b,[[7],[3]],"保留第二軸 / Keep axis 1")
near(f(_np.eye(3),0,8),[[1]],"大步長 / Large step")
near(f([[1],[4]],0,1),[[1],[4]],"每列 / Every row")`)
  ]
}

const masking = {
  title:['缺值、遮罩與統計分母','Missing values, masks and denominators'],
  body:[
    '遮罩是形狀對應的布林陣列。用 np.isfinite(a) 排除 NaN 和正負無窮。a[mask] 取出合格值，np.where(mask, a, np.nan) 保留原有位置。用 & 和 | 組合條件，每項比較各加括號。\n\n在時間 × 通道的矩陣，sum(axis=0) 沿時間加總，留下每個通道一個數。布林值加總就是有效讀數個數。先把不合格項的分子貢獻改成 0，再除以有效個數。若全部缺失，應明確指定回傳 NaN。\n\nnp.divide(total, count, out=result, where=count>0) 只在分母為正時做除法。先把 result 設成浮點 NaN，否則略過的元素可能含有未初始化的值。',
    'A mask is an array of Boolean decisions. np.isfinite(a) excludes NaN and both infinities. a[mask] extracts selected values, while np.where(mask, a, np.nan) preserves positions. Combine tests with & or | and parenthesize each comparison.\n\nFor a time-by-channel matrix, sum(axis=0) collapses time and keeps one number per channel. Summing a Boolean mask counts valid observations. Give missing entries zero contribution to the numerator, then divide by the valid count. Specify NaN for a completely missing channel.\n\nnp.divide(total, count, out=result, where=count>0) computes only where the count is positive. Initialize result with floating-point NaNs so skipped positions have a defined value.'
  ],
  example:`import numpy as np
v = np.array([12., np.nan, -1., 8., np.inf])
valid = np.isfinite(v) & (v >= 0)
print(v[valid], valid.sum())
print(np.where(valid, v, np.nan))
print(v[valid].mean())`,
  tasks:[
    problem(['濕度質控','Humidity quality control'],'humidity(values)',
      ['將一維相對濕度數列（%）轉為浮點陣列。保留 0 至 100 兩端及中間的有限值，其餘位置改為 NaN。不得改動輸入。','Return a floating array for a 1D series of relative humidity (%). Keep finite readings in [0,100], mark all other positions NaN and leave the input unchanged.'],
      ['保留位置才能對應原來的時間。','Keep positions to preserve timestamps.'],['np.where 的第三個參數用 np.nan。','Use np.nan as the third argument of np.where.'],
      'v = np.asarray(values, dtype=float)\nok = ...\nreturn ...','v = np.asarray(values, dtype=float)\nok = np.isfinite(v) & (v >= 0) & (v <= 100)\nreturn np.where(ok, v, np.nan)','return np.clip(values, 0, 100)',
      `v=_np.array([0,100,-1,50,101,_np.inf,_np.nan])
original=v.copy()
result=f(v)
assert isinstance(result,_np.ndarray) and result.dtype.kind=="f", "需要浮點陣列 / Use a floating array"
near(result,[0,100,_np.nan,50,_np.nan,_np.nan,_np.nan],"上下界與缺值 / Endpoints and missing data")
near(v,original,"保留輸入 / Preserve the input")
near(f([0,99.8]),[0,99.8],"小數 / Decimals")`),
    problem(['超標比例','Fraction above the limit'],'rate(x, limit)',
      ['x 是一維濃度數列，與有限門檻 limit 同單位。回傳有限讀數中嚴格高於門檻的比例（0 至 1）。若無有效讀數則回傳 NaN。','For a 1D series x and finite limit in the same units, return the fraction of finite readings strictly above the limit, from 0 to 1. Return NaN when none are finite.'],
      ['先決定分母有幾多筆。','First establish the denominator.'],['以有效讀數的布林比較結果求平均。','Average the comparison results for valid readings.'],
      'a = np.asarray(x)\nvalid = ...\nreturn ...','a = np.asarray(x)\nv = a[np.isfinite(a)]\nreturn float((v > limit).mean()) if v.size else np.nan','return np.mean(np.asarray(x) >= limit)',
      `near(f([2,3,4,_np.nan,_np.inf],3),1/3,"門檻相等不計 / Exclude equality")
near(f([],-1),_np.nan,"空數列 / Empty series")
near(f([_np.nan,-_np.inf],1),_np.nan,"全無效 / No valid data")
near(f([-1,0],-2),1,"負門檻 / Negative limit")`),
    problem(['各通道的有效平均','Means by channel'],'sensor_means(data)',
      ['data 是時間 × 通道矩陣。按欄回傳只計有限讀數的平均值向量。整欄無有效值就填 NaN。避免除以零。','For a time-by-channel matrix, return a vector of column means over finite readings only. Use NaN for a column with no valid readings. Avoid division by zero.'],
      ['分子和分母都沿時間軸加總。','Reduce both numerator and denominator over time.'],['先準備浮點 NaN 向量，再使用 np.divide 的 out 和 where。','Pre-fill a float vector with NaN and use out and where in np.divide.'],
      'a = np.asarray(data, dtype=float)\nok = np.isfinite(a)\nn = ok.sum(axis=0)\nreturn ...',
      'a = np.asarray(data, dtype=float)\nok = np.isfinite(a)\nn = ok.sum(axis=0)\ns = np.where(ok, a, 0).sum(axis=0)\nout = np.full(n.shape, np.nan)\nreturn np.divide(s, n, out=out, where=n > 0)',
      'return np.mean(np.nan_to_num(data,posinf=0,neginf=0),axis=0)',
      `with _np.errstate(divide="raise",invalid="raise"):
    near(f([[1,_np.nan,_np.inf],[5,4,-_np.inf]]),[3,4,_np.nan],"逐欄計數 / Count each column")
    near(f([[1],[2]]),[1.5],"整數輸入 / Integer input")
    near(f([[-2,2,0]]),[-2,2,0],"單列 / One row")`)
  ]
}


const vectorising = {
  title:['廣播與向量化','Broadcasting and vectorization'],
  body:[
    '逐元素乘法用 *。當兩個陣列維度不同時，NumPy 從最右邊對齊形狀。每對軸長度必須相等，或其中一個是 1。例如 (3, 4) × (4,) 為每欄乘上獨立係數，(3, 4) × (3, 1) 則為每列乘上獨立係數。\n\nv[:, None] 插入一個長度為 1 的軸。沿軸取平均時指定 keepdims=True，可以直接把平均值從原矩陣減去。np.diff(a, axis=0) 計算相鄰兩列的後者減前者，輸出會少一列。\n\n先用細小的非方形矩陣手算，再用 np.allclose 比較向量化和迴圈結果。方陣會掩蓋不少廣播方向錯誤。',
    'Use * for elementwise multiplication. NumPy aligns shapes from the right. For each pair of axes, lengths must match or one must equal 1. For instance, (3, 4) × (4,) scales columns independently, and (3, 4) × (3, 1) scales rows independently.\n\nv[:, None] inserts a length-one axis. Keep reduced axes with keepdims=True to subtract means directly. np.diff(a, axis=0) takes the later row minus the earlier one at each step, shortening the array by one row.\n\nWork out a tiny rectangular example by hand and compare your loop and vectorized answers with np.allclose. Square inputs can conceal broadcasting errors.'
  ],
  example:`import numpy as np
price = np.array([2., 3., 5.])
units = np.array([1, 4])
bill = units[:, None] * price
manual = [[n * p for p in price] for n in units]
print(bill)
print(np.allclose(bill, manual))`,
  tasks:[
    problem(['校準多個通道','Calibrate multiple channels'],'calibrate(data, gains, offsets)',
      ['data 每列是一個時刻。gains、offsets 各有每欄一個係數。用廣播回傳逐欄「原值 × 增益 + 偏移」的矩陣，形狀不變。','Each row of data is a time point. gains and offsets each contain one value per column. Broadcast raw × gain + offset by column and return the original matrix shape.'],
      ['增益跟通道配對。','Gains belong to channels.'],['讓兩個一維係數向量自然對齊最後一軸。','Align both 1D vectors with the last axis.'],
      'a = np.asarray(data)\nreturn ...','return np.asarray(data) * np.asarray(gains) + np.asarray(offsets)','return (np.asarray(data) + offsets) * gains',
      `near(f([[1,2,3],[0,1,2]],[2,-1,0],[1,1,3]),[[3,-1,3],[1,0,3]],"先乘再加 / Multiply before shifting")
near(f([[1],[3]],[.5],[-1]),[[-.5],[.5]],"單通道 / Single channel")`),
    problem(['移除每列基線','Remove row baselines'],'demean(data)',
      ['data 每列是一條訊號，每列至少有一個有限樣本，全部元素均有限。回傳每列減去該列平均值後的矩陣。','Each row holds one signal with at least one sample. All values are finite. Return the matrix after subtracting each row’s own mean.'],
      ['每列需要一個平均數。','One mean is needed per row.'],['用 mean(axis=1, keepdims=True) 保留廣播所需的欄。','Keep the column needed for broadcasting with mean(axis=1, keepdims=True).'],
      'a = np.asarray(data)\nbaseline = ...\nreturn ...','a = np.asarray(data)\nreturn a - a.mean(axis=1, keepdims=True)','a = np.asarray(data)\nreturn a - a.mean(axis=0)',
      `near(f([[1,3,5],[2,2,2]]),[[-2,0,2],[0,0,0]],"每列獨立 / Independent rows")
near(f([[3],[4]]),[[0],[0]],"每列一個樣本 / One sample per row")`),
    problem(['不等距的速度','Velocities at irregular intervals'],'velocity(t, xy)',
      ['t 是嚴格遞增的 n 個秒數，xy 是 n × 2 平面座標（米），n ≥ 2。回傳 (n−1) × 2 的逐段平均速度向量（米／秒）。','t has n strictly increasing times in seconds, xy holds n × 2 positions in metres, and n ≥ 2. Return the (n−1) × 2 matrix of interval velocity vectors in m/s.'],
      ['每段位移要除以同一段的歷時。','Divide each displacement by its own duration.'],['將 np.diff(t) 變成一欄，再除。','Make np.diff(t) a column before dividing.'],
      'delta = np.diff(xy, axis=0)\ndt = ...\nreturn ...','return np.diff(xy, axis=0) / np.diff(t)[:, None]','return np.diff(xy, axis=0) / (t[1] - t[0])',
      `near(f([0,1,3],[[0,1],[1,4],[7,0]]),[[1,3],[3,-2]],"每段時間不同 / Durations differ")
near(f([2,6],[[2,5],[0,9]]),[[-.5,1]],"保留兩個分量 / Keep both components")`)
  ]
}

const arrays = {
  n:8,title:['NumPy 科學陣列','Scientific arrays with NumPy'],
  intro:['從讀數排列到可靠的統計量，先定義軸的含義，再處理缺值與批量運算。','Turn a stream of readings into reliable statistics. Name each axis, handle missing values and process batches.'],
  lessons:[arrayShape, masking, vectorising],
  quiz:problem(['感應器偏差審核','Sensor bias audit'],'bias(raw, reference)',
    ['raw 是一維交錯讀數，依時刻排列。reference 是各通道的有限參考值，一個時刻的讀數個數與其長度相同。只接收完整時刻。回傳各通道「讀數 − 參考值」的平均向量，忽略非有限讀數，全無效的通道填 NaN。','raw is a flat time-major sequence with one reading per channel at each time. reference gives a finite reference per channel. Input contains only complete time steps. Return mean reading minus reference by channel, skipping nonfinite readings and using NaN for an entirely invalid channel.'],
    ['先將 raw 整理成時間 × 通道。','Reshape raw into time by channel.'],['廣播參考值，然後按欄計算有效個數。','Broadcast the reference, then count valid entries per column.'],
    'x = np.asarray(raw, dtype=float)\nr = np.asarray(reference)\nreturn ...',
    'x = np.asarray(raw, dtype=float).reshape(-1,len(reference))\nerr = x - reference\nok = np.isfinite(err)\ncount = ok.sum(axis=0)\ntotal = np.where(ok, err, 0).sum(axis=0)\nreturn np.divide(total,count,out=np.full(count.shape,np.nan),where=count>0)',
    'return np.mean(np.asarray(raw).reshape(-1,len(reference)),axis=0)-reference',
    `near(f([1,5,3,9],[1,8]),[1,-1],"檢查通道順序 / Check channel order")
near(f([2,_np.nan,4,_np.nan,5,_np.inf],[1,3,2]),[1,2,2],"有效個數 / Valid counts")
near(f([1,_np.inf,5,_np.nan],[1,9]),[2,_np.nan],"無有效讀數 / No valid reading")`,np,
    ['用兩層迴圈另算一次。若整個通道都無效，回傳零會暗示甚麼？','Check with a nested loop. What would zero suggest for a channel that never produced a valid reading?'])
}

const clean = {
  title:['清洗表格，保留證據','Clean a table without losing evidence'],
  body:[
    'pd.DataFrame 將同長度的欄位組成表格，df["temp"] 取一欄。先核對 df.columns、df.dtypes 和 df.head()，找出混入字串的數值欄。pd.to_numeric(column, errors="coerce") 會把無法轉換的項目標為缺值。空字串和零的解讀不同。\n\ns.str.strip() 清理首尾空格。df.loc[mask, columns] 同時篩選列和欄，df.sort_values("time", kind="stable") 按時間穩定排序。用 drop_duplicates(subset=[...], keep="last") 前先定義何謂同一次觀測。\n\n表格運算會按索引對齊。若題目要求按排序後位置輸出，就用 .to_list() 或 .to_numpy()，必要時用 reset_index(drop=True)。先複製資料，避免把原始紀錄改掉。',
    'pd.DataFrame builds a table from equal-length columns. Select one with df["temp"]. Inspect df.columns, df.dtypes and df.head() for numbers stored as text. pd.to_numeric(column, errors="coerce") marks unparseable items as missing. A blank cell and a measured zero carry different information.\n\ns.str.strip() trims whitespace. df.loc[mask, columns] selects rows and columns. df.sort_values("time", kind="stable") keeps ties in arrival order. Before drop_duplicates(subset=[...], keep="last"), decide which fields define an observation.\n\npandas aligns Series by index. Use .to_list() or .to_numpy() for positional results after sorting, or reset_index(drop=True) where needed. Copy input records before editing them.'
  ],
  example:`import pandas as pd
raw = {"id":[" P2 ", "P1", "P3"], "mass":[" 3 ", "bad", "0"]}
df = pd.DataFrame(raw)
df["id"] = df["id"].str.strip()
df["g"] = pd.to_numeric(df["mass"], errors="coerce")
print(df.sort_values("id"))
print(df.loc[df["g"].isna(), "id"].to_list())`,
  tasks:[
    problem(['核對雨量欄','Audit rain readings'],'rain(raw)',
      ['raw 是非空列表，含數值、字串或 None。用 pandas 把每日雨量（毫米）轉成數字。按原次序回傳有效讀數列表，只保留有限非負值，包括零。','raw is a nonempty list of numbers, strings or None giving daily rainfall in mm. Convert with pandas. Return a list of finite nonnegative readings in input order, including zero.'],
      ['先轉數字，再比較。','Convert to numbers before comparison.'],['用 errors="coerce"、np.isfinite 同 >= 0。','Combine errors="coerce", np.isfinite and >= 0.'],
      's = pd.Series(raw)\nvalues = ...\nreturn ...','v = pd.to_numeric(pd.Series(raw), errors="coerce")\nreturn v[np.isfinite(v) & (v >= 0)].to_list()','return pd.to_numeric(pd.Series(raw), errors="coerce").dropna().to_list()',
      `out=f([" 0 ", "x", -2, 8.5, None,"inf", "3"])
assert isinstance(out,list), "回傳列表 / Return a list"
near(out,[0,8.5,3],"保留 0 / Keep zero")
near(f(["-1",None]),[],"無有效值 / No valid reading")`,pd),
    problem(['按時間排列','Restore chronological order'],'timeline(rows)',
      ['rows 為非空的 (minute, value) 列表。minute 是整數字串，value 是有限數。按分鐘數由小至大，回傳 value 列表。同分鐘按原輸入次序排列。','rows is a nonempty list of (minute, value) pairs. Minutes are integer strings and values are finite numbers. Return values as a list ordered by numeric minute, keeping input order for equal minutes.'],
      ['文字排序會把 10 排在 2 前。','Lexical order puts 10 before 2.'],['將 minute 欄轉成整數，再穩定排序。','Convert the minute column to integer and sort stably.'],
      'df = pd.DataFrame(rows, columns=["minute","value"])\nreturn ...',
      'df = pd.DataFrame(rows, columns=["minute","value"])\ndf["minute"] = df["minute"].astype(int)\nreturn df.sort_values("minute",kind="stable")["value"].to_list()',
      'return [v for k,v in sorted(rows)]',
      `near(f([("10",8),("2",7),("2",1),("0",6)]),[6,7,1,8],"數字排序與並列 / Numeric sorting and ties")
near(f([("-1",0),("-2",2)]),[2,0],"負時間 / Negative times")`,pd),
    problem(['修訂紀錄','Apply corrections'],'revisions(rows)',
      ['rows 是非空的 (station, minute, value) 列表，站名為字串，分鐘為整數。同站同分鐘只保留最後一次上報的數值。按站名再按分鐘升序回傳保留下來的 value 列表。','rows is a nonempty list of (station, minute, value) with string IDs and integer minutes. Keep the last reported value at each station and minute. Return the values as a list sorted by station, then minute, both ascending.'],
      ['重複鍵由兩欄共同決定。','Two fields jointly identify duplicates.'],['在排序前用 drop_duplicates 並指定 keep。','Use drop_duplicates with keep before sorting.'],
      'df = pd.DataFrame(rows,columns=["s","t","v"])\nkeys = ["s","t"]\nreturn ...',
      'df = pd.DataFrame(rows,columns=["s","t","v"])\nkeys = ["s","t"]\nreturn df.drop_duplicates(keys,keep="last").sort_values(keys)["v"].to_list()',
      'df=pd.DataFrame(rows)\nreturn df.drop_duplicates([0,1]).sort_values([0,1])[2].to_list()',
      `near(f([("B",1,7),("A",2,9),("A",1,4),("A",2,5)]), [4,5,7],"保留末次修訂 / Keep last revision")
near(f([("A",0,1),("A",0,0)]),[0],"最後是零 / Final reading is zero")`,pd)
  ]
}


const groups = {
  title:['分組統計與權重','Group summaries and weights'],
  body:[
    '一列代表一筆紀錄時，df.groupby("site") 會按站名拆分資料。選取數值欄再用 .mean()、.sum() 或 .count() 聚合。count 計有效項，size 包含缺值。若每組要回傳一個數，可用 .to_dict() 把索引轉成字典鍵。\n\n各站樣本數不同，所有讀數的平均和各站平均的平均回答兩個不同問題。要讓時間較長的區段有較大影響，將每個值乘以該段歷時，加總再除以總歷時。遺漏其中一段的量度時，對應的權重也要排除。\n\n量度分散程度可用 .std(ddof=1) 估計樣本標準差。只有一個值就沒有足夠資料估計這個量。',
    'With one record per row, df.groupby("site") splits a table by station. Select a numeric column and aggregate with .mean(), .sum() or .count(). count uses valid entries, whereas size includes missing entries. Use .to_dict() for keyed group results.\n\nWith unequal sample sizes, the mean of all readings and the mean of station means answer different questions. To give longer intervals more influence, sum each value times its duration and divide by total duration. Exclude the matching duration whenever a measurement is missing.\n\n.std(ddof=1) estimates the sample standard deviation. A single observation cannot estimate this spread.'
  ],
  example:`import pandas as pd
df = pd.DataFrame({"batch":["K","K","K","M"], "size":[2,4,None,9]})
g = df.groupby("batch")["size"]
print(g.agg(["size","count","mean","std"]))
print(df["size"].mean(), g.mean().mean())`,
  tasks:[
    problem(['每站有效筆數','Valid counts by site'],'counts(rows)',
      ['rows 為非空的 (station, value) 列表，站名為字串，讀數為有限數或 None。回傳字典，每站對應有效筆數。全缺失的站保留並記為 0。','rows is a nonempty list of (station, value) with string IDs and finite values or None. Return a dictionary mapping every station to its valid count, including 0 for entirely missing groups.'],
      ['有效筆數和總列數有分別。','Distinguish valid observations from total rows.'],['分組後對讀數欄用 count。','Apply count to the grouped value column.'],
      'df = pd.DataFrame(rows,columns=["site","v"])\nreturn ...',
      'df = pd.DataFrame(rows,columns=["site","v"])\nreturn df.groupby("site")["v"].count().to_dict()',
      'return pd.DataFrame(rows).groupby(0).size().to_dict()',
      `assert f([("A",0),("B",None),("A",None)])=={"A":1,"B":0}, "保留全缺失組 / Retain empty groups"
assert f([("S",2),("S",3)])=={"S":2}, "計數 / Check counts"`,pd),
    problem(['日內溫差','Daily range'],'spread(rows)',
      ['rows 為非空的 (day, temperature) 列表，day 是整數，溫度均為有限攝氏數值。按日升序回傳每日最高溫減最低溫的列表。','rows is a nonempty list of (day, temperature) with integer days and finite temperatures in °C. Return a list of daily maxima minus minima in ascending day order.'],
      ['僅一筆讀數時範圍為零。','A singleton has range zero.'],['按相同鍵作 max 和 min，再按索引相減。','Take max and min with matching keys, then subtract aligned values.'],
      'df = pd.DataFrame(rows, columns=["day","temp"])\ng = df.groupby("day")["temp"]\nreturn ...',
      'df = pd.DataFrame(rows, columns=["day","temp"])\ng = df.groupby("day",sort=True)["temp"]\nreturn (g.max() - g.min()).to_list()',
      'return pd.DataFrame(rows).groupby(0)[1].max().to_list()',
      `near(f([(3,7),(1,-1),(1,6),(2,8),(3,5)]), [7,0,2],"分組與日期順序 / Group and order by day")
near(f([(1,-3),(1,-1)]),[2],"負溫度 / Negative readings")`,pd),
    problem(['按歷時加權','Time-weighted means'],'weighted(rows)',
      ['rows 是 (station, concentration, minutes) 列表，濃度為有限數或 None，歷時均為正，每站至少一筆有效量度。按站名字母升序回傳各站有效時段的加權平均列表，權重為分鐘數。','rows contains (station, concentration, minutes) with finite concentrations or None, positive durations and at least one valid reading per station. Return the time-weighted means of valid intervals in a list sorted alphabetically by station.'],
      ['缺測時段不得計入總歷時。','Exclude missing intervals from the total duration.'],['先加一欄濃度乘歷時，再分組加總。','Create concentration times duration before summing by group.'],
      'df = pd.DataFrame(rows,columns=["s","c","t"])\ndf = df.dropna(subset=["c"])\nreturn ...',
      'df = pd.DataFrame(rows,columns=["s","c","t"]).dropna(subset=["c"])\ndf["ct"] = df["c"] * df["t"]\ng = df.groupby("s")[["ct","t"]].sum()\nreturn (g["ct"] / g["t"]).to_list()',
      'return pd.DataFrame(rows).groupby(0)[1].mean().to_list()',
      `near(f([("B",5,4),("A",2,1),("A",6,3),("B",None,10)]),[5,5],"只計有效歷時 / Count valid durations")
near(f([("A",0,5),("A",12,1)]),[2],"零有權重 / Zero carries weight")`,pd)
  ]
}

const interpolation = {
  title:['按時間插值','Interpolate on the time axis'],
  body:[
    '觀測時刻之間的直線段可用來估算中間值。設兩次量度為 (t₀, y₀)、(t₁, y₁)。查詢時刻 t 的比例是 r = (t − t₀)/(t₁ − t₀)，估計值是 y₀ + r(y₁ − y₀)。距離按時間差計算。若在第 1 和第 9 分鐘量度，第 2 分鐘只前進了整段的八分之一。\n\n下面用 SciPy 的 interp1d 示範分段線性插值。先確保時間唯一、已排序、數值有限且至少有兩點。設定 bounds_error=False, fill_value=np.nan，避免把線段延伸到觀測區間外。np.interp 也可使用，但要指定 left=np.nan, right=np.nan。\n\n一個平滑的替代方案是 PchipInterpolator(t, y, extrapolate=False)。它在單調區間保持資料方向。比較兩種曲線前，先把原來的量度點標出來。任何新增的點都不能當作新量度。',
    'Estimate intermediate readings along the segment joining (t₀, y₀) and (t₁, y₁). At time t the fraction is r = (t − t₀)/(t₁ − t₀), giving y₀ + r(y₁ − y₀). Use elapsed time. For observations at minutes 1 and 9, minute 2 lies only one eighth of the way along the segment.\n\nThese examples use SciPy interp1d for piecewise linear interpolation. Supply at least two unique sorted times with finite values. Set bounds_error=False, fill_value=np.nan to avoid extending the line beyond observations. With np.interp, set left=np.nan, right=np.nan explicitly.\n\nPchipInterpolator(t, y, extrapolate=False) offers a smooth alternative that preserves monotonicity on monotone intervals. Mark measured samples before comparing curves. Extra interpolated points do not count as fresh observations.'
  ],
  example:`import numpy as np
from scipy.interpolate import interp1d, PchipInterpolator
minutes = [1,9,12]
level = [4,12,13]
q = np.array([0,1,2,9,10,14])
linear = interp1d(minutes, level, bounds_error=False, fill_value=np.nan)
smooth = PchipInterpolator(minutes, level, extrapolate=False)
print(linear(q))
print(smooth(q))`,
  tasks:[
    problem(['限制估算範圍','Respect the measurement window'],'estimate(t, y, q)',
      ['t 是嚴格遞增的秒數，y 是對應有限速度（米／秒），至少兩點。回傳查詢列表 q 的分段線性估值向量，保留查詢順序。區間外填 NaN。','t contains strictly increasing seconds and y the corresponding finite speeds in m/s, with at least two observations. Return a vector of piecewise linear estimates in query list q order, using NaN outside the measurement range.'],
      ['最早和最遲的量度也在有效區間內。','Both measured endpoints are valid.'],['先建立插值函數，再將 q 傳給它。','Construct the interpolator, then call it on q.'],
      'curve = interp1d(t,y,bounds_error=False,fill_value=...)\nreturn ...',
      'curve = interp1d(t,y,bounds_error=False,fill_value=np.nan)\nreturn curve(q)',
      'return np.interp(q,t,y)',
      `near(f([0,2,6],[5,9,1],[3,-1,6,8,0]),[7,_np.nan,1,_np.nan,5],"邊界與次序 / Bounds and order")
near(f([2,7],[1,-1],[3]),[.6],"按時間加權 / Weight by time")`,sci),
    problem(['留起中間讀數','Hold out an interior reading'],'held_error(t, y, k)',
      ['t 是嚴格遞增的分鐘數，y 是對應有限溫度（°C）。移除零起始內部索引 k 的量度，用其餘點作線性插值。回傳該點「預測 − 實測」的有號誤差。','t contains increasing minutes and y the corresponding finite temperatures in °C. Drop interior observation k (zero-based), interpolate linearly from the remaining points and return prediction minus observation at k.'],
      ['若把答案也交給插值函數，誤差會被低估。','Including the answer in the fit understates the error.'],['對 t 和 y 用同一個 np.delete 索引。','Use np.delete with the same index on both arrays.'],
      'keep_t = np.delete(t,k)\nkeep_y = ...\nreturn ...',
      'curve = interp1d(np.delete(t,k),np.delete(y,k))\nreturn float(curve(t[k]) - y[k])',
      'return float(interp1d(t,y)(t[k]) - y[k])',
      `near(f([0,1,4],[10,12,14],1),-1,"預測減實測 / Predicted minus measured")
near(f([1,4,5,7],[5,7,1,4],2),5,"排除留起點 / Exclude the held-out point")`,sci),
    problem(['保持單調的曲線','Shape-preserving interpolation'],'smooth(t, y, q)',
      ['以 SciPy PchipInterpolator 根據嚴格遞增時間 t 和有限數列 y 插值（至少兩點）。按列表 q 順序回傳估值向量，區間外填 NaN。','Use SciPy PchipInterpolator on strictly increasing times t and finite values y (at least two points). Return the vector of estimates for query list q in order, with NaN outside the interval.'],
      ['插值器有一個控制外推的選項。','The interpolator has an extrapolation switch.'],['將 extrapolate 設為 False。','Set extrapolate to False.'],
      'curve = PchipInterpolator(t,y,extrapolate=...)\nreturn ...',
      'return PchipInterpolator(t,y,extrapolate=False)(q)',
      'return np.interp(q,t,y)',
      `from scipy.interpolate import PchipInterpolator as _P
for t,y,q in [([0,1,2],[0,1,1],[-1,0,.5,1.6,2,3]),([1,4,9],[9,3,0],[2,7,9])]:
    near(f(t,y,q),_P(t,y,extrapolate=False)(q),"核對 PCHIP 和外推 / Check PCHIP and extrapolation")`,
      np+'\nfrom scipy.interpolate import PchipInterpolator',
      ['若中間有量度斷層，曲線平滑能夠證明預測可信嗎？','If observations have a long gap, can smoothness alone establish reliability?'])
  ]
}

const tables = {
  n:9,title:['pandas 資料整理與 SciPy 插值','Data preparation and interpolation'],
  intro:['把雜亂紀錄整理成可追溯的表格，保留時間順序，分辨觀測與估算。','Clean untidy records, preserve time order and distinguish measured values from estimates.'],
  lessons:[clean,groups,interpolation],
  quiz:problem(['重複讀數與缺口','Replicates and gaps'],'rebuild(rows, q)',
    ['rows 是 (minute, value) 列表。分鐘為整數，讀數可以是數值字串、數字或無效項。排除非數字及非有限項，按分鐘取有效平均值（至少兩個不同分鐘有效）。回傳 (values, observed) 兩個向量。values 是按 q 列表次序的分段線性估值，區間外 NaN。observed 是布林向量，只在該分鐘有有效量度時為 True。','rows contains (minute, value) with integer minutes and numeric strings, numbers or invalid readings. Drop nonnumeric and nonfinite entries, then average valid repeats at each minute. At least two distinct minutes remain. Return (values, observed) as two vectors in query list q order. Interpolate linearly, using NaN outside the interval. observed is Boolean and True only at a minute with a valid reading.'],
    ['先整理索引，再插值。','Clean the time index before interpolation.'],['按分鐘分組後，np.isin(q, series.index) 可區分原始時刻。','After grouping by minute, np.isin(q, series.index) identifies measured times.'],
    'df = pd.DataFrame(rows,columns=["t","v"])\ndf["v"] = pd.to_numeric(df["v"],errors="coerce")\npoints = ...\nreturn ...',
    'df = pd.DataFrame(rows,columns=["t","v"])\ndf["v"] = pd.to_numeric(df["v"],errors="coerce")\npoints = df[np.isfinite(df["v"])].groupby("t")["v"].mean()\ncurve = interp1d(points.index,points.to_numpy(),bounds_error=False,fill_value=np.nan)\nreturn curve(q), np.isin(q,points.index)',
    'return np.zeros(len(q)), np.ones(len(q), dtype=bool)',
    `for rows,q,y,mask in [([(6,"14"),(2,4),(2,8),(3,"?"),(6,_np.inf)],[3,6,1,2],[8,14,_np.nan,6],[False,True,False,True]), ([(1,0),(5,8),(2,None)],[5,2,9],[8,2,_np.nan],[True,False,False])]:
    v,m=f(rows,q)
    near(v,y,"整理後才插值 / Clean before interpolating")
    assert _np.asarray(m).dtype.kind=="b" and _np.array_equal(m,mask), "估值並非量度 / Identify measured times"`,sci)
}

export default [arrays, tables, plotting]
