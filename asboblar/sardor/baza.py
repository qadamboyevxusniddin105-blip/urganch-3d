# MakeHuman bazasini (.pack) o'qish: tana, shakl o'zgartirgichlar, kiyimni tanaga moslash
import gzip,json,struct,sys
import numpy as np
A=sys.argv[1].rstrip('/')+'/'      # MakeHuman fayllari papkasi
def pack(f):
    b=gzip.decompress(open(A+f,'rb').read()); assert b[:4]==b'MHP1'
    n=struct.unpack('<I',b[4:8])[0]; h=json.loads(b[8:8+n]); o=8+n
    return h,b,o
DT={'Uint32Array':np.uint32,'Uint16Array':np.uint16,'Uint8Array':np.uint8,'Float32Array':np.float32}
def arrs(f):
    h,b,o=pack(f); return h['meta'],{a['name']:np.frombuffer(b,DT[a['type']],a['length'],o+a['offset']) for a in h['arrays']}
BM,B=arrs('base.pack');TM,T=arrs('targets.pack')
def target(n):
    s,c,k=TM['targets'][n];q=slice(s,s+c);d=[np.cumsum((T[a+'lo'][q].astype(np.int32)|(T[a+'hi'][q].astype(np.int32)<<8)).astype(np.uint16),dtype=np.uint16).astype(np.int16)*k for a in 'xyz']
    return np.cumsum(T['idx'][q],dtype=np.uint16).astype(int),np.stack(d,1)
def body(W):
    v=B['positions'].reshape(-1,3).astype(float).copy()
    for n,w in W.items():
        for m in ([n] if '#' not in n else [n.replace('#','l'),n.replace('#','r')]):
            i,d=target(m);np.add.at(v,i,d*w)
    return v
def fit(name,v):
    m,a=arrs('proxies/'+name+'.pack');s=np.array([abs(v[e[0]][k]-v[e[1]][k])/e[2] if e else 1. for k,e in enumerate(m['scale'] or [None]*3)])
    r=a['refs'].reshape(-1,3).astype(int);w=a['weights'].reshape(-1,3);p=(v[r]*w[...,None]).sum(1)+a['offsets'].reshape(-1,3)*s
    return m,a,p,r,w
def tris(sizes,fv,fu):
    # to'rtburchak va uchburchaklar → uchburchaklar (burchak indekslari)
    o=0;t=[]
    for s in map(int,sizes):
        for k in range(1,s-1): t.append((o,o+k,o+k+1))
        o+=s
    t=np.array(t);return fv[t].astype(int),fu[t].astype(int)
def joints(v): return {k:v[np.array(i)].mean(0) for k,i in BM['joints'].items()}
