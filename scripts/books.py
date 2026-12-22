"""Extract private study data from the five supplied LingLing Mandarin editions."""
import collections, json, re, sys
from pathlib import Path
import pdfplumber
from pdfminer.pdftypes import resolve1
from pdfminer.cmapdb import FileUnicodeMap, CMapParser
from io import BytesIO

base = Path(__file__).resolve().parents[1]
cache = base.parent / 'tmp' / 'pdfs'
cache.mkdir(parents=True, exist_ok=True)
out = base / 'study-data'
out.mkdir(exist_ok=True)
books = sorted((base.parent / 'resources').glob('HSK-*.pdf'))
ranges = [(25,113),(11,153),(11,196),(11,199),(11,211)]
assert len(books)==len(ranges)
def family(name):
    name = str(name).split('+')[-1].strip("'")
    if name.startswith('NotoSansCJKsc'): return 'Noto'
    if name.startswith('Hanzi-Pinyin'): return 'Han'
    return name

def scan():
    codes = collections.defaultdict(dict)
    pages = []
    for level,(filename,(first,last)) in enumerate(zip(books,ranges),1):
        fonts=set()
        with pdfplumber.open(filename) as pdf:
            for p in pdf.pages:
                if p.page_number < first: continue
                for font in resolve1(p.page_obj.resources.get('Font',{})).values():
                    f = resolve1(font)
                    name = str(f.get('BaseFont'))
                    if name in fonts or 'ToUnicode' not in f: continue
                    fonts.add(name)
                    mp=FileUnicodeMap()
                    CMapParser(mp, BytesIO(resolve1(f['ToUnicode']).get_data())).run()
                    codes[family(name)].update(mp.cid2unichr)
                if p.page_number>last: continue
                chars=[(round(c['x0'],2),round(p.height-c['matrix'][5],2),round(c['size'],1),family(c['fontname']),c['text']) for c in p.chars]
                rects=[tuple(round(r[k],1) for k in ('x0','x1','top','bottom')) for r in p.rects]
                pages.append([level,p.page_number,chars,rects])
                p.close()
        print('Scanned', level,flush=True)
    (cache / 'rows.json').write_text(json.dumps([pages,codes],ensure_ascii=False),encoding='utf8')

if not (cache/'rows.json').exists() or '--refresh' in sys.argv: scan()
pages,codes=json.loads((cache/'rows.json').read_text(encoding='utf8'))
codes['Noto'].update({'26178':'爸','30182':'第'})
missing = {}
for level,pn,chars,rects in pages:
    for c in chars:
        if c[-1].startswith('(cid:'):
            key=c[-1][5:-1]
            value=codes.get(c[3],{}).get(key)
            if not value:
                missing.setdefault((c[3],key),(level,pn,c[0],c[1]))
            c[-1]=value or '□'
print('Missing:',len(missing),list(missing.items())[:54])

def lines(chars):
    buckets = []
    for c in sorted(chars, key=lambda c:c[1]):
        if not buckets or c[1] > buckets[-1][0][1]+4: buckets.append([])
        buckets[-1].append(c)
    for row in buckets:
        yield sorted(row,key=lambda c:c[0])

def join(chars):
    s=' '.join(''.join(c[-1] for c in row).strip() for row in lines(chars))
    s=re.sub(r'\b(o|sta|cli|pu|stu|foodstu)[!"](?=\W|$)',r'\1ff',s,flags=re.I)
    s=re.sub(r'\b(gi|le|li|shi|so|dra|aircra|handicra|cra)[!"](?=\W|$)',r'\1ft',s,flags=re.I)
    s=re.sub(r'\b(a|so)[!"](?=e[nr])',r'\1ft',s,flags=re.I)
    s=re.sub(r'\bo[!"]en\b','often',s)
    s=re.sub(r'\b(gi|fi|lo|so|powerli|dra)[!"](?=\w)',r'\1ft',s,flags=re.I)
    s=re.sub(r'(?<=[a-zA-Z])[!"](?=[a-z])','ff',s)
    return ' '.join(s.split()).replace('ɡ','g').replace('ɑ','a').replace('\x02','')

data = [[] for _ in books]
for level,pn,chars,rects in pages:
    r=sorted(rects,key=lambda rect:(rect[2],rect[0]))
    groups=[sorted(r[i:i+4]) for i in range(0,len(r),4)]
    for i,cols in enumerate(groups):
        top,bottom=cols[0][2:]
        header=[c for c in chars if top<c[1]<=bottom+1]
        info=[join([c for c in header if col[0]-1<=c[0]<col[1]-1]) for col in cols]
        n,h,py,meaning=info
        assert re.fullmatch(r'\d+[ab]?',n), (level,pn,info)
        nxt=groups[i+1][0][2] if i+1<len(groups) else 591
        body=[c for c in chars if bottom+1<c[1]<=nxt and c[2]>=9.5 and c[0]>51 and not c[3].endswith('-It')]
        ex=[]
        for row in lines(body):
            zh = max(c[2] for c in row)>=13
            text=join(row)
            if zh:
                text=text.replace(' ','').replace(',','，')
                if not ex or ex[-1][1]: ex.append(['',''])
                ex[-1][0]+=text
            elif ex: ex[-1][1]=(ex[-1][1]+' '+text).strip()
        h=h.replace(' ','')
        obj=dict(id=f'{level}-{n}',level=level,n=n,word=h,py=py,meaning=meaning,examples=ex,page=pn-(11 if level==1 else 9))
        data[level-1].append(obj)
for lv,words in enumerate(data,1):
    ids=collections.Counter(w['n'] for w in words)
    assert len(ids)==len(words)==[501,766,962,1005,1066][lv-1]
    print(lv,len(words),'entries',sum(len(w['examples']) for w in words),'examples')
    issues=[w for w in words if not all(w.values()) or any(not a or not b for a,b in w['examples'])]
    print('issues',len(issues), issues[:3])
    failures=[(w['n'],w['word'],s) for w in words for s,_ in w['examples'] if w['word'] not in s and '(' not in w['word']]
    print('word not in example',len(failures),failures[:8])
    assert not issues and not missing
    (out/f'hsk{lv}.json').write_text(json.dumps(words,ensure_ascii=False,separators=(',',':')),encoding='utf8')
