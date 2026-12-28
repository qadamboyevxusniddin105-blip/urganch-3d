# 3-qadam: bir xil burchaklarni birlashtirish → o3.json, o3.bin (4-yengil.mjs uchun)
import numpy as np,json,sys
S=sys.argv[2].rstrip('/')+'/';Z=np.load(S+'o2.npz');META=json.load(open(S+'o1.json'));out=[];buf=b''
SON=dict(kiyim=1050,bosh=640,teri=300,oyoq=150,soch=330,koz=60,qosh=36,doppi=0,romol=0,tugun=0)
for q in META:
    for p,goal in SON.items():
        if f'{q["name"]}|{p}|p' not in Z.files: continue
        P,n,t,w,u,ti=[Z[f'{q["name"]}|{p}|{k}'] for k in('p','n','t','w','nuv','tint')];off=.0012 if p=='qosh' else 0
        key=np.c_[t.reshape(-1),np.round(u.reshape(-1,2)*8192).astype(int),np.repeat(ti,3)];_,first,inv=np.unique(key,axis=0,return_index=True,return_inverse=True);v=t.reshape(-1)[first];h=dict(o=q['name'],p=p,nv=len(v),ni=len(t)*3,goal=goal,at=len(buf))
        for a,ty in((P[v]+n[v]*off,'f4'),(n[v],'f4'),(u.reshape(-1,2)[first],'f4'),(w[v],'f4'),(np.repeat(ti,3)[first],'f4'),(inv.reshape(-1),'u4')): buf+=np.ascontiguousarray(a).astype(ty).tobytes()
        out.append(h)
open(S+'o3.bin','wb').write(buf);json.dump(out,open(S+'o3.json','w'))
