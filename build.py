"""Build self-contained HTML editions using the same game core and world graph.
Python 3.9+ standard library only. Players need only a browser.
"""
from pathlib import Path
import json, copy, argparse
root=Path(__file__).resolve().parent
order=json.loads((root/'module-order.json').read_text(encoding='utf-8'))
world=json.loads((root/'world.json').read_text(encoding='utf-8'))

def make_pack(code):
    p=json.loads((root/f'{code}.json').read_text(encoding='utf-8'))
    if p['format']!='wordwood-language-provider/1' or p['code']!=code:
        raise ValueError(f'Invalid provider {code}')
    text=p.pop('campaignText');p['levels']=[]
    for level in world['levels']:
        t=text[level['id']];rlist=[]
        for room in level['rooms']:
            r=copy.deepcopy(room);r.update(copy.deepcopy(t['rooms'][r['id']]))
            r['loot']=[r.pop('lootIcon'),*r.pop('lootNames')];rlist.append(r)
        p['levels'].append({**copy.deepcopy(level),**{k:t[k] for k in ('title','desc','bridge')},'rooms':rlist})
    text=p['mini'].pop('episodesText');p['mini']['episodes']={};p['mini']['aliases']=world['mini']['aliases']
    for i,e in world['mini']['episodes'].items():
        t=text[i];rooms=[]
        if len(t['rooms'])!=len(e['rooms']):raise ValueError(f'Wrong mini room count {i}')
        for r,q in zip(e['rooms'],t['rooms']):
            rooms.append({**copy.deepcopy(r),'name':q['name'],'desc':q['desc'],'actions':[{**copy.deepcopy(a),**q['actions'][a['id']]} for a in r['actions']]})
        p['mini']['episodes'][i]={'title':t['title'],'rooms':rooms}
    ids=[c['id'] for c in p['core']['cards']]
    if len(set(ids))!=len(ids) or any(c['language']!=code for c in p['core']['cards']):raise ValueError('Duplicate IDs or wrong language in course')
    for e in p['core']['exercises']:
        if e['kind']=='gap' and e['prompt'].count('___')!=len(e['answer'].split()):raise ValueError(f'Gap mismatch {e["id"]}')
    return p

if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__);parser.add_argument('--language',choices=['en','fr','es','it','tr','all'],default='all');parser.add_argument('--output',type=Path,default=root/'dist');args=parser.parse_args();args.output.mkdir(exist_ok=True,parents=True)
    for code,name,title in [('en','Wordwood-6.0-English.html','Wordwood 6.0 – Universal Language Engine'),('fr','Wordwood-6.0-French.html','La Forêt des Mots 6.0 – Moteur de langues'),('es','Wordwood-6.0-Spanish.html','Bosque de Palabras 6.0'),('it','Wordwood-6.0-Italian.html','Foresta delle Parole 6.0'),('tr','Wordwood-6.0-Turkish.html','Kelime Ormanı 6.0')]:
        if args.language not in (code,'all'):continue
        p=make_pack(code)
        shell=(root/'shell.html').read_text(encoding='utf-8').replace('{{TITLE}}',title).replace('{{LANG}}',code)
        data=json.dumps(p,ensure_ascii=False,separators=(',',':')).replace('</','<\\/')
        output=shell+'\n<!-- SPDX-License-Identifier: GPL-3.0-only | Corresponding source: https://github.com/jamitzky/wordwood | License: https://www.gnu.org/licenses/gpl-3.0.html -->\n'+'<script id="ww-language-pack">const PACK='+data+';</script>\n'
        for module in order:output+='<script id="ww-'+module+'">\n'+(root/'modules'/f'{module}.js').read_text(encoding='utf-8')+'\n</script>\n'
        output+='</html>'
        (args.output/name).write_text(output,encoding='utf-8');print(args.output/name)
