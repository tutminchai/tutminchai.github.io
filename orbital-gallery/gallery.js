'use strict';
const grid = document.querySelector('#film-cards');
const filters = document.querySelector('.filters');
const dialog = document.querySelector('#work-dialog');
const player = document.querySelector('#work-video');
const youtubePlayer = document.querySelector('#sound-youtube');
const closeButton = dialog.querySelector('.close-btn');
const playbackNotice = document.getElementById('playback-notice');
let embeddedController;
let apiReady;
let playRequest = 0;
const soundTheme = '有聲展間預覽';
const floorTheme = '含地面投影';
const themes = ['全部作品', floorTheme, soundTheme, '天空與宇宙', '水域', '山林', '公路', '城市', '靜觀'];
const latestFilm = films[0];
const featured = [latestFilm.id, 'torii', 'cosmos', 'cedar', 'flight'];
const byId = new Map(films.map(film => [film.id, film]));
const totalSeconds = films.reduce((total, film) => {
  const [minutes, seconds] = film.duration.split(':').map(Number);
  return total + minutes * 60 + seconds;
}, 0);
document.getElementById('archive-summary').textContent =
  `${films.length} 部作品，總片長 ${Math.floor(totalSeconds / 60)} 分 ${totalSeconds % 60} 秒，其中 ${films.filter(film => film.hasFloor).length} 部提供地面投影。`;
let lastOpener;
let currentFilm;
let currentTheme = themes[0];

const clock = '<svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="6"/><path d="M8 4.5V8l2.5 1.5"/></svg>';
function assetUrl(film, suffix) {
  const version = film.assetVersion ? '?v=' + film.assetVersion : '';
  return 'assets/' + film.id + suffix + version;
}
function showsStill(film) {
  return film.posterOnly && !film.previewVideo;
}
function showCollection(theme) {
  currentTheme = theme;
  let selection = films;
  if (theme === soundTheme) selection = films.filter(film => film.soundOrder).sort((a, b) => a.soundOrder - b.soundOrder);
  else if (theme === floorTheme) selection = films.filter(film => film.hasFloor);
  else if (theme !== themes[0]) selection = films.filter(film => film.category === theme);
  for (const button of filters.children) button.setAttribute('aria-pressed', String(button.textContent === theme));
  grid.innerHTML = selection.map((film, index) =>
    `<a class="film-card" href="#work/${film.id}" aria-label="${showsStill(film) ? '查看' : '觀看'}《${film.title}》">
      <div class="thumb"><img class="${film.roomCover ? 'room-cover' : ''}" src="${film.cover || assetUrl(film, '.webp')}" width="960" height="540" alt="" loading="${index < 3 ? 'eager' : 'lazy'}">
        ${showsStill(film) ? '<span class="still-label">劇照</span>' : '<span class="thumb-play" aria-hidden="true"></span>'}<span class="duration">${clock}${film.duration}</span></div>
      <div class="card-label">${film.category}</div><h3>${film.title}</h3><p>${film.short}</p>
    </a>`).join('');
  document.querySelector('#filter-status').textContent = `${theme}，共 ${selection.length} 部作品`;
}
themes.forEach(theme => {
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = theme;
  button.addEventListener('click', () => {
    if (theme === soundTheme) history.replaceState(null, '', '#sound-previews');
    else if (location.hash === '#sound-previews') history.replaceState(null, '', '#collection');
    if (currentTheme !== theme) showCollection(theme);
  });
  filters.append(button);
});
showCollection(location.hash === '#sound-previews' ? soundTheme : currentTheme);

const heroArt = document.querySelector('#hero-art');
const featureControls = document.querySelector('.feature-dots');
function showFeatured(id) {
  const film = byId.get(id);
  const cover = id === 'cosmos' ? 'assets/gallery-hero.webp' : (film.cover || assetUrl(film, '.webp'));
  heroArt.querySelector('source').srcset = id === 'cosmos' ? 'assets/gallery-hero-small.webp' : cover;
  heroArt.querySelector('img').src = cover;
  document.getElementById('featured-label').textContent = id === latestFilm.id ? '最新作品' : id === 'torii' ? '放映版本更新' : '精選映像';
  document.querySelector('#featured-name').textContent = film.title;
  const watch = document.querySelector('#featured-watch');
  watch.href = '#work/' + id;
  document.getElementById('featured-caption').textContent = '觀看《' + film.title + '》';
  Array.from(featureControls.children).forEach((b, i) => b.setAttribute('aria-pressed', String(featured[i] === id)));
}
featured.forEach(id => {
  const b = document.createElement('button');
  b.type = 'button';
  b.setAttribute('aria-label', '切換至《' + byId.get(id).title + '》');
  b.addEventListener('click', () => showFeatured(id));
  featureControls.append(b);
});
showFeatured(featured[0]);

function stopPreview() {
  playRequest++;
  playbackNotice.hidden = true;
  if (embeddedController) {
    embeddedController.destroy();
    embeddedController = null;
  }
  youtubePlayer.replaceChildren();
  youtubePlayer.hidden = true;
  player.pause();
  player.removeAttribute('src');
  player.load();
}

function playNative() {
  const request = ++playRequest;
  player.play().catch(async error => {
    if (request !== playRequest || error.name !== 'NotAllowedError') return;
    player.muted = true;
    try {
      await player.play();
    } catch {
      if (request === playRequest) {
        playbackNotice.textContent = '請使用影片播放鍵開始觀看。';
        playbackNotice.hidden = false;
      }
    }
  });
}

function loadYouTubeControls() {
  if (window.YT?.Player) return Promise.resolve(window.YT);
  if (!apiReady) {
    apiReady = new Promise((resolve, reject) => {
      window.onYouTubeIframeAPIReady = () => resolve(window.YT);
      const script = document.createElement('script');
      script.src = 'https://www.youtube.com/iframe_api';
      script.onerror = () => { apiReady = null; script.remove(); reject(new Error('YouTube API')); };
      document.head.append(script);
    });
  }
  return apiReady;
}

function setNativeSource(film, source) {
  player.hidden = false;
  player.poster = assetUrl(film, '-screen.webp');
  player.src = source;
  player.muted = false;
}

function playEmbedded(film, fromCard) {
  const request = playRequest;
  const frame = document.createElement('iframe');
  frame.title = film.title + '｜' + film.format;
  frame.allow = 'autoplay; encrypted-media; fullscreen; picture-in-picture';
  frame.allowFullscreen = true;
  frame.referrerPolicy = 'strict-origin-when-cross-origin';
  const params = new URLSearchParams({
    autoplay: '1', mute: fromCard ? '0' : '1', playsinline: '1', rel: '0',
    enablejsapi: '1', origin: location.origin
  });
  frame.src = 'https://www.youtube-nocookie.com/embed/' + film.embedId + '?' + params;
  youtubePlayer.hidden = false;
  youtubePlayer.append(frame);
  loadYouTubeControls().then(YT => {
    if (request !== playRequest || !frame.isConnected) return;
    embeddedController = new YT.Player(frame, {events: {
      onReady: event => {
        if (request === playRequest) event.target.playVideo();
      },
      onAutoplayBlocked: event => {
        if (request === playRequest && !event.target.isMuted()) {
          event.target.mute();
          event.target.playVideo();
        }
      },
      onError: () => {
        if (request !== playRequest) return;
        if (film.fallbackVideo) {
          stopPreview();
          setNativeSource(film, film.fallbackVideo);
          playbackNotice.textContent = '現正播放原版展間模擬，含腳步與街道聲。下方 YouTube 連結可觀看新版配樂版。';
          playNative();
        } else {
          playbackNotice.textContent = '此瀏覽器無法載入影片，可使用下方的 YouTube 連結觀看。';
        }
        playbackNotice.hidden = false;
      }
    }});
  }).catch(() => {});
}

function showWork(film, fromCard) {
  if (currentFilm !== film.id) {
    currentFilm = film.id;
    const content = {
      'work-name': film.title, 'work-en': film.english, 'work-concept': film.concept,
      'work-description': film.description, 'work-meta': [film.category, film.format, film.duration].join('　／　')
    };
    Object.entries(content).forEach(([id, value]) => document.getElementById(id).textContent = value);
    const youtubeLink = document.getElementById('work-youtube');
    youtubeLink.hidden = !film.youtube;
    if (film.youtube) youtubeLink.href = film.youtube;
    else youtubeLink.removeAttribute('href');
    const previous = document.getElementById('previous-screening');
    previous.hidden = !film.previousScreening;
    if (!previous.hidden) previous.href = film.previousScreening;
    else previous.removeAttribute('href');
    const projections = document.getElementById('work-projections');
    const projectionLinks = film.projectionLinks || [];
    projections.replaceChildren(...projectionLinks.map(({ label, url }) => {
      const link = document.createElement('a');
      link.textContent = label + ' ↗';
      link.href = url;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      return link;
    }));
    projections.hidden = !projectionLinks.length;
    const screening = document.getElementById('screening-notes');
    const notes = film.screeningNotes || [];
    screening.hidden = !notes.length;
    document.getElementById('screening-list').replaceChildren(...notes.flatMap(({title, detail}) => {
      const term = document.createElement('dt');
      term.textContent = title;
      const description = document.createElement('dd');
      description.textContent = detail;
      return [term, description];
    }));
    stopPreview();
    const still = document.getElementById('work-still');
    const hasStill = showsStill(film);
    const useEmbed = !film.previewVideo && film.embedId;
    player.hidden = Boolean(hasStill || useEmbed);
    still.hidden = !hasStill;
    if (hasStill) {
      still.querySelector('img').src = assetUrl(film, '-screen.webp');
      still.querySelector('img').alt = film.title + '的展間劇照';
    } else if (useEmbed) {
      playEmbedded(film, fromCard);
    } else {
      setNativeSource(film, film.previewVideo || assetUrl(film, '.mp4'));
    }
    player.setAttribute('aria-label', film.title + '，' + film.format);
    document.title = film.title + '｜星間映廊';
  }
  if (!dialog.open) dialog.showModal();
  document.body.classList.add('modal');
  dialog.scrollTop = 0;
  if (!player.hidden) playNative();
}
function dismissWork() {
  if (!dialog.open) return;
  stopPreview();
  document.getElementById('previous-screening').removeAttribute('href');
  dialog.close();
  document.body.classList.remove('modal');
  currentFilm = null;
  document.title = '星間映廊｜謝旻儕的沉浸式影像作品集';
  if (lastOpener && lastOpener.isConnected) lastOpener.focus({preventScroll:true});
}
function syncRoute(fromCard = false) {
  const match = /^#work\/([a-z]+)$/.exec(location.hash);
  const film = match && (match[1] === 'latest' ? latestFilm : byId.get(match[1]));
  if (film) showWork(film, fromCard);
  else {
    dismissWork();
    if (location.hash === '#sound-previews') showCollection(soundTheme);
    else if (currentTheme === soundTheme && location.hash === '#collection') showCollection(themes[0]);
  }
}
function leaveWork() {
  if (history.state?.galleryWork) history.back();
  else {
    history.replaceState(null, '', '#collection');
    dismissWork();
    document.querySelector('#collection').scrollIntoView();
  }
}
closeButton.addEventListener('click', leaveWork);
dialog.addEventListener('cancel', event => {event.preventDefault(); leaveWork();});
dialog.addEventListener('click', event => {if(event.target === dialog) leaveWork();});
document.addEventListener('click', event => {
  const trigger = event.target.closest('a[href^="#work/"]');
  if (!trigger || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button !== 0) return;
  event.preventDefault();
  lastOpener = trigger;
  history.pushState({galleryWork:true}, '', trigger.hash);
  syncRoute(true);
});
window.addEventListener('hashchange', () => syncRoute());
window.addEventListener('pagehide', () => {
  player.pause();
  embeddedController?.pauseVideo();
});
syncRoute();

const navLinks = Array.from(document.querySelectorAll('.mast nav a'));
function setSection() {
  const border = window.innerHeight * .32;
  const atEnd = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 3;
  const id = (document.querySelector('#about').getBoundingClientRect().top < border || atEnd) ? '#about' :
    document.querySelector('#collection').getBoundingClientRect().top < border ? '#collection' : '#home';
  navLinks.forEach(a => {
    a.classList.toggle('active', a.hash === id);
    if (a.hash === id) a.setAttribute('aria-current','location'); else a.removeAttribute('aria-current');
  });
}
let navFrame;
window.addEventListener('scroll', () => { if (!navFrame) navFrame = requestAnimationFrame(() => {navFrame = null;setSection();}); },{passive:true});
window.addEventListener('resize', setSection);
setSection();
const fullscreen = document.querySelector('.fullscreen-btn');
if (document.fullscreenEnabled && document.documentElement.requestFullscreen) {
  fullscreen.hidden = false;
  fullscreen.addEventListener('click', async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    } catch { fullscreen.hidden = true; }
  });
  document.addEventListener('fullscreenchange', () => {
    const label = document.fullscreenElement ? '離開全螢幕' : '進入全螢幕';
    fullscreen.title = label;
    fullscreen.setAttribute('aria-label',label);
  });
}
