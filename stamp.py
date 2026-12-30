"""Adds ?v=<content hash> to script and style links, so browsers fetch changed files at once."""
import glob, hashlib, os, re
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'site'))
def stamp(m):
    attr, path = m.group(1), m.group(2)
    with open(path.lstrip('/'), 'rb') as f:
        return '%s="%s?v=%s"' % (attr, path, hashlib.sha256(f.read()).hexdigest()[:10])
n = 0
for page in glob.glob('*.html'):
    s = open(page, encoding='utf-8', newline='').read()
    new, k = re.subn(r'\b(src|href)="(/?(?:js|css)/[\w.-]+\.(?:js|css))(?:\?v=\w+)?"', stamp, s)
    n += k
    open(page, 'w', encoding='utf-8', newline='').write(new)
print('stamped', n, 'links')
