"""Verify isolated web answers, failed controls, notebook kernels and shared checkpoints."""
from pathlib import Path
import os, json, subprocess, sys
os.environ.setdefault('MPLBACKEND','Agg')
import matplotlib.pyplot as plt
import numpy as np
root = Path(__file__).resolve().parents[1]
web = json.loads(subprocess.check_output(['node','--input-type=module','-e',
    'import c from "./src/course/cooling.mjs"; console.log(JSON.stringify(c))'],cwd=root).decode('utf8'))
count=0
for ch in web:
    series = []
    assert len(ch['lessons'])==3
    for unit in ch['lessons']:
        assert len(unit['tasks'])==3
        exec(unit['example'],{})
        plt.close('all')
        series.extend(unit['tasks'])
    series.append(ch['quiz'])
    if ch.get('capstone'):
        series.append(ch['capstone'])
    for task in series:
        for field in ('title','prompt'):
            assert len(task[field])==2 and all(task[field])
        for state in ('solution','wrong'):
            ns={}
            exec(task.get('setup',''),ns)
            exec(task[state],ns)
            try:
                exec(task['tests'],ns)
            except AssertionError:
                if state!='wrong':
                    print(task['title'], task['tests'])
                    raise
            else:
                if state=='wrong':
                    raise AssertionError(task['title'])
                if 'report' in ns:
                    web_reference={name: ns['report'](ns[name],25) for name in ('porcelain','ps')}
            plt.close('all')
        count+=1
assert count == 41
print('Verified 12 lesson examples, 41 references and 41 negative controls.')
print(web_reference)
if '--web' in sys.argv:
    raise SystemExit


from tempfile import TemporaryDirectory
import nbformat
from nbclient import NotebookClient

for lang in ('zh','en'):
    path=root/'public'/'notebooks'/f'cooling-{lang}.ipynb'
    notebook=nbformat.read(path,as_version=4)
    nbformat.validate(notebook)
    with TemporaryDirectory() as temp:
        work=Path(temp)
        os.environ['MPLBACKEND']='module://matplotlib_inline.backend_inline'
        os.environ['JUPYTER_RUNTIME_DIR']=temp
        os.environ['IPYTHONDIR']=temp
        os.environ['JUPYTER_PLATFORM_DIRS']='1'
        check = nbformat.v4.new_code_cell("""import json
print(json.dumps(checkpoint))
print('lang', ZH, 'font', tc)
assert len(axes)==2 and len(axes[0].lines)==5 and len(axes[1].lines)==3
np.testing.assert_allclose(fig.get_size_inches(),[7.16,2.85])
with mpl.rc_context(style):
    fig.savefig('proof.png',dpi=160)
    fig.savefig('proof.pdf')""")
        notebook.cells.append(check)
        NotebookClient(notebook,timeout=100,kernel_name='python3',resources={'metadata':{'path':temp}}).execute()
        console = ''.join(o.text for o in notebook.cells[-1].outputs if o.output_type=='stream')
        print(console)
        result=json.loads(next(line for line in console.splitlines() if line.startswith('{"porcelain"')))
        for name, values in web_reference.items():
            np.testing.assert_allclose(result[name],values,rtol=0,atol=1e-7)
        if '--preview' in sys.argv:
            from PIL import Image
            proof=Image.open(work/'proof.png')
            proof.save(root/'scripts'/f'cooling-proof-{lang}.png')
            proof.convert('L').save(root/'scripts'/f'cooling-proof-{lang}-gray.png')
            import shutil
            if shutil.which('pdffonts'):
                subprocess.run(['pdffonts',str(work/'proof.pdf')],check=True)
            if shutil.which('pdfinfo'):
                info=subprocess.check_output(['pdfinfo',str(work/'proof.pdf')])
                print([s for s in info.splitlines() if b'Page size:' in s])
        print('Kernel validated:',lang,len(notebook.cells)-1,'cells. Web vs kernel absolute tolerance 1e-7.')
