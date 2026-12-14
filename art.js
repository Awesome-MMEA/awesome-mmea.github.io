function draw(){
const c=$('canvas'),w=c.clientWidth,h=c.clientHeight,g=c.getContext('2d'),s=Math.min(w/6.6,h/4.45),{sin,cos,PI}=Math
c.width=w*2;c.height=h*2;g.scale(2,2);g.translate(w*.53,h*.5)
let seed=34;function rand(){seed=seed*16807%2147483647;return seed/2147483647}
g.globalCompositeOperation='lighter'
for(let i=0;i<1500;i++){g.fillStyle='rgba(130,166,255,'+rand()*.6+')';g.fillRect((rand()-.5)*w,(rand()-.5)*h,rand()*1.6,1)}
for(let j=0;j<3;j++){g.beginPath();g.ellipse(0,0,s*2.96,s*(.8+j*.16),-.43+j*.28,0,2*PI);g.strokeStyle='#779cff44';g.lineWidth=.6;g.stroke()}
function pos(t){let r=1.38+.54*cos(3*t);return [1.22*r*cos(2*t),.85*r*sin(2*t),.92*sin(3*t)]}
for(let i=0;i<780;i++){
let t=i*PI/390,[x,y,z]=pos(t),[a,b,d]=pos(t+.001);a-=x;b-=y;d-=z;let l=Math.hypot(a,b),m=Math.hypot(l,d)
for(let j=0;j<78;j++){
let u=j*PI/39+t*2,rad=.49+(rand()<.09?rand()**3*.72:rand()*.009),p=rad*cos(u),q=rad*sin(u),X=x-b/l*p-a*d/l/m*q,Y=y+a/l*p-b*d/l/m*q,Z=z+l/m*q
let alpha=(.26+.19*Z)*(.6+rand()*.8),size=(.88+.3*Z)*Math.min(1,s/62)
g.fillStyle='hsla('+(222+25*X+12*Y)+',92%,65%,'+Math.max(.055,alpha)+')'
g.fillRect((X*.97+Y*.24)*s,(Y*.97-X*.24)*s,size,size)
}}
}draw();window.onresize=draw
