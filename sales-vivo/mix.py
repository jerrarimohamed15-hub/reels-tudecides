import subprocess,numpy as np
SR=44100;D=78.6;N=int(SR*D)
G=[(24.42,.5),(27.06,1.3),(44.5,.7),(57.4,.3),(63.8,.6)]
M=lambda t:t+sum(g for a,g in G if t>=a)
def L(f):return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i','audio/%s.mp3'%f,'-ac','2','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout,dtype=np.float32).reshape(-1,2).copy()
def fade(x,i,o):
    x=x.copy();a=int(i*SR);b=int(o*SR)
    if a:x[:a]*=np.linspace(0,1,a)[:,None]
    if b:x[-b:]*=np.linspace(1,0,b)[:,None]
    return x
out=np.zeros((N,2))
def add(x,t,g=1):
    i=int(t*SR);n=min(len(x),N-i);out[i:i+n]+=x[:n]*g
v=L('voz');voice=np.zeros((N,2));p=0;cuts=[a for a,_ in G]+[len(v)/SR]
for c in cuts:
    seg=fade(v[int(p*SR):int(c*SR)],.006 if p else 0,.006);i=int(M(p)*SR) if p else 0;voice[i:i+len(seg)]+=seg;p=c
voice*=10**(-17/20)/np.sqrt((voice[np.abs(voice).max(1)>.01]**2).mean())
w=int(.25*SR);env=np.sqrt(np.convolve((voice**2).mean(1),np.ones(w)/w,'same'));act=np.clip(env/.03,0,1);k=int(.3*SR);act=np.convolve(act,np.ones(k)/k,'same')
m=L('musica');mus=np.zeros((N,2));a=fade(m[30*SR:95*SR],.3,1.5);mus[:len(a)]+=a;b=fade(m[int(40*SR):int(40*SR)+N-int(63.5*SR)],1.5,1.2);mus[int(63.5*SR):int(63.5*SR)+len(b)]+=b
t=np.arange(N)/SR;auto=np.interp(t,[0,M(24.4),M(26.8),M(43.8),M(43.9),M(53),M(54.5),M(63.9),77,78.6],[1,1,1.3,1.3,.5,.6,1,1.2,1.3,0])
out+=mus*((.42-.24*act)*auto)[:,None]
boom=L('boom');add(boom,M(26.8),.85);add(fade(boom[int(1.5*SR):],.05,1),0,.45);add(fade(boom,0,3),M(63.95),.5)
st=L('piedras');s0,s1=M(28.92),M(42.6);loop=np.concatenate([fade(st,.4,.4)]*3)[:int((s1-s0)*SR)];add(fade(loop,.5,.25),s0,10**(17/20))
te=L('techo')[int(.4*SR):];add(te,M(36.08)+1.45,.45);add(te,M(36.08)+2.65,.6)
add(fade(L('grito'),.05,1.5),M(54.7),.22)
out+=voice;out[-int(.5*SR):]*=np.linspace(1,0,int(.5*SR))[:,None];out=np.tanh(out*1.05)
out.astype(np.float32).tofile('mix.f32')
subprocess.run(['ffmpeg','-y','-v','error','-f','f32le','-ar',str(SR),'-ac','2','-i','mix.f32','-af','loudnorm=I=-14:TP=-1.5:LRA=11','-ar','48000','mix.wav'])
