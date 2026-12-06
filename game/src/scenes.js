// Painted scenes for The Last Lighthouse Post: every background is drawn in
// code with gradients and shapes — no image files, no network.
export const W = 1280, H = 720, FLOOR = 630;

function grad(c, x0, y0, x1, y1, stops) {
  const g = c.createLinearGradient(x0, y0, x1, y1);
  for (const [t, col] of stops) g.addColorStop(t, col);
  return g;
}
function blob(c, x, y, rx, ry, col) {
  c.fillStyle = col; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, 7); c.fill();
}
function stars(c, n, seed, ymax) {
  let s = seed;
  const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < n; i++) {
    const x = rnd() * W, y = rnd() * ymax, r = rnd() * 1.8 + 0.4;
    c.fillStyle = `rgba(255,244,214,${0.35 + rnd() * 0.6})`;
    c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
  }
}
function moon(c, x, y, r) {
  const g = c.createRadialGradient(x, y, r * 0.4, x, y, r * 3.2);
  g.addColorStop(0, 'rgba(255,240,200,0.5)'); g.addColorStop(1, 'rgba(255,240,200,0)');
  c.fillStyle = g; c.beginPath(); c.arc(x, y, r * 3.2, 0, 7); c.fill();
  c.fillStyle = '#f7ead0'; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
  c.fillStyle = 'rgba(210,190,150,0.55)';
  blob(c, x - r * 0.3, y - r * 0.2, r * 0.22, r * 0.16, 'rgba(210,190,150,0.55)');
  blob(c, x + r * 0.35, y + r * 0.3, r * 0.16, r * 0.12, 'rgba(210,190,150,0.5)');
}
function lighthouse(c, x, baseY, h, lit, t) {
  const wBot = h * 0.30, wTop = h * 0.20;
  // rock
  c.fillStyle = '#26324a';
  c.beginPath(); c.moveTo(x - wBot * 1.5, baseY); c.lineTo(x - wBot * 0.7, baseY - h * 0.10);
  c.lineTo(x + wBot * 0.8, baseY - h * 0.10); c.lineTo(x + wBot * 1.6, baseY); c.closePath(); c.fill();
  // tower with red bands
  for (let i = 0; i < 5; i++) {
    const y0 = baseY - h * 0.08 - (h * 0.72 * i) / 5, y1 = baseY - h * 0.08 - (h * 0.72 * (i + 1)) / 5;
    const wa = wBot + (wTop - wBot) * (i / 5), wb = wBot + (wTop - wBot) * ((i + 1) / 5);
    c.fillStyle = i % 2 ? '#c33d31' : '#f2e8d8';
    c.beginPath(); c.moveTo(x - wa / 2, y0); c.lineTo(x + wa / 2, y0);
    c.lineTo(x + wb / 2, y1); c.lineTo(x - wb / 2, y1); c.closePath(); c.fill();
    c.fillStyle = 'rgba(20,30,60,0.18)';
    c.beginPath(); c.moveTo(x + wa * 0.12, y0); c.lineTo(x + wa / 2, y0);
    c.lineTo(x + wb / 2, y1); c.lineTo(x + wb * 0.12, y1); c.closePath(); c.fill();
  }
  const lampY = baseY - h * 0.80;
  // gallery + lamp room
  c.fillStyle = '#1c2739'; c.fillRect(x - wTop * 0.72, lampY - 6, wTop * 1.44, 10);
  c.fillStyle = lit ? '#ffd873' : '#33415c';
  c.fillRect(x - wTop * 0.42, lampY - h * 0.11, wTop * 0.84, h * 0.11);
  c.strokeStyle = '#141d2e'; c.lineWidth = 4;
  c.strokeRect(x - wTop * 0.42, lampY - h * 0.11, wTop * 0.84, h * 0.11);
  c.beginPath(); c.moveTo(x, lampY - h * 0.11); c.lineTo(x, lampY); c.stroke();
  c.fillStyle = '#a93226';
  c.beginPath(); c.moveTo(x - wTop * 0.62, lampY - h * 0.11); c.lineTo(x, lampY - h * 0.20);
  c.lineTo(x + wTop * 0.62, lampY - h * 0.11); c.closePath(); c.fill();
  if (lit) {
    const a = Math.sin(t * 0.00045) * 0.5;
    for (const dir of [1, -1]) {
      const g = c.createLinearGradient(x, lampY - h * 0.055, x + dir * 620, lampY - h * 0.055 + a * dir * 180);
      g.addColorStop(0, 'rgba(255,216,115,0.55)'); g.addColorStop(1, 'rgba(255,216,115,0)');
      c.fillStyle = g; c.beginPath();
      c.moveTo(x, lampY - h * 0.055);
      c.lineTo(x + dir * 620, lampY - h * 0.055 + a * dir * 180 - 70);
      c.lineTo(x + dir * 620, lampY - h * 0.055 + a * dir * 180 + 70);
      c.closePath(); c.fill();
    }
    blob(c, x, lampY - h * 0.055, 46, 30, 'rgba(255,220,130,0.65)');
  }
  // door + window
  c.fillStyle = '#4a2f22';
  c.beginPath(); c.roundRect(x - 17, baseY - h * 0.08 - 62, 34, 62, [16, 16, 0, 0]); c.fill();
  c.fillStyle = lit ? '#ffd873' : '#2b3a55';
  c.fillRect(x - 9, baseY - h * 0.52, 18, 24);
  c.strokeStyle = '#141d2e'; c.lineWidth = 3; c.strokeRect(x - 9, baseY - h * 0.52, 18, 24);
}

export function paintDock(c, s, t) {
  c.fillStyle = grad(c, 0, 0, 0, 430, [[0, '#101c3a'], [0.55, '#27406e'], [0.85, '#7a5a7e'], [1, '#c97b5a']]);
  c.fillRect(0, 0, W, 432);
  stars(c, 130, 12345, 300);
  moon(c, 1090, 92, 34);
  // distant headland + village lights
  c.fillStyle = '#1b2947';
  c.beginPath(); c.moveTo(0, 432); c.quadraticCurveTo(180, 350, 420, 408); c.quadraticCurveTo(560, 438, 700, 432); c.closePath(); c.fill();
  for (let i = 0; i < 14; i++) blob(c, 60 + i * 34 + (i % 3) * 9, 404 + (i % 4) * 6, 3, 2.4, 'rgba(255,205,110,0.9)');
  // sea
  c.fillStyle = grad(c, 0, 430, 0, 640, [[0, '#2c4a72'], [0.4, '#1d3557'], [1, '#12233e']]);
  c.fillRect(0, 430, W, 210);
  c.strokeStyle = 'rgba(190,220,255,0.35)'; c.lineWidth = 2;
  for (let i = 0; i < 26; i++) {
    const y = 448 + i * 7.5, x = ((i * 173 + t * 0.02 * (1 + (i % 3))) % 1400) - 60;
    c.beginPath(); c.moveTo(x, y); c.lineTo(x + 34 + (i % 4) * 12, y); c.stroke();
  }
  // moon glitter
  for (let i = 0; i < 20; i++) blob(c, 1040 + ((i * 67) % 110), 445 + i * 9, 16 - i * 0.4, 2, 'rgba(255,238,190,0.35)');
  lighthouse(c, 905, 520, 430, s.lit, t);
  // dock planks
  c.fillStyle = grad(c, 0, 520, 0, FLOOR, [[0, '#6b4a33'], [1, '#453023']]);
  c.beginPath(); c.moveTo(0, 545); c.lineTo(1010, 520); c.lineTo(1080, FLOOR); c.lineTo(0, FLOOR); c.closePath(); c.fill();
  c.strokeStyle = 'rgba(30,18,10,0.55)'; c.lineWidth = 3;
  for (let i = 0; i < 15; i++) {
    const x = i * 74;
    c.beginPath(); c.moveTo(x, 548 - x * 0.024); c.lineTo(x - 26, FLOOR); c.stroke();
  }
  c.strokeStyle = 'rgba(255,220,170,0.16)';
  c.beginPath(); c.moveTo(0, 575); c.lineTo(1040, 552); c.stroke();
  // posts + rope + lantern
  for (const px of [120, 470, 800]) {
    c.fillStyle = '#3a281b'; c.fillRect(px, 500, 16, 92);
    c.fillStyle = '#54391f'; c.fillRect(px - 3, 494, 22, 12);
  }
  c.strokeStyle = 'rgba(220,190,150,0.7)'; c.lineWidth = 3;
  c.beginPath(); c.moveTo(128, 508); c.quadraticCurveTo(300, 540, 478, 506); c.stroke();
  c.beginPath(); c.moveTo(478, 506); c.quadraticCurveTo(640, 536, 808, 504); c.stroke();
  // hanging lantern (hotspot)
  const lx = 640, ly = 470 + Math.sin(t * 0.0016) * 3;
  c.strokeStyle = '#222'; c.lineWidth = 3;
  c.beginPath(); c.moveTo(lx, 420); c.lineTo(lx, ly - 26); c.stroke();
  blob(c, lx, ly, 44, 44, 'rgba(255,196,90,0.28)');
  c.fillStyle = '#2b2b33'; c.fillRect(lx - 15, ly - 26, 30, 8); c.fillRect(lx - 15, ly + 20, 30, 7);
  c.fillStyle = '#ffcf7a'; c.fillRect(lx - 11, ly - 18, 22, 38);
  c.fillStyle = '#fff3d0'; blob(c, lx, ly + 2, 6, 11, '#fff3d0');
  // fishing boat
  const by = 492 + Math.sin(t * 0.0011) * 4;
  c.fillStyle = '#7a3327';
  c.beginPath(); c.moveTo(150, by); c.lineTo(400, by); c.lineTo(362, by + 44); c.lineTo(196, by + 44); c.closePath(); c.fill();
  c.fillStyle = '#93503c'; c.fillRect(150, by - 8, 250, 10);
  c.strokeStyle = '#3a281b'; c.lineWidth = 6;
  c.beginPath(); c.moveTo(278, by - 6); c.lineTo(278, by - 118); c.stroke();
  c.fillStyle = '#e8dcc4';
  c.beginPath(); c.moveTo(284, by - 114); c.lineTo(284, by - 18); c.lineTo(352, by - 18); c.closePath(); c.fill();
  c.fillStyle = 'rgba(120,90,60,0.35)';
  c.beginPath(); c.moveTo(284, by - 114); c.lineTo(284, by - 18); c.lineTo(308, by - 18); c.closePath(); c.fill();
  blob(c, 278, by - 122, 5, 5, '#ffcf7a');
  // crates, barrel, crab pot, fish bucket
  crate(c, 96, 548, 86); crate(c, 168, 566, 66); crate(c, 118, 486, 62);
  c.fillStyle = '#5d4028'; c.beginPath(); c.roundRect(1018, 540, 54, 78, 10); c.fill();
  c.strokeStyle = '#33241a'; c.lineWidth = 4;
  for (const yy of [556, 580, 604]) { c.beginPath(); c.moveTo(1018, yy); c.lineTo(1072, yy); c.stroke(); }
  // crab pot (hotspot) with crab
  c.strokeStyle = '#8a6b45'; c.lineWidth = 4;
  c.beginPath(); c.arc(430, 592, 46, Math.PI, 0); c.stroke();
  for (let i = -3; i <= 3; i++) { c.beginPath(); c.moveTo(430 + i * 13, 592); c.quadraticCurveTo(430 + i * 16, 552, 430 + i * 7, 548); c.stroke(); }
  c.beginPath(); c.moveTo(384, 574); c.lineTo(476, 574); c.stroke();
  if (!s.keyTaken) crab(c, 430, 584, t);
  // fish bucket (hotspot)
  c.fillStyle = '#54677f';
  c.beginPath(); c.moveTo(512, 566); c.lineTo(562, 566); c.lineTo(554, 618); c.lineTo(520, 618); c.closePath(); c.fill();
  c.fillStyle = '#6d84a0'; c.fillRect(508, 558, 58, 10);
  if (!s.fishTaken) { fish(c, 528, 556, 1); fish(c, 548, 552, -1); }
  // tide sign
  c.fillStyle = '#3a281b'; c.fillRect(726, 512, 10, 92);
  c.fillStyle = '#e8dcc4'; c.beginPath(); c.roundRect(676, 462, 112, 56, 6); c.fill();
  c.strokeStyle = '#8a6b45'; c.lineWidth = 3; c.stroke();
  c.fillStyle = '#33415c'; c.font = 'bold 17px Georgia,serif'; c.textAlign = 'center';
  c.fillText('TIDE 9:40', 732, 486); c.font = '14px Georgia,serif'; c.fillText('beacon dark', 732, 506);
  paintFerryman(c, 300, 596, t, s.talked);
}
function crate(c, x, y, w) {
  c.fillStyle = '#7d5a38'; c.fillRect(x, y, w, w * 0.78);
  c.strokeStyle = '#4c3520'; c.lineWidth = 4; c.strokeRect(x, y, w, w * 0.78);
  c.beginPath(); c.moveTo(x, y); c.lineTo(x + w, y + w * 0.78);
  c.moveTo(x + w, y); c.lineTo(x, y + w * 0.78); c.stroke();
}
export function crab(c, x, y, t) {
  const wob = Math.sin(t * 0.006) * 2;
  c.fillStyle = '#d95336'; blob(c, x, y + wob * 0.3, 24, 15, '#d95336');
  c.strokeStyle = '#b23c24'; c.lineWidth = 5; c.lineCap = 'round';
  for (const d of [-1, 1]) {
    c.beginPath(); c.moveTo(x + d * 18, y + 8); c.lineTo(x + d * 38, y + 18 + wob); c.stroke();
    c.beginPath(); c.moveTo(x + d * 20, y - 2); c.lineTo(x + d * 40, y - 16 - wob); c.stroke();
    blob(c, x + d * 44, y - 20 - wob, 11, 9, '#e8663f');
  }
  c.fillStyle = '#fff'; blob(c, x - 8, y - 13, 5, 6, '#fff'); blob(c, x + 8, y - 13, 5, 6, '#fff');
  c.fillStyle = '#1c2739'; blob(c, x - 8, y - 13, 2.4, 3, '#1c2739'); blob(c, x + 8, y - 13, 2.4, 3, '#1c2739');
}
export function fish(c, x, y, dir) {
  c.fillStyle = '#9fc3d9';
  c.beginPath(); c.ellipse(x, y, 17, 7, dir * 0.5, 0, 7); c.fill();
  c.beginPath(); c.moveTo(x - dir * 15, y - 4); c.lineTo(x - dir * 26, y - 11); c.lineTo(x - dir * 24, y + 3); c.closePath(); c.fill();
  blob(c, x + dir * 10, y - 2, 2, 2, '#16324a');
}
function paintFerryman(c, x, y, t, talked) {
  const bob = Math.sin(t * 0.0018) * 1.6;
  blob(c, x, y + 34, 34, 7, 'rgba(0,0,0,0.35)');
  c.fillStyle = '#2e4a5e'; // oilskin coat
  c.beginPath(); c.moveTo(x - 24, y + 32); c.quadraticCurveTo(x - 28, y - 38, x - 12, y - 62);
  c.lineTo(x + 14, y - 62); c.quadraticCurveTo(x + 28, y - 36, x + 24, y + 32); c.closePath(); c.fill();
  c.fillStyle = '#3d6178'; c.fillRect(x - 4, y - 60, 8, 90);
  c.fillStyle = '#f0c297'; blob(c, x, y - 78 + bob, 17, 19, '#f0c297'); // head
  c.fillStyle = '#e8e2d4'; // beard
  c.beginPath(); c.moveTo(x - 15, y - 72 + bob); c.quadraticCurveTo(x, y - 34 + bob, x + 15, y - 72 + bob);
  c.quadraticCurveTo(x, y - 60 + bob, x - 15, y - 72 + bob); c.fill();
  c.fillStyle = '#c9a227'; // sou'wester hat
  c.beginPath(); c.ellipse(x, y - 94 + bob, 30, 8, 0, 0, 7); c.fill();
  c.beginPath(); c.arc(x, y - 94 + bob, 17, Math.PI, 0); c.fill();
  c.fillStyle = '#1c2739'; blob(c, x - 6, y - 80 + bob, 2.2, 2.8, '#1c2739'); blob(c, x + 7, y - 80 + bob, 2.2, 2.8, '#1c2739');
  if (talked) { c.fillStyle = '#ffd873'; c.font = 'bold 20px Georgia,serif'; c.textAlign = 'center'; c.fillText('!', x + 30, y - 104 + bob); }
}

export function paintInterior(c, s, t) {
  c.fillStyle = grad(c, 0, 0, 0, FLOOR, [[0, '#2a3049'], [0.6, '#3a3f5c'], [1, '#232842']]);
  c.fillRect(0, 0, W, FLOOR);
  // stone courses
  c.strokeStyle = 'rgba(12,16,34,0.5)'; c.lineWidth = 3;
  for (let y = 60; y < FLOOR; y += 56) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); }
  for (let r = 0; r < 11; r++) for (let i = 0; i < 9; i++) {
    const x = i * 150 + (r % 2) * 75;
    c.beginPath(); c.moveTo(x, 60 + r * 56); c.lineTo(x, 116 + r * 56); c.stroke();
  }
  blob(c, 640, 300, 520, 330, 'rgba(255,190,100,0.07)');
  // big round window with night sea
  const wx = 640, wy = 238, wr = 168;
  c.save(); c.beginPath(); c.arc(wx, wy, wr, 0, 7); c.clip();
  c.fillStyle = grad(c, 0, wy - wr, 0, wy + wr, [[0, '#16264c'], [0.62, '#3d5a8a'], [0.72, '#c97b5a'], [0.74, '#2c4a72'], [1, '#16283f']]);
  c.fillRect(wx - wr, wy - wr, wr * 2, wr * 2);
  stars(c, 60, 777, wy - 20);
  moon(c, wx + 92, wy - 88, 24);
  c.strokeStyle = 'rgba(200,225,255,0.4)'; c.lineWidth = 2;
  for (let i = 0; i < 10; i++) {
    const y = wy + 62 + i * 10, x = wx - 130 + ((i * 89 + t * 0.015) % 220);
    c.beginPath(); c.moveTo(x, y); c.lineTo(x + 40, y); c.stroke();
  }
  if (s.lit) blob(c, wx, wy, wr, wr, 'rgba(255,216,115,0.20)');
  c.restore();
  c.strokeStyle = '#141d2e'; c.lineWidth = 16;
  c.beginPath(); c.arc(wx, wy, wr, 0, 7); c.stroke();
  c.lineWidth = 8;
  c.beginPath(); c.moveTo(wx - wr, wy); c.lineTo(wx + wr, wy);
  c.moveTo(wx, wy - wr); c.lineTo(wx, wy + wr); c.stroke();
  // spiral stair silhouette left
  c.fillStyle = '#1a2138';
  for (let i = 0; i < 8; i++) c.fillRect(30 + i * 8, FLOOR - 34 - i * 52, 150 - i * 9, 20);
  c.strokeStyle = '#0f1526'; c.lineWidth = 7;
  c.beginPath(); c.moveTo(60, FLOOR - 90); c.lineTo(210, FLOOR - 470); c.stroke();
  // shelf with oil can (hotspot)
  c.fillStyle = '#54391f'; c.fillRect(880, 300, 300, 16);
  c.fillRect(900, 316, 14, 34); c.fillRect(1140, 316, 14, 34);
  jar(c, 930, 300, '#7a9e7e'); jar(c, 985, 300, '#b08968'); jar(c, 1130, 300, '#8a7ca8');
  if (!s.oilTaken) oilCan(c, 1062, 300);
  // desk with drawer (hotspot) + logbook
  c.fillStyle = '#5d4028'; c.fillRect(872, 470, 320, 22);
  c.fillRect(892, 492, 26, 138); c.fillRect(1146, 492, 26, 138);
  c.fillStyle = s.drawerOpen ? '#2c1e12' : '#6d4c2f';
  c.fillRect(960, 500, 150, 62);
  c.strokeStyle = '#33241a'; c.lineWidth = 4; c.strokeRect(960, 500, 150, 62);
  blob(c, 1035, 531, 8, 8, '#c9a227');
  if (s.drawerOpen && !s.wickTaken) {
    c.fillStyle = '#e8dcc4'; c.fillRect(990, 516, 90, 26);
    c.strokeStyle = '#8a6b45'; c.strokeRect(990, 516, 90, 26);
    c.fillStyle = '#33415c'; c.font = 'bold 15px Georgia,serif'; c.textAlign = 'center'; c.fillText('WICKS', 1035, 534);
  }
  // logbook + mug on desk
  c.fillStyle = '#e8dcc4'; c.beginPath(); c.roundRect(900, 438, 92, 34, 4); c.fill();
  c.strokeStyle = '#8a6b45'; c.lineWidth = 3; c.stroke();
  c.beginPath(); c.moveTo(946, 438); c.lineTo(946, 472); c.stroke();
  c.fillStyle = '#33415c'; c.font = '12px Georgia,serif'; c.textAlign = 'center';
  c.fillText('keeper log', 946, 458);
  c.fillStyle = '#c33d31'; c.fillRect(1110, 440, 34, 30);
  blob(c, 1152, 455, 9, 11, 'rgba(0,0,0,0)');
  c.strokeStyle = '#c33d31'; c.lineWidth = 5;
  c.beginPath(); c.arc(1150, 455, 10, -1.2, 1.2); c.stroke();
  // the great lamp (hotspot) centre
  paintLamp(c, 640, 560, s, t);
  // hanging tools, coat hooks, rug
  blob(c, 640, 618, 300, 26, 'rgba(140,50,45,0.5)');
  blob(c, 640, 618, 240, 18, 'rgba(201,162,39,0.35)');
  c.fillStyle = '#22304a'; c.fillRect(250, 150, 120, 150);
  c.strokeStyle = '#c9a227'; c.lineWidth = 4; c.strokeRect(250, 150, 120, 150);
  c.fillStyle = '#ffd873'; c.font = 'bold 17px Georgia,serif'; c.textAlign = 'center';
  c.fillText('KEEP THE', 310, 196); c.fillText('LIGHT', 310, 222);
  c.font = '14px Georgia,serif'; c.fillStyle = '#cdd8ee';
  c.fillText('oil · wick · flame', 310, 256);
}
function jar(c, x, shelfY, col) {
  c.fillStyle = col; c.beginPath(); c.roundRect(x - 17, shelfY - 46, 34, 46, 7); c.fill();
  c.fillStyle = 'rgba(255,255,255,0.25)'; c.fillRect(x - 11, shelfY - 40, 7, 34);
  c.fillStyle = '#3a281b'; c.fillRect(x - 13, shelfY - 54, 26, 9);
}
export function oilCan(c, x, shelfY) {
  c.fillStyle = '#b7791f';
  c.beginPath(); c.moveTo(x - 24, shelfY); c.lineTo(x - 18, shelfY - 52); c.lineTo(x + 14, shelfY - 52);
  c.lineTo(x + 24, shelfY); c.closePath(); c.fill();
  c.strokeStyle = '#7c5310'; c.lineWidth = 5;
  c.beginPath(); c.moveTo(x + 12, shelfY - 50); c.lineTo(x + 40, shelfY - 78); c.stroke();
  c.beginPath(); c.arc(x - 26, shelfY - 30, 13, 1.2, 4.6); c.stroke();
  c.fillStyle = '#f7ead0'; c.font = 'bold 14px Georgia,serif'; c.textAlign = 'center';
  c.fillText('OIL', x, shelfY - 18);
}
function paintLamp(c, x, baseY, s, t) {
  // pedestal
  c.fillStyle = '#2b2b33';
  c.beginPath(); c.moveTo(x - 74, baseY + 58); c.lineTo(x - 44, baseY - 66); c.lineTo(x + 44, baseY - 66);
  c.lineTo(x + 74, baseY + 58); c.closePath(); c.fill();
  c.fillStyle = '#3d3d47'; c.fillRect(x - 86, baseY + 52, 172, 16);
  // fresnel lens
  const ly = baseY - 128;
  if (s.lit) {
    const g = c.createRadialGradient(x, ly, 10, x, ly, 260);
    g.addColorStop(0, 'rgba(255,224,140,0.85)'); g.addColorStop(1, 'rgba(255,224,140,0)');
    c.fillStyle = g; c.beginPath(); c.arc(x, ly, 260, 0, 7); c.fill();
  }
  c.fillStyle = s.lit ? '#ffe9a8' : '#7e97b8';
  c.beginPath(); c.roundRect(x - 58, ly - 62, 116, 124, 18); c.fill();
  c.strokeStyle = '#141d2e'; c.lineWidth = 6; c.stroke();
  c.strokeStyle = s.lit ? 'rgba(180,120,30,0.65)' : 'rgba(20,29,46,0.7)'; c.lineWidth = 4;
  for (let i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(x - 58, ly + i * 24); c.lineTo(x + 58, ly + i * 24); c.stroke(); }
  if (s.lit) {
    const fl = 1 + Math.sin(t * 0.02) * 0.12;
    blob(c, x, ly + 6, 17 * fl, 30 * fl, '#fff6d8');
    blob(c, x, ly + 14, 9, 17 * fl, '#ffb347');
  } else if (s.wickIn) {
    c.strokeStyle = '#f2e8d8'; c.lineWidth = 6;
    c.beginPath(); c.moveTo(x, ly + 34); c.quadraticCurveTo(x + 4, ly + 6, x, ly - 12); c.stroke();
  }
  // cap + vent
  c.fillStyle = '#a93226';
  c.beginPath(); c.moveTo(x - 70, ly - 62); c.lineTo(x, ly - 104); c.lineTo(x + 70, ly - 62); c.closePath(); c.fill();
  // oil gauge
  c.fillStyle = '#e8dcc4'; blob(c, x, baseY - 26, 21, 21, '#e8dcc4');
  c.strokeStyle = '#141d2e'; c.lineWidth = 4; c.beginPath(); c.arc(x, baseY - 26, 21, 0, 7); c.stroke();
  const ang = s.oilIn ? -0.7 : 2.2;
  c.strokeStyle = '#c33d31'; c.lineWidth = 4;
  c.beginPath(); c.moveTo(x, baseY - 26); c.lineTo(x + Math.cos(ang) * 15, baseY - 26 + Math.sin(ang) * 15); c.stroke();
  c.fillStyle = '#33415c'; c.font = 'bold 12px Georgia,serif'; c.textAlign = 'center'; c.fillText('OIL', x, baseY + 12);
}

export function paintDawn(c, s, t) {
  c.fillStyle = grad(c, 0, 0, 0, 460, [[0, '#3a4a7e'], [0.5, '#b06a7e'], [0.82, '#f0a35e'], [1, '#ffd98a']]);
  c.fillRect(0, 0, W, 462);
  blob(c, 640, 452, 90, 46, '#fff0bc');
  blob(c, 640, 452, 150, 70, 'rgba(255,205,110,0.35)');
  for (let i = 0; i < 7; i++) blob(c, 140 + i * 170, 90 + (i % 3) * 46, 90, 20, 'rgba(255,220,200,0.35)');
  // birds
  c.strokeStyle = '#2c3550'; c.lineWidth = 3; c.lineCap = 'round';
  for (let i = 0; i < 6; i++) {
    const bx = 200 + i * 150 + Math.sin(t * 0.001 + i) * 8, by = 130 + (i % 3) * 38, f = Math.sin(t * 0.008 + i * 2) * 5;
    c.beginPath(); c.moveTo(bx - 14, by + f); c.quadraticCurveTo(bx, by - 6, bx, by);
    c.quadraticCurveTo(bx, by - 6, bx + 14, by + f); c.stroke();
  }
  c.fillStyle = grad(c, 0, 460, 0, 640, [[0, '#4a6a94'], [1, '#274263']]);
  c.fillRect(0, 460, W, 180);
  for (let i = 0; i < 18; i++) blob(c, 560 + ((i * 53) % 170), 472 + i * 9, 26 - i, 2.2, 'rgba(255,224,150,0.5)');
  // boat coming home
  const by = 512 + Math.sin(t * 0.0012) * 3;
  c.fillStyle = '#5e2a20';
  c.beginPath(); c.moveTo(430, by); c.lineTo(620, by); c.lineTo(586, by + 34); c.lineTo(466, by + 34); c.closePath(); c.fill();
  c.strokeStyle = '#33241a'; c.lineWidth = 5;
  c.beginPath(); c.moveTo(526, by - 4); c.lineTo(526, by - 96); c.stroke();
  c.fillStyle = '#f7ead0';
  c.beginPath(); c.moveTo(532, by - 92); c.lineTo(532, by - 12); c.lineTo(592, by - 12); c.closePath(); c.fill();
  // cliff foreground
  c.fillStyle = '#2e3a30';
  c.beginPath(); c.moveTo(0, FLOOR); c.lineTo(0, 520); c.quadraticCurveTo(300, 478, 560, 540);
  c.quadraticCurveTo(900, 600, 1280, 560); c.lineTo(1280, FLOOR); c.closePath(); c.fill();
  c.fillStyle = '#3d5a3a';
  c.beginPath(); c.moveTo(0, 540); c.quadraticCurveTo(320, 492, 580, 552); c.quadraticCurveTo(920, 608, 1280, 574);
  c.lineTo(1280, 600); c.quadraticCurveTo(900, 634, 560, 580); c.quadraticCurveTo(300, 524, 0, 566); c.closePath(); c.fill();
  lighthouse(c, 1046, 606, 470, true, t);
  // mailbox with letter
  c.fillStyle = '#3a281b'; c.fillRect(330, 540, 12, 74);
  c.fillStyle = '#a93226'; c.beginPath(); c.roundRect(296, 496, 84, 48, 10); c.fill();
  c.fillStyle = '#f7ead0'; c.fillRect(316, 486, 46, 30);
  c.strokeStyle = '#8a6b45'; c.lineWidth = 2; c.strokeRect(316, 486, 46, 30);
  c.fillStyle = '#fff'; c.font = 'bold 16px Georgia,serif'; c.textAlign = 'center'; c.fillText('POST', 338, 526);
  for (let i = 0; i < 26; i++) blob(c, 40 + (i * 97) % 760, 566 + (i % 5) * 13, 4, 3, i % 2 ? '#ffd873' : '#e88ca0');
}

export function paintHero(c, x, y, t, walking, face) {
  const bob = walking ? Math.abs(Math.sin(t * 0.014)) * 5 : Math.sin(t * 0.0022) * 1.6;
  const swing = walking ? Math.sin(t * 0.014) * 13 : 0;
  blob(c, x, y + 6, 34, 8, 'rgba(0,0,0,0.4)');
  // legs + boots
  c.strokeStyle = '#33415c'; c.lineWidth = 13; c.lineCap = 'round';
  c.beginPath(); c.moveTo(x - 7, y - 52 - bob); c.lineTo(x - 9 + swing, y - 6); c.stroke();
  c.beginPath(); c.moveTo(x + 8, y - 52 - bob); c.lineTo(x + 10 - swing, y - 6); c.stroke();
  c.fillStyle = '#2b1d12';
  blob(c, x - 7 + swing, y - 3, 11, 6, '#2b1d12'); blob(c, x + 13 - swing, y - 3, 11, 6, '#2b1d12');
  // red coat (silhouette reads at thumbnail size)
  c.fillStyle = '#c33d31';
  c.beginPath();
  c.moveTo(x - 27, y - 46 - bob);
  c.quadraticCurveTo(x - 31, y - 104 - bob, x - 14, y - 122 - bob);
  c.lineTo(x + 15, y - 122 - bob);
  c.quadraticCurveTo(x + 31, y - 102 - bob, x + 27, y - 46 - bob);
  c.quadraticCurveTo(x, y - 36 - bob, x - 27, y - 46 - bob);
  c.fill();
  c.fillStyle = '#a93226'; c.fillRect(x - 3, y - 120 - bob, 6, 72);
  c.fillStyle = '#ffd873';
  for (let i = 0; i < 3; i++) blob(c, x + 8, y - 104 + i * 20 - bob, 3.4, 3.4, '#ffd873');
  // satchel with letters
  c.fillStyle = '#7d5a38'; c.beginPath(); c.roundRect(x - 44, y - 88 - bob, 30, 36, 6); c.fill();
  c.fillStyle = '#f7ead0'; c.fillRect(x - 40, y - 98 - bob, 22, 15);
  c.strokeStyle = '#5d4028'; c.lineWidth = 5;
  c.beginPath(); c.moveTo(x - 30, y - 88 - bob); c.lineTo(x + 16, y - 122 - bob); c.stroke();
  // arms
  c.strokeStyle = '#b2352a'; c.lineWidth = 12;
  c.beginPath(); c.moveTo(x + 20, y - 112 - bob); c.lineTo(x + 34 - swing * 0.7, y - 66 - bob); c.stroke();
  c.beginPath(); c.moveTo(x - 20, y - 112 - bob); c.lineTo(x - 32 + swing * 0.7, y - 70 - bob); c.stroke();
  c.fillStyle = '#f0c297';
  blob(c, x + 35 - swing * 0.7, y - 62 - bob, 7, 7, '#f0c297');
  // head, hair, yellow scarf
  blob(c, x, y - 140 - bob, 19, 21, '#f0c297');
  c.fillStyle = '#4a2c1a';
  c.beginPath(); c.arc(x, y - 146 - bob, 20, Math.PI * 0.95, Math.PI * 2.05); c.fill();
  c.beginPath(); c.ellipse(x - 17, y - 128 - bob, 8, 20, 0.25, 0, 7); c.fill();
  blob(c, x + 15, y - 158 - bob, 9, 9, '#4a2c1a'); // bun
  c.fillStyle = '#1c2739';
  blob(c, x + face * 7 - 5, y - 140 - bob, 2.4, 3.2, '#1c2739');
  blob(c, x + face * 7 + 6, y - 140 - bob, 2.4, 3.2, '#1c2739');
  c.strokeStyle = '#9c5a44'; c.lineWidth = 2.4;
  c.beginPath(); c.arc(x + face * 7, y - 130 - bob, 6, 0.25, Math.PI - 0.6); c.stroke();
  c.fillStyle = '#f2c230';
  c.beginPath(); c.roundRect(x - 17, y - 124 - bob, 35, 13, 6); c.fill();
  const flap = Math.sin(t * 0.004) * 5;
  c.beginPath(); c.moveTo(x - 15, y - 114 - bob); c.lineTo(x - 34 - flap, y - 92 - bob + flap);
  c.lineTo(x - 22, y - 86 - bob); c.lineTo(x - 6, y - 110 - bob); c.closePath(); c.fill();
}
