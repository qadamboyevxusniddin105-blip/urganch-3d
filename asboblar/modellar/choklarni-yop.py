# Kuzov panellari orasidagi ingichka tirqishlarni (eshik choki va hokazo) yopadi: ikki cheti o'rta chiziqqa keltirilib yelimlanadi.
# O'rta chiziqlar choklar.json ga yoziladi: ularni model-yengil.mjs qora chiziq qilib yuzaga chizadi (MODEL.chok).
#   python3 -I choklarni-yop.py <glTF papkasi> <chiqish papkasi> <material nomi> [tirqish eni, m]
import json,sys
import numpy as np
IN,OUT,MAT=sys.argv[1:4];EN=float(sys.argv[4]) if len(sys.argv)>4 else .0085
g=json.load(open(IN+'/scene.gltf'));B=bytearray(open(IN+'/scene.bin','rb').read());par={c:i for i,n in enumerate(g['nodes']) for c in n.get('children',[])};T={5121:'u1',5123:'<u2',5125:'<u4',5126:'<f4'};NC={'SCALAR':1,'VEC2':2,'VEC3':3}
def M(n):
    if 'matrix' in n: return np.array(n['matrix']).reshape(4,4).T
    m=np.eye(4);x,y,z,w=n.get('rotation',[0,0,0,1]);R=np.array([[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],[2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],[2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)]]);m[:3,:3]=R*np.array(n.get('scale',[1,1,1]));m[:3,3]=n.get('translation',[0,0,0]);return m
world=lambda i:(world(par[i]) if i in par else np.eye(4))@M(g['nodes'][i])
def acc(i):
    a=g['accessors'][i];v=g['bufferViews'][a['bufferView']];k=NC[a['type']];d=np.dtype(T[a['componentType']]);s=v.get('byteStride') or d.itemsize*k;o=v.get('byteOffset',0)+a.get('byteOffset',0)
    return np.lib.stride_tricks.as_strided(np.frombuffer(bytes(B),d,(a['count']-1)*s//d.itemsize+k,o),(a['count'],k),(s,d.itemsize)).copy()
def yaqin(P,r):      # r katakli to'r: har nuqtaga yaqinlari
    c={};K=np.floor(P/r).astype(int)
    for i,k in enumerate(map(tuple,K)): c.setdefault(k,[]).append(i)
    return lambda q:[i for d in np.ndindex(3,3,3) for i in c.get(tuple(np.floor(q/r).astype(int)+np.array(d)-1),())]
def chet(t):
    e=np.concatenate([t[:,[0,1]],t[:,[1,2]],t[:,[2,0]]]);s=np.sort(e,1);_,i,n=np.unique(s,axis=0,return_index=True,return_counts=True);return e[i[n==1]]
def add(a,ctype,typ):
    b=np.ascontiguousarray(a).tobytes();B.extend(b'\0'*(-len(B)%4));g['bufferViews'].append({'buffer':0,'byteOffset':len(B),'byteLength':len(b)});B.extend(b);x={'bufferView':len(g['bufferViews'])-1,'componentType':ctype,'count':len(a),'type':typ}
    if typ=='VEC3' and ctype==5126: x['min']=a.min(0).tolist();x['max']=a.max(0).tolist()
    g['accessors'].append(x);return len(g['accessors'])-1
chiz=[]
for nd,n in enumerate(g['nodes']):
    if 'mesh' not in n: continue
    for p in g['meshes'][n['mesh']]['primitives']:
        if g['materials'][p['material']]['name']!=MAT: continue
        m=world(nd);P0=acc(p['attributes']['POSITION']).astype(float)@m[:3,:3].T+m[:3,3];N0=acc(p['attributes']['NORMAL']).astype(float)@np.linalg.inv(m[:3,:3]);t=acc(p['indices']).reshape(-1,3).astype(int)
        _,f,inv=np.unique(np.round(P0,5),axis=0,return_index=True,return_inverse=True);P=P0[f];N=np.zeros_like(P);np.add.at(N,inv.reshape(-1),N0);t=inv.reshape(-1)[t];t=t[(t[:,0]!=t[:,1])&(t[:,1]!=t[:,2])&(t[:,2]!=t[:,0])]
        ce=chet(t)
        if len(t)<2000 or not len(ce): continue
        # 1) chetdagi uzun qirralar 3,5 mm bo'laklarga bo'linadi
        bor={tuple(sorted(e)):1 for e in ce.tolist()};P=list(P);N=list(N);nt=[]
        for a in t.tolist():
            q=[]
            for i in range(3):
                x,y=a[i],a[(i+1)%3];q.append([x])
                if tuple(sorted((x,y))) in bor:
                    k=int(np.ceil(np.linalg.norm(P[x]-P[y])/.0035))
                    for j in range(1,k): P.append(P[x]+(P[y]-P[x])*j/k);N.append(N[x]+(N[y]-N[x])*j/k);q[-1].append(len(P)-1)
            if sum(map(len,q))==3: nt.append(a);continue
            i=max(range(3),key=lambda i:len(q[i]));r=q[i]+q[(i+1)%3]+q[(i+2)%3];b=q[(i+2)%3][0]      # yelpig'ich: eng ko'p bo'lingan qirraning qarshisidagi uchdan
            j=r.index(b);r=r[j:]+r[:j]
            for k in range(1,len(r)-1): nt.append([r[0],r[k],r[k+1]])
        P=np.array(P);N=np.array(N);t=np.array(nt);ce=chet(t);U=np.unique(ce);nb={}
        for a,b in ce.tolist(): nb.setdefault(a,[]).append(b);nb.setdefault(b,[]).append(a)
        near=yaqin(P[U],EN);juft={}
        for i in U.tolist():      # qarshi tomondagi eng yaqin nuqta: chet bo'ylab 12 qadamdan uzoqda
            s={i};fr=[i]
            for _ in range(12): fr=[b for a in fr for b in nb[a] if b not in s];s.update(fr)
            c=[U[j] for j in near(P[i]) if U[j] not in s]
            if c:
                d=np.linalg.norm(P[c]-P[i],axis=1);k=int(d.argmin())
                if d[k]<EN: juft[i]=int(c[k])
        # 2) o'rta chiziqqa ko'chirib, 6 mm radiusda bitta nuqtaga yig'iladi
        J=np.array(sorted(juft));mid=(P[J]+P[[juft[i] for i in J]])/2;near=yaqin(mid,.006);rep=np.arange(len(P));done=np.zeros(len(J),bool);C=[]
        for a in range(len(J)):
            if done[a]: continue
            c=[b for b in near(mid[a]) if not done[b] and np.linalg.norm(mid[b]-mid[a])<.006];done[c]=True;rep[J[c]]=J[a];P[J[a]]=mid[c].mean(0);N[J[a]]=N[J[c]].sum(0);C.append(J[a])
        t2=rep[t];t2=t2[(t2[:,0]!=t2[:,1])&(t2[:,1]!=t2[:,2])&(t2[:,2]!=t2[:,0])];_,i=np.unique(np.sort(t2,1),axis=0,return_index=True);t2=t2[np.sort(i)]
        print('node',nd,MAT,len(t),'->',len(t2),'chet',len(ce),'->',len(chet(t2)),'chokda',len(C))
        # o'rta chiziqlar: yig'ilgan nuqtalar orasidagi qirralar
        S=set(C);E={tuple(sorted((a,b))) for a,b in np.sort(rep[ce],1).tolist() if a!=b and a in S and b in S};adj={}
        for a,b in E: adj.setdefault(a,set()).add(b);adj.setdefault(b,set()).add(a)
        while E:
            a=next((k for k in adj if len(adj[k])==1 and any(tuple(sorted((k,b))) in E for b in adj[k])),None)
            if a is None: a=next(iter(E))[0]
            L=[a]
            while True:
                q=[b for b in adj[L[-1]] if tuple(sorted((L[-1],b))) in E]
                if not q: break
                if len(L)>1: d=P[L[-1]]-P[L[-2]];q.sort(key=lambda b:-np.dot(d,P[b]-P[L[-1]])/(np.linalg.norm(P[b]-P[L[-1]])+1e-9))
                E.discard(tuple(sorted((L[-1],q[0]))));L.append(q[0])
            if len(L)>6: chiz.append(P[L])
        W=np.linalg.inv(m);l=np.linalg.norm(N,axis=1,keepdims=True);u,inv=np.unique(t2,return_inverse=True);p['attributes']={'POSITION':add((P[u]@W[:3,:3].T+W[:3,3]).astype('<f4'),5126,'VEC3'),'NORMAL':add(((N[u]/np.maximum(l[u],1e-9))@m[:3,:3]).astype('<f4'),5126,'VEC3')};p['indices']=add(inv.reshape(-1).astype('<u4'),5125,'SCALAR')
def rdp(L,e):
    if len(L)<3: return L
    d=L[-1]-L[0];h=np.linalg.norm(d);v=L-L[0];w=np.linalg.norm(v-np.outer(v@d,d)/h**2,axis=1) if h>1e-6 else np.linalg.norm(v,axis=1);k=int(w.argmax())
    return np.vstack([rdp(L[:k+1],e)[:-1],rdp(L[k:],e)]) if w[k]>e else L[[0,-1]]
out=[]
for L in sorted(chiz,key=lambda L:-np.linalg.norm(np.diff(L,axis=0),axis=1).sum()): out.append(rdp(L,.0025).round(3).tolist())
json.dump(out,open(OUT+'/choklar.json','w'));g['buffers'][0].update(uri='scene.bin',byteLength=len(B));open(OUT+'/scene.bin','wb').write(B);json.dump(g,open(OUT+'/scene.gltf','w'))
for L in out:
    a=np.array(L)
    if a[:,0].max()>.0: print(len(L),'uz',round(float(np.linalg.norm(np.diff(a,axis=0),axis=1).sum()),2),L if len(L)<16 else [L[0],L[len(L)//2],L[-1]])
