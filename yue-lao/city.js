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
       hall(F,0,-42,199,52,4,63,verm);
       for(let k of [-1,1])hall(F,k*93,1,58,74,4,44,verm);
       hall(F,0,23,161,65,4,56,verm);hall(F,0,22,96,47,60,24,verm)
     }else{
       for(let k of [-1,1]){hall(F,k*62,-3,51,75,4,40,jade);hall(F,k*62,-8,43,55,46,26,jade)}
       hall(F,0,-13,112,64,5,71,jade);hall(F,0,14,114,49,4,46,jade);hall(F,0,-13,95,51,76,19,jade)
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
     block(F,0,22,51,7,4,25,'#d0b393','#916445','#df7b48');
     for(let j of [-1,0,1]){
       const x=16*j;
       block(F,x,26,10,1,4,16,'#632c23','#362427','#762d24');
       dot(...F(x,26,16),5,'#632c23');
     }
     plant(...F(-131,39,4),32,false)
   }else if(i===3){
     hall(F,0,-29,127,65,4,49,verm);hall(F,0,9,129,43,4,40,verm,true);
     for(let k of [-1,1]){
       block(F,k*49,50,55,6,4,24,'#a59c85','#62554a','#efa759');
       for(let j=0;j<6;j++)dot(...F(k*(30+7*j),54,19),2.35,'#763721');
       block(F,k*18,50,9,8,4,36,'#cabda2','#746254','#ebd0a9');
       brush('#af5431',[F(0,50,41),F(k*19,50,41),F(k*28,50,48)],4);
     }
     block(F,0,50,49,12,34,40,'#9c8c75','#6f6254','#e89f56');
     block(F,18,55,5,1,12,28,'#382f25','#372a1e','#d2a97b');
     for(let j=0;j<3;j++)dot(...F(18,56,15+5*j),1.4,'#f9c66f')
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
     hall(F,0,-39,162,79,4,68,i?verm:jade);
     hall(F,0,16,174,63,4,48,i?verm:slate)
   }
   for(let k of [-1,1]){
     plant(...F(k*(wide*.5-14),d*.35,5),i===2?15:21,k===(i%2?1:-1));
     const [lx,ly]=F(k*wide*.31,d*.399,3);
     brush('#8d482a',[[lx,ly],[lx,ly-22]],2);
     dot(lx,ly-23,5,'#e44022',1.28);glow(lx,ly-23,15,'#ffbd44bf')
   }
   if(i===selected){
     let q=[F(-wide/2,-d/2,0),F(wide/2,-d/2,0),F(wide/2,d/2,0),F(-wide/2,d/2,0)];
     brush('#ffcb75',[q[1],q[2],q[3]],2.7);
   }
 }
 cloud(47,440,.56);cloud(850,372,.7);cloud(516,666,.83);
 return P
}
