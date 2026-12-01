"""Conservative candidate inventory. No deletions, writes or network access."""
from pathlib import Path
from collections import Counter
import subprocess, re
files = [Path(p) for p in subprocess.check_output(['git','ls-files','-z']).decode().split('\0') if p]
text_suffixes = {'.html','.md','.markdown','.yml','.yaml','.js','.cjs','.mjs','.css','.scss','.json','.rb','.py','.sh','.sql','.svg','.xml','.txt','.webmanifest'}
sources = {}
for p in files:
    if p.suffix.lower() in text_suffixes and p.is_file():
        try:
            sources[p] = p.read_text(encoding='utf-8')
        except UnicodeDecodeError:
            pass
counts = Counter(p.parts[0] if len(p.parts)>1 else '(root)' for p in files)
print('TRACKED FILES:',len(files))
for name,count in sorted(counts.items()):
    print('GROUP',name,count)
print('WORKFLOWS:', ', '.join(str(p) for p in files if str(p).startswith('.github/workflows/')))
print('ROOT FILES:', ', '.join(str(p) for p in files if len(p.parts)==1))
print('PUBLIC CSS / JS FILES:')
for p in files:
    if str(p).startswith('assets/') and p.suffix in {'.css','.js','.mjs'}:
        hits = [str(q) for q,s in sources.items() if q != p and (str(p) in s or p.name in s)]
        print('CODE',p,'references',len(hits),', '.join(hits[:6]))
print('IMAGE CANDIDATES (NOT deletion approval):')
groups = Counter()
for p in files:
    if not str(p).startswith('assets/') or p.suffix.lower() not in {'.png','.jpg','.jpeg','.webp','.svg','.gif','.avif'}:
        continue
    if not any(p.name in s or str(p) in s for q,s in sources.items() if q != p):
        groups[str(p.parent)] += 1
        print('NO_LITERAL_REFERENCE',p)
print('CANDIDATE GROUP COUNTS:',dict(groups))
print('DYNAMIC REFERENCES (template/JS/CSS only, capped at 80):')
n = 0
for p,s in sources.items():
    if p.suffix not in {'.html','.js','.css'} or str(p).startswith(('_posts/','_literature/','_lit_versions/')):
        continue
    for line in s.splitlines():
        if re.search(r'assets/[^" ]{0,40}(?:\{\{|[$]\{|[\'"]\s*\+|[\'"]\s*\|\s*append)',line):
            if n < 80: print('DYNAMIC',p,line.strip()[:240])
            n += 1
print('DYNAMIC MATCHES:',n)
print('Zero literal references do not prove an asset unused; preserve dynamic families, published URLs and recovery files pending verification.')
