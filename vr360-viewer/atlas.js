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
    trash:'<path d="M3.5 6.5h17M9 6.5v-2h6v2M6.5 6.5l.9 13h9.2l.9-13M10 10v6m4-6v6"/>',
    film:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="m10 8 6 4-6 4z"/>',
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
  let sceneController=null, activeVideo=null, rendered=false;
  let lastImport=Promise.resolve(), dragDepth=0;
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
    if (!document.hidden && (rotating || (activeVideo && !activeVideo.paused && !activeVideo.ended && !activeVideo.error))) schedule();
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
  function discardVideo(video) {
    video.pause();
    video.removeAttribute('src');
    video.load();
    video.remove();
  }

  function loadVideo(url, signal) {
    return new Promise((resolve, reject) => {
      const video = document.createElement('video');
      video.playsInline = true;
      video.preload = 'metadata';
      video.className = 'video-source';
      video.setAttribute('aria-hidden', 'true');
      const timeout = setTimeout(() => fail('讀取影片逾時，請重新匯入或改用 H.264 MP4'), 25000);
      function cleanup() {
        clearTimeout(timeout);
        video.onloadedmetadata = video.onerror = null;
        signal?.removeEventListener('abort', cancel);
      }
      function fail(reason) {
        cleanup();
        discardVideo(video);
        reject(new Error(reason));
      }
      function cancel() { fail('已切換場景'); }
      video.onloadedmetadata = () => {
        cleanup();
        resolve(video);
      };
      video.onerror = () => fail('瀏覽器無法解碼這部影片，請改用 H.264 MP4');
      if (signal?.aborted) { cancel(); return; }
      signal?.addEventListener('abort', cancel, {once:true});
      video.src = url;
      video.load();
    });
  }

  function clock(seconds) {
    const t = Math.floor(Number.isFinite(seconds) ? Math.max(0,seconds) : 0);
    const pad = n => String(n).padStart(2,'0');
    const minutes = Math.floor(t / 60);
    return (minutes >= 60 ? Math.floor(minutes / 60) + ':' + pad(minutes % 60) : minutes) + ':' + pad(t % 60);
  }

  function updateVideoControls() {
    const video = activeVideo;
    if (!video) return;
    const duration = Number.isFinite(video.duration) && video.duration > 0 ? video.duration : 0;
    const seek = $('video-seek');
    seek.max = String(duration);
    seek.disabled = !duration || !!video.error;
    seek.value = String(duration ? Math.min(video.currentTime,duration) : 0);
    seek.setAttribute('aria-valuetext', clock(video.currentTime) + '，全長 ' + clock(duration));
    $('video-time').textContent = clock(video.currentTime) + ' / ' + (duration ? clock(duration) : '—');
    $('video-play').disabled = !!video.error;
    $('video-play').textContent = video.ended ? '重播' : video.paused ? '播放' : '暫停';
    $('video-mute').textContent = video.muted ? '開啟聲音' : '靜音';
  }

  function mediaState(text) {
    $('media-state').textContent = text;
    $('media-state').hidden = !text;
  }

  function activateVideo(video,scene,signal) {
    activeVideo = video;
    $('frame').append(video);
    video.preload = 'auto';
    const on = (type,callback) => video.addEventListener(type,callback,{signal});
    function refreshFrame() {
      if (video.readyState < 2) return;
      mediaState('');
      if (!scene.thumb) {
        try {
          scene.thumb = thumbnail(video);
          const placeholder = scene.button?.querySelector('.video-thumb');
          if (placeholder) placeholder.replaceWith(sceneThumb(scene));
        } catch { /* The browser can make the first frame available after this event. */ }
      }
      renderer.invalidateVideoFrame();
      schedule();
    }
    for (const type of ['loadeddata','canplay','seeked','playing']) on(type,refreshFrame);
    for (const type of ['play','pause','ended','timeupdate','durationchange','volumechange']) {
      on(type,() => {updateVideoControls();schedule();});
    }
    on('waiting',() => { if (!video.paused) mediaState('正在讀取影片…'); });
    on('error',() => {mediaState('這部影片無法播放，請改用 H.264 MP4。');updateVideoControls();});
    $('video-controls').hidden = false;
    mediaState(video.readyState < 2 ? '按播放開始觀看' : '');
    updateVideoControls();
    refreshFrame();
  }

  $('video-play').onclick = async () => {
    const video = activeVideo;
    if (!video) return;
    if (!video.paused && !video.ended) {video.pause();return;}
    try {
      if (video.ended) video.currentTime = 0;
      await video.play();
    } catch (error) {
      if (activeVideo === video && error.name !== 'AbortError') message('影片無法播放，請確認瀏覽器可解碼此檔，或轉成 H.264 MP4。');
    }
  };
  $('video-mute').onclick = () => {if (activeVideo) activeVideo.muted = !activeVideo.muted;};
  $('video-seek').oninput = event => {
    if (!activeVideo || !Number.isFinite(activeVideo.duration)) return;
    activeVideo.currentTime = clamp(Number(event.target.value),0,activeVideo.duration);
    updateVideoControls();
    schedule();
  };

  function sceneThumb(scene) {
    if (scene.video && !scene.thumb) {
      const placeholder = document.createElement('span');
      placeholder.className = 'thumb video-thumb';
      placeholder.setAttribute('aria-hidden','true');
      placeholder.innerHTML = icon('film');
      return placeholder;
    }
    const thumb = document.createElement('img');
    thumb.className = 'thumb'; thumb.alt = ''; thumb.src = scene.thumb || scene.url;
    return thumb;
  }

  function card(scene) {
    const row = document.createElement('div'); row.className = 'scene-row';
    const b = document.createElement('button'); b.type = 'button'; b.className = 'scene';
    b.setAttribute('aria-pressed', String(current === scene));
    const words = document.createElement('span'); words.className = 'scene-text';
    const title = document.createElement('strong'); title.textContent = scene.name;
    const detail = document.createElement('small');
    detail.textContent = scene.local ? (scene.video ? '影片' : '照片') + ' · ' + scene.width + ' × ' + scene.height : scene.place + ' · 範例照片';
    words.append(title,detail);
    const check = document.createElement('i'); check.className = 'check'; check.innerHTML = icon('check');
    b.append(sceneThumb(scene),words,check); b.onclick = () => {if (current !== scene || !rendered) show(scene);};
    scene.button = b;
    const remove = document.createElement('button');
    remove.className = 'remove-scene'; remove.type = 'button'; remove.title = '從相簿移除「' + scene.name + '」';
    remove.setAttribute('aria-label', remove.title);
    remove.innerHTML = icon('trash'); remove.onclick = () => removeScene(scene);
    row.append(b,remove);
    return row;
  }

  function renderAlbum() {
    $('scenes').replaceChildren(...scenes.map(card));
    if (!scenes.length) {
      const note = document.createElement('p'); note.className = 'album-empty'; note.textContent = '尚未加入場景。';
      $('scenes').append(note);
    }
    $('count').textContent = scenes.length + ' 項';
  }

  function releaseSelection() {
    sceneController?.abort();
    sceneController = null;
    renderer?.clear();
    if (activeVideo) {discardVideo(activeVideo);activeVideo = null;}
    $('video-controls').hidden = true;
    current?.button.setAttribute('aria-pressed','false');
    current = null;
    rendered = false;
    mediaState('');
    rotate(false);
  }

  function removeScene(scene) {
    const index = scenes.indexOf(scene);
    if (index < 0) return;
    const wasCurrent = current === scene;
    if (wasCurrent) releaseSelection();
    scenes.splice(index,1);
    if (scene.local) URL.revokeObjectURL(scene.url);
    renderAlbum();
    const neighbor = scenes[Math.min(index,scenes.length-1)];
    if (wasCurrent && neighbor) show(neighbor);
    if (!scenes.length) {
      $('empty-view').hidden = false; $('name').textContent = ''; $('category').textContent = '';
      canvas.tabIndex = -1; $('empty-import').focus();
    } else neighbor.button.focus({preventScroll:true});
    message('已從相簿移除「' + scene.name + '」');
  }

  async function show(scene, decoded) {
    releaseSelection();
    current = scene;
    const controller = new AbortController();
    sceneController = controller;
    const signal = controller.signal;
    scene.button.setAttribute('aria-pressed','true');
    $('empty-view').hidden = true;
    canvas.tabIndex = 0;
    $('name').textContent = scene.name;
    $('category').textContent = scene.local ? (scene.video ? '我的影片' : '我的照片') + ' · ' + scene.width + ' × ' + scene.height : scene.place + ' · 範例照片';
    mediaState('正在讀取…');
    reset();
    let media = decoded;
    try {
      if (!media) media = scene.video ? await loadVideo(scene.url,signal) : await loadImage(scene.url);
      if (signal.aborted) {if (scene.video) discardVideo(media);return;}
      renderer.setImage(media,scene.region);
      if (scene.video) activateVideo(media,scene,signal);
      else mediaState('');
      rendered = true;
      schedule();
    } catch (error) {
      if (signal.aborted) return;
      if (scene.video && media && activeVideo !== media) discardVideo(media);
      mediaState(scene.video ? '無法讀取這部影片，請改用 H.264 MP4。' : '無法顯示這張照片。');
    }
  }
  function thumbnail(image) {
    const c=document.createElement('canvas'); c.width=160;c.height=96;
    const w=image.videoWidth||image.naturalWidth,h=image.videoHeight||image.naturalHeight, sw=Math.min(w,h*1.15),sh=Math.min(h,sw*.6);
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
    let added=0;
    const errors=[];
    for(const file of files) {
      let url, probe;
      try {
        const video = /\.(mp4|webm)$/i.test(file.name) || /^video\/(mp4|webm)$/i.test(file.type);
        const photo = /\.(jpe?g|png|webp)$/i.test(file.name) || /^image\/(jpeg|png|webp)$/i.test(file.type);
        if (!video && !photo) throw Error('請使用 JPG、PNG、WebP、MP4 或 WebM');
        url=URL.createObjectURL(file);
        let media, region=[0,0,1,1], width, height;
        if (video) {
          probe = await loadVideo(url);
          media = probe; width = media.videoWidth; height = media.videoHeight;
          if (!(height > 0 && Math.abs(width/height-2) <= .025)) throw Error('請匯入已拼接的 2:1 單眼環景影片');
        } else {
          media = await loadImage(url);
          width = media.naturalWidth; height = media.naturalHeight;
          region = await cropInfo(file,width,height);
        }
        const scene={name:file.name,url,local:true,video,width,height,region,thumb:video?null:thumbnail(media),
          yaw:(region[0]+region[2]/2-.5)*360,pitch:(.5-region[1]-region[3]/2)*180};
        scenes.splice(added,0,scene); added++; url=null;
        renderAlbum();
        if (added===1 || !current) {
          $('scenes').scrollTop=0;
          probe=null;
          await show(scene,media);
        }
      }catch(err){
        errors.push(file.name+'：'+err.message);
      }finally{
        if(probe) discardVideo(probe);
        if(url) URL.revokeObjectURL(url);
      }
    }
    if(errors.length)message((added?'已加入 '+added+' 項。':'')+errors[0]+(errors.length>1?'（另有 '+(errors.length-1)+' 項無法開啟）':''));
    else if(added)message('已加入 '+added+' 個環景');
  }
  function enqueue(list) {const files=Array.from(list);if(files.length) lastImport=lastImport.then(()=>importBatch(files)).catch(()=>message('匯入中斷，請重新選取照片。'));}
  $('import').onclick=$('drop').onclick=$('empty-import').onclick=()=>$('files').click();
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
