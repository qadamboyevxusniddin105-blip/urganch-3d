# Nexia 3 modeli qiyshaygan holda saqlangan: to'rt shinasining markazidan o'qlarini topib, to'g'rilaydi. python3 -I togrila.py <papka> (scene.gltf ildiziga burilish yozadi)
import sys,json,numpy as np
D=sys.argv[1]; J=json.load(open(D+'/scene.gltf')); B=open(D+'/scene.bin','rb').read()
def acc(i):
    a=J['accessors'][i];v=J['bufferViews'][a['bufferView']];T={5126:'f4',5125:'u4',5123:'u2'}[a['componentType']];n={'SCALAR':1,'VEC3':3,'VEC2':2}[a['type']];o=v.get('byteOffset',0)+a.get('byteOffset',0);s=v.get('byteStride',0) or n*np.dtype(T).itemsize
    return np.stack([np.frombuffer(B,T,n,o+k*s) for k in range(a['count'])]) if s!=n*np.dtype(T).itemsize else np.frombuffer(B,T,n*a['count'],o).reshape(-1,n)
def loc(n):
    if 'matrix' in n: return np.array(n['matrix'],float).reshape(4,4).T
    x,y,z,w=n.get('rotation',[0,0,0,1]);R=np.array([[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],[2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],[2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)]]);m=np.eye(4);m[:3,:3]=R*np.array(n.get('scale',[1,1,1]));m[:3,3]=n.get('translation',[0,0,0]);return m
out={}
def go(i,M):
    n=J['nodes'][i];m=M@loc(n)
    if 'mesh' in n:
        for p in J['meshes'][n['mesh']]['primitives']:
            P=acc(p['attributes']['POSITION']);out.setdefault(J['materials'][p['material']]['name'],[]).append(P@m[:3,:3].T+m[:3,3])
    for c in n.get('children',[]): go(c,m)
for r in J['scenes'][0]['nodes']: go(r,np.eye(4))
P=np.concatenate(out['crapywheel_env']); 
# to'rt guruh: k-means
C=P[[np.argmin(P@d) for d in np.array([[1,0,1],[1,0,-1],[-1,0,1],[-1,0,-1]])]].astype(float)
for _ in range(60):
    k=np.argmin(((P[:,None]-C)**2).sum(-1),1);C=np.array([ (P[k==i].min(0)+P[k==i].max(0))/2 if (k==i).any() else C[i] for i in range(4)])
C=np.array([P[k==i].mean(0) for i in range(4)]); print(C.round(1),[int((k==i).sum()) for i in range(4)])
d=[[np.linalg.norm(a-b) for b in C] for a in C];print(np.round(d,1))
i=np.argsort(C[:,2]); r=C[i[:2]]; f=C[i[2:]]; r=r[np.argsort(r[:,0])]; f=f[np.argsort(f[:,0])]
z=f.mean(0)-r.mean(0); wb=np.linalg.norm(z); z/=wb; x=(f[1]-f[0])+(r[1]-r[0]); x-=z*(x@z); x/=np.linalg.norm(x); y=np.cross(z,x); K=2.480/wb
R=np.stack([x,y,z])*K; o=C.mean(0); m=np.eye(4); m[:3,:3]=R; m[:3,3]=-R@o
A=np.concatenate([q for v in out.values() for q in v]); Q=A@R.T+m[:3,3]; W=P@R.T+m[:3,3]; m[1,3]-=W[:,1].min(); print('quti',Q.min(0).round(3),Q.max(0).round(3),'gildirak y',W.min(0).round(3),W.max(0).round(3))
s=J['scenes'][0]; J['nodes'].append({'name':'togri','matrix':[float(v) for v in m.T.reshape(-1)],'children':s['nodes']}); s['nodes']=[len(J['nodes'])-1]; json.dump(J,open(D+'/scene.gltf','w'))
