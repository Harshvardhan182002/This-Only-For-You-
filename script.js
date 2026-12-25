const song = document.getElementById("song");
const video = document.getElementById("memoryVideo");

/* Music: try at once; if the browser blocks it, start on the first interaction */
const gestures = ["pointerdown", "pointerup", "click", "keydown", "touchend"];
song.volume = 0.7;
function startSong() {
  song.play()
    .then(() => gestures.forEach(g => removeEventListener(g, startSong)))
    .catch(() => {});
}
gestures.forEach(g => addEventListener(g, startSong));
startSong();

/* Video: soft fade where the loop restarts */
video.play().catch(() => {});
video.addEventListener("timeupdate", () => {
  video.classList.toggle("fading", video.duration - video.currentTime < 1);
});

/* Sky: slow hearts, glowing particles and tiny stars */
const sky = document.getElementById("sky");
const ctx = sky.getContext("2d");
const rand = (a, b) => a + Math.random() * (b - a);
let w, h, items = [], last = 0;

function make(type) {
  return {
    type,
    x: rand(0, w), y: rand(0, h),
    size: type === "heart" ? rand(9, 20) : type === "glow" ? rand(1.5, 3) : rand(0.4, 1.2),
    speed: type === "heart" ? rand(14, 30) : type === "glow" ? rand(5, 12) : 0,
    phase: rand(0, 6.28),
    color: Math.random() < 0.7 ? "244,166,200" : "165,230,211"
  };
}

function resize() {
  const ratio = Math.min(devicePixelRatio || 1, 2);
  w = innerWidth; h = innerHeight;
  sky.width = w * ratio; sky.height = h * ratio;
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  const small = w < 760;
  items = [["star", small ? 45 : 90], ["glow", small ? 14 : 28], ["heart", small ? 8 : 15]]
    .flatMap(([type, n]) => Array.from({ length: n }, () => make(type)));
}

function draw(now) {
  const dt = Math.min((now - last) / 1000, 0.05), t = now / 1000;
  last = now;
  ctx.clearRect(0, 0, w, h);
  for (const p of items) {
    p.y -= p.speed * dt;
    if (p.y < -30) { p.y = h + 30; p.x = rand(0, w); }
    const x = p.x + (p.speed ? Math.sin(t * 0.5 + p.phase) * 14 : 0);
    const twinkle = 0.5 + 0.5 * Math.sin(t * 1.2 + p.phase);
    const alpha = p.type === "heart" ? 0.38 : 0.2 + twinkle * 0.6;
    const color = p.type === "heart" ? "244,166,200" : p.type === "star" ? "255,255,255" : p.color;
    ctx.fillStyle = `rgba(${color},${alpha})`;
    ctx.shadowColor = `rgb(${color})`;
    ctx.shadowBlur = p.type === "star" ? 0 : 12;
    ctx.beginPath();
    if (p.type === "heart") {
      const s = p.size / 2, y = p.y;
      ctx.moveTo(x, y + s);
      ctx.bezierCurveTo(x - s * 2, y - s * 0.3, x - s * 0.8, y - s * 1.6, x, y - s * 0.5);
      ctx.bezierCurveTo(x + s * 0.8, y - s * 1.6, x + s * 2, y - s * 0.3, x, y + s);
    } else {
      ctx.arc(x, p.y, p.size, 0, 6.29);
    }
    ctx.fill();
  }
  requestAnimationFrame(draw);
}

addEventListener("resize", () => { if (innerWidth !== w) resize(); else { h = innerHeight; sky.height = h * Math.min(devicePixelRatio || 1, 2); ctx.setTransform(Math.min(devicePixelRatio || 1, 2), 0, 0, Math.min(devicePixelRatio || 1, 2), 0, 0); } });
resize();
requestAnimationFrame(draw);
