import React from 'react';
import { createRoot } from 'react-dom/client';
import Phaser from 'phaser';
import GameScene from './game/GameScene.js';
import App from './App.jsx';
import './index.css';

new Phaser.Game({
  type: Phaser.AUTO, parent: 'game', width: 480, height: 360,          // enquadramento 4:3 inspirado em MMORPGs clássicos
  pixelArt: true, roundPixels: true, backgroundColor: '#0b0b14',
  scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
  scene: [GameScene],
});
createRoot(document.getElementById('root')).render(<App />);
