const W=1080,H=1920,DUR=78.6;
const M=t=>t+GAPS.reduce((s,[a,g])=>s+(t>=a?g:0),0);
const h=(i,k=0)=>{let x=Math.sin(i*127.1+k*311.7+.5)*43758.5453;return x-Math.floor(x)};
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),lp=(a,b,t)=>a+(b-a)*t,ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)};
const eo=x=>1-Math.pow(1-cl(x),3);
const mk=(w,hh)=>{const c=document.createElement('canvas');c.width=w;c.height=hh;return c};
const rgb=(c,a=1)=>`rgba(${c[0]|0},${c[1]|0},${c[2]|0},${a})`;
let c;const IM={};
function glow(x,y,r,col,a=1){c.save();c.globalCompositeOperation='lighter';const G=c.createRadialGradient(x,y,0,x,y,r);G.addColorStop(0,rgb(col,a));G.addColorStop(.35,rgb(col,a*.4));G.addColorStop(1,rgb(col,0));c.fillStyle=G;c.fillRect(x-r,y-r,2*r,2*r);c.restore()}
function bolt(x,y,x2,y2,seed,a){c.save();c.globalCompositeOperation='lighter';for(const [w,al] of [[16,.15],[6,.4],[2.5,1]]){c.strokeStyle=`rgba(255,215,190,${al*a})`;c.lineWidth=w;c.beginPath();c.moveTo(x,y);for(let i=1;i<=14;i++)c.lineTo(lp(x,x2,i/14)+(h(i,seed)-.5)*80,lp(y,y2,i/14)+(h(i,seed+1)-.5)*30);c.stroke()}c.restore()}
const RULES=['I. No te metas\nbajo techo','II. No vuelvas\na por nadie','III. Cuando pare,\nCORRE'],R4='La última vez\nno volviste';
function scratch(txt,x,y,sz,p,col='#f1dcb4',gl=0){c.save();c.font=`${sz}px Rock`;c.textBaseline='alphabetic';const ls=txt.split('\n');const tot=ls.reduce((s,l)=>s+l.length,0);let done=p*tot;ls.forEach((l,i)=>{const f=cl(done/l.length);done-=l.length;if(f<=0)return;const w=c.measureText(l).width+20;c.save();c.beginPath();c.rect(x-20,y+i*sz*1.55-sz*1.6,(w+20)*f,sz*2.4);c.clip();c.fillStyle='rgba(0,0,0,.6)';c.fillText(l,x+3,y+i*sz*1.55+4);if(gl){c.shadowColor=`rgba(255,60,20,${gl})`;c.shadowBlur=40}c.fillStyle=col;c.fillText(l,x,y+i*sz*1.55);c.restore();if(f<1&&p<1)glow(x+w*f-20,y+i*sz*1.55-sz*.3,50,[255,170,80],.8)});c.restore()}
function title(txt,y,sz,col='#ffe9c4',a=1,sp=0){c.save();c.globalAlpha=a;c.font=`${sz}px Cinzel`;c.textAlign='center';c.letterSpacing=sp+'px';c.lineJoin='round';c.strokeStyle='rgba(12,3,4,.92)';c.lineWidth=sz*.16;c.shadowColor='rgba(0,0,0,.8)';c.shadowBlur=26;c.strokeText(txt,540+sp/2,y);c.shadowBlur=0;c.fillStyle=col;c.fillText(txt,540+sp/2,y);c.restore()}

const pad=n=>String(n).padStart(4,'0'),url=(n,f)=>`pl/${n}/${pad(Math.max(0,Math.min(CNT[n]-1,f)))}.jpg`;
let want;// first pass collects the plates, second pass draws
const get=u=>{want.add(u);return IM[u]};
const plate=(n,l,x=0,y=0,w=W,hh=H)=>{const i=get(url(n,Math.round(l*60)));if(i)c.drawImage(i,x,y,w,hh)};
const pong=(n,t)=>{const N=Math.max(1,CNT[n]-1),k=Math.round(t*60)%(2*N);return url(n,k<N?k:2*N-k)};
const sm=mk(108,192),sg=sm.getContext('2d'),sm2=mk(108,192),sg2=sm2.getContext('2d');
function blurred(u,dim,tint){const i=get(u);if(!i)return;sg.drawImage(i,0,0,108,192);sg2.filter='blur(3px)';sg2.drawImage(sm,-4,-7,116,206);sg2.filter='none';c.imageSmoothingQuality='high';c.drawImage(sm2,0,0,W,H);c.fillStyle=tint||`rgba(6,3,3,${dim})`;c.fillRect(0,0,W,H)}
const nz=(t,k)=>{const f=t*22,i=Math.floor(f),q=f-i;return lp(h(i,k),h(i+1,k),q*q*(3-2*q))-.5};
const shake=(a,t)=>c.translate(nz(t,1)*a,nz(t,2)*a);
const zoom=(z,x=540,y=800)=>{c.translate(x,y);c.scale(z,z);c.translate(-x,-y)};
function stones(t,n,a=1){const R=get('rocks.png');if(!R)return;for(let i=0;i<n;i++){const d=h(i,1),near=d>.94,v=1300+d*1700,y=((h(i,2)*2600+t*v)%2600)-300,x=h(i,3)*1300-100+y*.12,s=near?26+h(i,5)*16:4+d*d*15,A=t*6*(h(i,4)-.5)+i;for(let k=0;k<7;k++){c.save();c.globalAlpha=a*[.9,.5,.4,.3,.22,.14,.07][k];c.translate(x-k*v*.0021*.12,y-k*v*.0021);c.rotate(A);c.drawImage(R,(i%4)*256,((i>>2)%2)*256,256,256,-s,-s,2*s,2*s);c.restore()}}}
const GL=(()=>{const k=mk(64,64),g=k.getContext('2d'),G=g.createRadialGradient(32,32,0,32,32,32);G.addColorStop(0,'rgba(255,235,190,1)');G.addColorStop(.18,'rgba(255,150,50,.95)');G.addColorStop(.45,'rgba(255,80,20,.25)');G.addColorStop(1,'rgba(255,50,10,0)');g.fillStyle=G;g.fillRect(0,0,64,64);return k})();
function embers(t,n,a=1){c.save();c.globalCompositeOperation='lighter';for(let i=0;i<n;i++){const d=h(i,4),v=70+d*260,y=H+50-((h(i,5)*2100+t*v)%2100),x=h(i,6)*W+Math.sin(t*1.3+i)*50+Math.sin(t*3.1+i*2)*14,s=(5+d*d*17);c.globalAlpha=a*(.35+.65*Math.abs(Math.sin(t*3+i)));c.save();c.translate(x,y);c.rotate(Math.cos(t*1.3+i)*.4);c.drawImage(GL,-s*.8,-s*1.4,s*1.6,s*2.8);c.restore()}c.restore()}
const FL=(()=>{const k=mk(64,64),g=k.getContext('2d'),G=g.createRadialGradient(32,32,0,32,32,32);G.addColorStop(0,'rgba(214,216,222,.95)');G.addColorStop(.4,'rgba(200,203,210,.6)');G.addColorStop(1,'rgba(190,194,202,0)');g.fillStyle=G;g.fillRect(0,0,64,64);return k})();
function ash(t,n,a=1){for(let i=0;i<n;i++){const d=h(i,7),y=((h(i,8)*2100+t*(45+d*150))%2100)-90,x=h(i,9)*W+Math.sin(t*.6+i*2)*60,s=2.5+d*d*d*26;c.save();c.globalAlpha=a*(.3+.5*h(i,10))*(s>16?.55:1);c.translate(x,y);c.rotate(i+t*.5);c.drawImage(FL,-s,-s*.7,2*s,1.4*s);c.restore()}c.globalAlpha=1}
// tablet: a 3D render with the writing cut into the wax
function tablet(o){const{sc=1,x=540,y=780,rot=0,r=[1,1,1],r4=0,hi=-1,cold=0}=o,i=get(cold?'tabC.png':'tabW.png');if(!i)return;c.save();c.translate(x,y);c.rotate(rot);c.scale(sc,sc);c.save();c.scale(1.111,1.111);
 c.globalAlpha=.5;c.fillStyle='#000';c.filter='blur(26px)';c.fillRect(-352,-466,730,1010);c.filter='none';c.globalAlpha=1;c.drawImage(i,-540,-920,1080,1920);c.restore();
 const ys=[-330,-115,100];RULES.forEach((q,i)=>{c.globalAlpha=hi>=0&&hi!==i?.4:1;scratch(q,-295,ys[i],55,r[i],hi===i?'#ffd27a':'#ead6b0',hi===i?.8:0)});c.globalAlpha=1;if(r4>0)scratch(R4,-295,305,55,r4,'#ff5a34',.9);c.restore()}
const night=(l,t,s,e)=>{stones(t,s);embers(t,e)};
const flash=(l,per,w,x,y,x2,y2,sd)=>{const q=l%per;if(q<w){const a=Math.pow(1-q/w,1.5);bolt(x,y,x2,y2,Math.floor(l/per)*3+sd,a);c.save();c.globalCompositeOperation='lighter';c.fillStyle=`rgba(255,170,120,${.10*a})`;c.fillRect(0,0,W,H);c.restore()}};
const S=[
[0,(l,p,t)=>{plate('s00',l);flash(l+.0,1.1,.2,560,90,400,430,2);embers(t,80);const s=Math.max(0,64800-Math.floor(l*37)),f=x=>String(x).padStart(2,'0');title('TE QUEDAN',330,78);title(`${f(s/3600|0)}:${f((s/60|0)%60)}:${f(s%60)}`,480,158,'#ff5a2c')},1130],
[2.7,(l)=>{plate('s01',l);title('79 d.C.',330,96,'#fff1d2',ss(0,.3,l))}],
[6.0,(l,p,t)=>{c.save();zoom(1.12-.12*eo(l/1.6));plate('s02',l);c.restore();const o=l<.55?eo(l/.5)*.55:l<.8?lp(.55,.05,(l-.55)/.25):eo((l-.8)/.5)*1.4;if(o<1.39){c.save();c.filter='blur(18px)';c.fillStyle='#040202';for(const s of[-1,1]){c.beginPath();c.moveTo(-90,s<0?-90:H+90);c.lineTo(W+90,s<0?-90:H+90);c.lineTo(W+90,900+s*o*300);c.quadraticCurveTo(540,900+s*o*1500,-90,900+s*o*300);c.fill()}c.restore()}}],
[8.1,(l,p,t)=>{plate('s03',l);embers(t,18,.7)}],
[9.8,(l,p,t)=>{blurred(pong('s02',t),.45);const e=eo(l/.7);tablet({y:lp(2300,800,e),sc:.94+.05*p,rot:.12*(1-e)+Math.sin(t*1.3)*.008,r:[0,0,0]})}],
[12.82,(l,p,t)=>{blurred(pong('s02',t),.5);const q=[l/1.7,(l-2.35)/1.7,(l-4.7)/1.9],i=l<2.3?0:l<4.66?1:2,k=[0,2.3,4.66][i],kick=Math.exp(-(l-k)*6),Y=[1010,860,700],y=lp(i?Y[i-1]:800,Y[i],eo((l-k)/.45));tablet({y,sc:1.12+.05*kick*(i>0)+.012*(l-k),rot:Math.sin(t*1.3)*.008+lp(i?[-.012,.012,-.01][i-1]:0,[-.012,.012,-.01][i],eo((l-k)/.45)),r:q.map(v=>cl(v)),hi:i})}],
[20.09,(l,p,t)=>{if(l<2.1){blurred(pong('s02',t),.55);tablet({y:760,sc:1.02+l*.09,rot:-.02+Math.sin(t)*.01})}else{const m=l-2.1;c.save();zoom(1.04+.03*m);const w=get('wall.png');if(w)c.drawImage(w,0,0,W,H);c.save();c.translate(540,640);c.rotate(-.03);const T=get('tabW.png');if(T){c.save();c.beginPath();c.rect(-460,-245,920,420);c.clip();c.filter='blur(16px)';c.fillStyle='rgba(0,0,0,.6)';c.fillRect(-425,-190,860,340);c.filter='none';c.drawImage(T,T.width/6,T.height*.226,T.width*2/3,T.height*.156,-430,-205,860,358);c.restore()}scratch('CORRE',-262,58,126,1);c.restore();
   c.save();c.translate(540,1100);c.rotate(-.03);scratch('CORRE',-262,58,126,cl(m/1.0),m>1.15?'#ff5a34':'#1b0f0b',m>1.15?.9:0);c.restore();c.restore();if(m>1.15)title('ES TU LETRA',360,94,'#ff5a2c',ss(1.15,1.35,m))}}],
[24.45,(l,p,t)=>{const b=M(26.8)-M(24.45),e=l-b,sh=e>0?Math.exp(-e*1.1)*60:l*3;c.save();shake(sh,t);zoom(1.05+(e>0?.05*eo(e/.4):0));plate('s08',l);if(e>0){c.strokeStyle=`rgba(255,240,220,${.55*Math.exp(-e*3)})`;c.lineWidth=60*Math.exp(-e*2)+4;c.filter='blur(12px)';c.beginPath();c.ellipse(540,440,e*1500,e*1050,0,0,7);c.stroke();c.filter='none';if(e>.8)stones(t,Math.min(26,(e-.8)*26)|0,.9)}c.restore();if(e>0){c.fillStyle=`rgba(255,240,215,${Math.exp(-e*5.5)})`;c.fillRect(0,0,W,H)}}],
[27.07,(l,p,t)=>{c.save();shake(9,t);zoom(1.02);plate('s09',l);c.restore();const k=1-ss(0,1.2,l);if(k>0){c.fillStyle=`rgba(236,190,150,${.35*k})`;c.fillRect(0,0,W,H)}flash(l+.1,.9,.2,640,60,430,470,1);embers(t,60)}],
[28.92,(l,p,t)=>{c.save();shake(6,t);zoom(1.02);plate('s10',l);c.restore();night(l,t,70,40)}],
[31.0,(l,p,t)=>{c.save();shake(12,t);zoom(1.02);plate('s11',l);c.restore();night(l,t,70,40)}],
[33.14,(l,p,t)=>{plate('s12',l);night(l,t,75,50)}],
[36.08,(l,p,t)=>{const B=[1.45,2.65],sh=B.reduce((s,b)=>s+(l>b?Math.exp(-(l-b)*4)*52:0),0);c.save();shake(sh,t);zoom(1.04);plate('s13',l);c.restore();night(l,t,60,50)}],
[39.5,(l,p,t)=>{c.save();c.translate(0,Math.abs(Math.sin(l*11))*-7);zoom(1.02);plate('s14',l);c.restore();night(l,t,80,60)}],
[42.42,(l,p,t)=>{const s=M(43.75)-M(42.42),k=ss(s-.5,s+.2,l);plate('s15',l);if(k<1){c.save();c.globalAlpha=1-k;c.globalCompositeOperation='multiply';c.fillStyle='#b8401f';c.fillRect(0,0,W,H);c.restore();stones(Math.min(l,s-.2)+t-l,80,1-k)}ash(t,170,k)}],
[46.22,(l,p,t)=>{plate('s16',l);ash(t,170)}],
[50.42,(l,p,t)=>{blurred(pong('s15',t),.35);const b=Math.exp(-(l%.85)*5);tablet({y:660-10*b,sc:1.18+.05*b+l*.03,hi:2,cold:1,rot:Math.sin(t*2)*.01});ash(t,90,.8);c.fillStyle=`rgba(200,20,10,${.16*b})`;c.fillRect(0,0,W,H)}],
[53.26,(l,p,t)=>{plate('s18a',l);ash(t,130,.9);embers(t,20,.5)}],
[56.2,(l,p,t)=>{plate('s18b',l);ash(t,110,.8);embers(t,30,.7)}],
[57.6,(l,p,t)=>{blurred(pong('s15',t),.45);const a=M(58.8)-M(57.6),q=ss(a-.2,a+.9,l);tablet({y:lp(800,560,q),sc:lp(1.02,1.22,q),rot:Math.sin(t*1.7)*.012,cold:1});if(l>a+.3)glow(540,960,330,[255,50,20],.35*(.6+.4*Math.sin(t*9))*ss(a+.3,a+.7,l));ash(t,70,.7)}],
[61.45,(l,p,t)=>{blurred(pong('s15',t),.8);c.save();shake(Math.exp(-l*2)*16,t);tablet({y:470,sc:1.3+l*.035,cold:1,r4:cl(l/2.0),hi:9,rot:-.015});c.restore();glow(540,900,700,[200,20,10],.18+.1*Math.sin(t*6));embers(t,30,.6)}],
[63.95,(l,p,t)=>{c.save();shake(14+l*10,t);zoom(1.04+.05*p);plate('s21',l);c.restore();flash(l+.02,.75,.18,700,60,470,420,9);embers(t,100);if(l>M(66)-M(63.95)-.02)title('¿QUÉ HACES?',360,112,'#ffe9c4',1)}],
[67.03,(l,p,t)=>{const bT=M(69.04)-M(67.03),A=eo(l/.35),B=eo((l-bT)/.35),k=ss(bT-.05,bT+.2,l);
  const half=(y0,off,f)=>{c.save();c.beginPath();c.rect(0,y0,W,960);c.clip();f();if(off>0){c.globalAlpha=off;c.globalCompositeOperation='multiply';c.fillStyle='#4a2b30';c.fillRect(0,y0,W,960)}c.restore()};
  half(0,k,()=>{plate('s22a',l,0,0,W,960);embers(t,40)});half(960,1-k,()=>{plate('s22b',l,0,960,W,960);stones(t,16)});c.fillStyle='#ffe9c4';c.fillRect(0,956,W,8);
  const card=(y,L,tx,a,on)=>{if(a<=0)return;c.save();c.translate(540,y);c.scale(.85+.15*a,.85+.15*a);c.globalAlpha=a;c.fillStyle=on?'#ffe9c4':'rgba(30,12,10,.9)';c.beginPath();c.roundRect(-430,-70,790,140,18);c.fill();c.fillStyle='#c22a17';c.beginPath();c.arc(-430,0,88,0,7);c.fill();c.strokeStyle='#ffe9c4';c.lineWidth=8;c.stroke();c.fillStyle='#fff3da';c.font='104px Cinzel';c.textAlign='center';c.fillText(L,-430,37);c.fillStyle=on?'#2a0d0a':'#ffe9c4';c.font='50px Mont';c.textAlign='left';c.fillText(tx,-315,18);c.restore()};
  c.save();c.translate(35,0);card(330,'A','VUELVES A POR ELLA',A,l<bT);card(1120,'B','SIGUES HACIA EL MAR',B,l>=bT);c.restore()}],
[71.42,(l,p,t)=>{plate('s23',l);flash(l+.05,1.3,.2,640,60,470,400,2);embers(t,100);title('¿SALES VIVO?',350,122,'#ff5a2c');title('POMPEYA · PARTE 1',450,50,'#ffe9c4',1)},1130]
];
const HIDE=[[12.8,20.12],[61.4,63.95],[67.0,71.4]].map(a=>a.map(M));
const GR=[];{let g=[];WORDS.forEach((w,i)=>{g.push(w);const n=WORDS[i+1];const len=g.reduce((s,x)=>s+x[0].length+1,0);if(/[.,:?!]$|\.\.\.$/.test(w[0])||g.length>=4||!n||len+n[0].length>17){GR.push(g);g=[]}})}
function caps(t){if(HIDE.some(([a,b])=>t>=a-.03&&t<b))return;const i=GR.findIndex((g,k)=>t>=g[0][1]-.04&&t<Math.min(GR[k+1]?GR[k+1][0][1]-.04:1e9,g[g.length-1][2]+.5));if(i<0)return;const g=GR[i];c.save();let sz=88;c.font=sz+'px Mont';const T=g.map(w=>w[0].toUpperCase().replace(/[.,:]+$/,''));let sp=24,w=T.map(x=>c.measureText(x).width),tot=w.reduce((a,b)=>a+b,0)+sp*(T.length-1);const k=Math.min(1,900/tot),e=eo((t-g[0][1]+.04)/.13);c.translate(520,CY);c.scale(k*(.86+.14*e),k*(.86+.14*e));let x=-tot/2;c.lineJoin='round';T.forEach((s,j)=>{const on=t>=g[j][1]-.03;c.strokeStyle='rgba(8,2,3,.95)';c.lineWidth=20;c.strokeText(s,x,0);x+=w[j]+sp});x=-tot/2;T.forEach((s,j)=>{const on=t>=g[j][1]-.03&&(j==g.length-1||t<g[j+1][1]-.03);c.fillStyle=on?'#ffc23d':'#fffaf0';c.fillText(s,x,0);x+=w[j]+sp});c.restore()}
const ST=S.map(s=>M(s[0]));
const gr=mk(512,512);{const g=gr.getContext('2d'),d=g.createImageData(512,512);let s=7;for(let i=0;i<d.data.length;i+=4){s=(s*16807)%2147483647;const v=s%256;d.data[i]=d.data[i+1]=d.data[i+2]=v;d.data[i+3]=255}g.putImageData(d,0,0)}
let pat,CY=1385;
function pass(t){let i=ST.length-1;while(ST[i]>t+1e-6)i--;const e=ST[i+1]??DUR,l=t-ST[i];c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;c.globalCompositeOperation='source-over';c.filter='none';c.fillStyle='#000';c.fillRect(0,0,W,H);c.save();S[i][1](l,l/(e-ST[i]),t);c.restore();
 const V=c.createRadialGradient(540,860,620,540,900,1300);V.addColorStop(0,'rgba(0,0,0,0)');V.addColorStop(1,'rgba(0,0,0,.5)');c.fillStyle=V;c.fillRect(0,0,W,H);
 c.save();c.globalCompositeOperation='overlay';c.globalAlpha=.07;const f=Math.floor(t*30);c.translate(-h(f)*400|0,-h(f,2)*400|0);c.fillStyle=pat??=c.createPattern(gr,'repeat');c.fillRect(0,0,W+500,H+500);c.restore();CY=S[i][2]||1385;caps(t)}
async function draw(t){want=new Set();const k=c;c=dry;pass(t);c=k;for(const u of Object.keys(IM))if(!want.has(u)&&u.endsWith('jpg')){IM[u].close();delete IM[u]}
 await Promise.all([...want].filter(u=>!IM[u]).map(async u=>{const r=await fetch(u);if(!r.ok)throw Error('missing '+u);IM[u]=await createImageBitmap(await r.blob())}));pass(t)}
let dry;
async function init(){for(const [n,f] of[['Cinzel','cinzel'],['Mont','mont'],['Rock','rock']]){const F=new FontFace(n,`url(${f}.woff2)`);await F.load();document.fonts.add(F)}const k=document.getElementById('k');k.width=W;k.height=H;const d=mk(1,1);dry=d.getContext('2d');c=k.getContext('2d',{willReadFrequently:true})}