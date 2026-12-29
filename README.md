# Python Lab · Python 互動練習室

[繁體中文](https://skckenneth.github.io/python-lab/zh/) · [English](https://skckenneth.github.io/python-lab/) · [科研繪圖室](https://skckenneth.github.io/python-lab/zh/studio/) · [Cooling lab](https://skckenneth.github.io/python-lab/cooling/)

由空白編輯器開始，先練 Python，再做資料分析、Matplotlib 科研繪圖及熱飲降溫建模。14 章包括 42 組原題和兩道同類新題，合共 126 道練習，另有 14 次章測和 2 次綜合挑戰。可自由跳章，切換 Challenge、Practice 和 Learn。頁面不保存進度，離開前請自行複製要保留的程式。

按頁首日月圖示，可選淺色、深色或跟隨系統。「編程區固定用深色」會保留深色編輯器與結果區。瀏覽器只記住外觀選擇，繪圖輸出沿用程式設定。

Open the sun or moon in the header to select System, Light or Dark. Choose **Always use a dark editor** to keep the code and results dark alongside light lessons. Only appearance preferences persist. Plots keep the colours specified in Python.

Start in a blank editor. Switch to Practice for a scaffold or Learn for a separate example. A fresh variant passed in Challenge without hints, a scaffold or the solution earns a mastery marker on this page. The checks cover specified cases only. They cannot verify authorship or general correctness. Reloading clears the exercise.

Python runs in a browser worker inside a sandboxed frame. The first run downloads the interpreter and required packages from this site. Large scientific packages take longer. A stop button restarts the worker. Use a local Jupyter kernel for the full notebooks. Do not enter confidential data.

## Build and check

Use Node 24 and npm. The build fetches wheels matching the installed Pyodide lock and a Chinese font with pinned checksums. Generated assets stay out of version control.

```sh
npm ci
npm run build
node scripts/verify.mjs
npm test
npm run test:web
node scripts/night.mjs
```

Use `npm run dev` for development at `/python-lab/`. For browser checks install a compatible Chromium browser and set `BROWSER_BIN` to its executable, or use Edge at the Windows default path. The scripts write local reports under `reports/`. Use `node scripts/browser.mjs --live --hub` after both sites publish. Local `--hub` expects a separate built hub at `../python-lab-hub/dist`.

Pushes to main build and deploy the static site through GitHub Actions. The deployment checks the public revision and both home pages. The main blog consumes bilingual `search/preview.json` files. Maintain the reading guide in `src/Read.astro` with paper links and scope notes.

## Sources and reuse

- [Cooling data and notebook verification](scripts/cooling-verification.md) records calibration, attribution and numerical checks. The two series approximate mean temperatures digitised from [Nóbrega et al., Figure 3](https://doi.org/10.3390/foods9081047), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). They do not represent raw replicates.
- [Pyodide](https://github.com/pyodide/pyodide) supplies CPython and scientific packages. Package metadata is in the generated [lock](https://skckenneth.github.io/python-lab/engine/pyodide-lock.json). Each distributed package retains its own licence.
- [CodeMirror](https://codemirror.net/), [KaTeX](https://katex.org/), [IBM Plex](https://github.com/IBM/plex) and [Noto Sans TC](https://github.com/google/fonts/tree/main/ofl/notosanstc) provide the editor, maths and typography. Licence texts are served alongside the runtime under `engine/`.
