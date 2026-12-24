"""
Cuts the site's fonts down to the characters the site uses. Run it after adding text with new
Chinese characters (npm run build says so when it is needed):

  pip install fonttools brotli
  python3 scripts/fonts.py

Sources, both under the SIL Open Font License 1.1 (texts beside the results in src/assets/fonts/):
Noto Sans TC and Inter, from github.com/google/fonts. They are downloaded once into ~/.cache.
"""
import glob
import os
import sys
import urllib.request

from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
OUT = os.path.join(ROOT, 'src/assets/fonts')
CACHE = os.path.expanduser('~/.cache/kswang-lab-fonts')
URL = 'https://raw.githubusercontent.com/google/fonts/main/ofl/'
SOURCE = {
    'NotoSansTC': 'notosanstc/NotoSansTC%5Bwght%5D.ttf',
    'Inter': 'inter/Inter%5Bopsz%2Cwght%5D.ttf',
}


def source(name):
    path = os.path.join(CACHE, name + '.ttf')
    if not os.path.exists(path):
        os.makedirs(CACHE, exist_ok=True)
        urllib.request.urlretrieve(URL + SOURCE[name], path)
    return path


def used():
    """Every character in the site's own files. Mirrored in scripts/build.mjs."""
    files = [f for ext in ('ts', 'tsx') for f in glob.glob(f'{ROOT}/src/**/*.{ext}', recursive=True)]
    text = ''.join(open(f, encoding='utf8').read() for f in files + [f'{ROOT}/scripts/pages.mjs'])
    return {ord(c) for c in text}


def cut(name, chars, limits, features):
    font = TTFont(source(name))
    have = set(font.getBestCmap())
    opts = subset.Options()
    opts.flavor, opts.layout_features, opts.notdef_outline = 'woff2', features, True
    opts.name_IDs = ['*']  # keeps the copyright and licence notes inside the file
    s = subset.Subsetter(opts)
    s.populate(unicodes=chars & have)
    s.subset(font)
    font = instancer.instantiateVariableFont(font, limits)
    path = f'{OUT}/{name}.woff2'
    subset.save_font(font, path, opts)
    print(f'{name}.woff2  {len(chars & have)} characters, {os.path.getsize(path) // 1024} KB')
    return have


chars = used()
latin = set(range(0x20, 0x7F)) | {c for c in chars if c < 0x2E80}
os.makedirs(OUT, exist_ok=True)
in_inter = cut('Inter', latin, {'wght': (400, 700)}, ['kern', 'liga', 'calt', 'tnum', 'ccmp', 'locl', 'mark', 'mkmk', 'sups', 'subs'])
cjk = {c for c in chars if c >= 0x2E80} | set(map(ord, '—…·‧–‘’“”'))
in_noto = cut('NotoSansTC', cjk | (latin - in_inter), {'wght': (400, 700)}, ['kern', 'ccmp', 'locl', 'halt', 'chws'])
missing = sorted(c for c in chars if c > 0x20 and c not in in_inter and c not in in_noto)
print('Left to the visitor\'s own fonts:', ' '.join(f'{chr(c)} U+{c:04X}' for c in missing) or 'none')
# What the build checks new text against
with open(f'{OUT}/characters.txt', 'w', encoding='utf8') as f:
    f.write(''.join(map(chr, sorted(c for c in chars if c >= 0x2E80))) + '\n')
