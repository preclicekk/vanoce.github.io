const $ = (selector) => document.querySelector(selector);

const intro = $('#intro');
const experience = $('#experience');
const treeWrap = $('#treeWrap');
const openButton = $('#openWish');
const soundButton = $('#soundButton');
const wishText = $('#wishText');
const grandFinale = $('#grandFinale');
const actions = $('#actions');
const toast = $('#toast');

const paragraphs = [
  'Vážená paní ředitelko,',
  'přejeme Vám kouzelné a pokojné Vánoce, naplněné radostí, láskou, pohodou a krásnými okamžiky v kruhu Vašich nejbližších.',
  'Ať Vám vánoční čas přinese zasloužený odpočinek, úsměv na tváři a chvíle, na které budete ráda vzpomínat.',
  'Do nového roku Vám přejeme především pevné zdraví, osobní štěstí, mnoho energie, inspirace a úspěchů v pracovním i osobním životě.',
  'Děkujeme za Vaše vedení, podporu a spolupráci.',
  'S úctou a přáním krásných Vánoc a šťastného nového roku.',
  'Přeje Jan Ptáček\n9. třída'
];

function createStars() {
  const field = $('#stars');
  for (let i = 0; i < 85; i++) {
    const star = document.createElement('span');
    star.className = 'star';
    star.style.left = `${Math.random() * 100}%`;
    star.style.top = `${Math.random() * 82}%`;
    star.style.opacity = Math.random() * .7 + .2;
    star.style.setProperty('--duration', `${3 + Math.random() * 5}s`);
    star.style.animationDelay = `${Math.random() * -8}s`;
    field.appendChild(star);
  }
}

function createOrnaments() {
  const holder = $('#ornaments');
  holder.innerHTML = '';
  const colors = ['#c83f49','#d9b44a','#4e91b8','#e7d8b0','#ad6bb2'];
  const points = [
    [48,115],[38,145],[58,155],[28,220],[45,205],[62,220],[20,290],[37,270],[57,290],[72,278],
    [17,365],[34,350],[50,375],[67,350],[82,378],[28,430],[45,420],[63,438],[75,415]
  ];
  points.forEach((p, i) => {
    const ornament = document.createElement('span');
    ornament.className = `ornament ${i % 5 === 0 ? 'light' : ''}`;
    ornament.style.left = `${p[0]}%`;
    ornament.style.top = `${p[1]}px`;
    ornament.style.setProperty('--s', `${i % 4 === 0 ? 17 : 13}px`);
    ornament.style.setProperty('--c', colors[i % colors.length]);
    ornament.style.setProperty('--d', `${2.4 + (i % 6) * .45}s`);
    ornament.style.animationDelay = `${-i * .2}s`;
    holder.appendChild(ornament);
  });
}

const canvas = $('#snow');
const ctx = canvas.getContext('2d');
let flakes = [];
let animationId;

function resizeSnow() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = innerWidth * dpr;
  canvas.height = innerHeight * dpr;
  canvas.style.width = `${innerWidth}px`;
  canvas.style.height = `${innerHeight}px`;
  ctx.setTransform(dpr,0,0,dpr,0,0);
  const count = Math.min(150, Math.floor(innerWidth * innerHeight / 9000));
  flakes = Array.from({length:count}, () => ({
    x:Math.random()*innerWidth, y:Math.random()*innerHeight,
    r:Math.random()*2.3+.5, speed:Math.random()*0.65+.25,
    drift:Math.random()*0.45-.225, alpha:Math.random()*0.65+.25
  }));
}

function drawSnow() {
  ctx.clearRect(0,0,innerWidth,innerHeight);
  for (const f of flakes) {
    ctx.beginPath(); ctx.arc(f.x,f.y,f.r,0,Math.PI*2);
    ctx.fillStyle = `rgba(255,255,255,${f.alpha})`; ctx.fill();
    f.y += f.speed; f.x += f.drift + Math.sin(f.y*.01)*.08;
    if (f.y > innerHeight + 5) { f.y=-5; f.x=Math.random()*innerWidth; }
    if (f.x > innerWidth + 5) f.x=-5;
    if (f.x < -5) f.x=innerWidth+5;
  }
  animationId = requestAnimationFrame(drawSnow);
}

let audioContext;
let musicNodes = [];
let isPlaying = false;

function startMusic() {
  if (isPlaying) return;
  audioContext ||= new (window.AudioContext || window.webkitAudioContext)();
  if (audioContext.state === 'suspended') audioContext.resume();

  const master = audioContext.createGain();
  master.gain.setValueAtTime(.0001, audioContext.currentTime);
  master.gain.exponentialRampToValueAtTime(.055, audioContext.currentTime + 1.5);
  master.connect(audioContext.destination);

  const reverb = audioContext.createConvolver();
  const impulseLength = audioContext.sampleRate * 2;
  const impulse = audioContext.createBuffer(2, impulseLength, audioContext.sampleRate);
  for (let c=0;c<2;c++) {
    const data=impulse.getChannelData(c);
    for(let i=0;i<impulseLength;i++) data[i]=(Math.random()*2-1)*Math.pow(1-i/impulseLength,3);
  }
  reverb.buffer=impulse;
  reverb.connect(master);

  const melody = [392,392,392,392,392,392,392,440,349,392,523,392,349,329,349,392,440,392,349,392,392,392,392,392,392,392,392,440,349,392,523];
  const interval = 0.58;
  melody.forEach((frequency,i) => {
    const time=audioContext.currentTime+i*interval;
    const osc=audioContext.createOscillator();
    const gain=audioContext.createGain();
    osc.type='sine'; osc.frequency.setValueAtTime(frequency,time);
    osc.detune.setValueAtTime(i%3===0?3:-3,time);
    gain.gain.setValueAtTime(.0001,time);
    gain.gain.exponentialRampToValueAtTime(.35,time+.04);
    gain.gain.exponentialRampToValueAtTime(.0001,time+.48);
    osc.connect(gain); gain.connect(reverb); osc.start(time); osc.stop(time+.5);
  });

  const bellInterval=setInterval(() => {
    if (!isPlaying) { clearInterval(bellInterval); return; }
    const time=audioContext.currentTime;
    [1046.5,1318.5].forEach((frequency,index) => {
      const osc=audioContext.createOscillator(); const gain=audioContext.createGain();
      osc.type='sine'; osc.frequency.value=frequency;
      gain.gain.setValueAtTime(.0001,time); gain.gain.exponentialRampToValueAtTime(.09/(index+1),time+.01); gain.gain.exponentialRampToValueAtTime(.0001,time+.8);
      osc.connect(gain); gain.connect(reverb); osc.start(time); osc.stop(time+.82);
    });
  }, 4200);

  musicNodes=[master,reverb,bellInterval];
  isPlaying=true;
  soundButton.setAttribute('aria-pressed','true');
  soundButton.textContent='🔕 Vypnout vánoční hudbu';
}

function stopMusic() {
  if (!isPlaying) return;
  const master=musicNodes[0];
  if (master && audioContext) {
    master.gain.cancelScheduledValues(audioContext.currentTime);
    master.gain.setValueAtTime(Math.max(master.gain.value,.0001),audioContext.currentTime);
    master.gain.exponentialRampToValueAtTime(.0001,audioContext.currentTime+.5);
  }
  clearInterval(musicNodes[2]);
  setTimeout(() => { if (audioContext) audioContext.suspend(); },520);
  isPlaying=false;
  soundButton.setAttribute('aria-pressed','false');
  soundButton.textContent='🔔 Zapnout vánoční hudbu';
}

soundButton.addEventListener('click', () => isPlaying ? stopMusic() : startMusic());

let revealTimers=[];
function clearRevealTimers() { revealTimers.forEach(clearTimeout); revealTimers=[]; }

function resetWish() {
  clearRevealTimers();
  grandFinale.classList.remove('visible');
  actions.classList.remove('visible');
  treeWrap.classList.remove('illuminated');
  wishText.innerHTML='';
  experience.classList.remove('visible');
  intro.classList.remove('hidden');
  experience.setAttribute('aria-hidden','true');
}

function openWish() {
  intro.classList.add('hidden');
  experience.setAttribute('aria-hidden','false');
  experience.classList.add('visible');
  wishText.innerHTML='';
  grandFinale.classList.remove('visible');
  actions.classList.remove('visible');

  revealTimers.push(setTimeout(() => treeWrap.classList.add('illuminated'), 700));
  paragraphs.forEach((text,index) => {
    revealTimers.push(setTimeout(() => {
      const p=document.createElement('p');
      p.textContent=text;
      p.style.whiteSpace = index === paragraphs.length - 1 ? 'pre-line' : 'normal';
      if (index === paragraphs.length - 1) {
        p.style.marginTop = '28px';
        p.style.textAlign = 'right';
        p.style.fontWeight = '600';
      }
      wishText.appendChild(p);
      p.classList.add('revealed');
      p.scrollIntoView({block:'nearest',behavior:'smooth'});
    }, 1700+index*1100));
  });

  revealTimers.push(setTimeout(() => {
    grandFinale.classList.add('visible');
    actions.classList.add('visible');
  }, 1700+paragraphs.length*1100+700));
}

openButton.addEventListener('click', openWish);
$('#restartButton').addEventListener('click', () => {
  clearRevealTimers();
  wishText.innerHTML=''; grandFinale.classList.remove('visible'); actions.classList.remove('visible'); treeWrap.classList.remove('illuminated');
  openWish();
});

$('#shareButton').addEventListener('click', async () => {
  const shareData={title:'Vánoční přání',text:'Vánoční přání pro paní ředitelku',url:location.href};
  try {
    if (navigator.share) await navigator.share(shareData);
    else {
      await navigator.clipboard.writeText(location.href);
      toast.textContent='Odkaz byl zkopírován'; toast.classList.add('visible');
      setTimeout(()=>toast.classList.remove('visible'),2200);
    }
  } catch (error) {
    if (error.name !== 'AbortError') {
      toast.textContent='Sdílení není podporováno'; toast.classList.add('visible');
      setTimeout(()=>toast.classList.remove('visible'),2200);
    }
  }
});

createStars();
createOrnaments();
resizeSnow();
drawSnow();
window.addEventListener('resize', resizeSnow);
