import sys,os,glob,math,numpy as np,cv2,numba as nb
sys.path.insert(0,'.');cv2.setNumThreads(1)
FPS=60;W,H=1080,1920
@nb.njit(cache=True)
def splat(F,Z,tau):
    h,w=Z.shape;zb=np.full((h,w),1e9,np.float32);o=np.zeros((h,w,2),np.float32)
    for y in range(h):
        for x in range(w):
            u=F[y,x,0];v=F[y,x,1];X=x+u*tau;Y=y+v*tau;x0=int(np.floor(X));y0=int(np.floor(Y));z=Z[y,x]
            for j in range(y0,y0+2):
                for i in range(x0,x0+2):
                    if 0<=i<w and 0<=j<h and z<zb[j,i]*.998:zb[j,i]=z;o[j,i,0]=u;o[j,i,1]=v
    return o,zb
def fill(o,zb):
    m=(zb>1e8)
    if m.any():
        # background flow bleeds into the holes
        w=(~m).astype(np.float32);k=(0,0);a=cv2.GaussianBlur(o*w[...,None],k,6);b=cv2.GaussianBlur(w,k,6)[...,None]+1e-6;o=np.where(m[...,None],a/b,o)
    return o,m.astype(np.float32)
SGN=(1.,1.)
def load(d,k):
    im=cv2.imread(f'{d}/{k:04d}.png');q=np.load(f'{d}/{k:04d}.npz');v=q['v'].astype(np.float32).copy();v[~np.isfinite(v)]=0;v=np.clip(v,-260,260);z=q['z'].astype(np.float32)
    # image rows go down, blender Y goes up
    p=np.stack([v[...,0],-v[...,1]],-1);n=np.stack([v[...,2],-v[...,3]],-1);return im,p*SPREV,n*SNEXT,z
SPREV=1.;SNEXT=-1.
def mid(A,B,tau,W=W,H=H,big=None):
    ia,_,fa,za=A;ib,pb,_,zb_=B;h,w=za.shape
    oa,da=splat(fa,za,np.float32(tau));ob,db=splat(pb,zb_,np.float32(1-tau));oa,ma=fill(oa,da);ob,mb=fill(ob,db)
    # nearer surface wins where the two sides disagree
    near=np.where((da<db*.93)&(ma<.5),1.,0.);nearb=np.where((db<da*.93)&(mb<.5),1.,0.)
    wa=(1-tau)*(1-ma*.98)*(1-nearb*.97);wb=tau*(1-mb*.98)*(1-near*.97);a=(wa/(wa+wb+1e-6)).astype(np.float32);a=cv2.GaussianBlur(a,(0,0),.8)
    R=lambda q:cv2.resize(q,(W,H),interpolation=cv2.INTER_LINEAR);sx,sy=W/w,H/h;gx,gy=np.meshgrid(np.arange(W,dtype=np.float32),np.arange(H,dtype=np.float32));oa=R(oa);ob=R(ob);a=R(a)[...,None]
    sa=cv2.remap(ia if big is None else big[0],gx-oa[...,0]*tau*sx,gy-oa[...,1]*tau*sy,cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE);sb=cv2.remap(ib if big is None else big[1],gx-ob[...,0]*(1-tau)*sx,gy-ob[...,1]*(1-tau)*sy,cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
    return np.clip(sa*a+sb*(1-a),0,255).astype(np.uint8)
def up(i,W=W,H=H):
    b=cv2.resize(i,(W,H),interpolation=cv2.INTER_LANCZOS4);g=cv2.GaussianBlur(b,(0,0),1.6);return cv2.addWeighted(b,1.55,g,-.55,0)
from grade import grade
if __name__=='__main__':
    GR=grade if os.environ.get('GRADE') else (lambda q:q)
    n=sys.argv[1];fps=int(sys.argv[2]);WW,HH=(1080,960) if n.startswith('s22') else (W,H);d=os.environ.get('SRC','out')+f'/{n}';N=len(glob.glob(d+'/*.npz'));od=f'pl/{n}';os.makedirs(od,exist_ok=True);tot=int((N-1)*FPS/fps)+1;c={}
    def g(k):
        if k not in c:
            for q in [q for q in c if q<k-1]:del c[q]
            a=load(d,k);c[k]=(a,up(a[0],WW,HH))
        return c[k]
    for f in range(tot):
        p=f*fps/FPS;k=min(int(p+1e-6),N-1);tau=p-k
        if tau<1e-3 or k==N-1:o=g(k)[1]
        else:A,ua=g(k);B,ub=g(k+1);o=mid(A,B,tau,WW,HH,(ua,ub))
        cv2.imwrite(f'{od}/{f:04d}.jpg',GR(o),[cv2.IMWRITE_JPEG_QUALITY,93])
    print(n,tot)
