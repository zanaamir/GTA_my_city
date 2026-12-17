import json, os, subprocess, sys, time
from concurrent.futures import ThreadPoolExecutor
L = json.load(open('/home/claude/localities.json'))
OUTD = '/home/claude/site/c'
only = sys.argv[1:]
import csv, re, collections
_n2 = lambda t: re.sub(r'[\s\-–־\'"׳״()יו]', '', t)
AC = collections.Counter(_n2(r[0].rsplit(',', 1)[1]) for r in csv.reader(open('/home/claude/data/addr/with_wgs.csv', encoding='utf8')) if len(r) >= 5 and ',' in r[0])
def size(f):
    p = max(f['pop'] or 0, AC.get(_n2(f['n']), 0) * 25)
    return (2000, 1500) if p > 50000 else (1500, 1200) if p > 10000 else (900, 750)
def run(f):
    out = f"{OUTD}/{f['id']}.json"
    if os.path.exists(out) and not only: return f['id'], 'skip'
    hw, hh = size(f)
    for k in range(3):
        env = dict(os.environ, CITY='gen', LAT=str(f['lat']), LON=str(f['lon']), HW=str(hw), HH=str(hh), NAME=f['n'], OUT=out)
        t = time.time(); r = subprocess.run([sys.executable, '/home/claude/tools/process.py'], env=env, capture_output=True, text=True, cwd='/home/claude/tools')
        if r.returncode: return f['id'], 'ERR ' + r.stderr[-300:]
        st = [l for l in r.stdout.splitlines() if l.startswith('roads')]
        nb = int(st[0].split('bld ')[1].split()[0]) if st else 0
        if nb > 4200 and k < 2: hw *= .8; hh *= .8; continue
        return f['id'], f"{f['n']} {round(time.time()-t,1)}s {st[0] if st else ''}"
with ThreadPoolExecutor(2) as ex:
    todo = [f for f in L if not only or str(f['id']) in only or f['n'] in only]
    for i, res in enumerate(ex.map(run, todo)):
        if res[1] != 'skip': print(i, res, flush=True)
