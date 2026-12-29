# Cooling laboratory verification

## Inputs

The teaching case uses [Nóbrega et al., Foods 9, 1047 (2020), Figure 3](https://doi.org/10.3390/foods9081047) under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Attribution, changes and assumptions appear in both notebooks. The [publisher graphic](https://mdpi-res.com/foods/foods-09-01047/article_deploy/html/images/foods-09-01047-g003.png) had SHA-256 `43c89eeacf37ad0f2847606691a1f171aa2a951d19d19030d5cc32db6746a89a` at inspection.

The 3333 × 2230 graphic has minute positions approximately 355 + 275t pixels from the left. For each minute, use the centre of the upper marker for porcelain and the lower one for PS. Each notebook gives the read-off image rows and a two-point affine calibration from about row 330 (77 °C) to row 1889 (50 °C). The mean water temperatures are approximate digitised values. No individual observations or SDs were recovered. At the two lower markers closest to the axis, check the positions against the centres rather than taking an axis line as a cap.

## Repeat the checks

From the subsite root, install JupyterLab, nbclient, nbformat, ipykernel, matplotlib-inline and the numerical packages listed in the notebooks. Select a Python kernel with those packages. Node is needed to import the web curriculum.

- `python -X utf8 scripts/cooling-build.py` regenerates both unexecuted notebooks from one source and the web series.
- `python -X utf8 scripts/cooling-check.py --web` executes all 12 teaching examples, 41 reference answers and 41 intentionally incorrect controls in isolated namespaces.
- `python -X utf8 scripts/cooling-check.py --preview` additionally validates both notebooks, runs each with its own local Jupyter kernel, appends a temporary verification cell in memory, checks both series against the web capstone's Python solution and renders colour and grayscale inspection images. PDF checks use pdffonts and pdfinfo if installed. The verification cell is absent from the downloads.

## Local run

The 18-cell notebooks ran with Python 3.12.13, NumPy 2.4.6, SciPy 1.18.0 and Matplotlib 3.11.0. Both passed the absolute tolerance of 1e-7 against the web reference calculation. These are computational regression checks on the same inputs, not independent experimental precision claims. The website's browser execution tests are separate.

| Cup | Log fit k (min⁻¹) | Exact at 10 (°C) | MAE, minutes 6–10 (°C) | Euler at 10 | RK4 at 10 |
|---|---:|---:|---:|---:|---:|
| Porcelain | 0.065340531 | 52.054096 | 0.328771 | 51.456808 | 52.054099 |
| PS | 0.081846535 | 47.937620 | 1.421533 | 47.138904 | 47.937628 |

The two numerical columns use ten one-minute steps. Fit on minutes 0–5 inclusive. Use the later five minutes only for evaluation. All fitting is per cup. This exercise cannot isolate cup material from geometry, estimate measurement precision or infer independent replication from repeated timestamps.

Both plots were inspected in colour and grayscale. Labels, legends and line encodings were legible. Colour-vision simulation was not performed. The local PDF proofs were 515.52 × 205.2 points, with embedded subset TrueType fonts. The Chinese proof used Microsoft JhengHei and DejaVu Sans. If no listed CJK font is installed, the Chinese notebook uses English axis labels so that the plot remains legible.
