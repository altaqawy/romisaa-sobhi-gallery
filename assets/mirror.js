(()=>{
'use strict';
const clamp=x=>Math.max(0,Math.min(1,x));
function draw(canvas,config,light=0,progress=1){
 const c=canvas.getContext('2d'),round=config.shape==='round',gold=config.metal==='gold',tau=2*Math.PI;
 const path=new Path2D();
 if(round)path.arc(320,320,252,0,tau);
 else{path.moveTo(320,146);path.bezierCurveTo(170,-18,5,148,66,315);path.bezierCurveTo(107,423,237,512,320,575);path.bezierCurveTo(403,512,533,423,574,315);path.bezierCurveTo(635,148,470,-18,320,146);path.closePath()}
 const fill=(x,y,r,col)=>{c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,tau);c.fill()};
 const grad=(g,colors)=>{colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g};
 const metal=grad(c.createLinearGradient(80,40,560,550),gold?['#865521','#ffefbd','#996229','#fff1bb','#ae7940','#f6cb82','#82531c']:['#615e70','#fff','#88869a','#fff','#9a97aa','#fff','#585466']);
 c.save();c.clearRect(0,0,canvas.width,canvas.height);c.scale(canvas.width/640,canvas.height/640);
 c.save();c.translate(0,9);c.shadowBlur=canvas.width*.047;c.shadowOffsetY=canvas.height*.025;c.shadowColor='#37264765';c.fillStyle='#75657a';c.fill(path);c.restore();
 c.save();c.clip(path);
 c.fillStyle=grad(c.createLinearGradient(0,0,490,670),['#938d9e','#eff0f2','#c1becd','#f3edf4','#aaa6b8','#fbfafb','#c1b9c7']);c.fillRect(0,0,640,640);
 c.save();c.translate(155+light*88,270);c.rotate(.43);
 for(let j=-1;j<5;j++){c.fillStyle=grad(c.createLinearGradient(j*135,0,j*135+118,0),['#ffffff05','#ffffff5c','#ffffff22']);c.fillRect(j*135,-500,118,1050)}
 c.restore();
 const shine=c.createLinearGradient(0,420,640,220);let spot=.48+light*.29;
 shine.addColorStop(spot-.17,'#ffffff00');shine.addColorStop(spot,'#ffffffb5');shine.addColorStop(spot+.17,'#ffffff00');c.fillStyle=shine;c.fillRect(0,0,640,640);
 c.strokeStyle='#ffffffa0';c.lineWidth=24;c.stroke(path);c.restore();
 c.lineWidth=10;c.strokeStyle=metal;c.stroke(path);c.lineWidth=1.6;c.strokeStyle='#fff7e2';c.stroke(path);
 function pearl(x,y,r){
 fill(x+1,y+2,r*1.05,'#372d493d');
 fill(x,y,r,grad(c.createRadialGradient(x-r*.32,y-r*.38,.05,x,y,r),['white','#fcf6ef','#e1d6dc','#aba1b3','#f5efe9']));
 }
 function bloom(x,y,r,rot){
 c.save();c.translate(x,y);c.rotate(rot);
 for(let k=0;k<7;k++){
 c.rotate(tau/7);c.beginPath();c.ellipse(0,-r*.59,r*.24,r*.54,.08,0,tau);
 c.fillStyle=grad(c.createLinearGradient(-r*.2,0,r*.23,0),['#b59eba','#fffefe','#eee4f1','#c8b4d0']);c.fill();c.strokeStyle='#fff9';c.lineWidth=1;c.stroke()
 }
 fill(0,0,r*.31,metal);pearl(0,0,r*.21);c.restore()
 }
 function edge(t){
 if(round)return [320+252*Math.sin(t*tau),320-252*Math.cos(t*tau)];
 const side=t<.5?1:-1,u=(side===1?t:1-t)*4;
 const pts=u<1?[[320,146],[470,-18],[635,148],[574,315]]:[[574,315],[533,423],[403,512],[320,575]];
 const a=u<1?u:u-1,h=1-a;
 let [x,y]=[0,1].map(i=>pts[0][i]*h**3+3*pts[1][i]*h*h*a+3*pts[2][i]*h*a*a+pts[3][i]*a**3);
 return [320+(x-320)*side,y]
 }
 for(let k=0;k<132;k++){
 const [x,y]=edge(k/132),v=clamp(3*progress-2*k/132);
 if(v)pearl(x+(x-320)*.15*(1-v),y+(y-320)*.15*(1-v),(k%4===0?6:4)*v)
 }
 for(const [t,r] of [[.13,34],[.82,25],[.68,37],[.38,20]]){
 const [x,y]=edge(t),v=clamp(progress*2-t);if(!v)continue;
 c.save();c.translate(x,y);c.scale(v,v);c.rotate((t-.5)*3+(1-v));
 for(const dir of [-1,1]){
 c.save();c.scale(dir,1);c.strokeStyle=metal;c.lineWidth=2;c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(30,-20,68,-11);c.stroke();
 for(let i=0;i<4;i++){let X=20+i*13;c.beginPath();c.ellipse(X,-12+(i%2?7:-7),13,5,i%2?.6:-.75,0,tau);c.fillStyle=metal;c.fill();pearl(X,-12,4)}
 c.restore()
 }
 bloom(-r*.88,10,r*.62,.2);bloom(r*.82,-14,r*.52,.7);bloom(0,0,r,0);c.restore()
 }
 c.textAlign='center';c.textBaseline='middle';c.direction='rtl';
 const lettering=(str,y,size,max)=>{
 c.font='700 '+size+'px RSDisplay,Thmanyah,serif';
 c.fillStyle=grad(c.createLinearGradient(0,y-size*.5,0,y+size*.5),gold?['#673d10','#af7932','#80511e','#be8f42','#553008']:['#363448','#767284','#444255','#878798','#292538']);
 c.shadowColor='#fff';c.shadowOffsetY=1;c.fillText(str,320,y,max);c.shadowOffsetY=0
 };
 const names=[config.first,config.second].filter(Boolean);
 const base=round?293:302;
 lettering(names.join(' و ')||'اسمك هنا',base,55,round?392:385);
 c.fillStyle=metal;c.fillRect(251,base+42,138,1.7);pearl(320,base+42,5);
 if(config.date){c.direction='ltr';lettering(config.date.split('-').reverse().join(' . '),base+81,26,210)}
 c.restore()
}
window.drawMirror=draw;
})();
