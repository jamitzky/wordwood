"""Verify the single-file distribution contract using only the standard library."""
from html.parser import HTMLParser
from pathlib import Path
import json, re
ROOT=Path(__file__).resolve().parents[1]
DIST=ROOT/'dist'
manifest=json.loads((ROOT/'editions.json').read_text(encoding='utf-8'))
files={e['file'] for e in manifest['editions']}
assert len(files)==len(manifest['editions'])
assert {x.name for x in DIST.iterdir() if x.is_file()}==files, 'Build must emit exactly one HTML per edition in a clean dist'
class Audit(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=False)
        self.styles=[]
        self.in_style=False
        self.scripts=[]
    def handle_starttag(self,tag,attrs):
        a=dict(attrs)
        if tag=='script':
            self.scripts.append(a.get('id'))
            assert not a.get('src'), 'External script'
            assert a.get('type')!='module', 'Runtime module loading is not allowed'
        if tag=='style': self.in_style=True
        if tag in ('link','iframe','object','embed','img','audio','video','source','track','use','image'):
            for key in ('href','xlink:href','src','srcset','data','poster'):
                if a.get(key):
                    assert a[key].startswith(('data:','#')), f'External asset {tag}:{key}={a[key]}'
        assert tag!='base', 'Base URLs can break file://'
    def handle_endtag(self,tag):
        if tag=='style': self.in_style=False
    def handle_data(self,data):
        if self.in_style:self.styles.append(data)
for e in manifest['editions']:
    source=(DIST/e['file']).read_text(encoding='utf-8')
    assert 'SPDX-License-Identifier: GPL-3.0-only' in source
    audit=Audit();audit.feed(source)
    styles='\n'.join(audit.styles)
    assert not re.search(r'@import\b',styles,re.I), 'CSS import'
    for m in re.finditer(r'url\(\s*[\'"]?([^\'")]+)',styles,re.I):
        assert m.group(1).startswith(('data:','#')), 'External CSS asset'
    expected={'ww-plugin-'+p for p in e['plugins']}
    assert {s for s in audit.scripts if s and s.startswith('ww-plugin-') and s!='ww-plugin-host'}==expected
    assert audit.scripts.index('ww-bootstrap')>audit.scripts.index('ww-plugin-host')
    print('SINGLE FILE',e['code'],len(source.encode('utf-8')),sorted(expected))
