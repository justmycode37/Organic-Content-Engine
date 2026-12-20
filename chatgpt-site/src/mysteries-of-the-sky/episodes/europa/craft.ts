// Small schematic spacecraft, shaded rather than outlined.
import { c } from '../stage.ts';
import { tau } from '../aurora-core.ts';
import { grad, line, lensGlow } from '../sky-kit.ts';

function panel(x: number, y: number, w: number, h: number) {
  c.fillStyle = grad(x, y, w, h, ['#4b3f9a', '#2a2160', '#6d5fc4']);
  c.fillRect(x, y, w, h);
  c.strokeStyle = '#c9b6ff55';
  c.lineWidth = 1;
  for (let i = 1; i < 6; i++) {
    c.beginPath();
    c.moveTo(x + (w * i) / 6, y);
    c.lineTo(x + (w * i) / 6, y + h);
    c.stroke();
  }
}
function body(x: number, y: number, w: number, h: number) {
  c.fillStyle = grad(x, y, w, h, ['#fff4ea', '#c9b6ff', '#6d5fc4']);
  c.fillRect(x, y, w, h);
}
function dish(x: number, y: number, r: number) {
  c.save();
  c.translate(x, y);
  c.scale(1, 0.32);
  const g = c.createRadialGradient(-r * 0.3, -r * 0.4, 2, 0, 0, r);
  g.addColorStop(0, '#ffffff');
  g.addColorStop(0.6, '#d9cfee');
  g.addColorStop(1, '#7d6fb0');
  c.fillStyle = g;
  c.beginPath();
  c.arc(0, 0, r, 0, tau);
  c.fill();
  c.restore();
}
/** kind: galileo | clipper | juice | juno | plane | voyager. s = scale (1 ≈ 120 px across). */
export function craft(kind: 'galileo' | 'clipper' | 'juice' | 'juno' | 'plane' | 'voyager', x: number, y: number, s = 1, rot = 0, a = 1, boom = 1) {
  if (a <= 0.01) return;
  c.save();
  c.globalAlpha *= a;
  c.translate(x, y);
  c.rotate(rot);
  c.scale(s, s);
  lensGlow(0, 0, 90, '#a99cf0', 0.25);
  if (kind === 'clipper') {
    panel(-150, -14, 118, 28);
    panel(32, -14, 118, 28);
    line([[-32, 0], [32, 0]], '#c9b6ff', 4);
    body(-18, -26, 36, 52);
    dish(0, -34, 30);
  } else if (kind === 'juice') {
    panel(-130, -12, 100, 24);
    panel(30, -12, 100, 24);
    panel(-12, -110, 24, 80);
    panel(-12, 30, 24, 80);
    body(-20, -20, 40, 40);
    dish(0, -24, 20);
  } else if (kind === 'juno') {
    // three long solar wings around a hexagonal body, dish on top
    for (const a of [0, (2 * Math.PI) / 3, (4 * Math.PI) / 3]) {
      c.save();
      c.rotate(a - Math.PI / 2);
      c.scale(1, 0.55);
      panel(24, -13, 150, 26);
      c.restore();
    }
    c.beginPath();
    for (let k = 0; k < 6; k++) c.lineTo(28 * Math.cos((k * tau) / 6), 18 * Math.sin((k * tau) / 6));
    c.closePath();
    c.fillStyle = grad(-28, -18, 56, 36, ['#fff4ea', '#c9b6ff', '#6d5fc4']);
    c.fill();
    dish(0, -10, 24);
  } else if (kind === 'plane') {
    // a survey aircraft seen from the side
    c.fillStyle = grad(-90, -14, 180, 28, ['#fff4ea', '#d9cfee', '#8f86c0']);
    c.beginPath();
    c.moveTo(-96, -4);
    c.quadraticCurveTo(-96, -16, -70, -16);
    c.lineTo(70, -14);
    c.quadraticCurveTo(100, -10, 104, 2);
    c.quadraticCurveTo(100, 12, 70, 12);
    c.lineTo(-70, 12);
    c.quadraticCurveTo(-96, 12, -96, -4);
    c.fill();
    c.beginPath();
    c.moveTo(-70, -14);
    c.lineTo(-96, -52);
    c.lineTo(-80, -52);
    c.lineTo(-44, -14);
    c.fill();
    c.fillStyle = '#6d5fc4';
    c.beginPath();
    c.moveTo(-10, 2);
    c.lineTo(40, 2);
    c.lineTo(10, 26);
    c.lineTo(-24, 26);
    c.fill();
    for (let k = 0; k < 8; k++) {
      c.fillStyle = '#2a2160';
      c.fillRect(-50 + k * 14, -8, 7, 6);
    }
  } else if (kind === 'galileo') {
    dish(0, -42, 46);
    body(-16, -40, 32, 54);
    line([[0, 10], [0, 40]], '#c9b6ff', 6);
    line([[-12, 0], [-70, 34]], '#c9b6ff', 3);
    line([[12, 0], [70, 34]], '#c9b6ff', 3);
    body(-80, 28, 22, 16);
    body(58, 28, 22, 16);
    if (boom > 0) {
      line([[14, -10], [14 + 150 * boom, -40 * boom]], '#e8e0ff', 2.5);
      lensGlow(14 + 150 * boom, -40 * boom, 14, '#ffe1cf', 0.9);
    }
  } else {
    dish(0, -20, 52);
    body(-12, -18, 24, 30);
    line([[0, 0], [-70, 40]], '#c9b6ff', 2);
    line([[0, 0], [90, -10]], '#c9b6ff', 2);
  }
  c.restore();
}
