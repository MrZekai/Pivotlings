"""Compare the APK audio against a fresh score render without modifying the project assets."""
import hashlib
from pathlib import Path
import runpy
import subprocess
import sys
import tempfile
from zipfile import ZipFile

root = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(root / 'tools'))
import score

apk = Path(sys.argv[1]) if len(sys.argv)>1 else root / 'app/build/outputs/apk/debug/app-debug.apk'

def decoded(path):
    return subprocess.check_output(['ffmpeg', '-v', 'error', '-i', str(path),
                                    '-vn', '-acodec', 'pcm_s16le', '-f', 's16le', '-'])

with tempfile.TemporaryDirectory(prefix='pivotlings-') as work, ZipFile(apk) as package:
    base = Path(work)
    score.OUT = base / 'radio'
    score.OUT.mkdir()
    def compare(name):
        shipped = base / ('shipped-' + name.split('/')[-1])
        shipped.write_bytes(package.read('assets/' + name))
        pcm = decoded(shipped)
        if decoded(base / name) != pcm:
            raise RuntimeError('PCM mismatch for ' + name + '. Check synthesis and codec versions.')
        print('Matched', name, hashlib.sha256(pcm).hexdigest(), flush=True)
    for i in range(len(score.cues)):
        score.render(i)
        compare(f'radio/{i+1:02}.ogg')
    runpy.run_path(str(root / 'tools/encore.py'))
    compare('encore.m4a')
