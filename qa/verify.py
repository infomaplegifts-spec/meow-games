"""Independent checks on the decompressed events, gravity, table and probabilities."""
import zstandard as zstd, json, csv, io, math, collections
from itertools import zip_longest
from pathlib import Path
p=Path('math')
m,=json.loads((p/'index.json').read_text())['modes']
assert m['name']=='base' and m['cost']==1
cfg=json.loads(Path('game/config.js').read_text().split('=',1)[1].strip().rstrip(';'))
weights=collections.Counter()
bonus=board_count=multi=0
starts=set()
ranges={0:(0,20000,0,2),3:(30,2000000,6,3),4:(30,4000000,9,5),5:(30,6000000,12,8)}
by_tier={k:collections.Counter() for k in ranges}
guaranteed=0
def band(v,k):
    if not v:return 'zero'
    if k and v==ranges[k][1]:return 'peak'+str(k)
    if not k:
        if v==100:return 'even'
        return ['partial','low','regular','mid','large','high'][sum(v>=L for L in (100,200,500,1000,4000))]
    return ['trip','tour','line','night','gold','silver','lunar'][sum(v>=L for L in (500,2000,10000,50000,200000,1000000))]
featured=json.loads(Path('qa/examples.json').read_text())
assert set(featured)==set(cfg['examples'])
def detect(board):
    # Connected components by successive union of orthogonal neighbours
    sets=[{i} for i in range(20)]
    for i,s in enumerate(board):
        for j in (i-5,i-1 if i%5 else -1):
            if j>=0 and s==board[j] and s!=8:
                joint=sets[i]|sets[j]
                for k in joint: sets[k]=joint
    return {tuple(sorted(c)) for c in sets if len(c)>=4}
with open(p/m['weights']) as f, open(p/m['events'],'rb') as g:
    lines=io.TextIOWrapper(zstd.ZstdDecompressor().stream_reader(g))
    for row,(lookup,raw) in enumerate(zip_longest(csv.reader(f),lines),1):
        i,w,v=map(int,lookup)
        b=json.loads(raw)
        assert i==b['id']==row and v==b['payoutMultiplier'] and v%10==0
        assert 0<w<cfg['maxWeight']<2**32
        if i in cfg['examples'].values(): assert b in featured.values()
        total=0
        frames=b['events'][:-1]
        prev=None
        tier=frames[0]['board'].count(8)
        tier=tier if tier>=3 else 0
        lo,hi,extra,start=ranges[tier]
        assert lo<=v<=hi and cfg['tiers'][str(tier)]==dict(spins=extra,limit=hi,start=start)
        by_tier[tier][v]+=w
        key=band(v,tier)
        assert w==cfg['weights'][key]+(i<=cfg['cutoff'].get(key,0))+(cfg['adjust']['add'] if i==cfg['adjust']['id'] else 0)
        base=0
        starts.add(bytes(frames[0]['board']))
        bonus+=w*bool(extra)
        multi+=w*any(e['cascade']>0 for e in frames)
        for n,e in enumerate(frames):
            board_count+=1
            assert e['index']==n and e['type']=='station' and e['extra']==extra
            a=e['board']; tr=e['track']; s=e['stop']
            assert len(a)==20 and set(a)<=set(range(9)) and 0<=tr<4
            limit=hi if s else 20000
            assert 0<=s<=extra and total<limit and e['tier']==tier
            moons=[j%5 for j,x in enumerate(a) if x==8]
            assert len(set(moons))==len(moons)==(0 if s else frames[0]['board'].count(8))
            ticket=e['ticket']
            assert ticket in ([1,2,3,5,10,15,25,40,50,75,100,200,300] if s else [1])
            if not prev or not prev['wins'] or (prev['stop']==0 and total==20000):
                assert s==(0 if not prev else prev['stop']+1) and e['cascade']==0
            else:
                assert ticket==prev['ticket'] and s==prev['stop'] and tr==(prev['track']+1)%4 and e['cascade']==prev['cascade']+1
                gone={i for win in prev['wins'] for i in win['cells']}
                for c in range(5):
                    kept=[prev['board'][k] for k in range(c,20,5) if k not in gone]
                    if kept: assert a[c::5][-len(kept):]==kept
            assert e['boost']==min(10,(start if s else 2)+e['cascade'])
            groups=detect(a)
            assert len(groups)==len(e['wins'])
            delta=0
            for win in e['wins']:
                cells=win['cells']; groups.remove(tuple(sorted(cells)))
                t=a[cells[0]]; assert t==win['symbol']
                mul=e['boost'] if any(k//5==tr for k in cells) else 1
                mul*=ticket
                idx=min(4,len(cells)-4) if len(cells)<10 else 5
                assert win['mult']==mul and win['amount']==cfg['table'][t][idx]*mul
                delta+=win['amount']
            floor=max(0,30-total+base) if s and s==extra and not delta else 0
            guaranteed+=int(floor>0)
            assert e['guarantee']==floor and e['amount']==min(delta+floor,limit-total)
            if not s:base=total+e['amount']
            total+=e['amount']; assert e['total']==total
            prev=e
        assert total-base>=lo
        assert total==hi or (prev['stop']==extra and not prev['wins'])
        assert total==v and b['events'][-1]==dict(type='finalWin',amount=v,index=len(frames))
        weights[v]+=w
assert row==cfg['count']==200000 and max(weights)==6000000 and cfg['cap']==20000
tw=sum(weights.values())
assert tw==10**12 and guaranteed>0
for k,f in by_tier.items(): assert (min(f),max(f))==ranges[k][:2]
assert 10*sum(v*w for v,w in weights.items())==963*tw
data=dict(books=row,frames=board_count,unique_first_boards=len(starts),weight=tw,rtp=0.963,
    nonzero=1-weights[0]/tw,above_play=sum(w for v,w in weights.items() if v>100)/tw,
    moon=bonus/tw,cascades=multi/tw,sd=math.sqrt(sum(w*(v/100-.963)**2 for v,w in weights.items())/tw),
    max_x=max(weights)/100,max_probability=weights[6000000]/tw,distinct_amounts=len(weights))
data['tiers']={k:dict(min_x=min(f)/100,max_x=max(f)/100,probability=sum(f.values())/tw,cap_probability=f[max(f)]/tw,rtp_share=sum(v*w for v,w in f.items())/tw/100) for k,f in by_tier.items()}
assert data['unique_first_boards']==row
for key,val in [('above',data['above_play']),('nonzero',data['nonzero']),('bonus',data['moon']),('top',data['max_probability'])]+[('tier'+str(k),data['tiers'][k]['probability']) for k in (3,4,5)]:
    assert abs(cfg['rates'][key]-val)<1e-14
Path('qa/stats.json').write_text(json.dumps(data,indent=2))
with open('qa/distribution.csv','w') as f:
    out=csv.writer(f);out.writerow(['multiplier','weight','probability'])
    for v,w in sorted(weights.items()):out.writerow([v/100,w,w/tw])
print(data)
