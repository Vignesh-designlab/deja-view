/* ---------- screens: every piece sits on an 8px grid inside a 960×600 artboard ---------- */
const W=960,H=600,GRID=8;
const INK="#1d2440",MID="#69718c",SOFT="#c9cfdf",PALE="#e9ecf4",FACE="#ffffff",EDGE="#cfd5e4";
const esc=s=>String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;");
const R=(x,y,w,h,r,f,s)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}"${s?` stroke="${s}" stroke-width="1.5"`:""}/>`;
const T=(x,y,t,z=14,f=INK,wt=500,a="start")=>`<text x="${x}" y="${y}" font-size="${z}" fill="${f}" font-weight="${wt}" text-anchor="${a}">${esc(t)}</text>`;
const C=(x,y,r,f,s)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"${s?` stroke="${s}" stroke-width="1.5"`:""}/>`;
const P=(d,s,w=2,f="none")=>`<path d="${d}" stroke="${s}" stroke-width="${w}" fill="${f}" stroke-linecap="round" stroke-linejoin="round"/>`;
const card=(w,h,r=10)=>R(.75,.75,w-1.5,h-1.5,r,FACE,EDGE);
const bars=(x,y,ws,g=14,h=7,f=PALE)=>ws.map((w,i)=>R(x,y+i*g,w,h,3.5,f)).join("");
const face=(x,y,r,f)=>C(x,y,r,f)+C(x,y-r*.22,r*.34,"#fff")+P(`M${x-r*.52} ${y+r*.62}a${r*.52} ${r*.5} 0 0 1 ${r*1.04} 0`,"none",0,"#fff");
const lens=(x,y,c=MID)=>C(x,y,5.5,"none",c)+P(`M${x+4} ${y+4}l4.5 4.5`,c);
const hill=(x,y,w,h,a,b)=>{const id="c"+[x,y,w,h].join("_").replace(/\./g,"-");return `<clipPath id="${id}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/></clipPath><g clip-path="url(#${id})">${R(x,y,w,h,0,b)}${C(x+w*.76,y+h*.28,Math.min(w,h)*.12,"#ffe27a")}${P(`M${x} ${y+h}V${y+h*.72}L${x+w*.3} ${y+h*.38}L${x+w*.55} ${y+h*.74}L${x+w*.72} ${y+h*.55}L${x+w} ${y+h*.84}V${y+h}Z`,"none",0,a)}</g>`;};

const draw={
  title:(w,h,p)=>T(0,h*.76,p.t,p.z||h*.72,INK,700)+(p.sub?T(0,h-4,p.sub,14,MID):""),
  heading:(w,h,p)=>T(0,30,p.t,28,INK,700)+T(0,56,p.sub,15,MID),
  search:(w,h,p)=>R(.75,.75,w-1.5,h-1.5,h/2,FACE,EDGE)+lens(22,h/2-1)+T(40,h/2+5,p.t||"Search",14,MID),
  button:(w,h,p,a)=>R(0,0,w,h,10,a)+T(w/2,h/2+5,p.t,15,"#fff",700,"middle"),
  ghost:(w,h,p,a)=>R(.75,.75,w-1.5,h-1.5,10,FACE,a)+T(w/2,h/2+5,p.t,14,a,700,"middle"),
  filter:(w,h,p,a)=>card(w,h)+[0,1,2].map(i=>P(`M${w/2-9+i*3.5} ${h/2-6+i*6}h${18-i*7}`,a,2.5)).join(""),
  kpi:(w,h,p,a)=>card(w,h)+T(16,26,p.t,13,MID)+T(16,h>90?66:60,p.v,28,INK,700)+(p.up?P(`M${w-104} ${h-24}l20 -14l18 7l22 -20l20 -6`,a,3):P(`M${w-104} ${h-50}l20 6l18 -4l22 18l20 6`,"#d8456b",3)),
  line:(w,h,p,a)=>card(w,h)+T(16,28,p.t,14,INK,700)+[0,1,2,3].map(i=>P(`M16 ${52+i*(h-76)/3}H${w-16}`,PALE,1.5)).join("")+P(`M16 ${h-40}C${w*.16} ${h-60} ${w*.2} ${h*.42} ${w*.34} ${h*.5}S${w*.52} ${h*.78} ${w*.64} ${h*.52}S${w*.84} ${h*.3} ${w-16} ${h*.3}V${h-24}H16Z`,"none",0,a+"22")+P(`M16 ${h-40}C${w*.16} ${h-60} ${w*.2} ${h*.42} ${w*.34} ${h*.5}S${w*.52} ${h*.78} ${w*.64} ${h*.52}S${w*.84} ${h*.3} ${w-16} ${h*.3}`,a,3.5),
  bar:(w,h,p,a)=>{const v=[.45,.7,.55,.9,.62,.8,.38,.74,1,.58],n=v.length,g=(w-32)/n;return card(w,h)+T(16,28,p.t,14,INK,700)+v.map((k,i)=>{const b=(h-68)*k;return R(16+i*g+g*.18,h-18-b,g*.64,b,4,i===8?a:a+"66");}).join("");},
  donut:(w,h,p,a)=>{const r=Math.min(w*.24,(h-60)*.4),cx=w*.34,cy=h/2+14,c=2*Math.PI*r;const s=(f,o,col)=>`<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${col}" stroke-width="${r*.5}" stroke-dasharray="${c*f} ${c}" stroke-dashoffset="${-c*o}" transform="rotate(-90 ${cx} ${cy})"/>`;return card(w,h)+T(16,28,p.t,14,INK,700)+s(.52,0,a)+s(.3,.52,"#ffb52e")+s(.18,.82,SOFT)+[a,"#ffb52e",SOFT].map((f,i)=>C(w*.7,cy-22+i*22,5,f)+R(w*.7+12,cy-25.5+i*22,w*.16,7,3.5,PALE)).join("");},
  table:(w,h,p,a)=>{const rows=p.rows,head=38,rh=(h-head)/rows,cols=p.cols,cw=(w-32)/cols.length;let s=card(w,h)+R(1.5,1.5,w-3,head-2,9,PALE);
    cols.forEach((c,i)=>s+=T(16+i*cw,24,c,13,MID,700));
    for(let r=0;r<rows;r++){const y=head+r*rh;if(r)s+=P(`M1 ${y}H${w-1}`,PALE,1.5);
      cols.forEach((c,i)=>{const x=16+i*cw,m=y+rh/2;if(c==="Status")s+=R(x,m-10,68,20,10,[a+"2b","#ffe9bd","#fbd9e2"][r%3])+R(x+14,m-3,40,6,3,[a,"#c98a0c","#d8456b"][r%3]);else if(i===0)s+=C(x+8,m,8,[a+"77",SOFT,"#ffcf73"][r%3])+R(x+24,m-4,cw*.42+(r*17%23),8,4,SOFT);else s+=R(x,m-4,cw*.34+((r*13+i*19)%31),8,4,PALE);});}
    return s;},
  tabs:(w,h,p,a)=>{const n=p.t.length,g=w/n;return P(`M0 ${h-1}H${w}`,EDGE,1.5)+p.t.map((t,i)=>T(g*i+g/2,h/2+4,t,14,i===0?a:MID,i===0?700:500,"middle")).join("")+R(g*.15,h-4,g*.7,4,2,a);},
  pages:(w,h,p,a)=>{const g=w/6;return ["‹","1","2","3","4","›"].map((t,i)=>R(i*g+2,2,g-4,h-4,8,i===1?a:FACE,i===1?a:EDGE)+T(i*g+g/2,h/2+5,t,14,i===1?"#fff":INK,700,"middle")).join("");},
  text:(w,h,p)=>T(0,h/2+5,p.t,14,MID),
  panel:(w,h,p,a)=>{let s=card(w,h)+T(16,30,p.t,15,INK,700);const n=Math.floor((h-60)/38);for(let i=0;i<n;i++){const y=50+i*38;if(p.check)s+=R(16,y,18,18,5,i%3===0?a:FACE,i%3===0?a:SOFT)+(i%3===0?P(`M20.5 ${y+9}l3.5 3.5l6 -7`,"#fff",2.2):"");else s+=(i===0?R(8,y-9,w-16,36,8,a+"1f"):"")+R(18,y,18,18,5,i===0?a:SOFT);s+=R(46,y+5,(w-70)*(.55+(i*29%40)/100),8,4,i===0?a+"99":PALE);}return s;},
  composer:(w,h,p,a)=>card(w,h)+face(32,32,16,a)+T(60,38,p.t,16,MID)+[0,1,2].map(i=>R(60+i*28,h-34,18,18,5,a+"44")).join("")+R(w-88,h-42,72,30,15,a)+T(w-52,h-22,"Post",13,"#fff",700,"middle"),
  post:(w,h,p,a)=>card(w,h)+face(32,32,16,p.c)+T(60,28,p.n,14,INK,700)+T(60,45,p.s,12,MID)+bars(60,60,[w-100,w-150],15,8,SOFT)+(p.img?hill(60,94,w-84,h-134,p.c,p.c+"33"):"")+[0,1,2].map(i=>C(68+i*88,h-20,5.5,"none",MID)+R(80+i*88,h-23.5,24,7,3.5,PALE)).join(""),
  list:(w,h,p,a)=>{let s=card(w,h)+T(16,30,p.t,15,INK,700);const n=p.n,g=(h-48)/n;for(let i=0;i<n;i++){const y=46+i*g+g/2;s+=(p.faces?face(30,y,13,[a,"#ffb52e","#69718c","#d8456b","#21a179","#8a63d2"][i%6]):T(18,y+6,p.mark||"#",18,a,700))+R(52,y-9,(w-80)*(.5+(i*31%35)/100),8,4,SOFT)+R(52,y+4,(w-80)*.38,6,3,PALE);if(p.hot===i)s=s.replace("</text>",`</text>${R(8,y-g/2+3,w-16,g-6,8,a+"1f")}`);}return s;},
  image:(w,h,p,a)=>hill(0,0,w,h,p.c||a,(p.c||a)+"33"),
  thumbs:(w,h,p,a)=>{const n=4,g=(w-24)/n;return [0,1,2,3].map(i=>hill(i*(g+8),0,g,h,[a,"#ffb52e","#69718c","#21a179"][i],["#f7d3c6","#fff0cd","#dfe3ee","#cfeee2"][i])).join("")+R(1.5,1.5,g-3,h-3,8,"none",a);},
  price:(w,h,p,a)=>T(0,h*.8,p.t,38,a,700)+T(116,h*.8,p.old,18,MID,500)+P(`M114 ${h*.8-6}h44`,MID,1.5),
  stars:(w,h,p)=>[0,1,2,3,4].map(i=>P("M0 -9L2.6 -3L9 -2.6L4 1.6L5.6 8L0 4.4L-5.6 8L-4 1.6L-9 -2.6L-2.6 -3Z","none",0,i<4?"#ffb52e":SOFT).replace("<path",`<path transform="translate(${12+i*24} ${h/2})"`)).join("")+T(130,h/2+5,"4.2",15,INK,700),
  sizes:(w,h,p,a)=>T(0,16,p.t,14,MID)+["XS","S","M","L","XL"].map((t,i)=>R(i*64+1,31,54,h-32,10,i===2?a+"1f":FACE,i===2?a:EDGE)+T(i*64+28,31+(h-32)/2+5,t,15,i===2?a:INK,700,"middle")).join(""),
  steps:(w,h,p,a)=>P(`M${w*.17} ${h/2}H${w*.83}`,SOFT,2)+p.t.map((t,i)=>{const x=w*(i+.5)/3;return R(x-68,2,136,h-4,(h-4)/2,"#f7f8fc")+C(x-46,h/2,13,i===0?a:SOFT)+T(x-46,h/2+5,i+1,14,"#fff",700,"middle")+T(x-24,h/2+5,t,15,i===0?INK:MID,700);}).join(""),
  items:(w,h,p,a)=>{let s=card(w,h);const g=h/3;for(let i=0;i<3;i++){const y=i*g;if(i)s+=P(`M16 ${y}H${w-16}`,PALE,1.5);s+=hill(16,y+14,g-28,g-28,[a,"#21a179","#69718c"][i],["#f7d3c6","#cfeee2","#dfe3ee"][i])+R(g+8,y+26,180-i*22,10,5,SOFT)+R(g+8,y+46,110,8,4,PALE)+T(w-16,y+g/2+6,["$64","$28","$112"][i],17,INK,700,"end");}return s;},
  row:(w,h,p,a)=>card(w,h)+R(16,h/2-13,26,26,8,a+"33")+C(29,h/2,5,a)+T(56,h/2+5,p.t,15,INK,700)+T(w-18,h/2+5,p.v,14,a,700,"end"),
  summary:(w,h,p,a)=>card(w,h)+T(20,36,p.t,17,INK,700)+[0,1,2,3].map(i=>R(20,62+i*32,96-i*9,9,4.5,PALE)+R(w-72,62+i*32,52,9,4.5,SOFT)).join("")+P(`M20 ${h-72}H${w-20}`,EDGE,1.5)+T(20,h-30,"Total",18,INK,700)+T(w-20,h-30,"$204",22,a,700,"end"),
  cards:(w,h,p,a)=>card(w,h)+T(20,32,p.t,14,MID)+[a,"#ffb52e","#69718c"].map((c,i)=>R(20+i*68,46,56,36,7,c)+R(26+i*68,66,22,5,2.5,"#ffffffaa")).join(""),
  chathead:(w,h,p,a)=>card(w,h)+face(32,h/2,17,p.c)+T(60,h/2-2,p.t,15,INK,700)+T(60,h/2+15,"Online now",12,"#21a179")+C(w-32,h/2,9,"none",MID)+P(`M${w-32} ${h/2-1}v5M${w-32} ${h/2-4.5}v0`,MID,2),
  bubble:(w,h,p,a)=>R(0,0,w,h,18,p.me?a:"#e4e8f3")+(p.t.map((t,i)=>T(18,30+i*21,t,15,p.me?"#fff":INK,500)).join("")),
  input:(w,h,p,a)=>card(w,h,h/2)+T(24,h/2+5,p.t,15,MID)+C(w-h/2,h/2,h/2-9,a)+P(`M${w-h/2-6} ${h/2}h11m-5 -5l5 5l-5 5`,"#fff",2.4),
  profile:(w,h,p,a)=>card(w,h)+face(w/2,72,40,p.c)+T(w/2,142,p.t,17,INK,700,"middle")+T(w/2,163,p.s,13,MID,500,"middle")+R(24,184,w-48,36,10,a+"1f")+T(w/2,207,"View profile",13,a,700,"middle")+[0,1,2,3].map(i=>C(32,256+i*36,8,a+"44")+R(50,252+i*36,w-84-i*14,8,4,PALE)).join("")+T(24,414,"Shared photos",13,MID)+hill(24,428,(w-56)/2,84,a,a+"33")+hill(32+(w-56)/2,428,(w-56)/2,84,"#ffb52e","#fff0cd"),
  bio:(w,h,p)=>T(0,26,p.t,24,INK,700)+T(0,50,p.s,14,MID),
  avatar:(w,h,p,a)=>C(w/2,h/2,w/2,"#fff")+face(w/2,h/2,w/2-5,a),
  hero:(w,h,p,a)=>hill(0,0,w,h,a,a+"44")+T(24,h-56,p.t,30,"#fff",700)+T(24,h-30,p.s,14,"#fff"),
  tracks:(w,h,p,a)=>{let s=card(w,h);const n=5,g=h/n;for(let i=0;i<n;i++){const y=i*g+g/2;if(i===1)s+=R(6,y-g/2+4,w-12,g-8,8,a+"1f");s+=T(26,y+5,i===1?"▶":i+1,14,i===1?a:MID,700,"middle")+R(52,y-5,130+(i*37%80),9,4.5,i===1?a:SOFT)+T(w-18,y+5,["3:12","4:05","2:48","3:39","5:01"][i],13,MID,500,"end");}return s;},
  controls:(w,h,p,a)=>card(w,h)+C(w/2,32,18,a)+P(`M${w/2-5} 24l13 8l-13 8z`,"#fff",1,"#fff")+P(`M${w/2-44} 25v14l-11 -7z`,"none",0,MID)+P(`M${w/2+44} 25v14l11 -7z`,"none",0,MID)+R(24,64,w-48,6,3,PALE)+R(24,64,(w-48)*.42,6,3,a)+C(24+(w-48)*.42,67,7,a),
  volume:(w,h,p,a)=>card(w,h)+P(`M20 ${h/2-6}h7l9 -8v28l-9 -8h-7z`,"none",0,MID)+R(52,h/2-3,w-76,6,3,PALE)+R(52,h/2-3,(w-76)*.65,6,3,a)+C(52+(w-76)*.65,h/2,8,a),
  field:(w,h,p)=>T(0,14,p.t,13,MID)+R(.75,22,w-1.5,h-23,10,FACE,EDGE)+T(16,22+(h-23)/2+5,p.v,15,INK)
};

const p=(id,kind,label,x,y,w,h,props={})=>({id,kind,label,x,y,w,h,props});
const SCREENS={
 "signin.a":{name:"Sign-in page",accent:"#3b5bfd",items:[
  p("img","image","Image",32,32,432,536),p("tt","heading","Heading",512,120,368,64,{t:"Welcome back",sub:"Sign in to pick up where you left off"}),
  p("em","field","Email field",512,208,368,64,{t:"Email",v:"maya@studio.co"}),p("pw","field","Password field",512,288,368,64,{t:"Password",v:"••••••••••"}),p("go","button","Button",512,376,368,48,{t:"Sign in"})]},
 "dash.a":{name:"Sales dashboard",accent:"#3b5bfd",items:[
  p("tt","title","Page title",32,32,256,40,{t:"Sales overview"}),p("se","search","Search",584,32,256,40),p("fi","filter","Filter",856,32,72,40),
  p("k1","kpi","Revenue card",32,96,440,80,{t:"Revenue",v:"$48.2k",up:1}),p("k2","kpi","Refunds card",488,96,440,80,{t:"Refunds",v:"312"}),
  p("ln","line","Line chart",32,192,592,208,{t:"Orders over time"}),p("dn","donut","Donut chart",640,192,288,208,{t:"By channel"}),
  p("tb","table","Table",32,416,896,152,{rows:3,cols:["Product","Region","Units","Status"]})]},
 "dash.b":{name:"Sales dashboard",accent:"#5a48e0",items:[
  p("sb","panel","Side nav",32,32,168,536,{t:"Workspace"}),p("se","search","Search",216,32,480,40),p("ex","button","Export button",808,32,120,40,{t:"Export"}),
  p("br","bar","Bar chart",216,88,712,224,{t:"Sessions by day"}),p("dn","donut","Donut chart",216,328,240,240,{t:"Devices"}),
  p("k1","kpi","Visitors card",472,328,456,112,{t:"Visitors",v:"9,140",up:1}),p("k2","kpi","Bounce card",472,456,456,112,{t:"Bounce rate",v:"41%"})]},
 "table.a":{name:"Orders table",accent:"#0f8b6d",items:[
  p("tt","title","Page title",32,32,240,40,{t:"Orders"}),p("nw","button","New order button",784,32,144,40,{t:"New order"}),
  p("ta","tabs","Tabs",32,96,320,40,{t:["All","Open","Shipped"]}),p("se","search","Search",624,96,240,40,{t:"Search orders"}),p("fi","filter","Filter",880,96,48,40),
  p("tb","table","Table",32,152,896,360,{rows:7,cols:["Customer","Date","Items","Total","Status"]}),
  p("ct","text","Row count",32,528,200,40,{t:"1–7 of 248 orders"}),p("pg","pages","Pagination",680,528,248,40)]},
 "table.b":{name:"Orders table",accent:"#0b7f9c",items:[
  p("fp","panel","Filter panel",32,32,216,536,{t:"Filters",check:1}),p("tt","title","Page title",264,32,240,40,{t:"Inventory"}),
  p("se","search","Search",264,88,424,40,{t:"Search products"}),p("so","ghost","Sort button",704,88,104,40,{t:"Sort by"}),p("co","ghost","Columns button",824,88,104,40,{t:"Columns"}),
  p("tb","table","Table",264,144,664,368,{rows:7,cols:["Product","Stock","Price","Status"]}),p("pg","pages","Pagination",680,528,248,40)]},
 "feed.a":{name:"Social feed",accent:"#7a3ff2",items:[
  p("nv","panel","Side nav",32,32,184,344,{t:"Chirrup"}),p("pb","button","Post button",32,392,184,48,{t:"New post"}),
  p("cm","composer","Composer",232,32,432,104,{t:"What are you working on?"}),
  p("p1","post","Text post",232,152,432,136,{n:"Ines",s:"@ines · 4m",c:"#21a179"}),p("p2","post","Photo post",232,304,432,264,{n:"Tomas",s:"@tomas · 1h",c:"#e0552b",img:1}),
  p("se","search","Search",680,32,248,40),p("tr","list","Trending",680,88,248,232,{t:"Trending",n:4}),p("fo","list","Who to follow",680,336,248,232,{t:"Who to follow",n:4,faces:1})]},
 "feed.b":{name:"Social profile",accent:"#7a3ff2",items:[
  p("cv","image","Cover photo",32,32,624,144),p("av","avatar","Avatar",64,128,96,96),p("fl","button","Follow button",528,192,128,40,{t:"Follow"}),
  p("bi","bio","Name and bio",32,240,480,64,{t:"Priya Nair",s:"Designs maps. Collects bus tickets."}),p("ta","tabs","Tabs",32,320,624,40,{t:["Posts","Replies","Media","Likes"]}),
  p("ps","post","Post",32,376,624,192,{n:"Priya Nair",s:"@priyan · 2h",c:"#7a3ff2",img:1}),
  p("tr","list","Trending",672,32,256,264,{t:"Trending",n:4}),p("fo","list","Similar people",672,312,256,256,{t:"Similar people",n:4,faces:1})]},
 "shop.a":{name:"Product page",accent:"#e0552b",items:[
  p("im","image","Product image",32,32,432,440),p("th","thumbs","Thumbnails",32,488,432,80),
  p("tt","heading","Product name",496,32,432,64,{t:"Alpine day pack",sub:"22 litres, waxed cotton"}),p("pr","price","Price",496,128,200,48,{t:"$112",old:"$140"}),p("st","stars","Rating",768,128,160,48),
  p("sz","sizes","Size picker",496,208,432,88,{t:"Size"}),p("ad","button","Add to cart",496,312,432,56,{t:"Add to cart"}),p("dl","list","Delivery info",496,384,432,184,{t:"Delivery and returns",n:3,mark:"✓"})]},
 "shop.b":{name:"Checkout",accent:"#e0552b",items:[
  p("sp","steps","Progress steps",32,32,896,48,{t:["Cart","Delivery","Payment"]}),p("it","items","Cart items",32,96,560,312),
  p("pm","row","Promo code",32,424,560,64,{t:"Promo code",v:"Apply"}),p("sh","row","Shipping",32,504,560,64,{t:"Express shipping",v:"Change"}),
  p("su","summary","Order summary",608,96,320,280,{t:"Order summary"}),p("py","button","Pay button",608,392,320,56,{t:"Continue to delivery"}),p("cd","cards","Accepted cards",608,464,320,104,{t:"We accept"})]},
 "chat.a":{name:"Chat inbox",accent:"#0e7c86",items:[
  p("se","search","Search",32,32,256,40,{t:"Search messages"}),p("ls","list","Conversations",32,88,256,480,{t:"Messages",n:7,faces:1}),
  p("hd","chathead","Chat header",304,32,400,56,{t:"Lena Ortiz",c:"#d8456b"}),p("b1","bubble","Their message",304,104,280,72,{t:["Is the prototype ready?","No rush. (Some rush.)"]}),
  p("b2","bubble","Your message",424,192,280,88,{me:1,t:["Nearly! Just nudging","one last button by","a single pixel."]}),p("im","image","Shared photo",304,296,240,200,{c:"#d8456b"}),
  p("in","input","Message box",304,512,400,56,{t:"Write a message"}),p("pf","profile","Profile card",720,32,208,536,{t:"Lena Ortiz",s:"Product manager",c:"#d8456b"})]},
 "chat.b":{name:"Music player",accent:"#c4246b",items:[
  p("nv","panel","Library nav",32,32,176,432,{t:"Library"}),p("hr","hero","Album banner",224,32,448,208,{t:"Night Bus Home",s:"Album by The Kerning Pairs"}),
  p("tk","tracks","Track list",224,256,448,208),p("qu","list","Up next",688,32,240,432,{t:"Up next",n:6,faces:1}),
  p("ar","image","Cover art",32,480,88,88),p("ct","controls","Playback controls",136,480,536,88),p("vo","volume","Volume",688,480,240,88)]}
};
/* ---------- more parts, for the wider collection ---------- */
const TINT=["#f7d3c6","#cfeee2","#fff0cd","#dfe3ee"],MIX=["#d8456b","#21a179","#ffb52e","#69718c"];
const DAYS=["M","T","W","T","F","S","S"];
Object.assign(draw,{
  month:(w,h,p,a)=>{const g=(w-24)/7,r=(h-66)/5;return card(w,h)+T(16,28,p.t,14,INK,700)+DAYS.map((d,i)=>T(12+g*i+g/2,50,d,11,MID,600,"middle")).join("")+Array.from({length:30},(_,i)=>{const x=12+g*((i+1)%7)+g/2,y=58+r*Math.floor((i+1)/7)+r/2;return(i===16?C(x,y,Math.min(g,r)*.46,a):"")+T(x,y+4,i+1,12,i===16?"#fff":INK,i===16?700:500,"middle");}).join("");},
  bigmonth:(w,h,p,a)=>{const g=w/7,r=(h-34)/5;let s=card(w,h)+DAYS.map((d,i)=>T(g*i+g/2,22,["Mon","Tue","Wed","Thu","Fri","Sat","Sun"][i],12,MID,700,"middle")).join("");
    for(let i=1;i<7;i++)s+=P(`M${g*i} 34V${h-1}`,PALE,1.5);for(let i=0;i<5;i++)s+=P(`M1 ${34+r*i}H${w-1}`,PALE,1.5);
    for(let i=0;i<35;i++)s+=T(g*(i%7)+10,34+r*Math.floor(i/7)+19,(i+29)%31+1,12,i<2?SOFT:INK,600);
    [[1,0,2,a],[4,0,1,"#ffb52e"],[2,1,1,"#21a179"],[0,2,3,a],[5,2,1,"#d8456b"],[3,3,2,"#ffb52e"],[1,4,1,a]].forEach(([c,q,n,f])=>s+=R(g*c+6,34+r*q+30,g*n-12,20,6,f+"33")+R(g*c+14,34+r*q+37,g*n*.5,6,3,f));return s;},
  week:(w,h,p,a)=>{const g=w/7;return card(w,h)+DAYS.map((d,i)=>(i===2?R(g*i+8,6,g-16,h-12,10,a):"")+T(g*i+g/2,h/2-6,d,12,i===2?"#fff":MID,600,"middle")+T(g*i+g/2,h/2+17,12+i,18,i===2?"#fff":INK,700,"middle")).join("");},
  agenda:(w,h,p,a)=>{const n=6,g=(h-16)/n;let s=card(w,h);for(let i=0;i<n;i++)s+=T(14,24+g*i,`${9+i}:00`,12,MID)+P(`M62 ${20+g*i}H${w-14}`,PALE,1.5);
    return s+[[0,1.2,a,"Design crit"],[2,.8,"#21a179","Coffee with Bo"],[3.2,1.6,"#d8456b","Usability test"]].map(([y,k,f,t])=>R(72,22+g*y,w-150,g*k,8,f+"2b")+R(72,22+g*y,5,g*k,2.5,f)+T(90,42+g*y,t,14,INK,700)).join("");},
  map:(w,h,p,a)=>{const id="m"+w+"_"+h;return `<clipPath id="${id}"><rect width="${w}" height="${h}" rx="10"/></clipPath><g clip-path="url(#${id})">${R(0,0,w,h,0,"#e6eddf")}${P(`M${w*.62} 0C${w*.5} ${h*.3} ${w*.95} ${h*.5} ${w*.8} ${h}H${w}V0Z`,"none",0,"#b9dcf2")}${R(w*.08,h*.12,w*.2,h*.2,8,"#bfdcae")}${[[0,.42,1,.36],[0,.78,1,.7],[.36,0,.3,1],[.14,0,.1,1],[.56,0,.6,1]].map(q=>P(`M${w*q[0]} ${h*q[1]}L${w*q[2]} ${h*q[3]}`,"#fff",9)).join("")}${p.pins?[[.2,.3],[.45,.55],[.3,.8],[.62,.24]].map(([x,y],i)=>R(w*x-26,h*y-14,52,28,14,i===1?a:"#fff",i===1?a:EDGE)+T(w*x,h*y+5,["$84","$120","$96","$210"][i],13,i===1?"#fff":INK,700,"middle")).join(""):P(`M${w*.12} ${h*.77}L${w*.34} ${h*.75}L${w*.33} ${h*.4}L${w*.57} ${h*.38}`,a,5)+C(w*.12,h*.77,9,"#fff",a)+C(w*.57,h*.38,12,a)+C(w*.57,h*.38,4.5,"#fff")}</g>`;},
  stay:(w,h,p,a)=>card(w,h)+hill(8,8,w-16,h-76,p.c,p.c+"33")+T(12,h-42,p.t,14,INK,700)+T(12,h-18,p.v,13,MID)+T(w-12,h-42,"★ 4.8",13,INK,600,"end"),
  column:(w,h,p,a)=>{let s=R(0,0,w,h,12,"#e4e8f3")+C(20,24,6,p.c)+T(34,29,p.t,15,INK,700)+T(w-18,29,p.n,13,MID,600,"end");for(let i=0;i<p.n;i++){const y=46+i*96;s+=R(10,y,w-20,86,8,FACE)+R(22,y+14,44,8,4,p.c+"99")+R(22,y+32,(w-60)*(.6+(i*37%35)/100),8,4,SOFT)+R(22,y+48,(w-60)*.4,7,3.5,PALE)+face(w-30,y+64,11,MIX[(i+p.n)%4]);}return s;},
  team:(w,h,p,a)=>[a,...MIX].map((c,i)=>C(h/2+i*(h*.72),h/2,h/2-1,"#f7f8fc")+face(h/2+i*(h*.72),h/2,h/2-3,c)).join("")+T(h/2+5*h*.72,h/2+5,"+6",14,MID,700),
  gantt:(w,h,p,a)=>{const g=w/5,r=(h-44)/6;return card(w,h)+["Jan","Feb","Mar","Apr","May"].map((m,i)=>T(g*i+14,26,m,13,MID,600)+(i?P(`M${g*i} 1V${h-1}`,PALE,1.5):"")).join("")+[[.2,1.5,a],[.9,1.2,"#21a179"],[1.6,1.7,"#ffb52e"],[2.1,.9,a],[2.9,1.6,"#d8456b"],[3.4,1.3,"#69718c"]].map(([x,k,f],i)=>R(g*x,42+r*i+r*.16,g*k,r*.66,r*.33,f)+R(g*x+14,42+r*i+r*.42,g*k*.45,7,3.5,"#ffffffb0")).join("")+P(`M${g*2.4} 36V${h-8}`,"#d8456b",2);},
  toggles:(w,h,p,a)=>{const n=p.r.length,g=(h-44)/n;return card(w,h)+T(18,30,p.t,15,INK,700)+p.r.map((t,i)=>{const y=44+g*i+g/2,on=i!==1;return P(`M18 ${44+g*i}H${w-18}`,PALE,1.5)+T(18,y+5,t,14,INK)+R(w-62,y-12,44,24,12,on?a:SOFT)+C(w-(on?30:50),y,9,"#fff");}).join("");},
  area:(w,h,p)=>T(0,14,p.t,13,MID)+R(.75,22,w-1.5,h-23,10,FACE,EDGE)+bars(16,42,[w*.7,w*.78,w*.4],18,8,SOFT),
  chooser:(w,h,p,a)=>R(0,0,w,h,h/2,"#e4e8f3")+R(3,3,w/2-3,h-6,(h-6)/2,a)+T(w/4,h/2+5,p.t[0],14,"#fff",700,"middle")+T(w*.75,h/2+5,p.t[1],14,MID,600,"middle"),
  plan:(w,h,p,a)=>R(.75,.75,w-1.5,h-1.5,12,p.hot?a:FACE,p.hot?a:EDGE)+T(24,40,p.t,17,p.hot?"#fff":INK,700)+T(24,92,p.v,38,p.hot?"#fff":INK,700)+T(24,114,"a month",13,p.hot?"#fff":MID)+[0,1,2,3].slice(0,p.n).map(i=>P(`M25 ${145+i*27}l4 4l7 -8`,p.hot?"#fff":a,2.4)+R(48,142+i*27,(w-90)*(.6+(i*23%35)/100),8,4,p.hot?"#ffffff88":SOFT)).join("")+R(24,h-60,w-48,40,9,p.hot?"#fff":a+"1f")+T(w/2,h-35,p.b,14,a,700,"middle"),
  logos:(w,h,p,a)=>{const g=w/5;return [0,1,2,3,4].map(i=>{const x=g*i+g/2-46,y=h/2;return[C(x+12,y,12,SOFT),R(x,y-12,24,24,5,SOFT),P(`M${x} ${y+12}l12 -24l12 24z`,"none",0,SOFT),C(x+12,y,8,"none",SOFT)+C(x+18,y,8,"none",SOFT),R(x,y-12,11,24,5,SOFT)+R(x+13,y-12,11,24,5,SOFT)][i]+R(x+34,y-6,58-i*5,12,4,SOFT);}).join("");},
  brand:(w,h,p,a)=>C(h/2,h/2,h/2-3,a)+C(h/2,h/2,h/6,"#fff")+T(h+8,h/2+8,p.t,22,INK,700),
  headline:(w,h,p)=>p.t.map((t,i)=>T(0,44+i*50,t,46,INK,700)).join("")+T(0,h-8,p.sub,16,MID),
  player:(w,h,p,a)=>hill(0,0,w,h,a,"#1d2440")+C(w/2,h/2-10,34,"#fff")+P(`M${w/2-9} ${h/2-26}l24 16l-24 16z`,"none",0,a)+R(16,h-26,w-32,6,3,"#ffffff66")+R(16,h-26,(w-32)*.38,6,3,"#fff")+C(16+(w-32)*.38,h-23,7,"#fff"),
  upnext:(w,h,p,a)=>{const n=p.n,g=(h-44)/n;return card(w,h)+T(16,30,p.t,15,INK,700)+Array.from({length:n},(_,i)=>{const y=42+g*i;return hill(14,y,g*1.4,g-12,MIX[i%4],TINT[i%4])+R(26+g*1.4,y+10,(w-g*1.4-44)*(.65+(i*27%30)/100),8,4,SOFT)+R(26+g*1.4,y+26,(w-g*1.4-44)*.5,7,3.5,PALE);}).join("");},
  poster:(w,h,p)=>hill(0,0,w,h,p.c,p.c+"55")+T(14,h-16,p.t,17,"#fff",700),
  letter:(w,h,p,a)=>card(w,h)+face(34,34,17,"#21a179")+T(62,31,p.n,14,INK,700)+T(62,48,"to me",12,MID)+bars(20,72,[w-60,w-84,w-52,w*.5,0,w-70,w-110].slice(0,Math.floor((h-84)/19)),19,8,SOFT),
  folder:(w,h,p)=>card(w,h)+P(`M18 24h16l6 6h22v24h-44z`,p.c,2,p.c)+T(18,h-16,p.t,14,INK,700)+T(w-16,h-16,p.v,12,MID,500,"end"),
  storage:(w,h,p,a)=>card(w,h)+T(16,30,"Storage",15,INK,700)+T(16,70,"68%",28,INK,700)+R(16,86,w-32,10,5,PALE)+R(16,86,(w-32)*.68,10,5,a)+T(16,h-18,"13.6 of 20 GB",13,MID),
  sky:(w,h,p,a)=>R(0,0,w,h,14,a)+C(w-94,92,46,"#ffe27a")+C(w-124,132,26,"#fff")+C(w-90,126,34,"#fff")+C(w-56,136,22,"#fff")+R(w-124,132,68,26,13,"#fff")+T(24,40,p.t,18,"#fff",700)+T(22,h-76,"18°",84,"#fff",700)+T(26,h-32,"Sunny spells, light breeze",15,"#fff"),
  hours:(w,h,p,a)=>{const g=w/6;return card(w,h)+[0,1,2,3,4,5].map(i=>T(g*i+g/2,28,["Now","10","11","12","13","14"][i],13,MID,600,"middle")+(i%3===2?C(g*i+g/2-6,h/2+2,8,SOFT)+C(g*i+g/2+5,h/2+3,10,SOFT):C(g*i+g/2,h/2,11,"#ffc93c"))+T(g*i+g/2,h-16,[18,19,21,20,22,21][i]+"°",16,INK,700,"middle")).join("");},
  days:(w,h,p,a)=>{const n=6,g=(h-16)/n;return card(w,h)+["Today","Wed","Thu","Fri","Sat","Sun"].map((d,i)=>{const y=8+g*i+g/2,x=w*.42+(i*29%50);return(i?P(`M16 ${y-g/2}H${w-16}`,PALE,1.5):"")+T(18,y+5,d,14,INK,600)+C(w*.27,y,8,i%2?SOFT:"#ffc93c")+R(w*.4,y-4,w*.44,8,4,PALE)+R(x,y-4,w*.26,8,4,a)+T(w-18,y+5,[22,19,24,21,18,20][i]+"°",14,INK,700,"end");}).join("");},
  rings:(w,h,p,a)=>{const cx=w/2,cy=h/2+12,m=Math.min(w,h)*.36;return card(w,h)+T(16,30,p.t,15,INK,700)+[[m,.8,a],[m-24,.62,"#21a179"],[m-48,.45,"#ffb52e"]].map(([r,f,c])=>{const l=2*Math.PI*r;return`<g fill="none" stroke-width="17" stroke-linecap="round"><circle cx="${cx}" cy="${cy}" r="${r}" stroke="${c}33"/><circle cx="${cx}" cy="${cy}" r="${r}" stroke="${c}" stroke-dasharray="${l*f} ${l}" transform="rotate(-90 ${cx} ${cy})"/></g>`;}).join("");},
  flight:(w,h,p,a)=>card(w,h)+R(18,h/2-20,40,40,10,p.c)+P(`M28 ${h/2+6}l20 -12`,"#fff",4)+T(78,h/2-4,p.o,20,INK,700)+T(78,h/2+18,p.s,13,MID)+P(`M160 ${h/2-8}H${w-330}`,SOFT,2)+C(160,h/2-8,4,p.c)+C(w-330,h/2-8,4,p.c)+T(w-310,h/2-4,p.i,20,INK,700)+T(w-310,h/2+18,p.e,13,MID)+T(w-140,h/2+7,p.v,20,INK,700,"end")+R(w-118,h/2-20,100,40,9,a)+T(w-68,h/2+5,"Select",14,"#fff",700,"middle"),
  seats:(w,h,p,a)=>{let s=R(.75,.75,w-1.5,h-1.5,40,FACE,EDGE)+T(w/2,34,"Front of cabin",13,MID,600,"middle");const g=(h-66)/9;for(let r=0;r<9;r++)for(let c=0;c<6;c++){const x=w/2-172+c*52+(c>2?44:0),k=(r*7+c*5)%11;s+=R(x,52+r*g,38,g-10,8,r===4&&c===4?a:k<4?SOFT:a+"26");}return s;},
  tree:(w,h,p,a)=>card(w,h)+T(16,30,p.t,14,INK,700)+Array.from({length:Math.floor((h-60)/30)},(_,i)=>{const d=[0,1,1,2,2,1,0,1,1,0][i%10],y=54+i*30;return(i===3?R(8,y-7,w-16,26,6,a+"1f"):"")+(d<2&&i%3===0?P(`M${18+d*16} ${y+2}l5 5l5 -5`,MID,2):R(18+d*16,y,11,13,3,i===3?a:SOFT))+R(40+d*16,y+3,(w-100)*(.6+(i*31%40)/100),7,3.5,i===3?a:PALE);}).join(""),
  code:(w,h,p,a)=>{const n=Math.floor((h-28)/22),c=["#ff8fb4","#8fd3ff","#ffe08a","#a4e8b8"];return R(0,0,w,h,10,"#1d2440")+Array.from({length:n},(_,i)=>{const d=[0,1,2,2,1,1,2,3,2,1,0,0][i%12],y=26+i*22;return T(16,y+5,i+1,12,"#7a84a8")+R(48+d*22,y-4,40+(i*23%50),8,4,c[i%4])+(i%5===4?"":R(98+d*22+(i*23%50),y-4,60+(i*41%120),8,4,"#5b668f"));}).join("");},
  terminal:(w,h,p,a)=>R(0,0,w,h,10,"#0e1226")+T(18,30,p.t,13,"#7a84a8",600)+["#a4e8b8","#5b668f","#5b668f","#a4e8b8"].map((c,i)=>P(`M18 ${50+i*24}l5 5l-5 5`,"#a4e8b8",2)+R(34,51+i*24,120+(i*97%220),8,4,c)).slice(0,Math.floor((h-40)/24)).join(""),
  tools:(w,h,p,a)=>{const y=h/2;return card(w,h)+R(8,6,36,h-12,8,a)+P(`M21 ${y-8}l12 9l-6 1l-3 6z`,"none",0,"#fff")+R(58,y-8,16,16,2,"none",MID)+C(98,y,8,"none",MID)+P(`M122 ${y+8}L138 ${y-8}`,MID)+T(160,y+7,"T",20,MID,700)+T(w/2,y+5,p.t,14,INK,700,"middle")+[0,1,2].map(i=>face(w-206+i*22,y,13,MIX[i])).join("")+R(w-120,6,108,h-12,8,a)+T(w-66,y+5,"Share",14,"#fff",700,"middle");},
  artboard:(w,h,p,a)=>{const x=w*.14,y=h*.12,W2=w*.72,H2=h*.76;return R(0,0,w,h,10,"#dfe3ee")+R(x,y,W2,H2,4,"#fff",a)+hill(x+16,y+16,W2*.42,H2-32,a,a+"33")+R(x+W2*.42+36,y+30,W2*.4,16,5,INK)+bars(x+W2*.42+36,y+64,[W2*.44,W2*.38,W2*.3],20,9,SOFT)+R(x+W2*.42+36,y+H2-60,96,32,8,a)+[[x,y],[x+W2,y],[x,y+H2],[x+W2,y+H2]].map(([q,r])=>R(q-5,r-5,10,10,1,"#fff",a)).join("");},
  props:(w,h,p,a)=>card(w,h)+T(16,30,p.t,15,INK,700)+["X","Y","W","H","R","%"].map((t,i)=>{const g=(w-40)/2,x=16+(i%2)*(g+8),y=48+Math.floor(i/2)*46;return R(x,y,g,36,8,PALE)+T(x+10,y+23,t,13,MID,700)+T(x+g-10,y+23,[120,64,480,320,12,100][i],13,INK,600,"end");}).join("")+(h>230?R(16,h-68,w-32,8,4,PALE)+R(16,h-68,(w-32)*.6,8,4,a)+C(16+(w-32)*.6,h-64,8,a)+R(16,h-38,w-90,8,4,PALE):""),
  swatches:(w,h,p,a)=>{const g=(w-32-24)/4;return card(w,h)+T(16,30,p.t,15,INK,700)+[a,"#d8456b","#ffb52e","#21a179","#1d2440","#69718c",SOFT,"#f7d3c6"].map((c,i)=>R(16+(i%4)*(g+8),46+Math.floor(i/4)*(g+8),g,g,8,c)).join("");},
  bankcard:(w,h,p,a)=>R(0,0,w,h,18,a)+C(w-40,20,110,"#ffffff1c")+C(w-10,h-10,90,"#ffffff1c")+T(24,42,p.t,18,"#fff",700)+R(24,70,44,32,6,"#ffe08a")+T(24,h-54,"•••• •••• •••• 4821",20,"#fff",600)+T(24,h-24,"Valid to 09/29",13,"#fff")+C(w-60,h-34,14,"#ffffffcc")+C(w-42,h-34,14,"#ffffff88"),
  actions:(w,h,p,a)=>{const g=w/4;return card(w,h)+p.t.map((t,i)=>C(g*i+g/2,h/2-12,20,a+"26")+P([`M-7 5L7 -7M7 -7h-9M7 -7v9`,`M7 -7L-7 5M-7 5h9M-7 5v-9`,`M-8 0H8M0 -8V8`,`M-7 -5H7M-7 0H7M-7 5H2`][i],a,2.4).replace("<path",`<path transform="translate(${g*i+g/2} ${h/2-12})"`)+T(g*i+g/2,h-16,t,13,INK,600,"middle")).join("");},
  money:(w,h,p,a)=>{const n=p.n,g=(h-48)/n;return card(w,h)+T(16,30,p.t,15,INK,700)+Array.from({length:n},(_,i)=>{const y=44+g*i+g/2;return P(`M16 ${y-g/2}H${w-16}`,PALE,1.5)+R(16,y-15,30,30,9,MIX[i%4]+"44")+C(31,y,6,MIX[i%4])+R(60,y-9,Math.min(110+(i*37%70),w-150),8,4,SOFT)+R(60,y+5,70,6,3,PALE)+T(w-18,y+5,["-$24.10","+$1,200","-$8.60","-$61.00","-$12.75"][i%5],15,i%5===1?"#0f7a55":INK,700,"end");}).join("");},
  candles:(w,h,p,a)=>{const n=22,g=(w-40)/n;return card(w,h)+[0,1,2,3].map(i=>P(`M16 ${30+i*(h-60)/3}H${w-16}`,PALE,1.5)).join("")+Array.from({length:n},(_,i)=>{const m=h*(.66-.3*i/n)+Math.sin(i*1.3)*h*.1,k=14+(i*17%26),up=(i*5)%7<4,c=up?"#21a179":"#d8456b",x=20+g*i+g/2;return P(`M${x} ${m-k}V${m+k}`,c,2)+R(x-g*.3,m-k*.6,g*.6,k*1.2,2,c);}).join("");},
  facts:(w,h,p)=>{const g=w/p.r.length;return card(w,h)+p.r.map(([t,v],i)=>(i?P(`M${g*i} 14V${h-14}`,PALE,1.5):"")+T(g*i+g/2,h/2-6,t,13,MID,500,"middle")+T(g*i+g/2,h/2+18,v,19,INK,700,"middle")).join("");},
  progress:(w,h,p,a)=>T(0,h/2+5,p.t,14,INK,700)+R(150,h/2-5,w-210,10,5,PALE)+R(150,h/2-5,(w-210)*.6,10,5,a)+T(w,h/2+5,"60%",14,MID,700,"end"),
  prose:(w,h,p)=>T(0,22,p.t,20,INK,700)+bars(0,44,Array.from({length:Math.floor((h-44)/20)},(_,i)=>w*[.96,.9,.98,.86,.5][i%5]),20,9,SOFT),
  date:(w,h,p,a)=>card(w,h)+R(0,0,w,32,10,a)+R(0,16,w,16,0,a)+T(w/2,23,"JUN",15,"#fff",700,"middle")+T(w/2,h-22,"18",44,INK,700,"middle")
});
Object.assign(SCREENS,{
 "cal.a":{name:"Team calendar",accent:"#d6336c",items:[
  p("tt","title","Month title",32,32,216,40,{t:"June 2027",z:28}),p("td","ghost","Today button",272,32,88,40,{t:"Today"}),p("ta","tabs","View tabs",472,32,288,40,{t:["Month","Week","Day"]}),p("nw","button","New event button",784,32,144,40,{t:"New event"}),
  p("mm","month","Small month",32,88,224,208,{t:"June"}),p("cs","panel","Calendar filter",32,312,224,256,{t:"My calendars",check:1}),p("bm","bigmonth","Month grid",272,88,656,480)]},
 "cal.b":{name:"Day planner",accent:"#2563d9",items:[
  p("wk","week","Week strip",32,32,736,72),p("nw","button","Add button",784,32,144,72,{t:"Add task"}),p("ag","agenda","Schedule",32,120,544,336),
  p("mm","month","Month",592,120,336,232,{t:"June"}),p("k1","kpi","Focus card",32,472,264,96,{t:"Focus time",v:"3h 20m",up:1}),p("k2","kpi","Meetings card",312,472,264,96,{t:"Meetings",v:"5"}),p("td","list","To-do list",592,368,336,200,{t:"To do",n:4,mark:"○"})]},
 "map.a":{name:"Delivery tracker",accent:"#c2410c",items:[
  p("mp","map","Map",32,32,560,408),p("st","steps","Order status",32,456,560,48,{t:["Cooking","On its way","Here"]}),p("rd","row","Rider",32,520,408,48,{t:"Sam is 6 minutes away",v:"Bike"}),p("cl","ghost","Call button",456,520,136,48,{t:"Call"}),
  p("it","items","Order items",608,32,320,200),p("su","summary","Order total",608,248,320,256,{t:"Your order"}),p("hp","button","Help button",608,520,320,48,{t:"Get help"})]},
 "map.b":{name:"Places to stay",accent:"#be185d",items:[
  p("se","search","Search",32,32,440,48,{t:"Lisbon, 2 guests"}),p("fi","filter","Filter",488,32,48,48),p("ta","tabs","Categories",32,96,504,40,{t:["Cabins","Beach","City","Farm"]}),
  p("s1","stay","Red house",32,152,248,200,{t:"Tiled house",v:"$84 a night",c:"#e0552b"}),p("s2","stay","Green cabin",296,152,240,200,{t:"Pine cabin",v:"$96 a night",c:"#21a179"}),p("s3","stay","Purple loft",32,368,248,200,{t:"Violet loft",v:"$120 a night",c:"#7a3ff2"}),p("s4","stay","Blue villa",296,368,240,200,{t:"Sea villa",v:"$210 a night",c:"#2563d9"}),
  p("mp","map","Map",552,32,376,536,{pins:1})]},
 "board.a":{name:"Project board",accent:"#4f46c8",items:[
  p("tt","title","Page title",32,32,240,40,{t:"Sprint 14"}),p("tm","team","Team",304,32,208,40),p("se","search","Search",528,32,240,40,{t:"Find a card"}),p("nw","button","New card button",784,32,144,40,{t:"New card"}),
  p("c1","column","To do column",32,88,288,448,{t:"To do",n:4,c:"#69718c"}),p("c2","column","Doing column",336,88,288,344,{t:"Doing",n:3,c:"#ffb52e"}),p("c3","column","Done column",640,88,288,248,{t:"Done",n:2,c:"#21a179"})]},
 "board.b":{name:"Product roadmap",accent:"#4f46c8",items:[
  p("nv","panel","Side nav",32,32,176,536,{t:"Atlas"}),p("tt","title","Page title",224,32,200,40,{t:"Roadmap"}),p("ta","tabs","View tabs",480,32,288,40,{t:["Quarter","Year","List"]}),p("ex","button","Share button",784,32,144,40,{t:"Share"}),
  p("ga","gantt","Timeline",224,88,704,304),p("rk","list","Risks",224,408,344,160,{t:"Risks",n:3,mark:"!"}),p("dn","donut","Progress donut",584,408,344,160,{t:"Progress"})]},
 "set.a":{name:"Notification settings",accent:"#0f766e",items:[
  p("nv","panel","Settings nav",32,32,208,536,{t:"Settings"}),p("tt","heading","Heading",256,32,448,64,{t:"Notifications",sub:"Choose what is worth a buzz"}),p("sv","button","Save button",800,40,128,48,{t:"Save"}),
  p("t1","toggles","Email settings",256,112,672,176,{t:"Email",r:["Comments","Weekly digest","Mentions"]}),p("t2","toggles","Phone settings",256,304,672,176,{t:"Phone",r:["Messages","Reminders","Security alerts"]}),
  p("qh","row","Quiet hours",256,496,408,72,{t:"Quiet hours",v:"22:00 to 07:00"}),p("rs","ghost","Reset button",680,496,248,72,{t:"Reset to default"})]},
 "set.b":{name:"Edit profile",accent:"#9333c7",items:[
  p("av","avatar","Avatar",32,32,128,128),p("tt","heading","Heading",184,64,400,64,{t:"Your profile",sub:"Shown to everyone in your workspace"}),p("f1","field","Name field",32,176,440,64,{t:"Name",v:"Robin Vale"}),p("f2","field","Role field",488,176,440,64,{t:"Role",v:"Type designer"}),
  p("f3","field","Website field",32,256,896,64,{t:"Website",v:"robinvale.example"}),p("bi","area","Bio field",32,336,896,144,{t:"Bio"}),p("cn","ghost","Cancel button",632,520,136,48,{t:"Cancel"}),p("sv","button","Save button",784,520,144,48,{t:"Save profile"})]},
 "price.a":{name:"Pricing page",accent:"#2f6f3e",items:[
  p("tt","heading","Heading",32,32,480,64,{t:"Pick a plan",sub:"Change or cancel whenever you like"}),p("sw","chooser","Billing switch",704,40,224,48,{t:["Monthly","Yearly"]}),
  p("p1","plan","Solo plan",32,136,288,320,{t:"Solo",v:"$8",n:3,b:"Start solo"}),p("p2","plan","Team plan",336,112,288,368,{t:"Team",v:"$24",n:4,b:"Try it free",hot:1}),p("p3","plan","Studio plan",640,136,288,320,{t:"Studio",v:"$64",n:4,b:"Talk to us"}),p("lg","logos","Customer logos",32,504,896,64)]},
 "site.a":{name:"Landing page",accent:"#e11d48",items:[
  p("lo","brand","Logo",32,32,136,40,{t:"Pocket"}),p("ln","tabs","Menu",312,32,336,40,{t:["Product","Stories","Pricing"]}),p("sg","button","Sign up button",792,32,136,40,{t:"Sign up"}),
  p("hd","headline","Headline",32,128,432,152,{t:["Notes that find","you back"],sub:"A notebook with a very good memory."}),p("ct","button","Main button",32,312,200,56,{t:"Start for free"}),p("im","image","Hero image",496,104,432,320),p("lg","logos","Customer logos",32,472,896,64)]},
 "site.b":{name:"Event page",accent:"#0369a1",items:[
  p("bn","image","Banner",32,32,896,200),p("dt","date","Date",32,248,104,104),p("tt","heading","Event name",160,264,440,64,{t:"Grid Systems Live",sub:"One evening, twelve columns"}),p("bk","button","Ticket button",640,248,288,56,{t:"Get a ticket"}),
  p("ab","prose","About text",32,376,560,184,{t:"About the evening"}),p("sp","list","Speakers",640,320,288,248,{t:"Speakers",n:4,faces:1})]},
 "vid.a":{name:"Video page",accent:"#b91c1c",items:[
  p("pl","player","Video player",32,32,592,336),p("tt","heading","Video title",32,384,416,64,{t:"How doors fool you",sub:"82k views, 3 days ago"}),p("sb","button","Subscribe button",480,392,144,48,{t:"Subscribe"}),p("cm","list","Comments",32,464,592,104,{t:"Comments",n:1,faces:1}),
  p("se","search","Search",640,32,288,40),p("un","upnext","Up next",640,88,288,352,{t:"Up next",n:5}),p("ad","image","Advert",640,456,288,112,{c:"#ffb52e"})]},
 "vid.b":{name:"Streaming home",accent:"#5b21b6",items:[
  p("ta","tabs","Menu",32,32,400,40,{t:["Home","Films","Series","My list"]}),p("se","search","Search",688,32,240,40,{t:"Search titles"}),p("hr","hero","Featured film",32,88,896,232,{t:"The Last Artboard",s:"She had one layer left."}),p("tt","title","Row title",32,344,320,32,{t:"Keep watching"}),
  p("p1","poster","Red poster",32,392,200,176,{t:"Overflow",c:"#d8456b"}),p("p2","poster","Green poster",264,392,200,176,{t:"Greenfield",c:"#21a179"}),p("p3","poster","Orange poster",496,392,200,176,{t:"Hot Reload",c:"#e0752b"}),p("p4","poster","Blue poster",728,392,200,176,{t:"Blue Screen",c:"#2563d9"})]},
 "mail.a":{name:"Email inbox",accent:"#1d6fd1",items:[
  p("cp","button","Compose button",32,32,176,48,{t:"Compose"}),p("nv","panel","Folders",32,96,176,472,{t:"Folders"}),p("se","search","Search",224,32,704,48,{t:"Search mail"}),p("ls","list","Message list",224,96,272,472,{t:"Inbox",n:7,faces:1}),
  p("sj","heading","Subject",512,96,416,64,{t:"Final_final_v7",sub:"Design, 3 messages"}),p("ms","letter","Message",512,176,416,232,{n:"Otis Lane"}),p("at","row","Attachment",512,424,416,64,{t:"Final_final_v8.pdf",v:"Open"}),p("rp","button","Reply button",512,520,200,48,{t:"Reply"})]},
 "file.a":{name:"File browser",accent:"#0e7490",items:[
  p("nv","panel","Side nav",32,32,200,376,{t:"My drive"}),p("sg","storage","Storage",32,424,200,144),p("se","search","Search",248,32,520,40,{t:"Search files"}),p("up","button","Upload button",792,32,136,40,{t:"Upload"}),
  p("d1","folder","Icons folder",248,88,216,96,{t:"Icons",v:"24",c:"#ffb52e"}),p("d2","folder","Photos folder",480,88,216,96,{t:"Photos",v:"310",c:"#d8456b"}),p("d3","folder","Fonts folder",712,88,216,96,{t:"Fonts",v:"18",c:"#21a179"}),p("tb","table","File table",248,200,680,368,{rows:7,cols:["Name","Owner","Edited","Size"]})]},
 "wthr.a":{name:"Weather",accent:"#1f78c8",items:[
  p("nw","sky","Current weather",32,32,400,256,{t:"Porto"}),p("hr","hours","Hourly forecast",448,32,480,120),p("k1","kpi","Wind card",448,168,232,120,{t:"Wind",v:"9 m/s"}),p("k2","kpi","Humidity card",696,168,232,120,{t:"Humidity",v:"62%",up:1}),
  p("mp","map","Rain map",32,304,400,264),p("dy","days","Week forecast",448,304,480,264)]},
 "fit.a":{name:"Fitness summary",accent:"#d9264f",items:[
  p("tt","heading","Greeting",32,32,400,64,{t:"Nice pace, Jo",sub:"Four days in a row"}),p("av","avatar","Avatar",864,32,64,64),p("rg","rings","Activity rings",32,112,296,296,{t:"Today"}),p("br","bar","Steps chart",344,112,584,176,{t:"Steps"}),
  p("k1","kpi","Heart rate card",344,304,288,104,{t:"Heart rate",v:"64 bpm"}),p("k2","kpi","Sleep card",648,304,280,104,{t:"Sleep",v:"7h 40m",up:1}),p("wk","list","Workouts",32,424,600,144,{t:"Workouts",n:2,mark:"▲"}),p("go","button","Start button",648,424,280,144,{t:"Start a workout"})]},
 "trip.a":{name:"Flight search",accent:"#4338ca",items:[
  p("ta","tabs","Trip type",32,32,320,40,{t:["Return","One way","Multi"]}),p("f1","field","From field",32,88,320,64,{t:"From",v:"Berlin"}),p("f2","field","To field",368,88,320,64,{t:"To",v:"Mumbai"}),p("go","button","Search button",704,88,224,64,{t:"Search flights"}),
  p("fp","panel","Filter panel",32,168,208,400,{t:"Filters",check:1}),p("r1","flight","Blue flight",256,168,672,120,{c:"#2563d9",o:"07:20",s:"BER",i:"19:55",e:"BOM",v:"$480"}),p("r2","flight","Red flight",256,304,672,120,{c:"#d8456b",o:"11:05",s:"BER",i:"23:40",e:"BOM",v:"$525"}),p("r3","flight","Green flight",256,440,672,128,{c:"#21a179",o:"21:30",s:"BER",i:"11:10",e:"BOM",v:"$610"})]},
 "trip.b":{name:"Seat picker",accent:"#0d8a72",items:[
  p("sp","steps","Progress steps",32,32,896,48,{t:["Flight","Seats","Pay"]}),p("se","seats","Seat map",32,96,480,472),p("fl","row","Flight",528,96,400,72,{t:"Berlin to Mumbai",v:"18 June"}),p("ps","list","Passengers",528,184,400,200,{t:"Passengers",n:3,faces:1}),
  p("tl","facts","Seat details",528,400,400,88,{r:[["Seat","5E"],["Legroom","78 cm"],["Price","$24"]]}),p("go","button","Confirm button",528,504,400,64,{t:"Confirm seats"})]},
 "code.a":{name:"Code editor",accent:"#2f9e63",items:[
  p("tr","tree","File tree",32,32,208,536,{t:"Explorer"}),p("ta","tabs","File tabs",256,32,472,40,{t:["index.html","style.css","app.js"]}),p("rn","button","Run button",808,32,120,40,{t:"Run"}),p("cd","code","Code",256,88,472,312),
  p("ol","list","Outline",744,88,184,312,{t:"Outline",n:6,mark:"#"}),p("tm","terminal","Terminal",256,416,672,152,{t:"Terminal"})]},
 "tool.a":{name:"Design tool",accent:"#7c3aed",items:[
  p("tb","tools","Toolbar",32,32,896,48,{t:"Homepage draft"}),p("ly","tree","Layers",32,96,184,472,{t:"Layers"}),p("cv","artboard","Canvas",232,96,472,360),p("fr","thumbs","Frames",232,472,472,96),
  p("pr","props","Properties",720,96,208,280,{t:"Frame"}),p("sw","swatches","Colours",720,392,208,176,{t:"Colours"})]},
 "bank.a":{name:"Banking app",accent:"#1f4fbf",items:[
  p("cd","bankcard","Bank card",32,32,352,208,{t:"Everyday"}),p("ac","actions","Quick actions",32,256,352,96,{t:["Send","Request","Top up","Bills"]}),p("dn","donut","Spending donut",32,368,352,200,{t:"Spending"}),
  p("k1","kpi","Balance card",400,32,256,112,{t:"Balance",v:"$3,284"}),p("k2","kpi","Savings card",672,32,256,112,{t:"Savings",v:"$12.9k",up:1}),p("tx","money","Transactions",400,160,528,328,{t:"Recent",n:5}),p("sn","button","Send button",400,504,256,64,{t:"Send money"}),p("st","ghost","Statement button",672,504,256,64,{t:"Get statement"})]},
 "bank.b":{name:"Stock page",accent:"#087f6d",items:[
  p("tt","heading","Stock name",32,32,320,64,{t:"Kerning & Co",sub:"KRN, up 2.4% today"}),p("sl","ghost","Sell button",656,40,128,48,{t:"Sell"}),p("by","button","Buy button",800,40,128,48,{t:"Buy"}),p("ch","candles","Price chart",32,112,608,296),
  p("rg","tabs","Date range",32,424,608,40,{t:["Day","Week","Month","Year"]}),p("fx","facts","Key figures",32,480,608,88,{r:[["Open","84.20"],["High","88.75"],["Low","83.10"],["Volume","1.2m"]]}),p("wl","money","Watchlist",656,112,272,248,{t:"Watchlist",n:4}),p("nw","list","News",656,376,272,192,{t:"News",n:3,mark:"•"})]},
 "food.a":{name:"Recipe page",accent:"#b45309",items:[
  p("im","image","Food photo",32,32,432,304),p("tt","heading","Recipe name",480,32,448,64,{t:"Slow tomato pasta",sub:"From the Sunday pot"}),p("st","stars","Rating",480,112,176,40),p("fx","facts","Cooking facts",480,168,448,72,{r:[["Time","50 min"],["Serves","4"],["Level","Easy"]]}),
  p("sv","button","Save button",480,256,216,48,{t:"Save recipe"}),p("pr","ghost","Print button",712,256,216,48,{t:"Print"}),p("ig","panel","Ingredients",32,352,432,216,{t:"Ingredients",check:1}),p("me","list","Method",480,320,448,248,{t:"Method",n:4,mark:"›"})]},
 "learn.a":{name:"Online lesson",accent:"#a21caf",items:[
  p("pg","progress","Progress bar",32,32,896,40,{t:"Lesson 6 of 10"}),p("vd","player","Lesson video",32,88,592,304),p("nt","area","Notes field",32,408,592,96,{t:"Your notes"}),p("bk","ghost","Back button",32,520,144,48,{t:"Back"}),p("nx","button","Next button",480,520,144,48,{t:"Next lesson"}),
  p("ls","list","Lesson list",640,88,288,416,{t:"Colour theory",n:7,mark:"✓"}),p("ce","row","Certificate",640,520,288,48,{t:"Certificate",v:"4 to go"})]}
});
const KEYS=Object.keys(SCREENS).filter(k=>k!=="signin.a"),typeOf=k=>k.split(".")[0];
/* Deal n screens, never seen first, then the ones seen longest ago; different types where possible. */
function deal(n,seen={},rnd=Math.random){
  const order=KEYS.map(k=>[k,seen[k]||0,rnd()]).sort((a,b)=>a[1]-b[1]||a[2]-b[2]),fresh=order.filter(o=>!o[1]),out=[];
  const take=(list,distinct)=>{for(const [k] of list)if(out.length<n&&!out.includes(k)&&!(distinct&&out.some(o=>typeOf(o)===typeOf(k))))out.push(k);};
  take(fresh,true);take(fresh,false);take(order,true);take(order,false);
  return out.sort((a,b)=>SCREENS[a].items.length-SCREENS[b].items.length);
}
const pieceSVG=(it,accent)=>`<svg viewBox="0 0 ${it.w} ${it.h}" aria-hidden="true">${draw[it.kind](it.w,it.h,it.props,accent)}</svg>`;

/* ---------- scoring: 1000 points a screen ----------
   placement 500  how close each piece is to where it was
   layout    200  is everything still left of / above / beside the right neighbours
   alignment 150  edges that lined up in the original still line up
   spacing   150  gaps between neighbours match the original
   Layout, alignment and spacing compare pieces with each other, so a rebuild that is
   shifted as a whole still earns them. */
const WEIGHTS={placement:500,layout:200,alignment:150,spacing:150};
const rel=(a0,a1,b0,b1)=>a1<=b0?-1:b1<=a0?1:0;
const overlap=(a0,a1,b0,b1)=>Math.min(a1,b1)-Math.max(a0,b0);
function scoreScreen(items,pos){
  const n=items.length,q=items.map(it=>{const v=pos[it.id];return v?{x:v[0],y:v[1],w:it.w,h:it.h}:null;});
  const pieces=items.map((it,i)=>{if(!q[i])return{id:it.id,d:null,s:0,ok:false};
    const d=Math.hypot(q[i].x-it.x,q[i].y-it.y);return{id:it.id,d,dx:q[i].x-it.x,dy:q[i].y-it.y,s:d<=4?1:Math.exp(-Math.pow(d/110,1.25)),ok:d<=24};});
  const placement=pieces.reduce((s,x)=>s+x.s,0)/n;
  let pairs=0,good=0,al=0,alOk=0,sp=0,spOk=0;
  for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){
    const a=items[i],b=items[j],A=q[i],B=q[j];pairs++;
    const rx=rel(a.x,a.x+a.w,b.x,b.x+b.w),ry=rel(a.y,a.y+a.h,b.y,b.y+b.h);
    const same=A&&B&&rel(A.x,A.x+A.w,B.x,B.x+B.w)===rx&&rel(A.y,A.y+A.h,B.y,B.y+B.h)===ry;
    if(same)good++;
    const e=r=>[r.x,r.x+r.w,r.y,r.y+r.h],ea=e(a),eb=e(b),EA=A&&e(A),EB=B&&e(B);
    for(let k=0;k<4;k++)if(ea[k]===eb[k]){al++;if(same&&Math.abs(EA[k]-EB[k])<=1)alOk++;}
    const gx=rx?(rx<0?b.x-a.x-a.w:a.x-b.x-b.w):null,gy=ry?(ry<0?b.y-a.y-a.h:a.y-b.y-b.h):null;
    const near=(g,ov)=>g!=null&&g<=40&&ov>0;
    if(near(gx,overlap(a.y,a.y+a.h,b.y,b.y+b.h))){sp++;if(same){const G=rx<0?B.x-A.x-A.w:A.x-B.x-B.w;spOk+=Math.max(0,1-Math.abs(G-gx)/32);}}
    if(near(gy,overlap(a.x,a.x+a.w,b.x,b.x+b.w))){sp++;if(same){const G=ry<0?B.y-A.y-A.h:A.y-B.y-B.h;spOk+=Math.max(0,1-Math.abs(G-gy)/32);}}
  }
  const f={placement,layout:Math.max(0,(good/pairs-.3)/.7),alignment:al?alOk/al:placement,spacing:sp?spOk/sp:placement};
  const parts={};let total=0;for(const k in WEIGHTS){parts[k]=Math.round(WEIGHTS[k]*f[k]);total+=parts[k];}
  return{total,parts,pieces,right:pieces.filter(x=>x.ok).length,placed:q.filter(Boolean).length,n};
}
if(typeof module!=="undefined")module.exports={SCREENS,KEYS,deal,scoreScreen,pieceSVG,W,H,GRID};
