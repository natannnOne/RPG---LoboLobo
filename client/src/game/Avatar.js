import Phaser from 'phaser';
import { ensureLayer, frameName, LAYERS } from './paperdoll.js';
import { getClass } from '@shared/umbandaClasses.js';

const DIR_IDX = { down: 0, left: 1, right: 2, up: 3 }, BASE_ANG = { down: 90, left: 180, right: 0, up: 270 };
export const EMOTES = { wave: 'o/', heart: '<3', angry: '>:(', sleep: 'zZz', lol: 'XD', alert: '!!' };
const FONT = { fontFamily: 'monospace', fontSize: '8px', fontStyle: 'bold' };

export class Avatar {
  constructor(scene, d, isMe = false) {
    Object.assign(this, { scene, id: d.id, name: d.name, role: d.role, isMe, x: d.x, y: d.y, dir: d.d || 'down', state: d.s || 'idle', inv: !!d.inv, animT: 0, slashT: -1, buf: [], frame: null, bubble: null });
    this.gear=d.gear||{};
    this.shadow = scene.add.image(0, -1, 't_shadow').setAlpha(0.38).setScale(0.75, 0.8);
    this.sprites = LAYERS.map(() => scene.add.sprite(0, 0, 't_shadow').setOrigin(0.5, 39 / 48).setScale(0.5).setVisible(false));
    this.customSprite = scene.add.sprite(0, 0, 'avatar_mago', '0').setOrigin(0.5, 39 / 40).setVisible(false);
    this.container = scene.add.container(this.x, this.y, [this.shadow, ...this.sprites, this.customSprite]);
    this.label = scene.add.text(0, 0, this.name, { ...FONT, color: this.role === 'staff' ? '#ffd84a' : '#ffffff', stroke: '#000', strokeThickness: 2 }).setOrigin(0.5, 1).setDepth(9500);
    this.setAppearance(d.app);
    this.setClass(d.classId);
    this.setMount(d.mountId);
  }
  /** Paper doll: cada camada recebe a sua textura; null = camada oculta (ex.: sem chapéu). */
  setAppearance(app) {
    this.app = app || {};
    const custom = this.app.outfit === 1;
    const visual={...this.app,classId:this.app.orixaSkin||this.classId||'caboclo',gear:this.gear};
    LAYERS.forEach((l, i) => {
      const s = this.sprites[i];
      if (custom) { s.setVisible(false); return; }
      const key = ensureLayer(this.scene, l, visual);
      if (key) { s.setTexture(key); s.setVisible(true); } else s.setVisible(false);
    });
    const hasCustomTexture = this.scene.textures.exists('avatar_mago');
    if (custom && hasCustomTexture && this.customSprite.texture.key !== 'avatar_mago') this.customSprite.setTexture('avatar_mago', '0');
    this.customSprite.setVisible(custom && hasCustomTexture);
    if (this.customSprite.visible) this.customSprite.setFrame(String((({ down: 0, right: 1, left: 2, up: 3 })[this.dir] ?? 0) * 8));
    this.frame = null;
  }
  setGear(gear){this.gear=gear||{};if(this.app)this.setAppearance(this.app);}
  setClass(id) {
    this.aura?.destroy();this.classRing?.destroy(); this.classId=id; const c=getClass(id);
    if(this.app)this.setAppearance(this.app);
    this.aura=this.scene.add.ellipse(this.x,this.y-2,25,8,Phaser.Display.Color.HexStringToColor(c.color).color,0.22).setStrokeStyle(1,c.color,0.65).setDepth(0);
    this.scene.tweens.add({targets:this.aura,scaleX:1.32,scaleY:1.18,alpha:.46,duration:850,yoyo:true,repeat:-1});
    const ring=this.scene.add.ellipse(this.x,this.y-2,32,11,0xffffff,0).setStrokeStyle(1,c.palette?.[1]||c.color,.75).setDepth(0);
    this.classRing=ring;this.scene.tweens.add({targets:ring,scaleX:1.6,scaleY:1.4,alpha:0,duration:1150,yoyo:true,repeat:-1});
  }
  setMount(id) {
    if(this.mountSprite){this.container.remove(this.mountSprite,true);this.mountSprite=null;}
    if(!id)return;
    const textures={jaguatirica:'mob_jaguar',lobo:'mob_wolf',capivara:'mob_capivara'};
    this.mountSprite=this.scene.add.image(0,4,textures[id]||'mob_wolf').setScale(1.12).setAlpha(.98).setOrigin(.5,.65);
    this.container.addAt(this.mountSprite,1);
  }
  tp(x, y, now = performance.now()) { this.x = x; this.y = y; this.buf = [{ t: now, x, y }]; }
  pushSnap(x, y, d, s, now) { this.buf.push({ t: now, x, y }); if (this.buf.length > 12) this.buf.shift(); this.dir = d; this.state = s; }
  // Interpolação: renderiza ~110 ms no passado entre dois snapshots → movimento suave apesar dos 15 Hz.
  interp(now) {
    const rt = now - 110, b = this.buf; while (b.length > 2 && b[1].t <= rt) b.shift();
    if (b.length >= 2) { const k = Phaser.Math.Clamp((rt - b[0].t) / (b[1].t - b[0].t || 1), 0, 1); this.x = b[0].x + (b[1].x - b[0].x) * k; this.y = b[0].y + (b[1].y - b[0].y) * k; }
    else if (b.length === 1) { this.x = b[0].x; this.y = b[0].y; }
  }
  slash() {
    this.slashT = 0;
    const g = this.scene.add.graphics().setDepth(3500), a = BASE_ANG[this.dir], r = Phaser.Math.DegToRad;
    g.lineStyle(2, 0xffffff, 0.9).beginPath().arc(this.x, this.y - 12, 16, r(a - 75), r(a + 75)).strokePath();
    this.scene.tweens.add({ targets: g, alpha: 0, duration: 180, onComplete: () => g.destroy() });
  }
  update(dt, now) {
    if (!this.isMe) this.interp(now);
    this.animT += dt;
    let col = 0;
    if (this.slashT >= 0) { this.slashT += dt; if (this.slashT >= 300) this.slashT = -1; else col = 5 + Math.floor(this.slashT / 100); }
    if (this.slashT < 0) col = this.state === 'walk' ? 1 + (Math.floor(this.animT / 110) % 4) : this.state === 'push' ? 8 + (Math.floor(this.animT / 220) % 2) : 0;
    const row = DIR_IDX[this.dir] ?? 0;
    const f = frameName(row, col);
    if (f !== this.frame) { this.frame = f; this.sprites.forEach(s => s.visible && s.setFrame(f)); }
    const custom = this.app?.outfit === 1 && this.scene.textures.exists('avatar_mago');
    if (custom && this.customSprite.visible) {
      const customCol = this.slashT >= 0 ? Math.min(7, 5 + Math.floor(this.slashT / 100)) : this.state === 'walk' ? 1 + (Math.floor(this.animT / 105) % 4) : this.state === 'push' ? 1 + (Math.floor(this.animT / 220) % 2) : 0;
      const customFrame = String(row * 8 + customCol);
      if (customFrame !== this.customFrame) { this.customFrame = customFrame; this.customSprite.setFrame(customFrame); }
    }
    const X = Math.round(this.x), Y = Math.round(this.y);
    if(this.mountSprite){const moving=this.state==='walk';this.mountSprite.setY(4+(moving?Math.sin(this.animT/48)*1.8:Math.sin(this.animT/370)*.7)).setScale(1.12+(moving?Math.sin(this.animT/48)*.025:0),1.12-(moving?Math.sin(this.animT/48)*.025:0));}
    this.container.setPosition(X, Y).setDepth(Y).setAlpha(this.inv ? 0.45 : 1);
    this.aura?.setPosition(X,Y-2).setDepth(Y-1);this.classRing?.setPosition(X,Y-2).setDepth(Y-1);
    if (custom) {
      const bob = this.state === 'walk' ? Math.sin(this.animT / 105 * Math.PI * 2) * 0.25 : Math.sin(this.animT / 370) * 0.15;
      this.customSprite.setY(bob);
    }
    this.label.setPosition(X, Y - (custom ? 44 : 33)).setAlpha(this.inv ? 0.5 : 1);
    this.bubble?.setPosition(X, Y - 36);
  }
  say(text, ms = 4200) {
    this.clearBubble();
    const t = this.scene.add.text(0, -4, text, { ...FONT, color: '#161616', wordWrap: { width: 96 }, align: 'center' }).setOrigin(0.5, 1);
    const w = t.width + 8, h = t.height + 6, g = this.scene.add.graphics();
    g.fillStyle(0x000000, 0.35).fillRoundedRect(-w / 2 + 1, -4 - t.height - 2, w, h, 3);
    g.fillStyle(0xffffff, 1).fillRoundedRect(-w / 2, -4 - t.height - 3, w, h, 3).fillTriangle(-3, -1, 3, -1, 0, 3);
    this.bubble = this.scene.add.container(this.x, this.y - 36, [g, t]).setDepth(9600);
    this.bubbleTimer = this.scene.time.delayedCall(ms, () => this.clearBubble());
  }
  clearBubble() { this.bubbleTimer?.remove(); this.bubble?.destroy(); this.bubble = null; }
  floatText(text, color = '#ff5050') {
    const t = this.scene.add.text(this.x, this.y - 30, text, { ...FONT, color, stroke: '#000', strokeThickness: 2 }).setOrigin(0.5).setDepth(9700);
    this.scene.tweens.add({ targets: t, y: t.y - 16, alpha: 0, duration: 800, onComplete: () => t.destroy() });
  }
  destroy() { this.clearBubble(); this.aura?.destroy();this.classRing?.destroy(); this.container.destroy(); this.label.destroy(); }
}

