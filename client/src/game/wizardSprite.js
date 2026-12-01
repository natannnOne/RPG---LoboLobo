import Phaser from 'phaser';

// Sprite 32×40 desenhada em pixel art, baseada no mago roxo das referências.
// Cada direção possui idle, quatro passos e três quadros de conjuração/ataque.
const SIZE = 32, HEIGHT = 40, COLS = 8, DIRS = ['down', 'right', 'left', 'up'];
const C = {
  outline: '#171522', shadow: '#1e1830', robe: '#30213f', robeLight: '#523965', robeShine: '#76559a',
  purple: '#603ba0', violet: '#8a67cf', lavender: '#c5a8f0', aqua: '#48c9c4', aquaLight: '#b9fff2',
  gold: '#dba63f', goldLight: '#ffe49a', skin: '#e9b895', skinLight: '#ffdfbf', hair: '#231d32',
  wood: '#80502d', woodLight: '#c38a43', white: '#fff8e7', boot: '#282337',
};

function rect(ctx, color, x, y, w, h) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

function drawHat(ctx, dir, bob, sway) {
  const featherX = dir === 'left' || dir === 'up' ? 6 : 23;
  // Plumagem de luz azul esverdeada, com brilho separado por pixels.
  rect(ctx, C.outline, featherX + 2, 0 + bob, 2, 3);
  rect(ctx, C.outline, featherX + 1, 2 + bob, 4, 5);
  rect(ctx, C.outline, featherX, 6 + bob, 5, 4);
  rect(ctx, '#267d80', featherX + 2, 1 + bob, 2, 2);
  rect(ctx, C.aqua, featherX + 2, 3 + bob, 3, 3);
  rect(ctx, C.aqua, featherX + 1, 6 + bob, 3, 3);
  rect(ctx, C.aquaLight, featherX + 3, 2 + bob, 1, 3);
  rect(ctx, C.white, featherX + 2, 4 + bob, 1, 2);
  rect(ctx, C.outline, 5 + sway, 8 + bob, 22, 4);
  rect(ctx, C.purple, 6 + sway, 8 + bob, 20, 2);
  rect(ctx, C.violet, 9 + sway, 7 + bob, 15, 2);
  rect(ctx, C.lavender, 12 + sway, 7 + bob, 9, 1);
  rect(ctx, C.gold, 6 + sway, 10 + bob, 20, 1);
  // Copa inclinada, com sombra e filete de luz.
  rect(ctx, C.outline, 10 + sway, 4 + bob, 13, 5);
  rect(ctx, C.shadow, 11 + sway, 4 + bob, 11, 4);
  rect(ctx, C.purple, 11 + sway, 3 + bob, 10, 4);
  rect(ctx, C.violet, 13 + sway, 3 + bob, 7, 2);
  rect(ctx, C.lavender, 15 + sway, 3 + bob, 4, 1);
  rect(ctx, C.gold, 13 + sway, 8 + bob, 6, 1);
}

function drawStaff(ctx, dir, attack, step) {
  const side = dir === 'left' ? 1 : -1;
  const x = side < 0 ? 4 : 28;
  const lean = attack ? side * attack : 0;
  rect(ctx, C.outline, x - 1 + lean, 15 + step, 4, 24 - step);
  rect(ctx, C.wood, x + lean, 16 + step, 2, 21 - step);
  rect(ctx, C.woodLight, x + (side < 0 ? 1 : 0) + lean, 18 + step, 1, 16 - step);
  rect(ctx, C.gold, x - 1 + lean, 13 + step, 4, 2);
  rect(ctx, C.outline, x - 1 + lean, 10 + step, 4, 4);
  rect(ctx, '#286b87', x + lean, 10 + step, 2, 3);
  rect(ctx, C.aqua, x + (side < 0 ? 1 : 0) + lean, 11 + step, 1, 2);
  rect(ctx, C.white, x + (side < 0 ? 1 : 0) + lean, 11 + step, 1, 1);
}

function drawDown(ctx, frame) {
  const walking = frame >= 1 && frame <= 4;
  const phase = walking ? frame : 0;
  const stepA = walking && phase % 2 === 1 ? -2 : walking ? 1 : 0;
  const stepB = walking && phase % 2 === 1 ? 1 : walking ? -2 : 0;
  const bob = walking && (phase === 1 || phase === 3) ? -1 : 0;
  const attack = frame >= 5 ? frame - 4 : 0;
  drawStaff(ctx, 'down', attack, 0);
  // Boots and robe move independently to create a clear four-step loop.
  rect(ctx, C.outline, 11 + stepA, 31, 5, 8); rect(ctx, C.boot, 12 + stepA, 32, 3, 5); rect(ctx, C.gold, 12 + stepA, 36, 4, 1);
  rect(ctx, C.outline, 19 + stepB, 31, 5, 8); rect(ctx, C.boot, 20 + stepB, 32, 3, 5); rect(ctx, C.gold, 20 + stepB, 36, 4, 1);
  rect(ctx, C.outline, 9, 16 + bob, 15, 17); rect(ctx, C.shadow, 10, 17 + bob, 13, 14);
  rect(ctx, C.robe, 11, 16 + bob, 11, 16); rect(ctx, C.robeLight, 12, 17 + bob, 9, 10);
  rect(ctx, C.robe, 9, 21 + bob, 15, 10); rect(ctx, C.robeLight, 10, 22 + bob, 13, 7);
  rect(ctx, C.outline, 9, 29, 15, 4); rect(ctx, C.robe, 10, 29, 13, 2); rect(ctx, C.violet, 11, 30, 11, 1);
  rect(ctx, C.purple, 10, 18 + bob, 13, 3); rect(ctx, C.gold, 10, 20 + bob, 13, 1);
  rect(ctx, C.gold, 11, 18 + bob, 2, 1); rect(ctx, C.gold, 20, 18 + bob, 2, 1);
  rect(ctx, C.goldLight, 14, 22 + bob, 4, 1); rect(ctx, C.gold, 15, 23 + bob, 2, 4);
  rect(ctx, C.aqua, 15, 27 + bob, 2, 2); rect(ctx, C.aquaLight, 15, 27 + bob, 1, 1);
  // Sleeves, cuffs, and face.
  const armUp = attack ? -attack : walking && phase % 2 ? -1 : 0;
  const armDown = walking && phase % 2 ? 1 : 0;
  rect(ctx, C.outline, 7, 18 + bob + armDown, 5, 10 + armUp); rect(ctx, C.purple, 8, 19 + bob + armDown, 4, 7 + armUp); rect(ctx, C.gold, 8, 25 + bob + armDown + armUp, 4, 1);
  rect(ctx, C.outline, 21, 18 + bob + armUp, 5, 10 - armUp); rect(ctx, attack ? C.violet : C.purple, 21, 19 + bob + armUp, 4, 7 - armUp); rect(ctx, C.gold, 21, 25 + bob + armUp, 4, 1);
  if (attack) rect(ctx, C.skinLight, 24 + attack, 23 + bob - attack, 3, 2);
  rect(ctx, C.skin, 12, 8 + bob, 9, 9); rect(ctx, C.skinLight, 13, 9 + bob, 6, 5);
  rect(ctx, C.hair, 11, 8 + bob, 11, 3); rect(ctx, C.hair, 11, 10 + bob, 2, 5); rect(ctx, C.hair, 20, 10 + bob, 2, 5);
  rect(ctx, C.outline, 13, 12 + bob, 2, 2); rect(ctx, C.white, 13, 12 + bob, 1, 1);
  rect(ctx, C.outline, 18, 12 + bob, 2, 2); rect(ctx, C.white, 18, 12 + bob, 1, 1);
  rect(ctx, '#bd765e', 16, 14 + bob, 2, 1); rect(ctx, C.hair, 15, 16 + bob, 4, 1);
  drawHat(ctx, 'down', bob + (attack ? -1 : 0), attack === 2 ? -1 : 0);
  if (attack) {
    rect(ctx, C.aqua, 23 + attack, 15 + bob - attack, 2 + attack, 1);
    rect(ctx, C.goldLight, 25 + attack, 14 + bob - attack, 2, 3);
    rect(ctx, C.white, 26 + attack, 15 + bob - attack, 1, 1);
    if (attack === 2) rect(ctx, C.aquaLight, 22, 12 + bob, 1, 1);
  }
}

function drawSide(ctx, dir, frame) {
  const facing = dir === 'right' ? 1 : -1, walking = frame >= 1 && frame <= 4;
  const stepA = walking && frame % 2 ? -2 : walking ? 1 : 0;
  const stepB = walking && frame % 2 ? 1 : walking ? -2 : 0;
  const bob = walking && frame % 2 ? -1 : 0, attack = frame >= 5 ? frame - 4 : 0;
  drawStaff(ctx, dir, attack, 0);
  rect(ctx, C.outline, 12 + stepA, 32, 5, 7); rect(ctx, C.boot, 13 + stepA, 33, 4, 4); rect(ctx, C.gold, 14 + stepA, 36, 3, 1);
  rect(ctx, C.outline, 17 + stepB, 32, 5, 7); rect(ctx, C.boot, 18 + stepB, 33, 4, 4); rect(ctx, C.gold, 19 + stepB, 36, 3, 1);
  rect(ctx, C.outline, 10, 17 + bob, 14, 17); rect(ctx, C.robe, 11, 17 + bob, 12, 14); rect(ctx, C.robeLight, 13, 18 + bob, 8, 9);
  rect(ctx, C.purple, 11, 19 + bob, 12, 3); rect(ctx, C.gold, 12, 21 + bob, 10, 1);
  rect(ctx, C.outline, 10, 29, 14, 4); rect(ctx, C.robe, 11, 29, 12, 2); rect(ctx, C.violet, 12, 30, 10, 1);
  rect(ctx, C.gold, 16, 23 + bob, 2, 4); rect(ctx, C.aqua, 16, 27 + bob, 2, 2);
  rect(ctx, C.outline, facing > 0 ? 19 : 8, 19 + bob, 5, 9); rect(ctx, C.purple, facing > 0 ? 19 : 9, 20 + bob, 4, 6);
  rect(ctx, C.skin, facing > 0 ? 21 : 8, 24 + bob, 4, 4);
  rect(ctx, C.skin, 12, 8 + bob, 9, 9); rect(ctx, C.skinLight, 13, 9 + bob, 5, 5);
  rect(ctx, C.hair, 11, 8 + bob, 11, 3); rect(ctx, C.hair, facing > 0 ? 11 : 19, 10 + bob, 3, 5);
  rect(ctx, C.outline, facing > 0 ? 18 : 12, 12 + bob, 2, 2);
  rect(ctx, C.white, facing > 0 ? 18 : 12, 12 + bob, 1, 1);
  rect(ctx, C.gold, 16, 15 + bob, 4, 1);
  drawHat(ctx, dir, bob + (attack ? -1 : 0), (facing > 0 ? 0 : -1) + (attack ? 1 : 0));
  if (attack) {
    const glowX = facing > 0 ? 24 + attack : 5 - attack;
    rect(ctx, C.goldLight, glowX, 18 + bob - attack, 2 + attack, 2);
    rect(ctx, C.aqua, glowX + (facing > 0 ? 2 : -1), 17 + bob - attack, 2, 1);
    rect(ctx, C.white, glowX + (facing > 0 ? 2 : 0), 18 + bob - attack, 1, 1);
  }
}

function drawUp(ctx, frame) {
  const walking = frame >= 1 && frame <= 4, stepA = walking && frame % 2 ? -2 : 0, stepB = walking && frame % 2 ? 1 : -1;
  const bob = walking && frame % 2 ? -1 : 0, attack = frame >= 5 ? frame - 4 : 0;
  drawStaff(ctx, 'up', attack, 0);
  rect(ctx, C.outline, 11 + stepA, 32, 5, 7); rect(ctx, C.boot, 12 + stepA, 33, 4, 4); rect(ctx, C.gold, 13 + stepA, 36, 3, 1);
  rect(ctx, C.outline, 19 + stepB, 32, 5, 7); rect(ctx, C.boot, 20 + stepB, 33, 4, 4); rect(ctx, C.gold, 20 + stepB, 36, 3, 1);
  rect(ctx, C.outline, 9, 16 + bob, 15, 17); rect(ctx, C.shadow, 10, 17 + bob, 13, 14); rect(ctx, C.robe, 11, 17 + bob, 11, 14);
  rect(ctx, C.robeLight, 12, 18 + bob, 9, 8); rect(ctx, C.purple, 10, 19 + bob, 13, 3); rect(ctx, C.gold, 10, 21 + bob, 13, 1);
  rect(ctx, C.outline, 9, 29, 15, 4); rect(ctx, C.robe, 10, 29, 13, 2); rect(ctx, C.violet, 11, 30, 11, 1);
  rect(ctx, C.gold, 15, 23 + bob, 3, 4); rect(ctx, C.aqua, 15, 27 + bob, 3, 2);
  rect(ctx, C.hair, 11, 9 + bob, 11, 7); rect(ctx, C.outline, 10, 11 + bob, 2, 6); rect(ctx, C.outline, 21, 11 + bob, 2, 6);
  drawHat(ctx, 'up', bob + (frame >= 5 ? -1 : 0), frame >= 5 ? -1 : 0);
}

export function makeWizardSprite(scene) {
  if (scene.textures.exists('avatar_mago')) return;
  const canvas = document.createElement('canvas');
  canvas.width = SIZE * COLS;
  canvas.height = HEIGHT * DIRS.length;
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  for (let row = 0; row < DIRS.length; row++) {
    for (let frame = 0; frame < COLS; frame++) {
      ctx.save();
      ctx.translate(frame * SIZE, row * HEIGHT);
      ctx.beginPath(); ctx.rect(0, 0, SIZE, HEIGHT); ctx.clip();
      if (row === 0) drawDown(ctx, frame);
      else if (row === 1 || row === 2) drawSide(ctx, DIRS[row], frame);
      else drawUp(ctx, frame);
      ctx.restore();
    }
  }
  const texture = scene.textures.addCanvas('avatar_mago', canvas);
  for (let i = 0; i < COLS * DIRS.length; i++) {
    texture.add(String(i), 0, (i % COLS) * SIZE, Math.floor(i / COLS) * HEIGHT, SIZE, HEIGHT);
  }
  texture.setFilter(Phaser.Textures.FilterMode.NEAREST);
}

export const WIZARD_FRAME_COUNT = COLS;

