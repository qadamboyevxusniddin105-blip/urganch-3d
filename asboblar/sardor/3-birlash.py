# 3-qadam: burchaklarni birlashtirish → s3.json, s3.bin
import numpy as np,json,sys
S=sys.argv[2].rstrip('/')+'/';Z=np.load(S+'s2.npz');out=[];buf=b''
def emit(n,P,N,U,WJ,WW,I,goal):
    global buf
    h=dict(n=n,nv=len(P),ni=len(I),goal=goal,at=len(buf));
    for a,t in((P,'f4'),(N,'f4'),(U,'f4'),(WW,'f4'),(WJ,'u4'),(I,'u4')): buf+=np.ascontiguousarray(a).astype(t).tobytes()
    out.append(h)
def build(k,sel,goal,name,off=0):
    P,t,w,n,u=[Z[f'{k}_{q}'] for q in('P','t','w','n','nuv')];t,u=t[sel],u[sel]
    key=np.c_[t.reshape(-1),np.round(u.reshape(-1,2)*8192).astype(int)];uq,first,inv=np.unique(key,axis=0,return_index=True,return_inverse=True);v=t.reshape(-1)[first];o=np.argsort(-w[v],1)[:,:4];ww=np.take_along_axis(w[v],o,1);ww[ww<.02]=0;ww/=ww.sum(1,keepdims=True)
    emit(name,P[v]+n[v]*off,n[v],u.reshape(-1,2)[first],o,ww,inv.reshape(-1),goal)
A=slice(None);build('kiyim',A,4300,'kiyim');build('oyoq',A,1200,'oyoq');build('soch',A,0,'soch');build('koz',A,0,'koz');build('qosh',A,120,'qosh',.0006)
P,t=Z['teri_P'],Z['teri_t'];c=P[t].mean(1);head=c[:,1]>1.46;L=(~head)&(c[:,0]>.3);R=(~head)&(c[:,0]<-.3);nk=~(head|L|R);print('bosh',head.sum(),'qo\'l',L.sum(),R.sum(),'boshqa',nk.sum())
build('teri',head,4000,'bosh');build('teri',L,820,'chap');build('teri',R,820,'ong')
if nk.sum(): build('teri',nk,160,'boyin')
open(S+'s3.bin','wb').write(buf);json.dump(out,open(S+'s3.json','w'));print([(h['n'],h['nv'],h['ni']//3) for h in out])
