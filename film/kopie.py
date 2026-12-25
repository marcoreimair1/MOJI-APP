"""Kopie der App fuer die Aufnahme: ohne Cloud und mit erfundener Firma. Nichts davon beruehrt echte Daten."""
import os, re, shutil
Z = 'arbeit/app'; shutil.rmtree(Z, ignore_errors=True); os.makedirs(Z)
shutil.copytree('../bibliothek', Z+'/bibliothek')
for n in os.listdir('..'):
    if re.search(r'\.(webp|png|woff2|webmanifest)$', n): shutil.copy('../'+n, Z)
t = open('../index.html', encoding='utf8').read()
t, a = re.subn(r"(\n  url: )'https://[^']*'", r"\1''", t, count=1)
t, b = re.subn(r"(\n  key: )'sb_publishable_[^']*'", r"\1''", t, count=1)
t, c = re.subn(r"const EMPLOYER = '[^']*'", "const EMPLOYER = 'Café Mochi GmbH'", t)
t = re.sub(r'(<small id="me-sub">)[^<]*', r'\1Café Mochi GmbH', t)
assert (a, b, c) == (1, 1, 1), 'CLOUD oder EMPLOYER stehen nicht mehr dort, wo sie standen'
open(Z+'/index.html', 'w', encoding='utf8').write(t)
