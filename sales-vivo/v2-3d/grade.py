import cv2,numpy as np
def grade(i,g=.74):
    x=i.astype(np.float32)/255;b,G,r=cv2.split(x)
    # weak-saturation matrix: keeps the fire warm, gives stone and skin their own colour back
    R=r*.98+.02*G;GG=G*1.08+.085*r;B=b*1.15+.13*r+.04*G
    o=np.clip(cv2.merge([B,GG,R]),0,1);L=o.max(2,keepdims=True)+1e-5
    n=L**g;n=n-.035*(1-n)*(n<1);return (np.clip(o*(n/L),0,1)*255+.5).astype(np.uint8)
if __name__=='__main__':
    import sys
    cv2.imwrite(sys.argv[2],grade(cv2.imread(sys.argv[1])))
