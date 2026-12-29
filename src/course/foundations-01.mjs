import { chapter, unit, exercise, checks, pair } from './foundations-tools.mjs'

// First steps use plain statements. The runtime injects named inputs, leaving
// learners free to focus on the operation instead of a function signature.
function assign(title,setup,description,output,code,expected,kind,wrong,h1,h2,starter='') {
  const [zh,en] = pair(description)
  const prompt = '已提供 ' + setup + '。' + zh + '結果存入 ' + output + '。' +
    (kind === 'near' ? '容許絕對誤差 1e-8。' : '') +
    ' | Given ' + setup + '. ' + en + ' Assign the result to ' + output + '.' +
    (kind === 'near' ? ' Absolute tolerance is 1e-8.' : '')
  const tests = checks([[output,expected,kind]]) +
    (kind === 'int' ? '\nassert type('+output+') is int, "要用整數 / Use an integer"' :
      kind === 'float' ? '\nassert type('+output+') is float, "要用浮點數 / Use a float"' : '')
  return exercise(title,prompt,starter || output+' = ...',code,tests,wrong,h1,h2,setup)
}
export default chapter(1,'從第一行 Python 開始 | Your first lines of Python',
  '先用變量記下量度值，計算有單位的結果，再把數字排成讀者看得懂的文字。每題已提供輸入值，請使用變量計算。 | Store a measurement, calculate a quantity with units and present it clearly. Inputs are provided for each exercise. Use the given variables in your calculation.',
  [
    unit('變量和型別 | Names and types',
      '把下面的程式逐行讀一次。等號右邊先求值，左邊的名稱再指向這個值。total 和 Total 是不同名稱。print(total) 會在輸出區顯示數值，print("total") 只會顯示文字。\n\n引號內的 "12" 是字串，直接加上另一段文字會把兩段接起來。用 int("12") 取得整數，用 float("2.5") 讀取小數。用 type(value) 查看型別。空白或附帶單位的文字可能無法直接轉換。 | Read the example one line at a time. Python evaluates the right side of =, then assigns the value to the name on the left. total and Total are different names. print(total) shows the value, while print("total") shows the word.\n\nQuoted "12" is text. Adding two strings joins them. Use int("12") for an integer and float("2.5") for a decimal. Inspect the result with type(value). A blank field or a unit attached to a number can prevent conversion.',
      'boxes = "4"\nper_box = 3\ntotal = int(boxes) * per_box\nprint(total, type(total))',
      assign('合併觀測次數 | Pool two counts','morning = "18"; evening = "7"',
        '兩個讀數是文字，把它們相加成整數。 | Add the two textual readings to obtain an integer.','count','count = int(morning) + int(evening)\nprint(count)','25','int','count = morning + evening',
        '直接用 + 連接兩段文字會得到甚麼？ | What does + do with two strings?',
        '先分別用 int() 轉換兩個欄位。 | Apply int() to each field before adding.'),
      assign('量筒讀數 | Read a cylinder','raw = "12.75"',
        '讀取以毫升表示的數值，保留小數，型別要是 float。 | Parse the millilitre reading as a float, retaining the fractional part.',
        'volume','volume = float(raw)\nprint(volume)','12.75','float','volume = raw',
        '檢查 type(raw)。 | Inspect type(raw).',
        '用 float 讀小數，避免截去小數部分。 | Parse with float to retain the fraction.'),
      assign('測站編號 | Station identifier','region = "MO"; number = "007"',
        '用連字號連接地區和編號，保留編號開頭的零。 | Join the region and number with a hyphen. Keep leading zeros.',
        'station','station = region + "-" + number\nprint(station)','"MO-007"','text','station = region + "-" + str(int(number))',
        '編號的每個字符都重要。 | Every character in an identifier matters.',
        '兩個字串中間再加上字串 "-"。 | Put the string "-" between the two strings using +.')
    ),
    unit('運算次序與單位 | Arithmetic and units',
      '乘法 * 和除法 / 比加減先算，括號可以指定次序。/ 會回傳浮點數，// 向下取整，% 給出餘數。對正整數 a、b，檢查 a == (a // b) * b + a % b。平方寫成 x ** 2。先在紙上把每個量的單位寫低，再把算式譯成 Python。 | Multiplication * and division / happen before addition and subtraction. Use parentheses to group terms. Use / for a floating result, // for floor division and % for the remainder. For positive integers a and b, check a == (a // b) * b + a % b. Square a value with x ** 2. Write the units beside each term before translating a formula into Python.',
      'seconds = 149\nminutes = seconds // 60\nleft = seconds % 60\nprint(minutes, left)\nprint(minutes * 60 + left == seconds)',
      assign('平均速度 | Average speed','distance_m = 450; elapsed_s = 80',
        '計算每秒移動多少米。 | Compute the speed in metres per second.',
        'speed','speed = distance_m / elapsed_s','5.625','near','speed = distance_m // elapsed_s',
        '速度的單位提示了分母。 | The denominator follows from the speed unit.',
        '用 / 保留餘下的小數部分。 | Use / to preserve the fractional part.'),
      assign('最後一盤 | Last tray','samples = 53; capacity = 12',
        '先裝滿盡量多個樣本盤，求剩下未能裝滿一盤的樣本數，結果為整數。 | Fill as many trays as possible. Find the integer number of samples left over.',
        'remaining','remaining = samples % capacity','5','int','remaining = samples // capacity',
        '計算時分清整盤數和餘數。 | Distinguish full trays from leftovers.',
        '用 % 取得除後的餘數。 | Use % to get a remainder.'),
      assign('平方誤差 | Squared error','measured = 14; predicted = 17',
        '先求預測值與量度值的差，再把整個差值平方。 | Square the difference between prediction and measurement.',
        'loss','loss = (predicted - measured) ** 2','9','near','loss = predicted - measured ** 2',
        '把差值視為單一量。 | Treat the difference as one quantity.',
        '用括號把減法包起來，再寫 ** 2。 | Put parentheses around the subtraction before ** 2.')
    ),
    unit('精度與輸出格式 | Precision and output',
      '在引號前加 f，用大括號插入變量。冒號後的 .2f 表示以固定兩位小數顯示，.1% 把比例轉成百分數並保留一位小數，03d 把整數補零至最少三位。格式化得到的是文字。保留未經捨入的原值供後續計算。 | Prefix a quoted string with f and put variable names in braces. After the colon, .2f displays two decimal places, .1% converts a fraction to a percentage with one decimal, and 03d pads an integer to at least three digits. The formatted value is text. Keep the unrounded original for later calculations.',
      'mass = 3.5\nlabel = f"Sample {9:03d} = {mass:.2f} g"\nprint(label)\nprint(mass * 2)',
      assign('溫度標籤 | Temperature label','temp = 22.0',
        '按「22.0 °C」格式輸出文字，保留一位小數和單位前的空格。 | Format text as "22.0 °C", retaining one decimal place and the space before the unit.',
        'label','label = f"{temp:.1f} °C"\nprint(label)','"22.0 °C"','text','label = f"{temp:.0f} °C"',
        '整數值也要顯示小數位。 | Even a whole number needs a decimal place.',
        '在大括號內使用 :.1f。 | Put :.1f inside the braces.'),
      assign('有效數據比例 | Valid readings','valid = 7; total = 16',
        '把有效比例寫成有兩位小數的百分數文字，例如 25.00%。 | Express the valid fraction as percentage text with two decimals, such as 25.00%.',
        'share','share = f"{valid / total:.2%}"','"43.75%"','text','share = f"{valid / total:.2f}%"',
        '分子是有效數，分母是總數。 | Put the valid count over the total.',
        '使用 :.2% 時不用再乘 100。 | The :.2% format already scales by 100.'),
      assign('樣本序號 | Sample code','sample = 36',
        '以大寫 S 開頭，接上補零至四位的整數，例如 S0008。 | Prefix the number with S and pad it to four digits, as in S0008.',
        'code','code = f"S{sample:04d}"','"S0036"','text','code = f"S{sample:03d}"',
        '寬度只計數字。 | The field width counts digits only.',
        '在 d 前面寫 04。 | Put 04 before d.')
    )
  ],
  exercise('章測 · 氣象站校準 | Quiz · Calibrate a weather station',
    '已給 raw_f = "77.9" 及 offset = -0.25。先把華氏讀數換成攝氏，即先減 32 再乘 5/9，存為 celsius。把攝氏偏移量加上去，存為 corrected。兩個數值容許絕對誤差 1e-8。另把校正後結果存為文字 report，格式為 T=12.34 °C。 | Given raw_f = "77.9" and offset = -0.25, subtract 32 and multiply by 5/9 to convert the Fahrenheit reading to celsius. Add the Celsius offset to get corrected. Both numbers allow an absolute error of 1e-8. Store the corrected reading as text in report using the format T=12.34 °C.',
    'celsius = ...\ncorrected = ...\nreport = ...',
    'celsius = (float(raw_f) - 32) * 5 / 9\ncorrected = celsius + offset\nreport = f"T={corrected:.2f} °C"\nprint(report)',
    checks([['celsius','25.5','near'],['corrected','25.25','near'],['report','"T=25.25 °C"']]),
    'celsius = (float(raw_f)-32)*5/9\ncorrected = celsius - offset\nreport = f"T={corrected:.2f} °C"',
    '原始讀數帶引號。校正量的單位已是攝氏。 | The raw reading is text. The correction is already in Celsius.',
    '先用 float，再用括號處理減法。最後一步才用 :.2f。 | Parse with float, group the subtraction and use :.2f only at the end.',
    'raw_f = "77.9"; offset = -0.25')
)
