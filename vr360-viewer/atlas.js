(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const paths = {
    info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-9v.2"/>',
    import:'<path d="M3 8V6a1 1 0 0 1 1-1h5l2 2h8a2 2 0 0 1 2 2v2M3 9h16l-2 10H3z"/>',
    sphere:'<circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/>',
    expand:'<path d="M9 4H4v5m11-5h5v5M4 15v5h5m11-5v5h-5"/>',
    collapse:'<path d="M4 9h5V4m6 0v5h5M9 20v-5H4m16 0h-5v5"/>',
    compass:'<circle cx="12" cy="12" r="9"/><path d="m15.7 8.3-2 5.4-5.4 2 2-5.4z"/>',
    play:'<path d="m8 5 11 7-11 7z" fill="currentColor" stroke="none"/>',
    pause:'<path d="M8 5v14m8-14v14" stroke-width="3.5"/>',
    down:'<path d="M12 3v12m-5-5 5 5 5-5M4 18l8 3 8-3"/>',
    reset:'<path d="M4 10a8 8 0 1 1 1 7M4 4v6h6"/>',
    minus:'<path d="M5 12h14"/>', plus:'<path d="M5 12h14M12 5v14"/>',
    layers:'<rect x="6" y="4" width="14" height="13" rx="2"/><path d="m7 14 4-4 3 3 2-2 4 4M3 8v11a1 1 0 0 0 1 1h12"/><circle cx="16" cy="8" r="1"/>',
    addimage:'<path d="M21 13v6a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1h9M3 16l5-5 4 4 2-2 7 6M18 2v7m-3.5-3.5h7"/><circle cx="8" cy="8" r=".7"/>',
    check:'<circle cx="12" cy="12" r="9" fill="currentColor" stroke="none"/><path d="m8 12 2.7 2.7 5.4-6" stroke="white"/>',
    lock:'<rect x="5" y="10" width="14" height="10" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
    x:'<path d="m6 6 12 12M18 6 6 18"/>'
  };
  function icon(name) { return '<svg aria-hidden="true" viewBox="0 0 24 24">'+paths[name]+'</svg>'; }
  document.querySelectorAll('[data-icon]').forEach(el=>{el.innerHTML=icon(el.dataset.icon);});
  const scenes=[
    {name:'名古屋・二之丸庭園',url:'scene-1.jpg',place:'日本',yaw:43,pitch:0},
    {name:'威尼斯・潟湖夕照',url:'scene-2.jpg',place:'義大利',yaw:105,pitch:-2},
    {name:'草原晨光',url:'scene-3.jpg',place:'南非',yaw:1,pitch:-3}
  ];
  const canvas=$('pano'), viewer=$('viewer'), guide=$('guide');
  let renderer, current, yaw=0, pitch=0, fov=75, rotating=false, raf=0, previousTime=0, toastTimer=0;
  let selection=0, lastImport=Promise.resolve(), dragDepth=0;
  const pointers=new Map(), clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
  function message(text) {
    $('toast').textContent=text; $('toast').hidden=false;
    clearTimeout(toastTimer); toastTimer=setTimeout(()=>{$('toast').hidden=true;},6500);
  }
  function draw(time) {
    raf=0;
    if (rotating && previousTime) yaw += Math.min(80,time-previousTime)*.007;
    previousTime=rotating?time:0; yaw=((yaw+180)%360+360)%360-180;
    pitch=clamp(pitch,-90,90); fov=clamp(fov,30,105);
    renderer?.render(yaw,pitch,fov);
    $('angle').textContent=Math.round((yaw+360)%360)%360+'°'; $('fov').textContent=Math.round(fov)+'°';
    $('in').disabled=fov<=30; $('out').disabled=fov>=105;
    if(rotating && !document.hidden) schedule();
  }
  function schedule(){ if(!raf) raf=requestAnimationFrame(draw); }
  function rotate(on) {
    rotating=on; previousTime=0;
    $('play').setAttribute('aria-pressed',String(on));
    $('play').querySelector('i').innerHTML=icon(on?'pause':'play');
    $('play').querySelector('span').textContent=on?'暫停環視':'自動環視'; schedule();
  }
  function reset() { rotate(false); yaw=current?.yaw??0; pitch=current?.pitch??0; fov=75; schedule(); }
  function zoom(value) { fov=clamp(value,30,105); schedule(); }
  function loadImage(url) {
    return new Promise((resolve,reject)=>{const image=new Image();image.onload=()=>resolve(image);image.onerror=()=>reject(Error('無法解碼圖片'));image.src=url;});
  }
  function card(scene) {
    const b=document.createElement('button'); b.type='button'; b.className='scene'; b.setAttribute('aria-pressed','false');
    const thumb=document.createElement('img');thumb.className='thumb';thumb.alt='';thumb.src=scene.thumb||scene.url;
    const words=document.createElement('span'); words.className='scene-text';
    const title=document.createElement('strong');title.textContent=scene.name;
    const detail=document.createElement('small'); detail.textContent=scene.local?scene.width+' × '+scene.height:scene.place+' · 範例照片';
    words.append(title,detail);const check=document.createElement('i');check.className='check';check.innerHTML=icon('check');
    b.append(thumb,words,check);b.onclick=()=>show(scene);scene.button=b;return b;
  }
  function renderAlbum() {
    $('scenes').replaceChildren(...scenes.map(card)); current?.button.setAttribute('aria-pressed','true');
    $('count').textContent=scenes.length+' 張';
  }
  async function show(scene,decoded) {
    const ticket=++selection; rotate(false);
    try {
      const image=decoded||await loadImage(scene.url);
      if(ticket!==selection) return;
      renderer.setImage(image,scene.region);
      current?.button.setAttribute('aria-pressed','false'); current=scene;
      current.button.setAttribute('aria-pressed','true');
      $('name').textContent=scene.name; $('category').textContent=scene.local?'我的照片 · '+scene.width+' × '+scene.height:scene.place+' · 範例照片';
      reset();
    } catch {if(ticket===selection)message('無法顯示這張照片，請選擇其他環景檔。');}
  }
  function thumbnail(image) {
    const c=document.createElement('canvas'); c.width=160;c.height=96;
    const w=image.naturalWidth,h=image.naturalHeight, sw=Math.min(w,h*1.15),sh=Math.min(h,sw*.6);
    c.getContext('2d').drawImage(image,(w-sw)/2,(h-sh)/2,sw,sh,0,0,160,96);
    return c.toDataURL('image/jpeg',.78);
  }
  async function cropInfo(file,width,height) {
    const raw=new TextDecoder('latin1').decode(await file.slice(0,384*1024).arrayBuffer());
    function field(k) {
      const m=raw.match(new RegExp('GPano:'+k+'(?:\\s*=\\s*["\']([^"\']+)["\']|>([^<]+)<)','i'));return m?(m[1]??m[2]).trim():null;
    }
    const proj=field('ProjectionType');
    if(proj&&proj.toLowerCase()!=='equirectangular')throw Error('請匯出等距柱狀環景');
    const vals=['FullPanoWidthPixels','FullPanoHeightPixels','CroppedAreaLeftPixels','CroppedAreaTopPixels','CroppedAreaImageWidthPixels','CroppedAreaImageHeightPixels'].map(k=>{const v=field(k);return v===null?NaN:Number(v);});
    const [w,h,x,y,cw,ch]=vals;
    if(vals.every(Number.isFinite)&&w>0&&h>0&&cw>0&&ch>0&&x>=0&&y>=0&&x+cw<=w&&y+ch<=h&&Math.abs(w/h-2)<.025&&Math.abs((cw/ch)/(width/height)-1)<.015)
      return [x/w,y/h,cw/w,ch/h];
    if(Math.abs(width/height-2)<=.025) return [0,0,1,1];
    throw Error('需要已拼接的 2:1 環景，或含 GPano 裁切資訊的照片');
  }
  async function importBatch(files) {
    let added=0;const errors=[];
    for(const file of files) {
      let url;
      try {
        if(!/\.(jpe?g|png|webp)$/i.test(file.name)&&!/^image\/(jpeg|png|webp)$/i.test(file.type)) throw Error('請使用 JPG、PNG 或 WebP');
        url=URL.createObjectURL(file);
        const img=await loadImage(url),width=img.naturalWidth,height=img.naturalHeight;
        const region=await cropInfo(file,width,height);
        const scene={name:file.name,url,local:true,width,height,region,thumb:thumbnail(img),
          yaw:(region[0]+region[2]/2-.5)*360,pitch:(.5-region[1]-region[3]/2)*180};
        scenes.splice(added,0,scene); added++; url=null;
        renderAlbum(); if(added===1){$('scenes').scrollTop=0; await show(scene,img);}
      }catch(err){if(url) URL.revokeObjectURL(url);errors.push(file.name+'：'+err.message);}
    }
    if(errors.length)message((added?'已加入 '+added+' 張。':'')+errors[0]+(errors.length>1?'（另有 '+(errors.length-1)+' 張無法開啟）':''));
    else if(added)message('已加入 '+added+' 張環景照片');
  }
  function enqueue(list) {const files=Array.from(list);if(files.length) lastImport=lastImport.then(()=>importBatch(files)).catch(()=>message('匯入中斷，請重新選取照片。'));}
  $('import').onclick=$('drop').onclick=()=>$('files').click();
  $('files').onchange=e=>{enqueue(e.target.files);e.target.value='';};
  function hasFiles(e){return Array.from(e.dataTransfer?.types||[]).includes('Files');}
  document.addEventListener('dragenter',e=>{if(hasFiles(e)){e.preventDefault();dragDepth++;document.body.classList.add('dragging');}});
  document.addEventListener('dragover',e=>{if(hasFiles(e)){e.preventDefault();e.dataTransfer.dropEffect='copy';}});
  document.addEventListener('dragleave',()=>{dragDepth=Math.max(0,dragDepth-1);if(!dragDepth)document.body.classList.remove('dragging');});
  document.addEventListener('drop',e=>{if(!hasFiles(e))return;e.preventDefault();dragDepth=0;document.body.classList.remove('dragging');enqueue(e.dataTransfer.files);});
  $('play').onclick=()=>rotate(!rotating);$('down').onclick=()=>{rotate(false);pitch=-90;schedule();};$('reset').onclick=reset;
  $('out').onclick=()=>zoom(fov+5);$('in').onclick=()=>zoom(fov-5);
  const expanded=()=>!!document.fullscreenElement||viewer.classList.contains('expanded');
  function fullState(){const label=expanded()?'離開全螢幕':'全螢幕';$('full').title=label;$('full').setAttribute('aria-label',label);$('full').querySelector('i').innerHTML=icon(expanded()?'collapse':'expand');schedule();}
  $('full').onclick=async()=>{
    if(document.fullscreenElement){await document.exitFullscreen();return;}
    if(viewer.classList.contains('expanded')) viewer.classList.remove('expanded');
    else {try{await viewer.requestFullscreen();}catch{viewer.classList.add('expanded');}}
    fullState();
  };
  document.addEventListener('fullscreenchange',fullState);
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&viewer.classList.contains('expanded')){viewer.classList.remove('expanded');fullState();}});
  function distance(){const p=[...pointers.values()];return Math.hypot(p[0].x-p[1].x,p[0].y-p[1].y);}
  canvas.addEventListener('pointerdown',e=>{if(e.button!==0||pointers.size>=2)return;rotate(false);canvas.focus({preventScroll:true});canvas.setPointerCapture(e.pointerId);pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});});
  canvas.addEventListener('pointermove',e=>{
    if(!pointers.has(e.pointerId))return;
    const last=pointers.get(e.pointerId),before=pointers.size===2?distance():0;
    pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
    if(pointers.size===2){const now=distance();if(before>2&&now>2)zoom(2*Math.atan(Math.tan(fov*Math.PI/360)*before/now)*180/Math.PI);}
    else{const scale=fov/Math.max(1,canvas.clientHeight);yaw-=(e.clientX-last.x)*scale;pitch=clamp(pitch+(e.clientY-last.y)*scale,-90,90);schedule();}
  });
  for(const type of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(type,e=>pointers.delete(e.pointerId));
  canvas.addEventListener('wheel',e=>{e.preventDefault();zoom(fov*Math.exp(clamp(e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?canvas.clientHeight:1),-150,150)*.0015));},{passive:false});
  canvas.addEventListener('keydown',e=>{
    const step=e.shiftKey?15:5;
    switch(e.key){case 'ArrowLeft':yaw-=step;break;case 'ArrowRight':yaw+=step;break;case 'ArrowUp':pitch+=step;break;case 'ArrowDown':pitch-=step;break;case '+':case '=':zoom(fov-5);break;case '-':zoom(fov+5);break;case 'Home':reset();break;default:return;}
    e.preventDefault();rotate(false);schedule();
  });
  $('help').onclick=()=>guide.showModal();$('close').onclick=()=>guide.close();
  guide.addEventListener('click',e=>{if(e.target===guide){const r=guide.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)guide.close();}});
  window.addEventListener('resize',schedule);if(window.ResizeObserver)new ResizeObserver(schedule).observe(canvas);
  document.addEventListener('visibilitychange',()=>{previousTime=0;if(!document.hidden)schedule();});
  renderAlbum();
  try{renderer=new PanoRenderer(canvas);show(scenes[0]);}catch{message('此瀏覽器無法開啟環景畫布，請改用新版瀏覽器。');}
})();
