// The Last Lighthouse Post — a point-and-click adventure.
// Click a hotspot to walk to it and use it; click an inventory item to
// select it, then click where it belongs. Touch works the same way.
import { W, H, FLOOR, paintDock, paintInterior, paintDawn, paintHero, fish, oilCan } from './scenes.js';
import { ITEMS, freshState, hotspots, useHotspot } from './story.js';
import { startAudio, sfx } from './audio.js';

const cv = document.getElementById('game'), c = cv.getContext('2d');
let s = freshState();
let mouse = { x: -99, y: -99 }, pending = null, fade = 0, fadeTo = null, winShown = false;

function invRect(i) { return { x: 196 + i * 92, y: 640, w: 80, h: 68 }; }
function hit(r, x, y) { return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h; }
function hotspotAt(x, y) { return hotspots(s).find(h => hit(h, x, y)) || null; }

function apply(res) {
  if (res.say) s.say = res.say;
  if (res.goto) { fadeTo = res; fade = 1; }
  if (res.win) winShown = true;
  if (s.lit && res.say && res.say.includes('whole bay')) sfx.lit();
  else if (res.say && res.say.includes('brass key turns')) sfx.unlock();
  else if (res.say && (res.say.includes('Got the') || res.say.includes('Step'))) sfx.pickup();
}
function interact(id) { apply(useHotspot(s, id)); }

cv.addEventListener('pointermove', e => {
  const r = cv.getBoundingClientRect();
  mouse.x = (e.clientX - r.left) * W / r.width;
  mouse.y = (e.clientY - r.top) * H / r.height;
});
cv.addEventListener('pointerdown', e => {
  startAudio();
  const r = cv.getBoundingClientRect();
  const x = (e.clientX - r.left) * W / r.width, y = (e.clientY - r.top) * H / r.height;
  mouse = { x, y };
  for (let i = 0; i < s.inv.length; i++) if (hit(invRect(i), x, y)) {
    const item = s.inv[i];
    s.selected = s.selected === item ? null : item;
    s.say = s.selected ? `Mara: ${ITEMS[item].name} — now, where does it belong?` : s.say;
    sfx.click(); return;
  }
  const h = hotspotAt(x, y);
  if (h) { pending = h.id; s.targetX = h.walkX; sfx.click(); }
  else if (y < FLOOR) { pending = null; s.targetX = Math.max(70, Math.min(1210, x)); }
});
addEventListener('keydown', e => {
  if (e.key === 'Escape') s.selected = null;
  if (e.key.toLowerCase() === 'r' && winShown) { s = freshState(); winShown = false; }
});

function roundRect(x, y, w, h, r) { c.beginPath(); c.roundRect(x, y, w, h, r); }
function drawIcon(icon, x, y) {
  c.save(); c.translate(x, y);
  if (icon === 'letter') {
    c.fillStyle = '#f7ead0'; c.fillRect(-24, -15, 48, 32);
    c.strokeStyle = '#8a6b45'; c.lineWidth = 3; c.strokeRect(-24, -15, 48, 32);
    c.beginPath(); c.moveTo(-24, -15); c.lineTo(0, 4); c.lineTo(24, -15); c.stroke();
    c.fillStyle = '#c33d31'; c.beginPath(); c.arc(0, 5, 7, 0, 7); c.fill();
  } else if (icon === 'matches') {
    c.fillStyle = '#b7791f'; c.fillRect(-22, -6, 44, 24);
    c.fillStyle = '#e8dcc4'; c.fillRect(-22, -6, 44, 8);
    c.strokeStyle = '#7c5310'; c.lineWidth = 3; c.strokeRect(-22, -6, 44, 24);
    for (const dx of [-12, 0, 12]) {
      c.strokeStyle = '#e8c98a'; c.lineWidth = 4;
      c.beginPath(); c.moveTo(dx, -6); c.lineTo(dx + 3, -24); c.stroke();
      c.fillStyle = '#c33d31'; c.beginPath(); c.arc(dx + 3, -26, 4.5, 0, 7); c.fill();
    }
  } else if (icon === 'fish') { fish(c, 0, 0, 1); }
  else if (icon === 'key') {
    c.strokeStyle = '#e3b341'; c.lineWidth = 7; c.lineCap = 'round';
    c.beginPath(); c.arc(-14, 0, 11, 0, 7); c.stroke();
    c.beginPath(); c.moveTo(-4, 0); c.lineTo(26, 0); c.stroke();
    c.beginPath(); c.moveTo(16, 0); c.lineTo(16, 12); c.moveTo(26, 0); c.lineTo(26, 14); c.stroke();
  } else if (icon === 'oil') { oilCan(c, -4, 22); }
  else if (icon === 'wick') {
    c.fillStyle = '#e8dcc4'; c.fillRect(-24, -14, 48, 28);
    c.strokeStyle = '#8a6b45'; c.lineWidth = 3; c.strokeRect(-24, -14, 48, 28);
    c.strokeStyle = '#33415c'; c.lineWidth = 4;
    c.beginPath(); c.moveTo(-14, 8); c.quadraticCurveTo(0, -12, 14, 6); c.stroke();
  }
  c.restore();
}
function wrapText(text, x, y, maxW, lh) {
  const words = text.split(' '); let line = '', yy = y;
  for (const w of words) {
    if (c.measureText(line + w).width > maxW && line) { c.fillText(line, x, yy); line = ''; yy += lh; }
    line += w + ' ';
  }
  c.fillText(line.trim(), x, yy);
  return yy;
}
function drawHUD(t) {
  // objective banner
  c.fillStyle = 'rgba(10,16,32,0.78)'; roundRect(18, 16, 560, 46, 12); c.fill();
  c.strokeStyle = 'rgba(255,216,115,0.55)'; c.lineWidth = 2; c.stroke();
  c.fillStyle = '#ffd873'; c.font = 'bold 15px Georgia,serif'; c.textAlign = 'left';
  c.fillText('OBJECTIVE', 36, 35);
  c.fillStyle = '#f2e8d8'; c.font = '19px Georgia,serif';
  c.fillText(s.objective, 36, 56);
  c.fillStyle = 'rgba(10,16,32,0.78)'; roundRect(1010, 16, 252, 46, 12); c.fill();
  c.fillStyle = '#f2e8d8'; c.font = 'italic 19px Georgia,serif'; c.textAlign = 'center';
  c.fillText('The Last Lighthouse Post', 1136, 45);
  // dialogue line
  if (s.say) {
    c.fillStyle = 'rgba(8,12,26,0.88)'; roundRect(300, 356, 800, 104, 18); c.fill();
    c.strokeStyle = 'rgba(255,216,115,0.65)'; c.lineWidth = 2; c.stroke();
    c.fillStyle = 'rgba(8,12,26,0.88)';
    c.beginPath(); c.moveTo(560, 460); c.lineTo(600, 460); c.lineTo(572, 496); c.closePath(); c.fill();
    const who = s.say.startsWith('Tam:') ? 'OLD TAM' : 'MARA';
    c.fillStyle = '#ffd873'; c.font = 'bold 15px Georgia,serif'; c.textAlign = 'left';
    c.fillText(who, 330, 386);
    c.fillStyle = '#fdf6e3'; c.font = '25px Georgia,serif';
    wrapText(s.say.replace(/^(Mara|Tam): /, ''), 330, 420, 745, 32);
  }
  // inventory strip
  c.fillStyle = '#141d2e'; c.fillRect(0, FLOOR, W, H - FLOOR);
  c.fillStyle = '#1e2a42'; c.fillRect(0, FLOOR, W, 4);
  c.fillStyle = '#cdd8ee'; c.font = 'bold 16px Georgia,serif'; c.textAlign = 'left';
  c.fillText('SATCHEL', 28, 668);
  c.font = '14px Georgia,serif'; c.fillStyle = '#8fa3c4';
  c.fillText('click an item,', 28, 690); c.fillText('then its place', 28, 708);
  s.inv.forEach((item, i) => {
    const r = invRect(i), sel = s.selected === item;
    c.fillStyle = sel ? '#3d5a3a' : '#232f49'; roundRect(r.x, r.y, r.w, r.h, 12); c.fill();
    c.strokeStyle = sel ? '#ffd873' : '#46587a'; c.lineWidth = sel ? 4 : 2; c.stroke();
    drawIcon(ITEMS[item].icon, r.x + 40, r.y + 30);
    c.fillStyle = '#f2e8d8'; c.font = '13px Georgia,serif'; c.textAlign = 'center';
    c.fillText(ITEMS[item].name, r.x + 40, r.y + 62);
  });
  for (let i = s.inv.length; i < 5; i++) {
    const r = invRect(i);
    c.strokeStyle = 'rgba(90,110,150,0.4)'; c.lineWidth = 2;
    roundRect(r.x, r.y, r.w, r.h, 12); c.stroke();
  }
  // hover label + cursor
  const h = hotspotAt(mouse.x, mouse.y);
  cv.style.cursor = h ? 'pointer' : 'default';
  if (h) {
    c.font = 'bold 20px Georgia,serif';
    const label = (s.selected ? `Use ${ITEMS[s.selected].name} on ` : '') + h.label;
    const w = c.measureText(label).width + 30;
    const lx = Math.max(10, Math.min(W - w - 10, mouse.x - w / 2));
    const ly = Math.max(74, mouse.y - 56);
    c.fillStyle = 'rgba(8,12,26,0.9)'; roundRect(lx, ly, w, 38, 10); c.fill();
    c.strokeStyle = '#ffd873'; c.lineWidth = 2; c.stroke();
    c.fillStyle = '#fdf6e3'; c.textAlign = 'center'; c.fillText(label, lx + w / 2, ly + 26);
    c.strokeStyle = 'rgba(255,216,115,0.85)'; c.lineWidth = 3; c.setLineDash([8, 7]);
    c.lineDashOffset = -t * 0.03;
    roundRect(h.x, h.y, h.w, h.h, 14); c.stroke(); c.setLineDash([]);
  }
  if (winShown) {
    c.fillStyle = 'rgba(10,16,32,0.55)'; c.fillRect(0, 0, W, FLOOR);
    c.fillStyle = '#fdf6e3'; c.font = 'bold 54px Georgia,serif'; c.textAlign = 'center';
    c.fillText('The light is lit. Letter delivered.', W / 2, 250);
    c.font = '26px Georgia,serif'; c.fillStyle = '#ffd873';
    c.fillText('Thanks for playing The Last Lighthouse Post — press R to play again', W / 2, 300);
  }
}
let last = performance.now();
function frame(now) {
  const dt = Math.min(50, now - last); last = now;
  const dx = s.targetX - s.x, walking = Math.abs(dx) > 4;
  if (walking) { s.face = dx > 0 ? 1 : -1; s.x += Math.sign(dx) * Math.min(Math.abs(dx), dt * 0.34); }
  else if (pending) { const id = pending; pending = null; interact(id); }
  if (fadeTo) {
    fade -= dt * 0.004;
    if (fade <= 0) { s.scene = fadeTo.goto; s.x = s.targetX = fadeTo.x; fadeTo = null; fade = 0; }
  }
  if (s.scene === 'dock') paintDock(c, s, now);
  else if (s.scene === 'interior') paintInterior(c, s, now);
  else paintDawn(c, s, now);
  const heroY = s.scene === 'dawn' ? 612 : 622;
  paintHero(c, s.x, heroY, now, walking, s.face);
  drawHUD(now);
  if (fadeTo || fade > 0) { c.fillStyle = `rgba(5,8,18,${Math.max(0, 1 - fade)})`; c.fillRect(0, 0, W, H); }
  requestAnimationFrame(frame);
}
// Screenshot staging (?shot=cover|interior|lit|dawn): real game states.
const shot = new URLSearchParams(location.search).get('shot');
if (shot === 'cover') {
  s.talked = true; s.x = s.targetX = 560; mouse = { x: 430, y: 566 };
  s.say = 'Tam: Door key fell in my crab pot, Mara — and that crab won\u2019t give it up hungry.';
  s.objective = 'Find the brass key in the crab pot';
} else if (shot === 'interior') {
  s.scene = 'interior'; s.doorOpen = true; s.talked = true; s.keyTaken = true;
  s.fishTaken = true; s.inv = ['letter', 'matches', 'key', 'oil'];
  s.oilTaken = true; s.drawerOpen = true; s.x = s.targetX = 392; mouse = { x: 640, y: 430 };
  s.say = 'Mara: Oil in hand, wicks in the drawer. Oil, wick, flame — in that order.';
  s.objective = 'Relight the great lamp: oil, wick, flame';
} else if (shot === 'lit') {
  s.scene = 'interior'; s.doorOpen = true; s.oilIn = true; s.wickIn = true; s.lit = true;
  s.oilTaken = true; s.wickTaken = true; s.drawerOpen = true;
  s.inv = ['letter', 'matches']; s.x = s.targetX = 470; mouse = { x: 640, y: 430 };
  s.say = 'Mara: Oil, wick, flame — and there she is. The whole bay can see home now.';
  s.objective = 'Post the letter — watch him come home';
} else if (shot === 'dawn') {
  s.scene = 'dawn'; s.lit = true; s.won = true; s.inv = ['matches'];
  s.x = s.targetX = 520; mouse = { x: 338, y: 520 };
  s.say = 'Mara: Delivered. Last letter of the last lighthouse post — and the light to read it by.';
  s.objective = 'The light is lit. Letter delivered.';
}
requestAnimationFrame(frame);
