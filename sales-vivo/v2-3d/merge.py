import cv2,numpy as np,sys,glob,os
n=sys.argv[1];TOP=.3;F=24;os.makedirs(f'out3/{n}',exist_ok=True);worst=0
for p in sorted(glob.glob(f'out/{n}/*.png')):
    b=os.path.basename(p)[:-4];A=cv2.imread(p).astype(np.float32);B=cv2.imread(f'out2/{n}/{b}.png').astype(np.float32);h=A.shape[0];y=int(h*TOP)-3
    worst=max(worst,float(np.abs(A[y-F:y]-B[y-F:y]).mean()))
    w=np.clip((y-np.arange(h))/F,0,1)[:,None,None];cv2.imwrite(f'out3/{n}/{b}.png',np.clip(A*(1-w)+B*w+.5,0,255).astype(np.uint8))
    a=np.load(p[:-4]+'.npz');c=np.load(f'out2/{n}/{b}.npz');v=a['v'].copy();z=a['z'].copy();v[:y-F//2]=c['v'][:y-F//2];z[:y-F//2]=c['z'][:y-F//2];np.savez_compressed(f'out3/{n}/{b}',v=v,z=z)
print(n,'seam diff',round(worst,2))
