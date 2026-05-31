const API_KEY = '7663a1b1aa593040995c008d33ba7fc3';
const BASE = 'https://api.openweathermap.org/data/2.5/weather';

const $=id=>document.getElementById(id);
const card=$('card'),errEl=$('error'),cityInput=$('city'),canvas=$('fx');
const ctx=canvas.getContext('2d');
let particles=[],animId=null,fxMode='none';

//Canvas FX
function resizeFx(){canvas.width=innerWidth;canvas.height=innerHeight}
addEventListener('resize',resizeFx);resizeFx();

function makeDrop(type) {
  const base = {
    x: Math.random() * canvas.width,
    y: Math.random() * canvas.height,
    opacity: Math.random() * 0.6 + 0.2,
  };

  if (type === 'rain') return { ...base,
    len: Math.random() * 14 + 8,
    speed: Math.random() * 8 + 6,
    size: 1.5,
    drift: Math.random() * 0.5 - 0.1,
  };

  if (type === 'snow') return { ...base,
    len: 0,
    speed: Math.random() * 1.5 + 0.5,
    size: Math.random() * 2.5 + 1,
    drift: (Math.random() - 0.5) * 0.6,
  };

  if (type === 'thunder') return { ...base,
    size: Math.random() * 1.5 + 0.5,
    speed: Math.random() * 6 + 4,
    drift: Math.random() * 0.5 - 0.1,
    len: Math.random() * 10 + 5,
    flash: 0,
  };

  if (type === 'mist') return {
    x: Math.random() * canvas.width,
    y: Math.random() * canvas.height,
    radius: Math.random() * 80 + 40,
    opacity: Math.random() * 0.04 + 0.01,
    speed: (Math.random() - 0.5) * 0.3,
    drift: (Math.random() - 0.5) * 0.2,
  };

  if (type === 'night') return {
    x: Math.random() * canvas.width,
    y: Math.random() * canvas.height,
    radius: Math.random() * 1.5 + 0.5,
    opacity: Math.random() * 0.8 + 0.2,
    twinkleSpeed: Math.random() * 0.02 + 0.005,
    twinkleDir: 1,
  };

  if (type === 'sun') return {
    x: Math.random() * canvas.width,
    y: Math.random() * canvas.height,
    radius: Math.random() * 1.2 + 0.3,
    opacity: Math.random() * 0.5 + 0.1,
    twinkleSpeed: Math.random() * 0.015 + 0.003,
    twinkleDir: 1,
    drift: (Math.random() - 0.5) * 0.15,
    speed: (Math.random() - 0.5) * 0.1,
  };

  if (type === 'cloud') return {
    x: Math.random() * canvas.width,
    y: Math.random() * (canvas.height * 0.5),
    radius: Math.random() * 60 + 30,
    opacity: Math.random() * 0.04 + 0.01,
    speed: Math.random() * 0.3 + 0.1,
  };
}

let flashTimer = 0;

function drawFx() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  if (fxMode === 'rain') {
    particles.forEach(p => {
      ctx.globalAlpha = p.opacity;
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(p.x + p.drift * p.len, p.y + p.len);
      ctx.strokeStyle = 'rgba(140,190,255,0.7)';
      ctx.lineWidth = p.size;
      ctx.stroke();
      p.x += p.drift; p.y += p.speed;
      if (p.y > canvas.height) { p.y = -10; p.x = Math.random() * canvas.width; }
    });
  }

  else if (fxMode === 'snow') {
    particles.forEach(p => {
      ctx.globalAlpha = p.opacity;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(200,230,255,0.9)';
      ctx.fill();
      p.x += p.drift; p.y += p.speed;
      if (p.y > canvas.height) { p.y = -10; p.x = Math.random() * canvas.width; }
      if (p.x > canvas.width) p.x = 0;
      if (p.x < 0) p.x = canvas.width;
    });
  }

  else if (fxMode === 'thunder') {
    // random full-screen flash
    flashTimer--;
    if (flashTimer <= 0) {
      ctx.globalAlpha = Math.random() * 0.08;
      ctx.fillStyle = '#e0e7ff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      flashTimer = Math.random() * 120 + 60;
    }
    // heavy rain
    particles.forEach(p => {
      ctx.globalAlpha = p.opacity * 0.7;
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(p.x + p.drift * p.len, p.y + p.len);
      ctx.strokeStyle = 'rgba(120,160,240,0.6)';
      ctx.lineWidth = p.size;
      ctx.stroke();
      p.x += p.drift; p.y += p.speed;
      if (p.y > canvas.height) { p.y = -10; p.x = Math.random() * canvas.width; }
    });
  }

  else if (fxMode === 'mist') {
    particles.forEach(p => {
      ctx.globalAlpha = p.opacity;
      const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.radius);
      grad.addColorStop(0, 'rgba(180,200,220,0.6)');
      grad.addColorStop(1, 'rgba(180,200,220,0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fill();
      p.x += p.drift; p.y += p.speed;
      if (p.x > canvas.width + p.radius) p.x = -p.radius;
      if (p.x < -p.radius) p.x = canvas.width + p.radius;
      if (p.y > canvas.height + p.radius) p.y = -p.radius;
      if (p.y < -p.radius) p.y = canvas.height + p.radius;
    });
  }

  else if (fxMode === 'night') {
    particles.forEach(p => {
      p.opacity += p.twinkleSpeed * p.twinkleDir;
      if (p.opacity >= 1) { p.opacity = 1; p.twinkleDir = -1; }
      if (p.opacity <= 0.1) { p.opacity = 0.1; p.twinkleDir = 1; }
      ctx.globalAlpha = p.opacity;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fillStyle = '#e0e7ff';
      ctx.fill();
    });
  }

  else if (fxMode === 'sun') {
    particles.forEach(p => {
      p.opacity += p.twinkleSpeed * p.twinkleDir;
      if (p.opacity >= 0.6) { p.opacity = 0.6; p.twinkleDir = -1; }
      if (p.opacity <= 0.05) { p.opacity = 0.05; p.twinkleDir = 1; }
      ctx.globalAlpha = p.opacity;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fillStyle = '#fef08a';
      ctx.fill();
      p.x += p.drift; p.y += p.speed;
      if (p.x < 0) p.x = canvas.width;
      if (p.x > canvas.width) p.x = 0;
      if (p.y < 0) p.y = canvas.height;
      if (p.y > canvas.height) p.y = 0;
    });
  }

  else if (fxMode === 'cloud') {
    particles.forEach(p => {
      ctx.globalAlpha = p.opacity;
      const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.radius);
      grad.addColorStop(0, 'rgba(200,210,230,0.5)');
      grad.addColorStop(1, 'rgba(200,210,230,0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fill();
      p.x += p.speed;
      if (p.x > canvas.width + p.radius) p.x = -p.radius;
    });
  }

  ctx.globalAlpha = 1;
  animId = requestAnimationFrame(drawFx);
}

function startFx(mode) {
  if (animId) cancelAnimationFrame(animId);
  fxMode = mode;
  canvas.classList.toggle('active', mode !== 'none');
  if (mode === 'none') { particles = []; return; }

  const counts = {
    rain: 200, snow: 120, thunder: 250,
    mist: 15,  night: 150, sun: 80, cloud: 12,
  };

  particles = Array.from({ length: counts[mode] || 100 }, () => makeDrop(mode));
  drawFx();
}

// ── Weather icons (inline SVG) ──────────────────────────────
const ICONS = {
  sun:          `<img src="images/day.svg"           alt="Sunny"/>`,
  cloud:        `<img src="images/cloudy.svg"        alt="Cloudy"/>`,
  partlyCloudy: `<img src="images/cloudy-day-2.svg"  alt="Partly Cloudy"/>`,
  rain:         `<img src="images/rainy-6.svg"       alt="Rainy"/>`,
  thunder:      `<img src="images/thunder.svg"       alt="Thunderstorm"/>`,
  snow:         `<img src="images/snowy-6.svg"       alt="Snowy"/>`,
  mist:         `<img src="images/snowy-3.svg"       alt="Misty"/>`,
  night:        `<img src="images/night.svg"         alt="Night"/>`,
};



const STAT_ICONS={
  humidity:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"/></svg>`,
  wind:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M17.7 7.7a2.5 2.5 0 1 1 1.8 4.3H2"/><path d="M9.6 4.6A2 2 0 1 1 11 8H2"/><path d="M12.6 19.4A2 2 0 1 0 14 16H2"/></svg>`,
  pressure:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="12" x2="14.5" y2="14.5"/><circle cx="12" cy="12" r="1.5" fill="currentColor"/></svg>`,
  feelsLike:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M14 14.76V3.5a2.5 2.5 0 0 0-5 0v11.26a4.5 4.5 0 1 0 5 0z"/></svg>`,
  visibility:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>`,
  sunrise:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M17 18a5 5 0 0 0-10 0"/><line x1="12" y1="2" x2="12" y2="9"/><line x1="4.22" y1="10.22" x2="5.64" y2="11.64"/><line x1="1" y1="18" x2="3" y2="18"/><line x1="21" y1="18" x2="23" y2="18"/><line x1="18.36" y1="11.64" x2="19.78" y2="10.22"/><line x1="23" y1="22" x2="1" y2="22"/><polyline points="8 6 12 2 16 6"/></svg>`,
};  

// Map weather ID → icon + fx
function wxMeta(id,icon,dt,sunrise,sunset){
  const isNight=dt<sunrise||dt>sunset;
  if(id>=200&&id<300) return{key:'thunder',fx:'none',bg:'#0a0d18'};
  if(id>=300&&id<600) return{key:'rain',fx:'rain',bg:'#0c1220'};
  if(id>=600&&id<700) return{key:'snow',fx:'snow',bg:'#0d1826'};
  if(id>=700&&id<800) return{key:'mist',fx:'none',bg:'#0f141e'};
  if(id===800) return isNight?{key:'night',fx:'none',bg:'#060a12'}:{key:'sun',fx:'none',bg:'#0a1428'};
  if(id===801||id===802) return{key:'partlyCloudy',fx:'none',bg:'#0b1221'};
  return{key:'cloud',fx:'none',bg:'#0c1220'};
}

function show(el){el.classList.remove('hidden')}
function hide(el){el.classList.add('hidden')}

function showSkeleton(){
  show(card);hide(errEl);
  card.innerHTML=`<div class="skeleton">
    <span class="skel-line" style="width:60px;height:60px;border-radius:50%;margin:0 auto 12px"></span>
    <span class="skel-line" style="width:55%;height:28px;margin:0 auto 6px"></span>
    <span class="skel-line" style="width:30%;height:12px;margin:0 auto 24px"></span>
    <span class="skel-line" style="width:40%;height:64px;margin:0 auto 20px"></span>
    <span class="skel-line" style="width:100%;height:1px;margin-bottom:16px"></span>
    <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px">
      ${[1,2,3].map(()=>`<span class="skel-line" style="height:70px;border-radius:12px"></span>`).join('')}
    </div>
  </div>`;
}

function fmtTime(ts){
  return new Date(ts*1000).toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'});
}

function renderWeather(d){
  const {key,fx,bg}=wxMeta(d.weather[0].id,d.weather[0].icon,d.dt,d.sys.sunrise,d.sys.sunset);
  document.body.style.background=bg;
  startFx(fx);

  const vis=d.visibility!=null?`${(d.visibility/1000).toFixed(1)} km`:'—';

  card.innerHTML=`
    <div class="wx-icon">${ICONS[key]}</div>
    <p class="city-name">${d.name}</p>
    <p class="city-meta">${d.sys.country} · ${d.weather[0].description}</p>
    <div class="temp-row">
      <span class="temp">${Math.round(d.main.temp)}°</span>
      <span class="condition">${Math.round(d.main.temp_min)}° / ${Math.round(d.main.temp_max)}°</span>
    </div>
    <div class="divider"></div>
    <div class="stats">
      <div class="stat">
        <div class="stat-icon">${STAT_ICONS.humidity}</div>
        <p class="stat-label">Humidity</p>
        <p class="stat-value">${d.main.humidity}%</p>
      </div>
      <div class="stat">
        <div class="stat-icon">${STAT_ICONS.wind}</div>
        <p class="stat-label">Wind</p>
        <p class="stat-value">${d.wind.speed} m/s</p>
      </div>
      <div class="stat">
        <div class="stat-icon">${STAT_ICONS.feelsLike}</div>
        <p class="stat-label">Feels like</p>
        <p class="stat-value">${Math.round(d.main.feels_like)}°</p>
      </div>
      <div class="stat">
        <div class="stat-icon">${STAT_ICONS.pressure}</div>
        <p class="stat-label">Pressure</p>
        <p class="stat-value">${d.main.pressure}</p>
      </div>
      <div class="stat">
        <div class="stat-icon">${STAT_ICONS.visibility}</div>
        <p class="stat-label">Visibility</p>
        <p class="stat-value">${vis}</p>
      </div>
      <div class="stat">
        <div class="stat-icon">${STAT_ICONS.sunrise}</div>
        <p class="stat-label">Sunrise</p>
        <p class="stat-value">${fmtTime(d.sys.sunrise)}</p>
      </div>
    </div>`;
}

async function fetchWeather(city){
  showSkeleton();
  try{
    const res=await fetch(`${BASE}?q=${encodeURIComponent(city)}&appid=${API_KEY}&units=metric`);
    if(!res.ok) throw new Error(res.status===404?'City not found.':'Something went wrong.');
    renderWeather(await res.json());
  }catch(e){
    hide(card);startFx('none');
    errEl.textContent=e.message;show(errEl);
  }
}

const MAX = 50;
const warnEl = $('char-warn');

const onSearch = () => {
  const c = cityInput.value.trim();
  if (c.length > MAX) {
    show(warnEl);   // show warning, block search
    return;
  }
  hide(warnEl);     // clear warning on valid input
  if (c) fetchWeather(c);
};


$('search-btn').addEventListener('click',onSearch);
cityInput.addEventListener('keydown',e=>e.key==='Enter'&&onSearch());

cityInput.addEventListener('input', () => {
  if (cityInput.value.length > MAX) {
    show(warnEl);
  } else {
    hide(warnEl);
  }
});