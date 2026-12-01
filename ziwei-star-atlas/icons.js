(function(){
  const paths={
    sliders:'<path d="M4 6h5m4 0h7M4 12h9m4 0h3M4 18h3m4 0h9"/><circle cx="11" cy="6" r="2"/><circle cx="15" cy="12" r="2"/><circle cx="9" cy="18" r="2"/>',
    grid:'<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
    book:'<path d="M3 4.8c3.2-1.2 6.5-.8 9 1.2 2.5-2 5.8-2.4 9-1.2v14c-3.2-1.2-6.5-.8-9 1.2-2.5-2-5.8-2.4-9-1.2zM12 6v14"/>',
    sparkle:'<path d="M9.5 2.5c.8 5.6 2.4 7.3 7.5 8.6-5.1 1.2-6.7 3-7.5 8.7-.9-5.7-2.4-7.5-7.5-8.7 5.1-1.3 6.6-3 7.5-8.6ZM18 1.8l.9 2.6 2.5.9-2.5 1-.9 2.6-1-2.6-2.5-1 2.5-.9ZM18.8 15.6l.8 2.1 2.2.9-2.2.8-.8 2.1-.8-2.1-2.1-.8 2.1-.9z"/>',
    compass:'<circle cx="12" cy="12" r="9"/><path d="m16.6 7.4-2.8 6.4-6.4 2.8 2.8-6.4z"/>',
    star:'<path d="m12 2 2.6 7.4L22 12l-7.4 2.6L12 22l-2.6-7.4L2 12l7.4-2.6z"/>',
    chat:'<path d="M3 5.5A2.5 2.5 0 0 1 5.5 3H18a3 3 0 0 1 3 3v8.5a3 3 0 0 1-3 3H9l-5 3v-4c-.7-.6-1-1.4-1-2.2z"/><path d="M7.5 8.5h9m-9 4h6"/>',
    settings:'<path d="M3 7h6m4 0h8M3 17h12m4 0h2"/><circle cx="11" cy="7" r="2"/><circle cx="17" cy="17" r="2"/>',
    shield:'<path d="m12 3 7.5 2.8v5.4c0 4.6-3.4 7.6-7.5 10-4.2-2.4-7.5-5.4-7.5-10V5.8z"/><path d="m8.6 11.6 2.2 2.3 4.8-5"/>',
    pointer:'<path d="m4 3 13 8.5-6 .9-2.4 5.8zM12 13l5 7"/>',
    send:'<path d="m3 10 17-7-7 17-2.4-7.6zM11 13 20 3"/>',
    close:'<path d="m5 5 14 14M19 5 5 19"/>',
    copy:'<rect x="8" y="8" width="12" height="13" rx="2"/><path d="M15 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h3"/>'
  };
  window.icon=(name,size=19)=>'<svg width="'+Number(size)+'" height="'+Number(size)+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(paths[name]||paths.star)+'</svg>';
  document.querySelectorAll('i[data-icon]').forEach(i=>i.outerHTML=window.icon(i.dataset.icon,i.getAttribute('size')||19));
  const canvas=document.getElementById('skyDial'),ctx=canvas.getContext('2d');
  if(!ctx)return;
  const cx=431,cy=235,rad=Math.PI/180;
  const point=(r,a)=>[cx+Math.cos(a*rad)*r,cy+Math.sin(a*rad)*r];
  function line(a,b,color,width=1){ctx.beginPath();ctx.strokeStyle=color;ctx.lineWidth=width;ctx.moveTo(...a);ctx.lineTo(...b);ctx.stroke()}
  function circle(x,y,r,color,width=1){ctx.beginPath();ctx.strokeStyle=color;ctx.lineWidth=width;ctx.arc(x,y,r,0,Math.PI*2);ctx.stroke()}
  const gold='rgba(223,196,160,.65)', faint='rgba(223,196,160,.30)';
  for(const [r,c,w] of [[186,faint,1],[179,gold,1.3],[162,gold,.8],[135,faint,.8],[85,faint,.8],[39,faint,.7]])circle(cx,cy,r,c,w);
  for(let a=0;a<360;a+=2){let n=a%30===0?17:a%10===0?9:4;line(point(178-n,a-90),point(178,a-90),a%10===0?gold:faint,1)}
  for(let i=0;i<12;i++){line(point(88,i*30+15),point(161,i*30+15),faint,.8)}
  line(point(205,-90),point(205,90),faint,.8);line(point(205,0),point(205,180),faint,.8);
  const stars=[[308,220],[335,181],[365,195],[392,166],[427,186],[452,206],[489,189],[512,221],[484,246],[509,278],[543,266],[567,285],[471,309],[438,282],[410,291],[382,260],[355,253]];
  const edges=[[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,7],[7,8],[8,9],[9,10],[10,11],[9,12],[12,13],[13,14],[14,15],[15,16],[16,0],[8,13],[5,8],[4,15]];
  edges.forEach(([a,b],i)=>line(stars[a],stars[b],i%3===0?'rgba(250,228,200,.80)':'rgba(229,212,188,.63)',1.1));
  function glint(x,y,r){const g=ctx.createRadialGradient(x,y,0,x,y,r*4.2);g.addColorStop(0,'rgba(255,229,193,.8)');g.addColorStop(.25,'rgba(255,225,185,.32)');g.addColorStop(1,'rgba(255,225,185,0)');ctx.fillStyle=g;ctx.fillRect(x-r*4.2,y-r*4.2,r*8.4,r*8.4);ctx.fillStyle='#ffead4';ctx.beginPath();ctx.moveTo(x,y-r*1.8);ctx.lineTo(x+r*.36,y-r*.33);ctx.lineTo(x+r*1.5,y);ctx.lineTo(x+r*.36,y+r*.33);ctx.lineTo(x,y+r*1.8);ctx.lineTo(x-r*.36,y+r*.33);ctx.lineTo(x-r*1.5,y);ctx.lineTo(x-r*.36,y-r*.33);ctx.fill()}
  stars.forEach(([x,y],i)=>glint(x,y,[4,2.5,3,5,2.8,6,3.3][i%7]));[[198,114,4],[616,119,4],[660,273,3],[229,313,3],[164,260,2]].forEach(([x,y,r])=>glint(x,y,r));
})();
