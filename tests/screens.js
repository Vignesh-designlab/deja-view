const {SCREENS,scoreScreen,W,H}=require("../screens.js");
for(const [k,s] of Object.entries(SCREENS)){
  const I=s.items,all=f=>Object.fromEntries(I.map((it,i)=>[it.id,f(it,i)]));
  for(const it of I){if([it.x,it.y,it.w,it.h].some(v=>v%8))console.log("OFFGRID",k,it.id);if(it.x+it.w>W||it.y+it.h>H)console.log("OUT",k,it.id);}
  for(let i=0;i<I.length;i++)for(let j=i+1;j<I.length;j++){const a=I[i],b=I[j];if(a.x<b.x+b.w&&b.x<a.x+a.w&&a.y<b.y+b.h&&b.y<a.y+a.h)console.log("overlap",k,a.id,b.id);}
  const sn=v=>Math.round(v/8)*8,cl=(v,m)=>Math.max(0,Math.min(m,v));
  const avg=f=>{let t=0;for(let i=0;i<300;i++)t+=scoreScreen(I,all(f)).total;return Math.round(t/300);};
  const jit=a=>it=>[cl(sn(it.x+(Math.random()*2-1)*a),W-it.w),cl(sn(it.y+(Math.random()*2-1)*a),H-it.h)];
  const r=o=>scoreScreen(I,o).total;
  console.log(k.padEnd(9),"n",I.length,"perfect",r(all(i=>[i.x,i.y])),"empty",r({}),"shift16",r(all(i=>[i.x-16,i.y-16])),"stack0",r(all(()=>[0,0])),"mirror",r(all(i=>[W-i.x-i.w,i.y])),"jit16",avg(jit(16)),"jit40",avg(jit(40)),"jit100",avg(jit(100)),"random",avg(it=>[sn(Math.random()*(W-it.w)),sn(Math.random()*(H-it.h))]),"missing1",r(Object.fromEntries(I.slice(1).map(i=>[i.id,[i.x,i.y]]))));
}
