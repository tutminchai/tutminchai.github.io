// Orthographic miniature of four places. The red route is symbolic, not a survey.
function moonCity(C,turn=0,selected=0,scale=1){
 const c=C.getContext('2d');c.setTransform(scale,0,0,scale,0,0);c.clearRect(0,0,900,750);
 let seed=selected<4?104:705;const rng=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 const cos=Math.cos,sin=Math.sin,pi=Math.PI;
 const sea=selected>=4;selected%=4;
 const sites=sea?[[274,301],[217,548],[632,192],[651,490]]:[[260,292],[214,558],[635,193],[664,505]];
 const project=([x,y])=>[450+cos(turn)*(x-450)-sin(turn)*(y-375)*1.9,375+sin(turn)*(x-450)*.51+cos(turn)*(y-375)];
 const P=sites.map(project);
 function brush(col,p,w=1,closed=false){
   c.beginPath();for(let i=0;i<p.length;i++)i?c.lineTo(...p[i]):c.moveTo(...p[0]);if(closed)c.closePath();
   c.lineJoin='round';c.lineCap='round';c.lineWidth=w;
   if(closed){c.fillStyle=col;c.fill()}else{c.strokeStyle=col;c.stroke()}
 }
 function dot(x,y,r,color,ys=1){
   c.beginPath();c.ellipse(x,y,r,r*ys,0,0,2*pi);c.fillStyle=color;c.fill()
 }
 function glow(x,y,r,col,s=1){
   const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');dot(x,y,r,g,s)
 }
 function coords(x,y,rot=0){
   let a=rot+turn;
   return (u,v,h=0)=>[x+cos(a)*u-sin(a)*v,y+(sin(a)*u+cos(a)*v)*.51-h*.86]
 }
 function block(F,u,v,w,d,h,H,col,side,top){
   const a=u-w/2,b=u+w/2,l=v-d/2,r=v+d/2;
   const right=F(1,0)[1]>=F(0,0)[1]?b:a;
   brush(side,[F(right,l,h),F(right,l,H),F(right,r,H),F(right,r,h)],0,true);
   brush(col,[F(a,r,h),F(a,r,H),F(b,r,H),F(b,r,h)],0,true);
   if(top)brush(top,[F(a,l,H),F(a,r,H),F(b,r,H),F(b,l,H)],0,true)
 }
 const moon=c.createLinearGradient(0,33,0,158);moon.addColorStop(0,'#ffefc6');moon.addColorStop(1,'#eab66e');
 glow(138,94,172,'#f5b66b49');dot(138,94,55,moon);
 c.strokeStyle='#ecca875c';c.lineWidth=.93;c.beginPath();c.arc(138,94,63,0,2*pi);c.stroke();
 for(let i=0;i<80;i++){
   let x=25+rng()*848,y=rng()*245;
   dot(x,y,.45+rng(),i%5===0?'#efd495aa':'#ffe9b65f')
 }
 function cloud(x,y,q){
  c.save();c.translate(x,y);c.scale(q,q);c.lineWidth=1.4;c.strokeStyle='#d6b57c8a';c.fillStyle='#28494a';
  c.beginPath();c.moveTo(-88,1);c.lineTo(101,1);c.bezierCurveTo(118,0,110,-13,96,-12);c.lineTo(63,-12);
  c.bezierCurveTo(62,-32,28,-37,20,-21);c.bezierCurveTo(12,-49,-23,-48,-30,-26);c.bezierCurveTo(-55,-30,-57,-14,-58,-11);c.lineTo(-88,-11);
  c.bezierCurveTo(-98,-11,-98,1,-88,1);c.fill();c.stroke();brush('#d9b0719c',[[-110,10],[57,10]],1.6);brush('#d9b0719c',[[65,10],[77,10]],1.6);c.restore()
 }
 cloud(87,122,.69);cloud(222,103,.53);cloud(817,65,.44);
 // Interleaved low-rise courtyard houses and lit lane crossings.
 const city=coords(455,445,.546),N=24;
 c.save();c.globalAlpha=.63;
 for(let m=-N;m<=N;m++)for(let n=-N;n<=N;n++){
   if(m%4===0||n%6===0)continue;
   const u=m*51,v=n*58,px=city(u,v);
   let [x,y]=px;
   if(x < -50||x>945||y<92||y>810||P.some(([a,b])=>Math.hypot((x-a)/153,(y-b)/89)<1.1))continue;
   const w=34+rng()*10,d=33+rng()*12,h=11+rng()*23;
   c.globalAlpha=Math.min(.76,(y-92)/210)*Math.min(1,Math.min(x+45,951-x,820-y)/169);
   block(city,u,v,w,d,0,h,'#244449','#112d35','#31575b');
   if(sea&&x>580&&y>360)continue;
   const top1=city(u-w*.54,v,h+12),top2=city(u+w*.54,v,h+12);
   brush('#35575a',[city(u-w*.55,v+d*.52,h),top1,top2,city(u+w*.55,v+d*.52,h)],1,true);
   brush('#567272',[top1,top2],1);
   for(let k=0;k<4;k++)if(rng()<.38)brush(rng()>.46?'#d8a76b':'#688481',[city(u-13+k*8,v+d*.51,h*.56),city(u-9+k*8,v+d*.51,h*.56)],3)
 }
 c.restore();
 for(let i=0;i<112;i++){
   let x=rng()*860+20,y=rng()*548+152;
   if(i%5===0)glow(x,y,13,'#ffd68555');
   dot(x,y,rng()*1.85,'#ffd6859c')
 }
 if(sea){
  c.save();
  for(let j=0;j<13;j++){
   const rib=[];for(let k=0;k<=32;k++){const x=15+k*26,y=542+j*9-157*Math.sin(x/393)+25*Math.cos(x/136);rib.push(project([x,y]))}
   brush(j===0?'#d6a56899':j%3?'#25656799':'#659b9788',rib,j?9.4:2.2)
  }
  for(let u of [117,425,492,825]){
    const [x,y]=project([u,586-157*Math.sin(u/393)+25*Math.cos(u/136)]);
    brush('#cf995e',[[x-17,y],[x+15,y],[x+9,y+7],[x-10,y+7]],1,true);
    brush('#f5dcaa',[[x-13,y-2],[x+2,y-31],[x+2,y-3]],1,true);
    brush('#cd6748',[[x+4,y-3],[x+4,y-21],[x+15,y-3]],1,true)
  } c.restore()
 }
 // A curved ceremonial thread joins the four sites.
 function silk(q,w=4){
   c.beginPath();c.moveTo(...q[0]);for(let i=1;i<q.length;i+=3)c.bezierCurveTo(...q[i],...q[i+1],...q[i+2]);
   c.lineCap='round';
   for(let [s,b] of [['#ed422c30',w+12],['#c43228',w+2],['#ff6b50',w],['#ffce83',.8]]){c.strokeStyle=s;c.lineWidth=b;c.stroke()}
 }
 silk([P[2],project([478,103]),project([448,301]),P[0],project([46,293]),project([31,519]),P[1],project([460,677]),project([404,368]),P[3]],4.5);
 function plant(x,y,size,pink=false){
   dot(x,y,size*.86,'#14282780',.4);brush('#644433',[[x,y],[x,y-size]],size*.135);
   for(let j=0;j<13;j++){
     const X=x+(rng()-.5)*size*1.3,Y=y-size*(.65+rng()*.99),r=size*(.29+rng()*.26);
     dot(X,Y,r,pink?['#a94337','#d77352','#f09667'][j%3]:['#16443c','#256253','#487a58'][j%3]);
     dot(X-r*.14,Y-r*.29,r*.69,pink?'#ffa56e70':'#97aa636e',.74)
   }
 }
 function hall(F,u,v,width,depth,base,h,palette,mode=false){
   const w=width,d=depth,k=w/175;
   block(F,u,v,w*.95,d*.94,base,base+h,'#852e22','#87382a','#6a3929');
   for(let j=-1;j<=1;j++){
     const x=u+j*w*.312,y=v+.48*d,W=w*(j?.194:.248);
     block(F,x,y,W,2,base+2,base+h*.87,j&&mode?'#7a3926':'#371f18','#502316','#c29756');
     if(j||mode)for(let l=-2;l<=2;l++){
       const B=x+l*W*.16;brush(j&&mode?'#ca9a58':'#ef8037',[F(B,y+2,base+6),F(B,y+2,base+h*.77)],2.35*k)
     }
     for(const l of [-1,1]){
       const U=x+W*.548*l;
       block(F,U,y+3,5*k,5*k,base,base+h,'#d64823','#9c3622','#deb367');
       block(F,U,y+3,7*k,7*k,base,base+6*k,'#b08859','#906645','#ffda8d')
     }
   }
   const top=base+h;
   block(F,u,v+d*.485,w,6*k,top-8*k,top,'#296258','#375b44','#7b271d');
   brush('#e4b671',[F(u-w*.5,v+d*.49+3*k,top-3*k),F(u+w*.5,v+d*.49+3*k,top-3*k)],1.8*k);
   for(let j=-3;j<=3;j++)if(j!==0){
     const [x,y]=F(u+.137*w*j,v+d*.51+5,top-14*k);
     brush('#ffe7a1',[[x,y-7*k],[x,y+12*k]],1.3*k);
     glow(x,y,16*k,'#ff8b41ac');dot(x,y,4.7*k,'#f04921',1.25);dot(x-1,y-1,2.9*k,'#ffaf49',1.2)
   }
   block(F,u,v+d*.52+6,.2*w,3,top-15*k,top-2*k,'#204a42','#9f6d2a','#f9c669');
   for(let j=-1;j<=1;j++){const p=F(u+j*8*k,v+d*.52+8,top-8.5*k);dot(...p,2*k,'#f3d280',1.43)}
   const roof=(t,s)=>F(u+t*(w*(.41+s*.16)),v+s*d*.67,top+(1-s)**1.62*31*k+Math.abs(t)**5*(11+8*s)*k+2*k);
   const at=F(1,0)[1]>F(0,0)[1]?1:-1;
   brush('#815439',[roof(at,0),roof(at,1),F(u+at*w*.53,v+d*.61,top),F(u+at*w*.53,v-d*.61,top),F(u+at*w*.41,v-d*.37,top+15*k)],1,true);
   for(let j=0;j<4;j++){
     let a=j/4,b=(j+1)/4;
     let z=[];for(let i=-13;i<=13;i++)z.push(roof(i/13,a));for(let i=13;i>=-13;i--)z.push(roof(i/13,b));
     brush(palette[j],z,0,true)
   }
   for(let i=-27;i<=27;i++){
     const a=i/27;brush(i%2?'#ffe2a06e':'#1b241960',[0,.2,.45,.74,1].map(t=>roof(a,t)),1.3*k)
   }
   for(let s of [0,1]){
     let q=[];for(let j=-20;j<=20;j++)q.push(roof(j/20,s));
     for(const [col,b] of [['#823822',6],['#f2af53',3],['#ffec96',.8]])brush(col,q,b*k);
     for(let j of [-1,1]){
       const p=roof(j,s);
       brush('#dab36a',[p,[p[0]+6*j*k,p[1]-3*k],[p[0]+12*j*k,p[1]-12*k]],3*k)
     }
   }
   for(let j of [-1,1]){
     const path=[];for(let i=0;i<=13;i++){
       const [x,y]=roof(j*(.053+.033*i),0);
       path.push([x,y-(6+Math.sin(i*.67)*4)*k])
     }
     brush('#275c50',path,5*k);brush('#f5c567',path,1.6*k)
   }
   const [x,y]=roof(0,0);dot(x,y-8*k,6*k,'#fff2b0');dot(x,y-8*k,4*k,'#ec5533')
 }
 const verm=['#c76732','#d67c42','#bd5831','#b54b2f'],jade=['#417369','#49847a','#39665e','#395343'],slate=['#637472','#718588','#5d7072','#526368'];
 // Distinct street-side details. All heights, courtyards, flags and gate beams use
 // the same orthographic coordinates as the roof ridges and platform below.
 const ochre='#e8a34a',light='#ffdd93',red='#aa3726',bone='#f6e0bb',grey='#a79075',ink='#452622';
 function ridge(F,u,v,H,w,d,pal,peak=10){
   const pt=(q,t)=>F(u+q*w*(.411+t*.116),v+(t-.37)*d,H+peak*((1-t)**1.6+Math.abs(q)**4*.56));
   for(let t=0;t<4;t++){
     const pts=[];
     for(let j=-10;j<=10;j++)pts.push(pt(j/10,t*.25));
     for(let j=10;j>=-10;j--)pts.push(pt(j/10,(t+1)*.25));
     brush(pal[t],pts,1,true);
   }
   for(let j=-7;j<=7;j++)brush('#f9e4a378',[pt(j/7,0),pt(j/7,.45),pt(j/7,1)],1.25);
   for(let t of [0,1]){
     let pts=[];for(let j=-10;j<=10;j++)pts.push(pt(j/10,t));
     brush(ink,pts,4.3);brush(ochre,pts,2.5);brush(light,pts,.8)
   }
 }
 function tablet(F,u,v,h,w,h2=11){
   block(F,u,v,w+3,3,h, h+h2,ochre,ink,light);
   block(F,u,v+2,w,2,h+1.5,h+h2-1,'#24453f',ink,ochre);
   for(let j=-1;j<=1;j++)dot(...F(u+j*w*.263,v+3,h+h2*.51),1.72,light,1.55)
 }
 function guard(F,k){
   const eye=k===1,body=eye?'#118888':'#cf3c2a',dark=eye?'#094c51':'#7d251f',mane=eye?'#a52d23':'#302125';
   const x=k*84,v=50,S=(a,b,h)=>F(x+k*a,v+b,h);
   // Stone bases and the curled bronze clouds beneath the two guardians.
   block(F,x,v,57,36,4,9,'#a28e78','#7b674f','#f3d39d');
   block(F,x,v,53,31,9,17,'#bca784','#958365','#f8da9f');
   block(F,x,v+16,34,1,10,16,red,ink,ochre);
   for(let i=-2;i<=2;i++)dot(...S(i*4,17,13),1.12,light);
   for(let i=-4;i<=4;i++)dot(...S(5*i,0,19+Math.abs(i%2)*3),7,i%2?'#85724c':'#b08e53',.76);
   // Screen-space joints stay readable as the diorama rotates.
   const [X,Y]=S(0,0,20),B=(a,h)=>[X+k*a,Y-h],line=(col,p,w)=>brush(col,p.map(a=>B(...a)),w);
   const orb=(a,b,r,col,h=1)=>dot(...B(a,b),r,col,h);
   const gold='#eda944';
   for(let s of [-1,1]){
     line(dark,[[s*6,24],[s*12,10],[s*11,4]],10);
     line(gold,[[s*16,3],[s*8,4]],6);
     orb(s*10,11,5,gold,.67)
   }
   // Shaft, axe blade and spear.
   line(ink,[[26,4],[12,70]],5);line(gold,[[26,4],[12,70]],2.6);
   if(eye){brush(light,[B(13,64),B(9,68),B(9,81),B(16,69)],1,true);orb(14,62,3,'#d95125')}
   else brush(gold,[B(13,68),B(24,72),B(29,59),B(26,53),B(14,61)],1,true);
   brush(dark,[B(-10,41),B(10,41),B(18,17),B(0,10),B(-18,17)],1,true);
   for(let j=-2;j<=2;j++)line(j%2?gold:body,[[j*4,28],[j*6,17+Math.abs(j)]],5);
   line(gold,[[-15,17],[0,11],[15,17]],2.5);
   orb(0,36,14,body,1.18);orb(0,28,12,gold,.28);
   line(ochre,[[-12,44],[10,31]],3);orb(0,36,4,light);
   line(dark,[[10,43],[21,36],[19,42]],10);orb(20,41,4.8,body);
   for(let s of [-1,1])orb(s*11,44,5.3,gold,.86);
   for(let n=-2;n<=2;n++)orb(n*4.12,57+(2-Math.abs(n))*2,6.5,mane,1.35);
   orb(-1,56,10.6,body,1.12);
   for(let n of [-1,1]){orb(-1+4*n,57,2.42,light);orb(-1.4+4*n,57,1.21,ink)}
   orb(-1,51,5,ink,.57);line(bone,[[-4,52],[1,51],[3,52]],1.47);
   orb(-1,65,8,gold,.36);orb(-1,68,3.5,gold);
   const arm=eye?[[-11,42],[-23,54],[-12,65],[0,63]]:[[-11,42],[-24,45],[-19,57],[-13,59]];
   line(dark,arm,9.5);line(body,arm,6.7);orb(eye?-10:-19,eye?65:54,4.4,ochre);orb(eye?0:-13,eye?63:59,4.6,body,.76)
 }
 function fiveGates(F){
   const span=[-117,-75,-31,31,75,117],height=[37,46,58,46,37];
   for(let j of [0,4,1,3,2]){
     const w=span[j+1]-span[j],cx=span[j]+w/2,h=height[j];
     for(let s of [-1,1]){
       const x=cx+s*(w/2-1);
       block(F,x,45,8,9,4,h+4,'#a43522','#72201f',ochre);
       block(F,x,46,11,10,4,10,grey,'#654b36',bone)
     }
     block(F,cx,45,w+6,7,h-8,h+4,red,ink,ochre);
     for(let y of [-8,0])brush(light,[F(cx-w/2,49,h+y),F(cx+w/2,49,h+y)],1.75);
     for(let s of [-1,1])brush(ochre,[F(cx+s*(w*.5-4),49,h-15),F(cx+s*(w*.5-12),49,h-8)],2.8);
     ridge(F,cx,44,h+4,w+7,14,j===2?jade:slate,8);
     if(j===2)tablet(F,0,50,h-12,41,15)
   }
 }
 function paleGate(F){
   for(let s of [-1,1]){
     block(F,s*55,43,54,10,4,35,'#e8d6b1','#b09370','#f5efd5');
     block(F,s*55,45,55,11,29,35,'#9b4633','#9e6647','#f8ddaf');
     for(let n=0;n<6;n++)dot(...F(s*(35+n*8),52,32),2.1,'#edc390');
     block(F,s*33,45,20,22,4,61,'#f5e7ce','#bca68a','#fdf6df');
     block(F,s*33,46,20,22,4,13,'#b2a38d','#8f7c68','#dbccb2')
   }
   block(F,0,45,93,21,49,64,'#eee1c8','#bda683','#fef2d2');
   block(F,0,47,107,26,61,66,'#fff1cb','#b69a7e','#fff0c4');
   ridge(F,0,45,67,109,24,slate,11);
   block(F,33,57,9,3,19,44,ink,grey,ochre);
   for(let j=0;j<3;j++)dot(...F(33,59,24+7*j),1.85,light,1.37)
 }
 for(let i of [2,0,3,1]){
   const [x,y]=P[i],F=coords(x,y,i===1||i===2?-.34:.355),wide=i===2?284:i===3?203:243,d=i===3?123:153;
   glow(x,y-24,selected===i?178:135,selected===i?'#fca14d60':'#e2964935');
   dot(x,y+15,wide*.621,'#0a2224b3',.356);
   block(F,0,0,wide,d,-9,0,'#946044','#654731','#bf915d');
   block(F,0,0,wide-6,d-6,0,4,'#e6c387','#b88c58','#d5b280');
   for(let z=-62;z<d/2-5;z+=11)brush('#8c57354d',[F(-wide/2+5,z,4),F(wide/2-5,z,4)],.8);
   for(let k of [-1,1]){
     for(let p=-.32;p<=.25;p+=.22)plant(...F(k*(wide/2-19),p*d,4),18+rng()*14,p>0&&k===1);
     block(F,k*wide*.42,0,6,d*.85,3,21,'#a03b28','#722a25','#f3be65')
   }
   if(sea){
     if(i===0){
       for(let k of [-1,1]){hall(F,k*79,-21,65,65,4,52,verm);hall(F,k*79,-21,56,56,59,24,verm)}
       hall(F,0,-29,122,76,5,83,verm);hall(F,0,-23,97,61,86,29,verm);hall(F,0,19,154,46,4,51,verm);
       for(let j=-1;j<=1;j++)block(F,0,54+j*4,78,5,4,10-j*2,'#c9ae83','#72513f','#f3ce9b')
     }else if(i===1){
       hall(F,0,-42,164,43,4,48,verm);
       for(let k of [-1,1])hall(F,k*83,2,44,85,4,26,verm,true);
       hall(F,0,28,139,49,6,49,verm);hall(F,0,28,82,34,53,16,jade);
     }else if(i===2){
       hall(F,0,-47,179,49,4,57,verm);
       hall(F,0,-43,107,44,60,19,verm);
       for(let s of [-1,1])hall(F,s*95,-9,50,49,4,25,verm);
       fiveGates(F)
     }else{
       for(let s of [-1,1]){
         block(F,72*s,-7,45,82,4,40,'#88332a','#60332a','#c88755');
         ridge(F,72*s,-3,40,50,56,jade,9);
         const opening=(x,y,r)=>Array.from({length:8},(_,j)=>F(x+r*cos(pi*(j+.5)/4),y,18+r*1.23*sin(pi*(j+.5)/4)));
         brush(bone,opening(s*72,35,13),1,true);brush(ink,opening(s*72,36,10.8),1,true);
         block(F,s*72,38,16,4,4,11,'#6a4b39','#453025','#a2673b');
         dot(...F(s*72,37,34),2,light);
       }
       hall(F,0,-19,138,56,4,53,jade);hall(F,0,4,109,42,7,49,jade);
       ridge(F,0,6,56,121,54,['#29857b','#279282','#1d7c6b','#1d635a'],26);
       for(let j=-4;j<=4;j++){const a=F(j*10,33,38);dot(...a,3.7,light,1.18);glow(...a,7,'#ffee76a0')}
     }
   }else if(i===2){
     hall(F,0,-31,62,56,4,31,verm,true);
     for(const k of [1,-1]){
       hall(F,79*k,-11,106,82,4,k<0?48:62,k<0?verm:jade,true);
       block(F,79*k,43,10,8,4,17,'#575146','#332e2b','#c4995f');
       block(F,79*k,43,19,12,17,21,'#504d40','#342e28','#c39d60');
       for(let j of [-1,1])brush('#424036',[F(79*k+j*6,43,21),F(79*k+j*6,43,34)],2);
       block(F,79*k,43,18,10,34,37,'#5b5643','#292c2b','#a28559');
     }
     block(F,0,22,56,7,4,30,'#efca99','#916445','#df7b48');
     for(let j of [-1,0,1]){
       const x=16*j;
       block(F,x,26,12,1,4,j?15:19,'#552b26','#362427','#762d24');
       dot(...F(x,26,j?15:19),6,'#552b26');
     }
     plant(...F(-131,39,4),38,false);ridge(F,0,19,31,66,19,slate,7)
   }else if(i===3){
     hall(F,0,-26,142,64,4,54,verm);
     paleGate(F)
   }else if(i===1){
     hall(F,0,-40,157,71,5,71,verm);
     hall(F,0,16,171,57,6,48,verm);
     hall(F,0,17,91,58,6,59,verm);
     for(let j of [-1,0,1]){
       for(let m=0;m<3;m++)block(F,j*52,56+m*4,34,6,3,10-m*2,'#a28c70','#6c5240','#eed4aa');
       if(j){
         block(F,j*33,60,11,10,6,13,'#978368','#755942','#cfb687');
         dot(...F(j*33,60,19),5,'#c7aa82',1.47);dot(...F(j*33,61,25),5.5,'#e5c99c')
       }
     }
   }
   else{
     hall(F,19,-37,142,66,4,58,slate);
     hall(F,19,11,138,56,4,50,slate);
     for(let j of [-1,1]){
       block(F,19+44*j,45,8,7,4,52,'#d2c0a8','#837868',bone);
       dot(...F(19+j*21,46,38),5.6,'#ff4a26',1.16)
     }
     block(F,-80,6,17,111,4,36,'#b53826','#8b2e21','#d67543');
     block(F,-80,6,21,116,34,39,'#6d7572','#3c4848','#68827b');
     block(F,-82,59,71,10,4,39,'#c7472b','#852b23','#f5bc6b');
     ridge(F,-82,59,40,72,12,slate,4);
     for(let j=0;j<5;j++){
       brush('#762d236b',[F(-116,64.6,7+j*6),F(-48,64.6,7+j*6)],.89);
       for(let l=0;l<4;l++){
         const u=-113+l*16+(j%2)*8;
         brush('#762d236b',[F(u,64.6,7+j*6),F(u,64.6,13+j*6)],.8)
       }
     }
     tablet(F,19,47,39,24)
   }
   if(sea&&i===0){
     guard(F,-1);guard(F,1)
   }else for(let k of [-1,1]){
     if(!sea&&i!==2&&!(i===0&&k<0))plant(...F(k*(wide*.5-14),d*.35,5),17,k===(i%2?1:-1));
     if(sea&&i===1){
       const x=84*k;
       block(F,x,54,15,13,4,13,grey,'#785a42',bone);
       brush('#6b2023',[F(x,54,13),F(x,54,110)],5.4);
       brush('#ef4c26',[F(x,54,13),F(x,54,110)],3.1);
       dot(...F(x,54,111),4,light);
       const path=[F(x,54,105),F(x+k*16,54,100),F(x+k*30,54,102),F(x+k*26,54,80),F(x+k*12,54,77),F(x,54,81)];
       brush('#e94b27',path,1,true);brush(light,[...path,path[0]],1.39);
       dot(...F(x+14*k,55,90),5,light,1.28);
     }else if(!sea&&i===1){
       const x=k*82;
       block(F,x,38,17,18,4,18,grey,'#635351',bone);
       dot(...F(x,37,22),9,'#97857b',1.19);dot(...F(x,43,31),9,'#d6c3a0');
       for(let a of [-1,1])dot(...F(x+a*4,47,33),2,ink);
       dot(...F(x,47,27),4,red,.65);
       block(F,k*24,52,6,6,11,46,'#756954','#514433',ochre);
       const q=[];for(let n=0;n<18;n++)q.push(F(k*24+cos(.642*n)*5,54+sin(.642*n)*3,14+n*1.8));
       brush('#cfb17d',q,3.9);dot(...q[15],4.7,'#f5c376')
     }
   }
   if(i===selected){
     let q=[F(-wide/2,-d/2,0),F(wide/2,-d/2,0),F(wide/2,d/2,0),F(-wide/2,d/2,0)];
     brush('#ffcb75',[q[1],q[2],q[3]],2.7);
   }
 }
 cloud(47,440,.56);cloud(850,372,.7);cloud(516,666,.83);
 return P
}
