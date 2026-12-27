const W=1080,H=1920,DUR=78.6;
const M=t=>t+GAPS.reduce((s,[a,g])=>s+(t>=a?g:0),0);
const h=(i,k=0)=>{let x=Math.sin(i*127.1+k*311.7+.5)*43758.5453;return x-Math.floor(x)};
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),lp=(a,b,t)=>a+(b-a)*t,ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)};
const eo=x=>1-Math.pow(1-cl(x),3);
const mix=(a,b,t)=>{t=cl(t);return a.map((v,i)=>v+(b[i]-v)*t)},rgb=(c,a=1)=>`rgba(${c[0]|0},${c[1]|0},${c[2]|0},${a})`;
const mk=(w,hh)=>{const c=document.createElement('canvas');c.width=w;c.height=hh;return c};
let c;
// ---------- sprites ----------
function puff(base,lit,seed){const s=256,k=mk(s,s),g=k.getContext('2d');
 for(let i=0;i<90;i++){const a=h(i,seed)*6.28,r=Math.sqrt(h(i,seed+1))*78,x=128+Math.cos(a)*r,y=128+Math.sin(a)*r,q=18+h(i,seed+2)*30;
  const l=cl((x-y)/256*.9+.35+h(i,seed+3)*.35);const m=mix(base,lit,l*l);
  const G=g.createRadialGradient(x+q*.25,y-q*.25,0,x,y,q);G.addColorStop(0,rgb(m,.75));G.addColorStop(.6,rgb(mix(m,base,.5),.5));G.addColorStop(1,rgb(base,0));g.fillStyle=G;g.fillRect(x-q,y-q,2*q,2*q)}
 return k}
const P={};
function initSprites(){
 for(let i=0;i<4;i++){(P.dark??=[]).push(puff([20,13,15],[92,58,50],i*9));(P.fire??=[]).push(puff([70,18,8],[255,140,40],i*9+3));
  (P.ash??=[]).push(puff([70,72,80],[170,170,175],i*9+5));(P.day??=[]).push(puff([190,170,150],[250,238,215],i*9+6));(P.surge??=[]).push(puff([38,20,18],[190,84,40],i*9+7));}
 const g=mk(256,256),x=g.getContext('2d'),d=x.createImageData(256,256);for(let i=0;i<65536;i++){const v=h(i,3)*255;d.data.set([v,v,v,255],i*4)}x.putImageData(d,0,0);P.grain=g;
}
function glow(x,y,r,col,a=1){c.save();c.globalCompositeOperation='lighter';const G=c.createRadialGradient(x,y,0,x,y,r);G.addColorStop(0,rgb(col,a));G.addColorStop(.35,rgb(col,a*.4));G.addColorStop(1,rgb(col,0));c.fillStyle=G;c.fillRect(x-r,y-r,2*r,2*r);c.restore()}
function grad(cols,y0=0,y1=H){const G=c.createLinearGradient(0,y0,0,y1);cols.forEach(([p,k])=>G.addColorStop(p,rgb(k)));c.fillStyle=G;c.fillRect(-300,-300,W+600,H+600)}
// column of smoke shaped like Pliny's pine tree
function plume(x,y,ht,t,grow,set,n=170,wide=1){for(let i=0;i<n;i++){const ph=(i/n+t*.035)%1,s=ph*grow,r=h(i,1)*2-1;
  const top=ss(.55,1,s),w=(28+s*90)*(1-top)+top*520*wide;const px=x+r*w+Math.sin(t*.7+i)*8,py=y-ht*Math.pow(s,.85)+top*Math.abs(r)*ht*.12+h(i,2)*30;
  const z=(70+s*330)*(.7+h(i,4)*.6);c.globalAlpha=ss(0,.03,ph)*(1-ss(.93,1,ph))*.95;c.save();c.translate(px,py);c.rotate(h(i,5)*.8-.4+t*.05*r);c.drawImage(P[set][i%4],-z/2,-z/2,z,z);c.restore()}c.globalAlpha=1}
function bolt(x,y,x2,y2,seed,a){c.save();c.globalCompositeOperation='lighter';for(const [w,al] of [[16,.15],[6,.4],[2.5,1]]){c.strokeStyle=`rgba(255,215,190,${al*a})`;c.lineWidth=w;c.beginPath();c.moveTo(x,y);for(let i=1;i<=14;i++)c.lineTo(lp(x,x2,i/14)+(h(i,seed)-.5)*80,lp(y,y2,i/14)+(h(i,seed+1)-.5)*30);c.stroke()}c.restore()}
function volcano(cx,base,w,ht,col,lava,t){c.beginPath();c.moveTo(cx-w,base);const N=26;
 for(let i=0;i<=N;i++){const p=i/N;const x=cx-w+p*(w-w*.075);c.lineTo(x,base-ht*Math.pow(p,1.75)+(h(i,7)-.5)*ht*.025)}
 c.lineTo(cx,base-ht*.965);
 for(let i=N;i>=0;i--){const p=i/N;const x=cx+w-p*(w-w*.075);c.lineTo(x,base-ht*Math.pow(p,1.75)+(h(i,8)-.5)*ht*.025)}
 c.closePath();const G=c.createLinearGradient(0,base-ht,0,base);G.addColorStop(0,rgb(mix(col,[255,90,30],lava*.35)));G.addColorStop(.35,rgb(col));G.addColorStop(1,rgb(mix(col,[0,0,0],.45)));c.fillStyle=G;c.fill();
 c.save();c.clip();c.strokeStyle='rgba(0,0,0,.16)';c.lineWidth=5;for(let i=0;i<34;i++){const a=(i/33-.5)*2;c.beginPath();c.moveTo(cx+a*w*.07,base-ht);c.bezierCurveTo(cx+a*w*.12,base-ht*.7,cx+a*w*.35+h(i)*30,base-ht*.35,cx+a*w,base);c.stroke()}
 if(lava>0){c.globalCompositeOperation='lighter';for(let i=0;i<7;i++){const a=(i-3)/3.3;const L=ss(0,1,lava)*(.35+h(i,3)*.5);for(const [lw,al] of [[26,.12],[10,.4],[4,.9]]){c.strokeStyle=`rgba(255,${100+lw},30,${al*lava})`;c.lineWidth=lw;c.beginPath();for(let j=0;j<=14;j++){const q=j/14*L;const X=cx+a*w*(.07+q*.42)+Math.sin(j*1.7+i*3)*9,Y=base-ht*(.97-q*.95+ .22*q*q);j?c.lineTo(X,Y):c.moveTo(X,Y)}c.stroke()}}}
 c.restore()}
function city(base,sc,col,seed,litA=0,t=0,off=0){let x=-200-((off%1)+1)%1*0;x+=off;let i=0;while(x<W+300){const w=(90+h(i,seed)*130)*sc,ht=(60+h(i,seed+1)*110)*sc,temple=h(i,seed+2)>.86;
  if(x+w>-100){c.fillStyle=rgb(col);if(temple){c.fillRect(x-10*sc,base-ht*.18,w*1.3,400);for(let k=0;k<6;k++)c.fillRect(x+k*w*.23,base-ht*1.15,w*.09,ht);c.fillRect(x-6*sc,base-ht*1.25,w*1.28,ht*.14);c.beginPath();c.moveTo(x-14*sc,base-ht*1.24);c.lineTo(x+w*.63,base-ht*1.62);c.lineTo(x+w*1.3,base-ht*1.24);c.fill()}
  else{c.fillRect(x,base-ht,w+2,ht+500);c.beginPath();c.moveTo(x-9*sc,base-ht+4);c.lineTo(x+w*.5,base-ht-30*sc);c.lineTo(x+w+9*sc,base-ht+4);c.fill();
   if(litA>0)for(let k=0;k<3;k++)if(h(i*7+k,seed+4)>.55){c.fillStyle=`rgba(255,${150+h(i,k)*50},70,${litA*(.7+.3*Math.sin(t*9+i*3+k))})`;c.fillRect(x+w*(.18+k*.27),base-ht*.62,9*sc,15*sc)}}}
  x+=w*(temple?1.35:1);i++}}
// ---------- people ----------
function limb(x,y,a1,l1,a2,l2,w){const x1=x+Math.sin(a1)*l1,y1=y+Math.cos(a1)*l1,x2=x1+Math.sin(a2)*l2,y2=y1+Math.cos(a2)*l2;c.lineCap='round';c.lineJoin='round';c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(x1,y1);c.stroke();c.lineWidth=w*.78;c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke();return[x2,y2]}
function body(x,y,ht,p,col,tun){const u=ht/8,f=p.dir||1;c.save();c.translate(x,y+(p.bob||0)*u);c.scale(f,1);c.rotate(0);
 const L=p.lean||0,hx=0,hy=-3.85*u,sx=hx+Math.sin(L)*2.65*u,sy=hy-Math.cos(L)*2.65*u;c.strokeStyle=c.fillStyle=col;
 const leg=(a,k)=>{const e=limb(hx,hy,a,1.9*u,a-k,1.85*u,.62*u);c.lineWidth=.38*u;c.beginPath();c.moveTo(e[0],e[1]);c.lineTo(e[0]+.55*u*Math.cos(k*.6),e[1]+.1*u+.3*u*Math.sin(k*.6)*0);c.stroke()};
 if(p.front){for(const q of[-1,1]){limb(q*.36*u,hy,q*.05,1.9*u,0,1.85*u,.6*u);c.beginPath();c.ellipse(q*.5*u,-.02*u,.36*u,.17*u,0,0,7);c.fill()}}else{leg(p.l1??.1,p.k1??0);leg(p.l2??-.1,p.k2??0)}
 const fa=p.front?(a,e,q)=>limb(sx+q*.78*u,sy+.3*u,a,1.35*u,a+e,1.3*u,.4*u):0;const arm=(a,e)=>limb(sx,sy+.25*u,a,1.35*u,a+e,1.3*u,.42*u);if(!p.front)arm(p.a2??-.15,p.e2??.15);
 c.fillStyle=tun;c.beginPath();const hem=p.long?-.6*u:-2*u,hw=(p.long?1.15:1.0)*u,sw=(p.sway||0)*u;
 c.moveTo(sx-.82*u,sy+.05*u);c.quadraticCurveTo(sx,sy-.32*u,sx+.82*u,sy+.05*u);c.quadraticCurveTo(hx+.55*u,(sy+hy)/2,hx+.68*u,hy);c.quadraticCurveTo(hx+.9*u+sw*.4,(hy+hem)/2,hx+hw+sw,hem);c.quadraticCurveTo(hx+sw,hem+.22*u,hx-hw+sw,hem);c.quadraticCurveTo(hx-.85*u+sw*.4,(hy+hem)/2,hx-.68*u,hy);c.quadraticCurveTo(hx-.55*u,(sy+hy)/2,sx-.82*u,sy+.05*u);c.fill();
 if(p.cape){c.beginPath();c.moveTo(sx-.7*u,sy);c.quadraticCurveTo(sx-1.9*u,sy+1.5*u,sx-2.6*u-sw,hy+.6*u+Math.sin(p.cape*2)*.3*u);c.quadraticCurveTo(sx-1.3*u,hy+.9*u,hx-.3*u,hy);c.fill()}
 c.strokeStyle=c.fillStyle=col;if(p.front){fa(p.a1??.2,p.e1??-.1,1);fa(p.a2??-.2,p.e2??.1,-1)}else arm(p.a1??.15,p.e1??.15);
 const nx=sx+Math.sin(L+(p.hd||0))*.8*u,ny=sy-Math.cos(L+(p.hd||0))*.8*u;c.lineWidth=.42*u;c.beginPath();c.moveTo(sx,sy);c.lineTo(nx,ny);c.stroke();
 c.beginPath();c.ellipse(nx+.05*u,ny-.15*u,.46*u,.56*u,L,0,7);c.fill();c.beginPath();c.ellipse(nx-.12*u,ny-.3*u,.5*u,.48*u,L,0,7);c.fill();
 if(p.long){c.beginPath();c.ellipse(nx-.5*u,ny-.25*u,.3*u,.28*u,0,0,7);c.fill()}
 if(p.hair){c.beginPath();c.moveTo(nx-.5*u,ny-.5*u);c.quadraticCurveTo(nx-1.1*u,ny+.3*u,nx-.75*u,ny+1.3*u);c.lineTo(nx+.1*u,ny+.4*u);c.fill()}
 if(p.cushion){c.fillStyle=p.cushion;c.beginPath();c.ellipse(nx-.05*u,ny-.78*u,1.15*u,.38*u,L+.05,0,7);c.fill();c.strokeStyle=p.cushion;c.lineWidth=.12*u;c.beginPath();c.moveTo(nx+.6*u,ny-.6*u);c.lineTo(nx+.1*u,ny+.5*u);c.stroke()}
 c.restore()}
function person(x,y,ht,p,o={}){const col=o.col||'#0b0607',tun=o.tun||col;if(o.sh)
 {c.save();c.globalAlpha=.35;c.fillStyle='#000';c.beginPath();c.ellipse(x,y+ht*.01,ht*.17,ht*.03,0,0,7);c.fill();c.restore()}
 if(o.rim){const d=ht*.011*(o.rs||1);body(x+d,y-d*.5,ht,p,o.rim,o.rim)}body(x,y,ht,p,col,tun)}
const runP=ph=>({l1:Math.sin(ph)*.95+.1,k1:cl(-Math.cos(ph)*1.1+.45,0,1.7),l2:Math.sin(ph+Math.PI)*.95+.1,k2:cl(Math.cos(ph)*1.1+.45,0,1.7),a1:Math.sin(ph+Math.PI)*1.0,e1:1.25,a2:Math.sin(ph)*1.0,e2:1.25,lean:.24,bob:-Math.abs(Math.cos(ph))*.35,sway:-.35});
const walkP=ph=>({l1:Math.sin(ph)*.42,k1:cl(-Math.cos(ph)*.5,0,.6),l2:-Math.sin(ph)*.42,k2:cl(Math.cos(ph)*.5,0,.6),a1:-Math.sin(ph)*.4,e1:.25,a2:Math.sin(ph)*.4,e2:.25,bob:-Math.abs(Math.cos(ph))*.06});
// ---------- 3D street ----------
const F=1150;let cam={x:0,y:1.65,z:0,vy:820};
const pr=(X,Y,Z)=>{const z=Math.max(.25,Z-cam.z);return[540+(X-cam.x)*F/z,cam.vy-(Y-cam.y)*F/z,F/z]};
function quad(pts,col){c.fillStyle=col;c.beginPath();pts.forEach((p,i)=>{const q=pr(...p);i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1])});c.closePath();c.fill()}
const PAL={day:{sky:[[0,[72,120,150]],[.42,[238,196,140]],[1,[238,196,140]]],w:[[196,92,58],[222,170,110],[232,206,165],[176,70,48]],fog:[238,196,140],gr:[150,122,98],roof:[150,66,42],door:[60,30,22],amb:1,fd:42},
 night:{sky:[[0,[14,6,10]],[.3,[60,14,12]],[.44,[190,62,22]],[1,[60,18,12]]],w:[[74,28,24],[92,44,32],[84,48,40],[62,22,20]],fog:[128,42,20],gr:[52,30,28],roof:[36,14,14],door:[255,150,60],amb:.8,fd:26},
 ash:{sky:[[0,[44,48,58]],[.44,[142,146,152]],[1,[120,122,126]]],w:[[88,82,84],[108,104,104],[118,116,116],[80,76,80]],fog:[142,146,152],gr:[128,128,130],roof:[134,136,140],door:[38,36,40],amb:.9,fd:24}};
function street(t,pal,o={}){const p=PAL[pal];const fg=(k,z)=>rgb(mix(k,p.fog,1-Math.exp(-Math.max(0,z-cam.z)/p.fd)));
 grad(p.sky,0,cam.vy/.44);if(o.back)o.back();
 const hy=cam.vy;const G=c.createLinearGradient(0,hy,0,H);G.addColorStop(0,rgb(p.fog));G.addColorStop(.12,rgb(mix(p.gr,p.fog,.5)));G.addColorStop(1,rgb(mix(p.gr,[0,0,0],.45)));c.fillStyle=G;c.fillRect(-200,hy,W+400,H);
 for(let z=46;z>cam.z+.3;z-=.9){const zi=Math.round(z/.9);z=zi*.9;for(let k=0;k<6;k++){const x0=-2.3+k*.77+(zi%2)*.3;const m=mix(p.gr,[0,0,0],.12+h(zi*9+k,2)*.3);quad([[x0,0,z],[Math.min(2.35,x0+.7),0,z],[Math.min(2.35,x0+.7),0,Math.max(cam.z+.26,z-.8)],[x0,0,Math.max(cam.z+.26,z-.8)]],fg(m,z))}}
 for(const s of[-1,1]){for(let i=11;i>=0;i--){const z0=i*4.2-1,z1=z0+4.2;if(z1<cam.z+.3)continue;const a=Math.max(z0,cam.z+.26),X=s*3.7,ht=4+h(i,s+5)*2.4,col=p.w[Math.floor(h(i,s+9)*4)];const drop=o.drop&&o.drop(i,s)||0,hh=ht*(1-drop*.62);
   quad([[s*2.4,0,z1],[X,.32,z1],[X,.32,a],[s*2.4,.0,a]],fg(mix(p.gr,[255,255,255],.12),z0));quad([[s*2.4,.32,z1],[X,.32,z1],[X,.32,a],[s*2.4,.32,a]],fg(mix(p.gr,[255,255,255],.2),z0));
   quad([[X,0,z1],[X,hh,z1],[X,hh,a],[X,0,a]],fg(mix(col,[0,0,0],s>0?.12:.3),z0));
   quad([[X,0,z1],[X,1.35,z1],[X,1.35,a],[X,0,a]],fg(mix(col,[60,10,8],.55),z0));
   if(drop<.3){const e0=X-s*.7,y0=ht-.12;quad([[X,ht+.05,z1],[e0,y0,z1],[e0,y0,a],[X,ht+.05,a]],fg(mix(p.roof,[0,0,0],.55),z0));quad([[e0,y0,z1],[e0,y0+.26,z1],[e0,y0+.26,a],[e0,y0,a]],fg(p.roof,z0));
    for(let k=0;k<10;k++){const zz=z0+.2+k*.42;if(zz>cam.z+.5&&zz<z1){const q=pr(e0,y0+.13,zz);c.fillStyle=fg(mix(p.roof,[0,0,0],.4),z0);c.beginPath();c.ellipse(q[0],q[1],q[2]*.035,q[2]*.11,0,0,7);c.fill()}}
    quad([[X,ht+.05,a],[e0,y0,a],[e0,y0+.26,a],[X,ht+.4,a]],fg(mix(p.roof,[0,0,0],.25),z0))}
   const dz=z0+1.3;if(dz>cam.z+.3){const open=o.door?o.door(i,s):(pal==='night'?1:0);const dc=pal==='night'?mix([20,8,8],p.door,open):p.door;quad([[X-s*.02,.32,dz+1.3],[X-s*.02,2.5,dz+1.3],[X-s*.02,2.5,dz],[X-s*.02,.32,dz]],fg(dc,z0));
    if(pal==='night'&&open>.05){const q=pr(X,1.4,dz+.6);glow(q[0],q[1],q[2]*2.4,[255,120,40],.5*open)}
    if(h(i,s+20)>.4)quad([[X-s*.03,3.1,dz+3],[X-s*.03,3.6,dz+3],[X-s*.03,3.6,dz+2.4],[X-s*.03,3.1,dz+2.4]],fg(p.door==PAL.night.door?[24,9,9]:p.door,z0))}
   if(o.fire&&h(i,s+31)>.5){const q=pr(X,ht,z0+2);glow(q[0],q[1],q[2]*3.2,[255,95,25],.45+.12*Math.sin(t*11+i))}}}
 for(const z of[7.5,15])if(z>cam.z+.6)for(let k=-1;k<2;k++)quad([[k*1.25-.4,.3,z],[k*1.25+.4,.3,z],[k*1.25+.4,.02,z-.02],[k*1.25-.4,.02,z-.02]],fg(mix(p.gr,[0,0,0],.25),z)),quad([[k*1.25-.4,.3,z+.5],[k*1.25+.4,.3,z+.5],[k*1.25+.4,.3,z],[k*1.25-.4,.3,z]],fg(mix(p.gr,[255,255,255],.12),z));
}
function pp(X,Z,ht,p,o={}){const q=pr(X,o.y||0,Z);if(Z-cam.z>.5)person(q[0],q[1],ht*q[2],p,{sh:1,...o})}
// ---------- weather ----------
function stones(t,n,a=1,sp=1){for(let i=0;i<n;i++){const d=h(i,1),v=(1500+d*1500)*sp,y=((h(i,2)*2600+t*v)%2600)-300,x=h(i,3)*1300-100+(y*.12),s=4+d*d*26;c.save();c.globalAlpha=a;c.strokeStyle='rgba(255,130,50,.2)';c.lineWidth=s*.28;c.beginPath();c.moveTo(x,y);c.lineTo(x-10-s*.6,y-60-s*4);c.stroke();c.translate(x,y);c.rotate(t*7*(d-.5)+i);c.fillStyle=d>.8?'#140a0a':'#2c1a18';c.beginPath();for(let k=0;k<7;k++){const A=k/7*6.28,R=s*(.7+h(i*7+k)*.5);c.lineTo(Math.cos(A)*R,Math.sin(A)*R)}c.fill();c.restore()}}
function embers(t,n,a=1){c.save();c.globalCompositeOperation='lighter';for(let i=0;i<n;i++){const d=h(i,4),y=H+50-((h(i,5)*2100+t*(70+d*230))%2100),x=h(i,6)*W+Math.sin(t*1.3+i)*50,s=1.5+d*4.5;c.fillStyle=`rgba(255,${110+d*90},40,${a*(.35+.65*Math.abs(Math.sin(t*3+i)))})`;c.beginPath();c.arc(x,y,s,0,7);c.fill()}c.restore()}
function ash(t,n,a=1){for(let i=0;i<n;i++){const d=h(i,7),y=((h(i,8)*2100+t*(45+d*120))%2100)-90,x=h(i,9)*W+Math.sin(t*.6+i*2)*60;c.fillStyle=`rgba(225,225,228,${a*(.25+d*.6)})`;c.beginPath();c.arc(x,y,1.5+d*d*9,0,7);c.fill()}}
function haze(t,set,y,n,a,z0=500){for(let i=0;i<n;i++){const z=z0+h(i,11)*400,x=((h(i,12)*1700+t*(20+h(i,13)*30))%1700)-300;c.globalAlpha=a;c.drawImage(P[set][i%4],x-z/2,y+h(i,14)*180-z/2,z,z)}c.globalAlpha=1}
// ---------- tablet ----------
const RULES=['I. No te metas\nbajo techo','II. No vuelvas\na por nadie','III. Cuando pare,\nCORRE'],R4='La última vez\nno volviste';
function scratch(txt,x,y,sz,p,col='#f1dcb4',gl=0){c.save();c.font=`${sz}px Rock`;c.textBaseline='alphabetic';const ls=txt.split('\n');const tot=ls.reduce((s,l)=>s+l.length,0);let done=p*tot;ls.forEach((l,i)=>{const f=cl(done/l.length);done-=l.length;if(f<=0)return;const w=c.measureText(l).width+20;c.save();c.beginPath();c.rect(x-20,y+i*sz*1.55-sz*1.6,(w+20)*f,sz*2.4);c.clip();c.fillStyle='rgba(0,0,0,.6)';c.fillText(l,x+3,y+i*sz*1.55+4);if(gl){c.shadowColor=`rgba(255,60,20,${gl})`;c.shadowBlur=40}c.fillStyle=col;c.fillText(l,x,y+i*sz*1.55);c.restore();if(f<1&&p<1)glow(x+w*f-20,y+i*sz*1.55-sz*.3,50,[255,170,80],.8)});c.restore()}
function hand(s,x,y){c.save();c.translate(x,y);c.scale(s,1);const G=c.createLinearGradient(-60,0,190,0);G.addColorStop(0,'#c67c50');G.addColorStop(.6,'#7a3f28');G.addColorStop(1,'#2c1410');c.fillStyle=G;
 c.beginPath();c.moveTo(40,-160);c.bezierCurveTo(150,-190,230,-60,240,120);c.lineTo(330,760);c.lineTo(80,760);c.bezierCurveTo(60,420,20,300,30,180);c.fill();
 c.beginPath();c.moveTo(105,70);c.bezierCurveTo(60,-20,10,-80,-62,-112);c.bezierCurveTo(-112,-128,-128,-70,-84,-46);c.bezierCurveTo(-30,-10,10,60,30,170);c.closePath();c.fill();
 c.fillStyle='rgba(255,214,180,.55)';c.beginPath();c.ellipse(-86,-88,25,15,.45,0,7);c.fill();
 c.strokeStyle='rgba(40,14,8,.45)';c.lineWidth=4;c.beginPath();c.moveTo(105,70);c.bezierCurveTo(60,-20,10,-80,-40,-100);c.stroke();c.beginPath();c.moveTo(-8,-52);c.quadraticCurveTo(6,-46,10,-62);c.stroke();c.restore()}
function tablet(o){const{sc=1,x=540,y=780,rot=0,r=[1,1,1],r4=0,hi=-1,hands=1,cold=0}=o;c.save();c.translate(x,y);c.rotate(rot);c.scale(sc,sc);
 c.fillStyle='rgba(0,0,0,.5)';c.beginPath();c.roundRect(-385,-505,790,1050,26);c.fill();
 let G=c.createLinearGradient(-400,-500,400,500);G.addColorStop(0,'#a8683a');G.addColorStop(.5,'#6d3c20');G.addColorStop(1,'#3a1d10');c.fillStyle=G;c.beginPath();c.roundRect(-400,-520,800,1040,24);c.fill();
 c.strokeStyle='rgba(30,10,5,.35)';c.lineWidth=3;for(let i=0;i<16;i++){c.beginPath();const X=-390+i*4+(i>7?718:0);c.moveTo(X,-515);c.bezierCurveTo(X+6,-200,X-7,200,X+3,515);c.stroke()}
 G=c.createRadialGradient(-60,-160,60,0,0,680);G.addColorStop(0,cold?'#34302f':'#43261c');G.addColorStop(1,'#120a09');c.fillStyle=G;c.beginPath();c.roundRect(-340,-460,680,920,10);c.fill();c.strokeStyle='rgba(0,0,0,.6)';c.lineWidth=8;c.stroke();
 c.strokeStyle='rgba(255,220,180,.05)';c.lineWidth=2;for(let i=0;i<40;i++){const X=-330+h(i,50)*640,Y=-450+h(i,51)*880;c.beginPath();c.moveTo(X,Y);c.lineTo(X+h(i,52)*90-30,Y+h(i,53)*50-20);c.stroke()}
 const ys=[-345,-130,85];RULES.forEach((q,i)=>{c.globalAlpha=hi>=0&&hi!==i?.38:1;scratch(q,-300,ys[i],56,r[i],hi===i?'#ffd27a':'#f1dcb4',hi===i?.9:0)});c.globalAlpha=1;
 if(r4>0)scratch(R4,-300,300,56,r4,'#ff5a34',1);
 if(hands){hand(1,415,330);hand(-1,-415,330)}c.restore()}
// ---------- bakery ----------
function bakery(t,o={}){grad([[0,[26,12,10]],[.5,[66,30,20]],[1,[22,10,8]]]);
 for(let r=0;r<26;r++)for(let k=-1;k<9;k++){const x=k*140+(r%2)*70,y=r*74;c.fillStyle=rgb(mix([92,42,26],[40,18,14],h(r*13+k)*.8));c.fillRect(x+4,y+4,132,66)}
 const fl=.85+.15*Math.sin(t*13)*Math.sin(t*7.3);const X=540,Y=900;
 c.fillStyle='#2a1410';c.beginPath();c.arc(X,Y,375,Math.PI,0);c.lineTo(X+375,Y+190);c.lineTo(X-375,Y+190);c.fill();
 for(let i=0;i<17;i++){const a=Math.PI+i/16.5*Math.PI;c.save();c.translate(X+Math.cos(a+.09)*325,Y+Math.sin(a+.09)*325);c.rotate(a+.09+Math.PI/2);c.fillStyle=rgb(mix([190,96,52],[120,54,32],h(i,60)));c.fillRect(-28,-46,56,92);c.restore()}
 const G=c.createRadialGradient(X,Y+60,20,X,Y,300);G.addColorStop(0,`rgba(255,225,130,1)`);G.addColorStop(.4,'rgba(255,130,35,1)');G.addColorStop(1,'rgba(90,18,8,1)');c.fillStyle=G;c.beginPath();c.arc(X,Y,275,Math.PI,0);c.lineTo(X+275,Y+150);c.lineTo(X-275,Y+150);c.fill();
 c.save();c.clip();for(let i=0;i<34;i++){const ph=(h(i)+t*(.7+h(i,2)*.6))%1,z=(130+h(i,3)*90)*(1-ph*.6);c.globalAlpha=(1-ph)*.7;c.globalCompositeOperation='lighter';c.drawImage(P.fire[i%4],X-270+h(i,4)*540-z/2,Y+70-ph*300-z/2,z,z)}c.restore();c.globalAlpha=1;
 c.fillStyle='#51281b';c.fillRect(X-420,Y+140,840,60);c.fillStyle='#e08a48';c.fillRect(X-420,Y+140,840,7);
 for(const [bx,by,s] of[[X-170,Y+118,1],[X+5,Y+122,1.08],[X+180,Y+117,.98]])loaf(bx,by,92*s);
 for(const s of[-1,1]){const mx=540+s*430;c.fillStyle='#170b09';c.beginPath();c.moveTo(mx-150,1180);c.lineTo(mx-60,1330);c.lineTo(mx-165,1520);c.lineTo(mx+165,1520);c.lineTo(mx+60,1330);c.lineTo(mx+150,1180);c.fill();c.fillRect(mx-190,1520,380,400);c.strokeStyle='rgba(255,130,50,.6)';c.lineWidth=5;c.beginPath();c.moveTo(mx-s*150,1180);c.lineTo(mx-s*60,1330);c.lineTo(mx-s*165,1520);c.stroke()}
 glow(X,Y,900,[255,110,30],.42*fl);embers(t,50,.7)}
function loaf(x,y,r){c.save();c.translate(x,y);c.scale(1,.5);const G=c.createRadialGradient(0,-r*.4,r*.1,0,0,r);G.addColorStop(0,'#f0ad5c');G.addColorStop(.7,'#a35a26');G.addColorStop(1,'#3e1a0c');c.fillStyle=G;c.beginPath();c.arc(0,0,r,0,7);c.fill();c.strokeStyle='rgba(50,18,8,.75)';c.lineWidth=r*.07;for(let i=0;i<4;i++){const a=i*Math.PI/4+.2;c.beginPath();c.moveTo(Math.cos(a)*r,Math.sin(a)*r);c.lineTo(-Math.cos(a)*r,-Math.sin(a)*r);c.stroke()}c.restore()}
// ---------- wide landscape ----------
function vista(t,o){const{sky,set='dark',grow=1,lava=1,vc=[44,18,18],pl=1,c1=[34,12,13],c2=[14,6,8],lit=.9,cx=540,ht=640,base=1130,ph=880}=o;grad(sky);if(o.behind)o.behind();
 if(lava>0)glow(cx,base-ht,620,[255,80,20],.55*lava);if(pl)plume(cx,base-ht+20,ph,t,grow,set);
 if(lava>0){c.save();c.globalCompositeOperation='lighter';for(let i=0;i<70;i++){const p=(h(i)+t*(.45+h(i,1)*.4))%1,a=(h(i,2)-.5)*1.7,v=420+h(i,3)*420;const x=cx+Math.sin(a)*v*p,y=base-ht-Math.cos(a)*v*p+720*p*p;c.fillStyle=`rgba(255,${130+h(i,4)*90},50,${(1-p)*lava})`;c.beginPath();c.arc(x,y,3+h(i,5)*7,0,7);c.fill()}c.restore()}
 volcano(cx,base,900,ht,vc,lava,t);if(lava>0)glow(cx,base-ht,240,[255,170,70],.8*lava);if(o.mid)o.mid();city(base+60,.75,c1,1,lit*.7,t,o.off1||0);city(base+215,1.35,c2,20,lit,t,o.off2||0)}
const RED=[[0,[10,4,8]],[.3,[70,14,14]],[.58,[215,78,26]],[.7,[120,34,18]],[1,[8,3,5]]];
const DAY=[[0,[66,122,152]],[.45,[236,190,132]],[.6,[246,214,160]],[1,[196,140,92]]];
function title(txt,y,sz,col='#ffe9c4',a=1,sp=0){c.save();c.globalAlpha=a;c.font=`${sz}px Cinzel`;c.textAlign='center';c.letterSpacing=sp+'px';c.lineJoin='round';c.strokeStyle='rgba(12,3,4,.92)';c.lineWidth=sz*.16;c.shadowColor='rgba(0,0,0,.8)';c.shadowBlur=26;c.strokeText(txt,540+sp/2,y);c.shadowBlur=0;c.fillStyle=col;c.fillText(txt,540+sp/2,y);c.restore()}
const crowd=[[-1.7,9,0],[1.5,11,1],[-.8,13,1],[1.9,15.5,0],[-1.9,17,1],[.7,19,0],[1.1,7.6,1],[-1.4,22,0]];
// ---------- shots: [orig start, fn(tl, p, t)] ----------
const S=[
[0,(l,p,t)=>{vista(t+20,{sky:RED,grow:1});if(l%1.1<.16)bolt(500,120,430,520,Math.floor(l/1.1)*3+2,1-(l%1.1)/.16);embers(t,90);c.fillStyle='#070203';c.beginPath();c.moveTo(-50,1420);c.quadraticCurveTo(540,1180,1130,1420);c.lineTo(1130,2000);c.lineTo(-50,2000);c.fill();c.strokeStyle='rgba(255,120,50,.55)';c.lineWidth=4;c.beginPath();c.moveTo(-50,1420);c.quadraticCurveTo(540,1180,1130,1420);c.stroke();person(540,1306,430,{front:1},{rim:'#ff8a3a',tun:'#8a1613'});
  const s=Math.max(0,64800-Math.floor(l*37));const f=x=>String(x).padStart(2,'0');title('TE QUEDAN',330,78);title(`${f(s/3600|0)}:${f((s/60|0)%60)}:${f(s%60)}`,480,158,'#ff5a2c')}],
[2.7,(l,p,t)=>{cam={x:0,y:1.7,z:lp(0,1.6,p),vy:800};street(t,'day',{back(){volcano(540,810,620,430,[122,92,96],0,t);c.globalAlpha=.8;for(let i=0;i<9;i++){const q=(i/9+t*.05)%1,z=50+q*150;c.globalAlpha=.75*(1-q);c.drawImage(P.day[i%4],560+q*110-z/2,385-q*230-z/2,z,z)}c.globalAlpha=1}});
  const cs=[['#5b2a1d','#e9d9b8'],['#4b2218','#8fa58a'],['#6b3422','#d99a4e'],['#4b2218','#e6e0d2']];[...crowd].sort((a,b)=>b[1]-a[1]).forEach(([x,z,f],i)=>{const d=f?1:-1;pp(x+d*l*.32,z+cam.z,1.68,{...walkP(t*6+i*2),dir:d,long:i%3==0},{col:cs[i%4][0],tun:cs[i%4][1]})});
  pp(0,5.6+cam.z,1.75,{front:1},{col:'#4a2015',tun:'#b3261c'});title('79 d.C.',330,96,'#fff1d2',ss(0,.3,l))}],
[6.0,(l,p,t)=>{c.save();const z=1.25-.18*eo(l/2);c.translate(540,900);c.scale(z,z);c.rotate(.05*(1-eo(l/1.4)));c.translate(-540,-900);bakery(t);c.restore();
  const o=l<.55?eo(l/.5)*.55:l<.8?lp(.55,.05,(l-.55)/.25):eo((l-.8)/.5)*1.3;c.fillStyle='#050203';for(const s of[-1,1]){c.beginPath();c.moveTo(-50,s<0?-50:H+50);c.lineTo(W+50,s<0?-50:H+50);c.lineTo(W+50,900+s*o*300);c.quadraticCurveTo(540,900+s*o*1500,-50,900+s*o*300);c.fill()}}],
[8.1,(l,p,t)=>{c.save();const z=1.75+.22*p;c.translate(540,860);c.scale(z,z);c.translate(-540,-985);bakery(t);c.restore()}],
[9.8,(l,p,t)=>{bakery(t);c.fillStyle='rgba(8,3,3,.55)';c.fillRect(0,0,W,H);const e=eo(l/.7);tablet({y:lp(2100,800,e),sc:.92+.05*p,rot:.12*(1-e)+Math.sin(t*1.3)*.008,r:[0,0,0]})}],
[12.82,(l,p,t)=>{bakery(t);c.fillStyle='rgba(8,3,3,.62)';c.fillRect(0,0,W,H);const q=[l/1.7,(l-2.35)/1.7,(l-4.7)/1.9],i=l<2.3?0:l<4.66?1:2;const k=[0,2.3,4.66][i],kick=Math.exp(-(l-k)*6);tablet({y:lp(1010,[1030,860,690][i],eo((l-k)/.4)+0)||800,sc:1.12+.05*kick+.012*(l-k),rot:Math.sin(t*1.3)*.008+[-.012,.012,-.01][i],r:q.map(v=>cl(v)),hi:i})}],
[20.09,(l,p,t)=>{if(l<2.1){bakery(t);c.fillStyle='rgba(8,3,3,.66)';c.fillRect(0,0,W,H);tablet({y:760,sc:1.02+l*.09,rot:-.02+Math.sin(t)*.01})}
  else{const m=l-2.1;grad([[0,[96,42,28]],[.6,[52,22,16]],[1,[16,7,6]]]);for(let i=0;i<60;i++){c.fillStyle=`rgba(${h(i)>.5?'255,190,140':'0,0,0'},.05)`;c.beginPath();c.ellipse(h(i,1)*W,h(i,2)*H,40+h(i,3)*180,20+h(i,4)*70,h(i),0,7);c.fill()}glow(250,500,900,[255,120,40],.4);
   c.save();c.translate(540,560);c.rotate(-.03);c.fillStyle='#6d3c20';c.fillRect(-440,-190,880,350);c.fillStyle='#1b0f0c';c.fillRect(-405,-155,810,280);scratch('CORRE',-300,65,150,1);c.restore();
   c.save();c.translate(540,1030);c.rotate(-.03);scratch('CORRE',-300,65,150,cl(m/1.0),m>1.15?'#ff5a34':'#17100e',m>1.15?1:0);c.restore();
   const q=cl(m/1.0),hx=250+q*600,hy=1095-q*20+Math.sin(t*22)*24*(q<1);c.save();c.translate(hx,hy);c.strokeStyle='#0d0605';c.lineCap='round';c.lineWidth=20;c.beginPath();c.moveTo(0,0);c.lineTo(85,95);c.stroke();c.fillStyle='#7a3f28';c.beginPath();c.ellipse(120,150,86,66,.7,0,7);c.fill();for(let i=0;i<3;i++){c.strokeStyle=['#a8623f','#94532f','#7f4528'][i];c.lineWidth=36;c.beginPath();c.moveTo(150+i*8,125+i*32);c.lineTo(62+i*12,82+i*34);c.stroke()}c.strokeStyle='#6a3522';c.lineWidth=118;c.beginPath();c.moveTo(170,215);c.lineTo(420,760);c.stroke();c.restore();
   if(m>1.15)title('ES TU LETRA',360,94,'#ff5a2c',ss(1.15,1.35,m))}}],
[24.45,(l,p,t)=>{const b=M(26.8)-M(24.45);const e=l-b;const sh=e>0?Math.exp(-e*1.1)*34:l*2;c.save();c.translate((h(Math.floor(t*30))-.5)*sh*2,(h(Math.floor(t*30),2)-.5)*sh*2);const z=1.0+.1*eo(l/b)+(e>0?.12*eo(e/.4):0);c.translate(540,700);c.scale(z,z);c.translate(-540,-700);
  const k=cl(e/1.6);vista(t+10,{sky:DAY.map(([a,q],i)=>[a,mix(q,RED[Math.min(i+(i>2?1:0),4)][1],k*.75)]),grow:e>0?cl(.12+e*.36):0,pl:e>0,lava:e>0?1:0,vc:mix([112,82,84],[60,26,24],k),c1:mix([170,96,66],[60,22,18],k),c2:mix([98,46,34],[22,9,9],k),lit:k,behind(){if(e<0)glow(800,330,420,[255,240,190],.7)}});
  if(e>0){c.strokeStyle=`rgba(255,235,205,${.8*Math.exp(-e*2.2)})`;c.lineWidth=26*Math.exp(-e);c.beginPath();c.ellipse(540,490,e*1500,e*1050,0,0,7);c.stroke();stones(t,cl(e-.8)*26|0,.9)}c.restore();
  if(e>0){c.fillStyle=`rgba(255,240,215,${Math.exp(-e*5.5)})`;c.fillRect(0,0,W,H)}}],
[27.07,(l,p,t)=>{const k=ss(0,1.5,l);c.save();c.translate((h(Math.floor(t*30))-.5)*8,0);vista(t+30,{sky:RED.map(([a,q])=>[a,mix(mix(q,[210,110,60],.45),mix(q,[0,0,0],.45),k)]),grow:1,ph:1000,behind(){},mid(){}});for(let i=0;i<46;i++){const s=i%2?1:-1,x=540+s*(cl(k*1.25-h(i)*.3)*(120+h(i,1)*640)),z=330+h(i,3)*330;c.globalAlpha=k;c.drawImage(P.dark[i%4],x-z/2,-40+h(i,2)*430-z/2,z,z)}c.globalAlpha=1;c.restore();if(l%.9<.14)bolt(300+h(Math.floor(l/.9))*500,60,400+h(Math.floor(l/.9),3)*300,560,Math.floor(l*3),1);embers(t,60)}],
[28.92,(l,p,t)=>{cam={x:.2,y:1.4,z:lp(.6,1.4,p),vy:900};street(t,'night',{fire:1,back(){volcano(540,910,560,380,[40,16,16],1,t);plume(540,540,520,t+20,1,'dark',90,.8)}});[...crowd].sort((a,b)=>b[1]-a[1]).forEach(([x,z,f],i)=>pp(x,z+cam.z-.8,1.68,{front:1,a1:i%2?2.5:.25,e1:i%2?.5:0,a2:i%3?-.25:-2.6,e2:i%3?0:-.5,long:i%3==0},{rim:'#ff7a30',tun:'#1b0b0b'}));stones(t,70);embers(t,40)}],
[31.0,(l,p,t)=>{cam={x:0,y:1.6,z:lp(1,2.6,p),vy:830};street(t,'night',{fire:1,back(){volcano(540,840,560,380,[40,16,16],1,t);plume(540,470,470,t+20,1,'dark',90,.8)}});for(let i=0;i<13;i++){const z=6.5+i*1.35,s=i%2?1:-1,x=lp((h(i,41)-.5)*5-s*.6,s*3.5,cl(l/2.1*(.7+h(i,2)*.6)));if(Math.abs(x)<3.3)pp(x,z+cam.z*.5,1.68,{...runP(t*13+i*2),dir:s,a1:i%3?1.9:2.8},{rim:'#ff7a30',tun:i%2?'#240d0c':'#0d0506'})}stones(t,70);embers(t,40)}],
[33.14,(l,p,t)=>{cam={x:0,y:1.55,z:lp(2.2,.4,eo(p)),vy:860};street(t,'night',{door:(i,s)=>cl(1.1-(l-.15*i-(s>0?.2:0))*1.7),back(){volcano(540,870,560,400,[40,16,16],1,t);plume(540,480,480,t+20,1,'dark',90,.8)}});pp(0,5.2+cam.z,1.78,{front:1,a1:.3,e1:.1,a2:-.3,e2:-.1},{rim:'#ff8a3a',rs:1.4,tun:'#7c1512'});stones(t,80);embers(t,50)}],
[36.08,(l,p,t)=>{const B=[1.45,2.65];const d=B.map(b=>eo((l-b)/.6)*(l>b));const sh=B.reduce((s,b)=>s+(l>b?Math.exp(-(l-b)*4)*26:0),0);c.save();c.translate((h(Math.floor(t*30))-.5)*2*sh,(h(Math.floor(t*30),2)-.5)*2*sh);cam={x:0,y:1.6,z:.9,vy:850};
  street(t,'night',{fire:1,door:()=>.7,drop:(i,s)=>i==2&&s<0?d[0]:i==2&&s>0?d[1]:i==3&&s<0?d[0]*.8:0,back(){volcano(540,860,560,400,[40,16,16],1,t);plume(540,470,480,t+20,1,'dark',90,.8)}});
  B.forEach((b,j)=>{if(l>b){const e=l-b,s=j?1:-1,q=pr(s*3,2.2,9.5);for(let i=0;i<26;i++){const z=(130+h(i,j)*230)*(.6+eo(e)*1),a=h(i,j+2)*6.28,R=eo(e/1.2)*(60+h(i,j+4)*300);c.globalAlpha=.85*(1-ss(.9,2.2,e));c.drawImage(P.surge[i%4],q[0]+Math.cos(a)*R-z/2,q[1]+Math.sin(a)*R*.7-z/2,z,z)}c.globalAlpha=1;for(let i=0;i<34;i++){const a=h(i,j+6)*Math.PI,v=350+h(i,j+7)*650,x=q[0]+Math.cos(a)*v*e,y=q[1]-Math.sin(a)*v*e+1300*e*e;c.save();c.translate(x,y);c.rotate(e*9*(h(i)-.5)+i);c.fillStyle=h(i,3)>.5?'#1c0c0b':'#5e2417';c.fillRect(-20,-9,34+h(i)*50,18);c.restore()}glow(q[0],q[1],520,[255,110,30],.7*Math.exp(-e*2))}});
  pp(0,4.6+cam.z,1.78,{...runP(t*3),lean:.12,l1:.35,l2:-.3,k1:.2,k2:.3,a1:.9,a2:-.8,dir:l>B[1]?-1:1},{rim:'#ff8a3a',rs:1.4,tun:'#7c1512'});c.restore();stones(t,60);embers(t,50)}],
[39.5,(l,p,t)=>{c.save();c.translate(0,-170+Math.abs(Math.sin(t*13))*-9);grad([[0,[12,5,9]],[.35,[92,22,16]],[.62,[236,104,34]],[1,[20,7,7]]]);plume(150,900,860,t+15,1,'dark',130,1.2);volcano(150,1180,760,420,[48,18,18],1,t);city(1200,.8,[52,18,16],3,.8,t,-l*130);c.save();c.globalCompositeOperation='lighter';for(let i=0;i<14;i++){const z=240+h(i)*180;c.globalAlpha=.4;c.drawImage(P.fire[i%4],((h(i,1)*1600-l*150)%1600)-z/2,1040+h(i,2)*60-Math.sin(t*8+i)*20-z/2,z,z)}c.restore();city(1330,1.6,[24,9,9],9,1,t,-l*420);c.fillStyle='#0c0506';c.fillRect(-50,1478,W+100,900);for(let i=0;i<30;i++){const x=((i*90-l*1050)%2700+2700)%2700-200;c.fillStyle='rgba(255,120,50,.22)';c.fillRect(x,1482+(i%3)*30,60,5)}
  person(520,1490,680,{...runP(t*14),cushion:'#d9b27a',cape:t*8},{rim:'#ff9a45',rs:.9,tun:'#8f1814'});c.restore();stones(t,90,1,1.1);embers(t,60)}],
[42.42,(l,p,t)=>{const s=M(43.75)-M(42.42),k=ss(s-.5,s+.2,l);cam={x:0,y:1.6,z:1+l*.12,vy:850};street(t,'ash',{back(){volcano(540,860,560,390,[96,96,104],0,t);haze(t*.3,'ash',430,12,.5)}});pp(0,5.2+cam.z,1.78,{front:1,cushion:'#cfc8bd'},{rim:'#dfe3ea',tun:'#6e1f1c',col:'#1d1b20'});haze(t*.4,'ash',1500,8,.28,700);if(k<1){c.save();c.globalAlpha=(1-k)*.8;c.globalCompositeOperation='multiply';c.fillStyle='#a8341c';c.fillRect(0,0,W,H);c.restore();stones(Math.min(l,s-.2),80,1-k)}ash(t,150,k);if(l>s)title('…',330,120,'#eef0f4',0)}],
[46.22,(l,p,t)=>{cam={x:0,y:1.5,z:lp(1.6,2.6,p),vy:850};street(t,'ash',{back(){volcano(540,860,560,390,[96,96,104],0,t);haze(t*.3,'ash',430,12,.5)}});
  const o={rim:'#dfe3ea',col:'#1d1b20',tun:'#33323a'};const hug=(x,z,q)=>{const e=eo((l-q)/.7);pp(x-lp(1.1,.21,e),z,1.72,{l1:.12,l2:-.05,a1:lp(.4,1.45,e),e1:.5,a2:lp(.1,1.2,e),e2:.6,lean:.1*e},{...o});pp(x+lp(1.1,.21,e),z,1.6,{l1:.12,l2:-.05,a1:lp(.4,1.6,e),e1:.4,a2:1.2*e,lean:.12*e,dir:-1,long:1},{...o,tun:'#4b4851'})};
  pp(1.9,13,1.7,{...walkP(t*4),dir:-1},o);pp(-2,14.5,1.7,{...walkP(t*4+1)},o);hug(-1.35,10.5,.9);hug(.85,8.3,1.1);pp(-.75,7.4,1.15,{l1:1.5,k1:1.5,l2:.3,k2:1.7,a1:.9,e1:1.6,lean:.35,hd:.4,bob:1.5},{...o});ash(t,150)}],
[50.42,(l,p,t)=>{grad([[0,[52,55,64]],[1,[22,22,27]]]);haze(t,'ash',500,9,.4,700);const b=Math.exp(-((l%0.85))*5);tablet({y:660-10*b,sc:1.18+.05*b+l*.03,hi:2,cold:1,rot:Math.sin(t*2)*.01});ash(t,80,.7);c.fillStyle=`rgba(200,20,10,${.16*b})`;c.fillRect(0,0,W,H)}],
[53.26,(l,p,t)=>{const s=M(56.2)-M(53.26),z2=l>s;cam={x:0,y:1.45,z:z2?lp(8.4,9.6,(l-s)/1.6):lp(0,4.5,ss(0,1,l/s)),vy:830};street(t,'ash',{back(){volcano(540,840,560,390,[84,78,84],.35,t);plume(540,470,470,t+20,1,'ash',90,.8)}});
  const Z=15,q=pr(0,0,Z);quad([[-3.7,0,Z],[-3.7,5,Z],[3.7,5,Z],[3.7,0,Z]],'#57494a');quad([[-4,4.7,Z-.1],[0,6.3,Z-.1],[4,4.7,Z-.1]],'#8b8c92');quad([[-.95,0,Z],[-.95,2.4,Z],[.95,2.4,Z],[.95,0,Z]],'#ffb25a');glow(q[0],q[1]-q[2]*1.2,q[2]*4,[255,110,35],.75+.1*Math.sin(t*12));{const w=pr(0,3.1,Z-.05);c.font=`${w[2]*.42}px Cinzel`;c.textAlign='center';c.fillStyle='#e8d6b8';c.fillText('PISTRINVM',w[0],w[1])}
  pp(0,Z-.2,1.15,{front:1,a1:2.45+Math.sin(t*9)*.15,e1:.2,a2:-2.45-Math.sin(t*9+1)*.15,e2:-.2,long:0,hair:1},{col:'#0a0505',rim:'#ffcf8a'});if(!z2)pp(.0,cam.z+3.6,1.78,{front:1},{col:'#141216',tun:'#6e1f1c',rim:'#dfe3ea'});ash(t,110,.8);embers(t,30,.7);
  }],
[57.6,(l,p,t)=>{grad([[0,[46,40,46]],[1,[16,12,14]]]);haze(t,'ash',500,9,.25,700);const a=M(58.8)-M(57.6);tablet({y:lp(800,560,ss(a-.2,a+.9,l)),sc:lp(1,1.22,ss(a-.2,a+.9,l)),rot:Math.sin(t*1.7)*.012,cold:1,r4:cl((l-a-.5)/1.9)*.02});if(l>a+.3)glow(540,1000,330,[255,50,20],.35*(.6+.4*Math.sin(t*9)));ash(t,60,.6)}],
[61.45,(l,p,t)=>{const j=Math.exp(-l*2)*8;c.fillStyle='#0b0506';c.fillRect(0,0,W,H);c.save();c.translate((h(t*30|0)-.5)*j,0);tablet({y:470,sc:1.3+l*.035,cold:1,r4:cl(l/2.0),hi:9,hands:1,rot:-.015});c.restore();glow(540,900,700,[200,20,10],.18+.1*Math.sin(t*6));embers(t,30,.6)}],
[63.95,(l,p,t)=>{const sh=10+l*8;c.save();c.translate((h(Math.floor(t*30))-.5)*sh*2,(h(Math.floor(t*30),2)-.5)*sh);const z=1.05+.1*p;c.translate(540,800);c.scale(z,z);c.translate(-540,-800);vista(t+40,{sky:RED,grow:1,ph:900,mid(){const k=eo(l/2.6);for(let i=0;i<150;i++){const q=Math.pow(h(i,70),.7)*k,s=h(i,71)*2-1,x=540+s*(60+q*720),y=530+q*600-Math.abs(s)*0+Math.sin(t*3+i)*12,zz=110+q*330*(.6+h(i,72)*.6);c.drawImage(P.surge[i%4],x-zz/2,y-zz*.6,zz,zz)}glow(540,560+k*500,600,[255,90,25],.3)}});c.restore();if(l%.7<.12)bolt(250+h(Math.floor(l/.7),4)*600,60,300+h(Math.floor(l/.7),5)*500,500,Math.floor(l/.7)+9,1);embers(t,100);if(l>M(66)-M(63.95)-.02)title('¿QUÉ HACES?',360,112,'#ffe9c4',1)}],
[67.03,(l,p,t)=>{const bT=M(69.04)-M(67.03),A=eo(l/.35),B=eo((l-bT)/.35);
  const half=(y0,on,f)=>{c.save();c.beginPath();c.rect(0,y0,W,960);c.clip();c.translate(0,y0);f();if(!on){c.globalCompositeOperation='multiply';c.fillStyle='#5a2a30';c.fillRect(0,0,W,960)};c.restore()};
  half(0,l<bT||l>M(71.4)-M(67.03),()=>{cam={x:0,y:1.3,z:9.2+l*.12,vy:600};street(t,'night',{fire:1});const Z=15,q=pr(0,0,Z);quad([[-3.7,0,Z],[-3.7,5,Z],[3.7,5,Z],[3.7,0,Z]],'#3a1814');quad([[-.95,0,Z],[-.95,2.4,Z],[.95,2.4,Z],[.95,0,Z]],'#ffb25a');glow(q[0],q[1]-150,620,[255,110,35],.7);pp(0,Z-.2,1.15,{front:1,a1:2.45+Math.sin(t*9)*.15,a2:-2.45,hair:1},{rim:'#ffcf8a'});embers(t,40)});
  half(960,l>bT,()=>{grad([[0,[14,8,18]],[.3,[150,52,30]],[.38,[240,130,60]],[1,[8,6,14]]],0,1250);const G=c.createLinearGradient(0,430,0,960);G.addColorStop(0,'#a5482c');G.addColorStop(1,'#0b0a16');c.fillStyle=G;c.fillRect(0,430,W,560);for(let i=0;i<70;i++){const q=h(i,80),y=435+q*q*520,w=(30+h(i,81)*150)*(.4+q);c.fillStyle=`rgba(255,${150+q*60},90,${.4-.3*q})`;c.fillRect(((h(i,82)*1200+t*30*(q+.2))%1200)-60,y+Math.sin(t*2+i)*3,w,3+q*4)}
   const bx=640,by=480+Math.sin(t*1.5)*8;c.save();c.translate(bx,by);c.rotate(Math.sin(t*1.2)*.04);c.fillStyle='#0c0608';c.beginPath();c.moveTo(-190,-20);c.quadraticCurveTo(-120,60,0,60);c.quadraticCurveTo(130,60,200,-50);c.quadraticCurveTo(150,0,-190,-20);c.fill();c.fillRect(-6,-260,12,270);c.fillStyle='#d8b98c';c.beginPath();c.moveTo(-110,-245);c.quadraticCurveTo(0,-215,120,-245);c.quadraticCurveTo(160,-140,110,-55);c.quadraticCurveTo(0,-30,-105,-55);c.quadraticCurveTo(-65,-140,-110,-245);c.fill();c.restore();
   c.fillStyle='#2a100d';c.beginPath();c.moveTo(-20,700);c.quadraticCurveTo(330,730,560,800);c.quadraticCurveTo(800,870,1100,900);c.lineTo(1100,1000);c.lineTo(-20,1000);c.fill();c.strokeStyle='rgba(255,190,130,.55)';c.lineWidth=5;c.beginPath();c.moveTo(-20,700);c.quadraticCurveTo(330,730,560,800);c.quadraticCurveTo(800,870,1100,900);c.stroke();person(260,830,360,{...runP(t*13),cushion:'#d9b27a'},{rim:'#ffb070',tun:'#8f1814'});stones(t,20)});
  c.fillStyle='#ffe9c4';c.fillRect(0,955,W,10);
  const card=(y,L,tx,a,on)=>{if(a<=0)return;c.save();c.translate(540,y);c.scale(.85+.15*a,.85+.15*a);c.globalAlpha=a;c.fillStyle=on?'#ffe9c4':'rgba(30,12,10,.9)';c.beginPath();c.roundRect(-430,-70,790,140,18);c.fill();c.fillStyle='#c22a17';c.beginPath();c.arc(-430,0,88,0,7);c.fill();c.strokeStyle='#ffe9c4';c.lineWidth=8;c.stroke();c.fillStyle='#fff3da';c.font='104px Cinzel';c.textAlign='center';c.fillText(L,-430,37);c.fillStyle=on?'#2a0d0a':'#ffe9c4';c.font='50px Mont';c.textAlign='left';c.fillText(tx,-315,18);c.restore()};
  c.save();c.translate(35,0);card(330,'A','VUELVES A POR ELLA',A,l<bT);card(1120,'B','SIGUES HACIA EL MAR',B,l>=bT);c.restore()}],
[71.42,(l,p,t)=>{vista(t+44,{sky:RED,grow:1,mid(){for(let i=0;i<150;i++){const q=Math.pow(h(i,70),.7),s=h(i,71)*2-1,x=540+s*(60+q*720),y=530+q*600+Math.sin(t*3+i)*12,zz=(110+q*330*(.6+h(i,72)*.6))*(1+l*.05);c.drawImage(P.surge[i%4],x-zz/2,y-zz*.6,zz,zz)}}});embers(t,110);if(l%1.3<.14)bolt(500,120,430,520,Math.floor(l/1.3)*3+2,1);c.fillStyle='#070203';c.beginPath();c.moveTo(-50,1420);c.quadraticCurveTo(540,1180,1130,1420);c.lineTo(1130,2000);c.lineTo(-50,2000);c.fill();c.strokeStyle='rgba(255,120,50,.55)';c.lineWidth=4;c.beginPath();c.moveTo(-50,1420);c.quadraticCurveTo(540,1180,1130,1420);c.stroke();person(540,1306,430+l*6,{front:1},{rim:'#ff8a3a',tun:'#8a1613'});title('¿SALES VIVO?',350,122,'#ff5a2c');title('POMPEYA · PARTE 1',450,50,'#ffe9c4',1)}]
];
// ---------- captions ----------
const HIDE=[[12.8,20.12],[61.4,63.95],[67.0,71.4]].map(a=>a.map(M));
const GR=[];{let g=[];WORDS.forEach((w,i)=>{g.push(w);const n=WORDS[i+1];const len=g.reduce((s,x)=>s+x[0].length+1,0);if(/[.,:?!]$|\.\.\.$/.test(w[0])||g.length>=4||!n||len+n[0].length>17){GR.push(g);g=[]}})}
function caps(t){if(HIDE.some(([a,b])=>t>=a-.03&&t<b))return;const i=GR.findIndex((g,k)=>t>=g[0][1]-.04&&t<Math.min(GR[k+1]?GR[k+1][0][1]-.04:1e9,g[g.length-1][2]+.5));if(i<0)return;const g=GR[i];c.save();let sz=88;c.font=sz+'px Mont';const T=g.map(w=>w[0].toUpperCase().replace(/[.,:]+$/,''));let sp=24,w=T.map(x=>c.measureText(x).width),tot=w.reduce((a,b)=>a+b,0)+sp*(T.length-1);const k=Math.min(1,900/tot),e=eo((t-g[0][1]+.04)/.13);c.translate(520,1385);c.scale(k*(.86+.14*e),k*(.86+.14*e));let x=-tot/2;c.lineJoin='round';T.forEach((s,j)=>{const on=t>=g[j][1]-.03;c.strokeStyle='rgba(8,2,3,.95)';c.lineWidth=20;c.strokeText(s,x,0);x+=w[j]+sp});x=-tot/2;T.forEach((s,j)=>{const on=t>=g[j][1]-.03&&(j==g.length-1||t<g[j+1][1]-.03);c.fillStyle=on?'#ffc23d':'#fffaf0';c.fillText(s,x,0);x+=w[j]+sp});c.restore()}
const ST=S.map(s=>M(s[0]));
function draw(t){let i=ST.length-1;while(ST[i]>t+1e-6)i--;const e=ST[i+1]??DUR,l=t-ST[i];c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;c.globalCompositeOperation='source-over';c.save();S[i][1](l,l/(e-ST[i]),t);c.restore();
 const V=c.createRadialGradient(540,860,520,540,900,1250);V.addColorStop(0,'rgba(0,0,0,0)');V.addColorStop(1,'rgba(0,0,0,.72)');c.fillStyle=V;c.fillRect(0,0,W,H);
 c.save();c.globalCompositeOperation='overlay';c.globalAlpha=.13;const f=Math.floor(t*30);c.translate(-h(f)*256,-h(f,2)*256);c.scale(1.5,1.5);c.fillStyle=P.pat??=c.createPattern(P.grain,'repeat');c.fillRect(0,0,W,H);c.restore();
 if(l<.07&&i>0){c.fillStyle='rgba(255,230,200,.10)';c.fillRect(0,0,W,H)}
 caps(t)}
async function init(){for(const [n,f] of[['Cinzel','cinzel'],['Mont','mont'],['Rock','rock']]){const F=new FontFace(n,`url(${f}.woff2)`);await F.load();document.fonts.add(F)}const k=document.getElementById('k');k.width=W;k.height=H;c=k.getContext('2d',{willReadFrequently:true});initSprites()}
