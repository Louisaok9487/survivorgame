import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Player, Monster, Pickup, Particle, Projectile, FloatingText, ClassType, UpgradeOption, Weapon, Minion, LightningBolt, MeleeSwing, Decal } from './types';
import { generateUpgrades, checkCollision, BASE_WEAPONS } from './utils/gameLogic';
import { playSound } from './utils/sound';
import { Sword, Wand, Axe, Crosshair, Sparkles, Shield, Zap, Skull, ArrowUp, Heart, Star } from 'lucide-react';

// --- CONSTANTS ---
const VIEWPORT_WIDTH = 800;
const VIEWPORT_HEIGHT = 600;
const TILE_SIZE = 64; 

// --- ICON MAP ---
const ICON_MAP: Record<string, React.ReactNode> = {
    'Sword': <Sword size={48} />,
    'Wand': <Wand size={48} />,
    'Axe': <Axe size={48} />,
    'Crosshair': <Crosshair size={48} />,
    'Sparkles': <Sparkles size={48} />,
    'Shield': <Shield size={48} />,
    'Zap': <Zap size={48} />,
    'Skull': <Skull size={48} />
};

// --- DRAWING HELPERS ---
const drawRect = (ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, color: string) => {
  ctx.fillStyle = color;
  ctx.fillRect(Math.floor(x), Math.floor(y), w, h);
};

// Procedural Pixel Art Drawing
const drawEntity = (ctx: CanvasRenderingContext2D, type: string, x: number, y: number, w: number, h: number, facingLeft: boolean, animFrame: number, color: string, subtype?: string, isElite?: boolean) => {
  ctx.save();
  // Center pivot
  ctx.translate(x + w/2, y + h/2);
  
  // Elite Glow
  if (isElite) {
      const glowScale = 1.1 + Math.sin(animFrame * 0.2) * 0.05;
      ctx.save();
      ctx.scale(glowScale, glowScale);
      ctx.shadowColor = '#facc15'; // Gold glow
      ctx.shadowBlur = 20;
      ctx.globalAlpha = 0.5;
      ctx.fillStyle = '#facc15';
      ctx.beginPath(); ctx.ellipse(0, 0, w/1.5, h/1.5, 0, 0, Math.PI*2); ctx.fill();
      ctx.restore();
  }

  if (facingLeft) ctx.scale(-1, 1);
  
  // Shadow
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.beginPath(); ctx.ellipse(0, h/2 + 2, w/2, 4, 0, 0, Math.PI*2); ctx.fill();

  const bob = Math.sin(animFrame / 4) * 2;
  const walk = Math.cos(animFrame / 4) * 3;

  if (type === 'PLAYER') {
      const cls = subtype || 'WARRIOR';

      if (cls === 'WARRIOR') {
          // --- WARRIOR ---
          drawRect(ctx, -8 + walk, 4, 6, 8, '#334155');
          drawRect(ctx, 2 - walk, 4, 6, 8, '#334155');
          drawRect(ctx, -9, -6 + bob, 18, 14, '#1e293b'); 
          drawRect(ctx, -6, -4 + bob, 12, 10, '#64748b'); 
          drawRect(ctx, -12, -10 + bob, 6, 8, '#94a3b8');
          drawRect(ctx, 6, -10 + bob, 6, 8, '#94a3b8');
          drawRect(ctx, -7, -16 + bob, 14, 12, '#475569'); 
          drawRect(ctx, -7, -16 + bob, 2, 6, '#cbd5e1'); 
          drawRect(ctx, 5, -16 + bob, 2, 6, '#cbd5e1'); 
          drawRect(ctx, -4, -12 + bob, 8, 2, '#000'); 
          drawRect(ctx, -8, -12 + bob, 16, 4, '#7f1d1d'); 
          drawRect(ctx, -6, -8 + bob, 12, 16, '#991b1b'); 

      } else if (cls === 'ROGUE') {
          // --- ROGUE ---
          drawRect(ctx, -5 + walk, 4, 4, 8, '#422006');
          drawRect(ctx, 1 - walk, 4, 4, 8, '#422006');
          drawRect(ctx, -6, -4 + bob, 12, 12, '#3f6212'); 
          drawRect(ctx, -6, -2 + bob, 12, 4, '#1e293b'); 
          drawRect(ctx, 4, -3 + bob, 2, 6, '#713f12'); 
          drawRect(ctx, -6, -14 + bob, 12, 12, '#14532d'); 
          drawRect(ctx, -4, -12 + bob, 8, 8, '#000'); 
          drawRect(ctx, -2, -10 + bob, 2, 2, '#fbbf24'); 
          drawRect(ctx, 2, -10 + bob, 2, 2, '#fbbf24'); 
          drawRect(ctx, -8, -10 + bob + (Math.sin(animFrame/3)*2), 4, 12, '#166534'); 

      } else if (cls === 'SORCERER') {
          // --- SORCERER ---
          drawRect(ctx, -8, 6, 16, 6, '#312e81'); 
          drawRect(ctx, -6 + walk, 10, 4, 2, '#1e1b4b'); 
          drawRect(ctx, 2 - walk, 10, 4, 2, '#1e1b4b'); 
          drawRect(ctx, -7, -6 + bob, 14, 14, '#4338ca'); 
          drawRect(ctx, -4, -6 + bob, 8, 14, '#6366f1'); 
          drawRect(ctx, -6, -16 + bob, 12, 10, '#fee2e2'); 
          drawRect(ctx, -6, -16 + bob, 12, 4, '#1e3a8a'); 
          drawRect(ctx, -7, -12 + bob, 14, 4, '#312e81'); 
          ctx.fillStyle = '#312e81';
          if (!facingLeft) {
              drawRect(ctx, -2, -12 + bob, 2, 2, '#312e81');
              drawRect(ctx, 2, -12 + bob, 2, 2, '#312e81');
          }
          drawRect(ctx, 6, -2 + bob, 4, 4, '#fee2e2');
      }

  } else if (type === 'MINION') {
      const float = Math.sin(animFrame/8)*4;
      ctx.translate(0, float);
      drawRect(ctx, -6, -6, 12, 12, '#f5f5f5'); 
      drawRect(ctx, -4, -2, 3, 3, '#000'); 
      drawRect(ctx, 2, -2, 3, 3, '#000'); 
      drawRect(ctx, -2, 4, 4, 2, '#000'); 
      ctx.shadowColor = '#a855f7'; ctx.shadowBlur = 10;
      ctx.fillStyle = '#a855f7'; ctx.fillRect(-1, -1, 1, 1); 
      ctx.fillRect(3, -1, 1, 1);
      ctx.shadowBlur = 0;

  } else if (type === 'MONSTER') {
      if (color === '#15803d') {
          // --- ZOMBIE ---
          drawRect(ctx, -6 + walk, 6, 4, 6, '#14532d');
          drawRect(ctx, 2 - walk, 6, 4, 6, '#14532d');
          drawRect(ctx, -8, -6 + bob, 16, 14, '#166534'); 
          drawRect(ctx, -6, -4 + bob, 12, 10, '#22c55e'); 
          drawRect(ctx, -2, 0 + bob, 4, 4, '#991b1b');
          drawRect(ctx, -7, -16 + bob, 14, 10, '#22c55e');
          drawRect(ctx, -4, -12 + bob, 3, 3, '#000');
          drawRect(ctx, 2, -12 + bob, 3, 3, '#000');
          drawRect(ctx, -3, -12 + bob, 1, 1, '#fff');
          drawRect(ctx, 4, -4 + bob, 8, 3, '#22c55e'); 

      } else if (color === '#e5e5e5') {
          // --- SKELETON ---
          drawRect(ctx, -5 + walk, 8, 2, 6, '#e5e5e5');
          drawRect(ctx, 3 - walk, 8, 2, 6, '#e5e5e5');
          drawRect(ctx, -6, 4 + bob, 12, 4, '#a3a3a3');
          drawRect(ctx, -7, -6 + bob, 14, 10, '#e5e5e5');
          drawRect(ctx, -5, -4 + bob, 10, 2, '#171717');
          drawRect(ctx, -5, 0 + bob, 10, 2, '#171717');
          drawRect(ctx, -6, -16 + bob, 12, 10, '#f5f5f5');
          drawRect(ctx, -4, -12 + bob, 3, 3, '#000');
          drawRect(ctx, 2, -12 + bob, 3, 3, '#000');
          drawRect(ctx, 6, -2 + bob, 2, 6, '#e5e5e5');

      } else if (color === '#b91c1c') {
          // --- DEMON ---
          drawRect(ctx, -7 + walk, 6, 5, 8, '#7f1d1d');
          drawRect(ctx, 2 - walk, 6, 5, 8, '#7f1d1d');
          drawRect(ctx, -10, -8 + bob, 20, 16, '#991b1b');
          drawRect(ctx, -6, -6 + bob, 12, 6, '#ef4444'); 
          drawRect(ctx, -6, 2 + bob, 4, 4, '#ef4444');  
          drawRect(ctx, 2, 2 + bob, 4, 4, '#ef4444');   
          drawRect(ctx, -8, -18 + bob, 16, 12, '#991b1b');
          drawRect(ctx, -10, -22 + bob, 4, 6, '#000');
          drawRect(ctx, 6, -22 + bob, 4, 6, '#000');
          drawRect(ctx, -5, -14 + bob, 4, 2, '#fbbf24');
          drawRect(ctx, 3, -14 + bob, 4, 2, '#fbbf24');
      }

      // Elite Crown
      if (isElite) {
          drawRect(ctx, -4, -22 + bob, 2, 6, '#facc15');
          drawRect(ctx, 2, -22 + bob, 2, 6, '#facc15');
          drawRect(ctx, -2, -20 + bob, 4, 4, '#facc15');
      }

  } else if (type === 'PICKUP') {
      const bobY = Math.sin(animFrame/10)*3;
      ctx.translate(0, bobY);
      
      if (color === 'GEM') {
          // Gem Shape
          ctx.shadowColor = '#dc2626'; ctx.shadowBlur = 20;
          ctx.fillStyle = '#dc2626';
          ctx.beginPath();
          ctx.moveTo(0, -8); ctx.lineTo(6, 0); ctx.lineTo(0, 8); ctx.lineTo(-6, 0);
          ctx.fill();
          ctx.fillStyle = '#fca5a5';
          ctx.fillRect(-2, -2, 4, 2);
          ctx.shadowBlur = 0;
      } else {
          drawRect(ctx, -6, -8, 12, 16, color);
          ctx.fillStyle = 'rgba(255,255,255,0.6)';
          drawRect(ctx, -4, -6, 4, 4, '#fff');
          drawRect(ctx, -4, -6, 2, 10, '#fff');
          ctx.shadowColor = color; ctx.shadowBlur = 15;
          ctx.strokeStyle = '#fff'; ctx.strokeRect(-6, -8, 12, 16); ctx.shadowBlur = 0;
      }
  }

  ctx.restore();
};

const App: React.FC = () => {
  const [gameState, setGameState] = useState<'MENU' | 'PLAYING' | 'LEVEL_UP' | 'GAME_OVER'>('MENU');
  const [upgrades, setUpgrades] = useState<UpgradeOption[]>([]);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  
  // --- GAME STATE REFS ---
  const playerRef = useRef<Player>({
      id: 'p1', x: 0, y: 0, width: 24, height: 24,
      hp: 100, level: 1, xp: 0, maxXp: 20,
      stats: { maxHp: 100, hpRegen: 0, damagePercent: 1.0, attackSpeed: 1.0, speed: 4, pickupRange: 80, armor: 0, amount: 0 },
      weapons: [], class: 'WARRIOR', facingLeft: false, isMoving: false, invulnTimer: 0, kills: 0, survivedTime: 0, ultCharge: 0, ultActiveTimer: 0
  });

  const monstersRef = useRef<Monster[]>([]);
  const pickupsRef = useRef<Pickup[]>([]);
  const particlesRef = useRef<Particle[]>([]);
  const projectilesRef = useRef<Projectile[]>([]);
  const textsRef = useRef<FloatingText[]>([]);
  const minionsRef = useRef<Minion[]>([]);
  const lightningBoltsRef = useRef<LightningBolt[]>([]);
  const meleeSwingsRef = useRef<MeleeSwing[]>([]);
  const decalsRef = useRef<Decal[]>([]);
  
  const cameraRef = useRef({ x: 0, y: 0 });
  const keysRef = useRef<{[key: string]: boolean}>({});
  const frameRef = useRef(0);
  const shakeRef = useRef(0);

  // --- HELPERS ---
  const spawnText = (x: number, y: number, text: string, color: string) => {
      textsRef.current.push({ id: Math.random().toString(), x, y, text, color, life: 45, vy: -1.5 });
  };

  const spawnParticle = (x: number, y: number, color: string, count = 4, direction?: number) => {
      for(let i=0; i<count; i++) {
          let vx, vy;
          if (direction !== undefined) {
             const angle = direction + (Math.random() - 0.5); // Spread
             const speed = 2 + Math.random() * 4;
             vx = Math.cos(angle) * speed;
             vy = Math.sin(angle) * speed;
          } else {
             vx = (Math.random()-0.5)*6;
             vy = (Math.random()-0.5)*6;
          }
          
          particlesRef.current.push({
              id: Math.random().toString(),
              x, y, vx, vy, life: 20 + Math.random()*15, color
          });
      }
  };

  const addShake = (amount: number) => {
      shakeRef.current = Math.min(shakeRef.current + amount, 20);
  };

  const spawnDecal = (x: number, y: number, color: string) => {
      if (decalsRef.current.length > 50) decalsRef.current.shift(); // Limit persistent blood
      decalsRef.current.push({
          id: Math.random().toString(),
          x, y, 
          scale: 0.5 + Math.random() * 0.5,
          rotation: Math.random() * Math.PI * 2,
          opacity: 0.8,
          color
      });
  };

  const spawnPickup = (x: number, y: number, xpValue: number, isGem = false) => {
      let color = '#3b82f6'; // Blue (1)
      if (xpValue >= 5) color = '#22c55e'; // Green (5)
      if (xpValue >= 25) color = '#a855f7'; // Purple (25)
      
      const type = isGem ? 'GEM' : 'XP';

      pickupsRef.current.push({
          id: Math.random().toString(),
          x, y, value: xpValue, type, bobOffset: Math.random() * Math.PI, color: isGem ? 'GEM' : color
      });
  };

  const getWaveData = (time: number) => {
      if (time < 30) return { spawnRate: 60, types: ['ZOMBIE'], limit: 30, speedMod: 1.0 };
      if (time < 60) return { spawnRate: 30, types: ['ZOMBIE', 'SKELETON'], limit: 60, speedMod: 1.2 };
      if (time < 120) return { spawnRate: 20, types: ['SKELETON', 'DEMON'], limit: 80, speedMod: 1.3 };
      return { spawnRate: 10, types: ['ZOMBIE', 'SKELETON', 'DEMON'], limit: 200, speedMod: 1.5 + (time-120)/100 };
  };

  // --- LOGIC ---

  const startGame = (c: ClassType) => {
      playerRef.current = {
          id: 'p1', x: 0, y: 0, width: 24, height: 24,
          hp: 100, level: 1, xp: 0, maxXp: 15,
          stats: { maxHp: 100, hpRegen: 0, damagePercent: 1.0, attackSpeed: 1.0, speed: 4, pickupRange: 80, armor: 0, amount: 0 },
          weapons: [], class: c, facingLeft: false, isMoving: false, invulnTimer: 0, kills: 0, survivedTime: 0, ultCharge: 0, ultActiveTimer: 0
      };
      
      const startWeapon = c === 'WARRIOR' ? BASE_WEAPONS['AXE'] : c === 'ROGUE' ? BASE_WEAPONS['BOW'] : BASE_WEAPONS['THUNDER'];
      playerRef.current.weapons.push({ ...startWeapon, id: 'start', cooldown: 0, level: 1 });

      monstersRef.current = [];
      pickupsRef.current = [];
      projectilesRef.current = [];
      textsRef.current = [];
      particlesRef.current = [];
      minionsRef.current = [];
      lightningBoltsRef.current = [];
      meleeSwingsRef.current = [];
      decalsRef.current = [];
      frameRef.current = 0;
      shakeRef.current = 0;
      setGameState('PLAYING');
  };

  const applyUpgrade = (opt: UpgradeOption) => {
      const p = playerRef.current;
      if (opt.type === 'STAT') {
          const { key, value } = opt.payload;
          (p.stats as any)[key] += value;
          if (key === 'maxHp') p.hp += value;
          spawnText(p.x, p.y - 30, `${opt.name} UP!`, '#22c55e');
      } else if (opt.type === 'WEAPON') {
          p.weapons.push({ ...opt.payload, id: Math.random().toString(), cooldown: 0, level: 1 });
          spawnText(p.x, p.y - 30, `NEW WEAPON!`, '#facc15');
      }
      playSound('LEVELUP');
      setGameState('PLAYING');
  };

  const update = useCallback(() => {
    if (gameState !== 'PLAYING') return;
    const p = playerRef.current;
    frameRef.current++;
    if (frameRef.current % 60 === 0) p.survivedTime++;

    // Shake decay
    if (shakeRef.current > 0) shakeRef.current *= 0.9;
    if (shakeRef.current < 0.5) shakeRef.current = 0;

    // 0. Ultimate Logic
    if (keysRef.current[' '] && p.ultCharge >= 100) {
        p.ultCharge = 0;
        playSound('LEVELUP'); 
        addShake(5);
        
        if (p.class === 'WARRIOR') {
            p.ultActiveTimer = 300; // 5s
            spawnText(p.x, p.y - 50, "BERSERK!", "#ef4444");
        } else if (p.class === 'ROGUE') {
            spawnText(p.x, p.y - 50, "KNIFE STORM!", "#e5e5e5");
            for(let i=0; i<36; i++) {
                const angle = (i * 10) * (Math.PI / 180);
                projectilesRef.current.push({
                    id: Math.random().toString(), owner: 'PLAYER',
                    x: p.x, y: p.y, vx: Math.cos(angle) * 8, vy: Math.sin(angle) * 8,
                    damage: 20 * p.stats.damagePercent, life: 60, color: '#e5e5e5', radius: 4, pierce: 2, trail: []
                });
            }
        } else if (p.class === 'SORCERER') {
             p.ultActiveTimer = 180; // 3s thunderstorm
             spawnText(p.x, p.y - 50, "ARMAGEDDON!", "#0ea5e9");
        }
    }

    if (p.ultActiveTimer > 0) {
        p.ultActiveTimer--;
        if (p.class === 'WARRIOR') {
             // Stats boosted
        } else if (p.class === 'SORCERER' && p.ultActiveTimer % 10 === 0) {
             // Thunderstorm
             const angle = Math.random() * Math.PI * 2;
             const r = Math.random() * 300;
             const tx = p.x + Math.cos(angle) * r;
             const ty = p.y + Math.sin(angle) * r;
             spawnParticle(tx, ty, '#0ea5e9', 10);
             addShake(2);
             
             // Visual Bolt from Sky
             lightningBoltsRef.current.push({
                 id: Math.random().toString(),
                 x1: tx, y1: ty - 400,
                 x2: tx, y2: ty,
                 life: 10,
                 color: '#0ea5e9'
             });

             // Damage in area
             monstersRef.current.forEach(m => {
                 if (Math.hypot(m.x - tx, m.y - ty) < 60) {
                     m.hp -= 50 * p.stats.damagePercent;
                     spawnText(m.x, m.y, "50", "#0ea5e9");
                     // Directional blood away from center
                     const hitAngle = Math.atan2(m.y - ty, m.x - tx);
                     spawnParticle(m.x, m.y, m.color, 4, hitAngle);
                 }
             });
        }
    }

    // 1. Player Movement
    let dx = 0; let dy = 0;
    if (keysRef.current['w']) dy -= 1;
    if (keysRef.current['s']) dy += 1;
    if (keysRef.current['a']) dx -= 1;
    if (keysRef.current['d']) dx += 1;

    let moveSpeed = p.stats.speed;
    if (p.ultActiveTimer > 0 && p.class === 'WARRIOR') moveSpeed *= 1.5;

    if (dx !== 0 || dy !== 0) {
        const len = Math.hypot(dx, dy);
        dx /= len; dy /= len;
        p.x += dx * moveSpeed;
        p.y += dy * moveSpeed;
        p.facingLeft = dx < 0;
        p.isMoving = true;
    } else {
        p.isMoving = false;
    }

    // Camera Follow
    cameraRef.current.x += (p.x - VIEWPORT_WIDTH/2 - cameraRef.current.x) * 0.1;
    cameraRef.current.y += (p.y - VIEWPORT_HEIGHT/2 - cameraRef.current.y) * 0.1;

    // 2. Weapons & Combat
    let atkSpeed = p.stats.attackSpeed;
    if (p.ultActiveTimer > 0 && p.class === 'WARRIOR') atkSpeed *= 2;

    p.weapons.forEach((w) => {
        if (w.cooldown > 0) {
            w.cooldown--; 
            if (w.type === 'ORBITAL') return; 
        } else {
            // Find Target
            let target: Monster | null = null;
            let minDst = Infinity;
            
            for(const m of monstersRef.current) {
                const dst = Math.hypot(m.x - p.x, m.y - p.y);
                if (dst < w.range && dst < minDst) {
                    minDst = dst;
                    target = m;
                }
            }

            if (target || w.type === 'AURA' || w.type === 'LIGHTNING' || w.type === 'ORBITAL' || w.type === 'SUMMON') {
                const actualCooldown = w.cooldownMax / atkSpeed;
                w.cooldown = actualCooldown;
                const finalDmg = w.damage * p.stats.damagePercent;

                if (w.type === 'MELEE') {
                    playSound('ATTACK');
                    const hitAngle = Math.atan2(target!.y - p.y, target!.x - p.x);
                    spawnParticle(target!.x, target!.y, '#cbd5e1', 5, hitAngle); // More particles
                    target!.hp -= finalDmg;
                    addShake(2);
                    
                    const dist = Math.hypot(target!.x - p.x, target!.y - p.y) || 1;
                    const force = w.knockback || 8;
                    target!.knockbackX = ((target!.x - p.x) / dist) * force;
                    target!.knockbackY = ((target!.y - p.y) / dist) * force;

                    spawnText(target!.x, target!.y - 10, Math.floor(finalDmg).toString(), '#fff');

                    // VISUAL SWING
                    meleeSwingsRef.current.push({
                        id: Math.random().toString(),
                        x: p.x, y: p.y,
                        angle: hitAngle,
                        life: 12, // Longer life for animation
                        color: w.color
                    });
                } 
                else if (w.type === 'RANGED') {
                    playSound('BOW');
                    const fire = (angleOffset: number) => {
                        const angle = Math.atan2(target!.y - p.y, target!.x - p.x) + angleOffset;
                        projectilesRef.current.push({
                            id: Math.random().toString(), owner: 'PLAYER',
                            x: p.x, y: p.y,
                            vx: Math.cos(angle) * (w.projectileSpeed || 5),
                            vy: Math.sin(angle) * (w.projectileSpeed || 5),
                            damage: finalDmg, life: 60, color: w.color, radius: 5, pierce: 1, trail: []
                        });
                    };
                    fire(0);
                    for(let i=0; i<p.stats.amount; i++) {
                        fire(0.2 * (i+1));
                        fire(-0.2 * (i+1));
                    }
                }
                else if (w.type === 'SUMMON') {
                    if (minionsRef.current.length < 3 + p.stats.amount) {
                        playSound('MAGIC');
                        minionsRef.current.push({
                            id: Math.random().toString(),
                            x: p.x + (Math.random()-0.5)*50,
                            y: p.y + (Math.random()-0.5)*50,
                            damage: finalDmg,
                            speed: 3,
                            attackCooldown: 0,
                            targetId: null
                        });
                        spawnText(p.x, p.y-20, "RISE!", "#a855f7");
                    }
                }
                else if (w.type === 'AURA' || w.type === 'ORBITAL') {
                    let hit = false;
                    monstersRef.current.forEach(m => {
                        const d = w.type === 'ORBITAL' ? 60 : w.range; 
                        if (Math.hypot(m.x - p.x, m.y - p.y) < d) {
                            m.hp -= finalDmg;
                            hit = true;
                            // Directional push away from player
                            const angle = Math.atan2(m.y - p.y, m.x - p.x);
                            spawnParticle(m.x, m.y, w.color, 1, angle);
                            
                            const dist = Math.hypot(m.x - p.x, m.y - p.y) || 1;
                            m.knockbackX += ((m.x - p.x)/dist) * 2;
                            m.knockbackY += ((m.y - p.y)/dist) * 2;
                        }
                    });
                    if (hit && frameRef.current % 10 === 0) playSound('MAGIC');
                }
                else if (w.type === 'LIGHTNING') {
                   const visibleMobs = monstersRef.current.filter(m => 
                       Math.abs(m.x - p.x) < VIEWPORT_WIDTH/1.5 && Math.abs(m.y - p.y) < VIEWPORT_HEIGHT/1.5
                   );
                   if (visibleMobs.length > 0) {
                       const t = visibleMobs[Math.floor(Math.random() * visibleMobs.length)];
                       t.hp -= finalDmg * 2; 
                       spawnParticle(t.x, t.y, '#0ea5e9', 10);
                       addShake(3);
                       spawnText(t.x, t.y - 20, `${Math.floor(finalDmg*2)}!`, '#0ea5e9');
                       playSound('FIREBALL');

                       // VISUAL: Create Lightning Bolt from Player to Target
                       lightningBoltsRef.current.push({
                           id: Math.random().toString(),
                           x1: p.x, y1: p.y - 12, // Staff height roughly
                           x2: t.x, y2: t.y,
                           life: 8, // Persist for 8 frames
                           color: '#0ea5e9'
                       });
                   }
                }
            }
        }
    });

    // 2b. Minion Logic
    for(let i = minionsRef.current.length - 1; i >= 0; i--) {
        const m = minionsRef.current[i];
        
        let target: Monster | null = null;
        let minDst = Infinity;
        for(const mon of monstersRef.current) {
            const d = Math.hypot(mon.x - m.x, mon.y - m.y);
            if (d < 400 && d < minDst) { minDst = d; target = mon; }
        }

        if (target) {
             const angle = Math.atan2(target.y - m.y, target.x - m.x);
             m.x += Math.cos(angle) * m.speed;
             m.y += Math.sin(angle) * m.speed;
             
             if (minDst < 20 && m.attackCooldown <= 0) {
                 target.hp -= m.damage;
                 spawnText(target.x, target.y, Math.floor(m.damage).toString(), "#a855f7");
                 target.knockbackX = Math.cos(angle) * 5;
                 target.knockbackY = Math.sin(angle) * 5;
                 m.attackCooldown = 40; 
                 spawnParticle(target.x, target.y, '#a855f7', 3, angle);
             }
        } else {
             const d = Math.hypot(p.x - m.x, p.y - m.y);
             if (d > 60) {
                 const angle = Math.atan2(p.y - m.y, p.x - m.x);
                 m.x += Math.cos(angle) * (m.speed * 1.5); 
                 m.y += Math.sin(angle) * (m.speed * 1.5);
             }
        }
        if (m.attackCooldown > 0) m.attackCooldown--;
    }


    // 3. Projectiles Logic
    for(let i = projectilesRef.current.length - 1; i >= 0; i--) {
        const pr = projectilesRef.current[i];
        pr.x += pr.vx; pr.y += pr.vy;
        pr.life--;
        
        // Update trail
        if (frameRef.current % 2 === 0) {
            pr.trail.unshift({x: pr.x, y: pr.y});
            if (pr.trail.length > 5) pr.trail.pop();
        }

        let hit = false;
        
        if (pr.owner === 'PLAYER') {
            for(const m of monstersRef.current) {
                if (Math.hypot(m.x - pr.x, m.y - pr.y) < m.width/2 + pr.radius) {
                    m.hp -= pr.damage;
                    spawnText(m.x, m.y - 10, Math.floor(pr.damage).toString(), '#fff');
                    hit = true;
                    pr.pierce--;
                    // Hit angle
                    const angle = Math.atan2(pr.vy, pr.vx);
                    spawnParticle(pr.x, pr.y, m.color, 6, angle); // Blood spray
                    spawnParticle(pr.x, pr.y, pr.color, 3, angle + Math.PI); // Projectile impact dust (backward)
                    addShake(1);
                    
                    const vLen = Math.hypot(pr.vx, pr.vy) || 1;
                    m.knockbackX = (pr.vx / vLen) * 5;
                    m.knockbackY = (pr.vy / vLen) * 5;

                    if (pr.pierce <= 0) break;
                }
            }
        } else {
            if (p.invulnTimer <= 0 && Math.hypot(p.x - pr.x, p.y - pr.y) < p.width/2 + pr.radius) {
                const actualDmg = Math.max(1, pr.damage - p.stats.armor);
                p.hp -= actualDmg;
                p.invulnTimer = 20;
                addShake(4);
                spawnText(p.x, p.y, `-${actualDmg}`, '#ef4444');
                playSound('HIT');
                hit = true;
                if (p.hp <= 0) setGameState('GAME_OVER');
            }
        }

        if (pr.life <= 0 || (hit && pr.pierce <= 0)) projectilesRef.current.splice(i, 1);
    }

    // 4. Wave & Spawning
    const wave = getWaveData(p.survivedTime);
    if (frameRef.current % wave.spawnRate === 0 && monstersRef.current.length < wave.limit) {
        const angle = Math.random() * Math.PI * 2;
        const dist = VIEWPORT_WIDTH/2 + 100;
        const mx = p.x + Math.cos(angle) * dist;
        const my = p.y + Math.sin(angle) * dist;
        const typeStr = wave.types[Math.floor(Math.random() * wave.types.length)] as Monster['type'];
        const isShooter = typeStr === 'DEMON';
        const isElite = Math.random() > 0.95; // 5% chance of Elite

        monstersRef.current.push({
            id: Math.random().toString(), x: mx, y: my, 
            width: isElite ? 48 : 24, height: isElite ? 48 : 24, // Bigger elite
            hp: (20 + p.survivedTime) * (isShooter ? 0.8 : 1) * (isElite ? 3 : 1), 
            maxHp: 20, 
            speed: ((1.5 + Math.random()) * wave.speedMod) * (isElite ? 0.8 : 1), // Elites slightly slower
            damage: (5 + Math.floor(p.survivedTime/30)) * (isElite ? 1.5 : 1), 
            xpValue: (isShooter ? 10 : 1) * (isElite ? 5 : 1), 
            type: typeStr, 
            behavior: isShooter ? 'SHOOT' : 'CHASE',
            color: typeStr === 'DEMON' ? '#b91c1c' : typeStr === 'ZOMBIE' ? '#15803d' : '#e5e5e5',
            facingLeft: false, knockbackX: 0, knockbackY: 0, attackTimer: 0,
            isElite
        });
        
        if (isElite) spawnText(mx, my - 20, "ELITE!", "#facc15");
    }

    // 5. Monster Logic
    for(let i = monstersRef.current.length - 1; i >= 0; i--) {
        const m = monstersRef.current[i];
        
        m.x += m.knockbackX; m.y += m.knockbackY;
        m.knockbackX *= 0.85; m.knockbackY *= 0.85; 

        const distToP = Math.hypot(p.x - m.x, p.y - m.y);
        const angle = Math.atan2(p.y - m.y, p.x - m.x);

        if (Math.abs(m.knockbackX) < 1 && Math.abs(m.knockbackY) < 1) {
            if (m.behavior === 'SHOOT') {
                if (distToP > 250) {
                    m.x += Math.cos(angle) * m.speed;
                    m.y += Math.sin(angle) * m.speed;
                } else if (distToP < 150) {
                    m.x -= Math.cos(angle) * m.speed * 0.5; 
                    m.y -= Math.sin(angle) * m.speed * 0.5;
                }
                
                m.attackTimer++;
                // Elites shoot faster
                const threshold = m.isElite ? 90 : 120;
                if (m.attackTimer > threshold) { 
                    m.attackTimer = 0;
                    projectilesRef.current.push({
                        id: Math.random().toString(), owner: 'ENEMY',
                        x: m.x, y: m.y, vx: Math.cos(angle)*3, vy: Math.sin(angle)*3,
                        damage: m.damage, life: 100, color: '#ef4444', radius: m.isElite ? 6 : 4, pierce: 1, trail: []
                    });
                }
            } else {
                m.x += Math.cos(angle) * m.speed;
                m.y += Math.sin(angle) * m.speed;
            }
        }
        
        m.facingLeft = Math.cos(angle) < 0;

        // Player Collision
        if (p.invulnTimer <= 0 && distToP < m.width/2 + p.width/2) {
            const actualDmg = Math.max(1, m.damage - p.stats.armor);
            p.hp -= actualDmg;
            p.invulnTimer = 20; 
            playSound('HIT');
            addShake(5);
            spawnText(p.x, p.y, `-${actualDmg}`, '#ef4444');
            cameraRef.current.x += (Math.random()-0.5)*15; 
            cameraRef.current.y += (Math.random()-0.5)*15;
            if (p.hp <= 0) setGameState('GAME_OVER');
        }

        // Death
        if (m.hp <= 0) {
            p.kills++;
            p.ultCharge = Math.min(100, p.ultCharge + 2); 
            
            // Loot logic
            if (m.isElite) {
                spawnPickup(m.x, m.y, 50, true); // Gem
            } else {
                const xp = Math.random() > 0.95 ? 25 : Math.random() > 0.8 ? 5 : m.xpValue;
                spawnPickup(m.x, m.y, xp);
            }

            spawnDecal(m.x, m.y, '#3f0f0f'); // Blood splat
            const deathAngle = Math.atan2(m.y - p.y, m.x - p.x);
            spawnParticle(m.x, m.y, m.color, 8, deathAngle); 
            monstersRef.current.splice(i, 1);
        }
    }

    if (p.invulnTimer > 0) p.invulnTimer--;
    
    // Regen
    if (frameRef.current % 300 === 0) p.hp = Math.min(p.stats.maxHp, p.hp + p.stats.hpRegen);

    // 6. Pickups
    for(let i = pickupsRef.current.length - 1; i >= 0; i--) {
        const pk = pickupsRef.current[i];
        const dist = Math.hypot(pk.x - p.x, pk.y - p.y);
        
        if (dist < p.stats.pickupRange) {
            pk.x += (p.x - pk.x) * 0.15;
            pk.y += (p.y - pk.y) * 0.15;
        }

        if (dist < 12) {
            playSound('LOOT');
            p.xp += pk.value;
            pickupsRef.current.splice(i, 1);
            if (p.xp >= p.maxXp) {
                p.level++;
                p.xp = 0;
                p.maxXp = Math.floor(p.maxXp * 1.3);
                setUpgrades(generateUpgrades(p.level, p.weapons));
                setGameState('LEVEL_UP');
            }
        }
    }

    // 7. Effects Cleanup
    textsRef.current.forEach(t => { t.y += t.vy; t.life--; });
    textsRef.current = textsRef.current.filter(t => t.life > 0);
    particlesRef.current.forEach(p => { p.x += p.vx; p.y += p.vy; p.life--; });
    particlesRef.current = particlesRef.current.filter(p => p.life > 0);
    lightningBoltsRef.current.forEach(b => b.life--);
    lightningBoltsRef.current = lightningBoltsRef.current.filter(b => b.life > 0);
    meleeSwingsRef.current.forEach(s => s.life--);
    meleeSwingsRef.current = meleeSwingsRef.current.filter(s => s.life > 0);

  }, [gameState]);

  // --- RENDER ---
  const draw = useCallback(() => {
    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx) return;
    const cx = cameraRef.current.x;
    const cy = cameraRef.current.y;
    const p = playerRef.current;
    const shake = shakeRef.current;

    // Apply Shake
    const shakeX = (Math.random() - 0.5) * shake;
    const shakeY = (Math.random() - 0.5) * shake;

    // Clear
    ctx.fillStyle = '#111';
    ctx.fillRect(0, 0, VIEWPORT_WIDTH, VIEWPORT_HEIGHT);

    // Camera Transform with Shake
    ctx.save();
    ctx.translate(-cx + shakeX, -cy + shakeY);

    // --- PROCEDURAL GROUND TEXTURE ---
    const offsetX = Math.floor(cx / TILE_SIZE) * TILE_SIZE;
    const offsetY = Math.floor(cy / TILE_SIZE) * TILE_SIZE;
    
    for (let x = offsetX - TILE_SIZE; x < offsetX + VIEWPORT_WIDTH + TILE_SIZE; x += TILE_SIZE) {
        for (let y = offsetY - TILE_SIZE; y < offsetY + VIEWPORT_HEIGHT + TILE_SIZE; y += TILE_SIZE) {
             // Deterministic random based on coordinate for texture
             const seed = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453;
             const rand = seed - Math.floor(seed);
             
             // Base floor
             ctx.fillStyle = '#1c1917';
             if (rand > 0.8) ctx.fillStyle = '#292524'; // Random darker stone
             ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
             
             // Grid lines
             ctx.strokeStyle = '#262626';
             ctx.lineWidth = 1;
             ctx.strokeRect(x, y, TILE_SIZE, TILE_SIZE);

             // Little stones/cracks
             if (rand > 0.9) {
                 ctx.fillStyle = '#44403c';
                 ctx.fillRect(x + 10, y + 10, 4, 4);
             }
        }
    }

    // --- DRAW DECALS (Blood) ---
    decalsRef.current.forEach(d => {
        ctx.save();
        ctx.translate(d.x, d.y);
        ctx.rotate(d.rotation);
        ctx.scale(d.scale, d.scale);
        ctx.globalAlpha = d.opacity;
        ctx.fillStyle = d.color;
        // Irregular splat shape
        ctx.beginPath();
        ctx.arc(0, 0, 10, 0, Math.PI * 2);
        ctx.arc(8, 2, 6, 0, Math.PI * 2);
        ctx.arc(-5, -5, 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    });

    pickupsRef.current.forEach(pk => drawEntity(ctx, 'PICKUP', pk.x, pk.y, 16, 16, false, frameRef.current, pk.color));
    monstersRef.current.forEach(m => drawEntity(ctx, 'MONSTER', m.x, m.y, m.width, m.height, m.facingLeft, frameRef.current, m.color, undefined, m.isElite));
    minionsRef.current.forEach(m => drawEntity(ctx, 'MINION', m.x, m.y, 16, 16, m.x > (m.targetId ? 0 : p.x), frameRef.current, '#fff'));
    
    // Player
    if (p.invulnTimer % 4 < 2) {
        ctx.save();
        if (p.ultActiveTimer > 0 && p.class === 'WARRIOR') {
            ctx.scale(1.5, 1.5); 
            ctx.translate(-p.x/3, -p.y/3); 
        }
        drawEntity(ctx, 'PLAYER', p.x, p.y, p.width, p.height, p.facingLeft, frameRef.current, '#3b82f6', p.class);
        ctx.restore();
        
        // Weapon visuals
        p.weapons.forEach((w, i) => {
            if (w.type === 'ORBITAL') {
                const angle = (frameRef.current / 30) + (i * (Math.PI * 2 / 3)); 
                const wx = p.x + Math.cos(angle) * 70;
                const wy = p.y + Math.sin(angle) * 70;
                ctx.fillStyle = w.color;
                ctx.beginPath(); ctx.arc(wx, wy, 8, 0, Math.PI*2); ctx.fill();
                ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.stroke();
            }
            if (w.type === 'AURA') {
                ctx.strokeStyle = w.color; ctx.globalAlpha = 0.2 + Math.sin(frameRef.current/10)*0.1; 
                ctx.beginPath(); ctx.arc(p.x, p.y, w.range, 0, Math.PI*2); ctx.stroke(); ctx.globalAlpha = 1;
            }
        });
    }

    // Draw Lightning Bolts (Bloom Effect)
    lightningBoltsRef.current.forEach(b => {
        // Outer Glow
        ctx.strokeStyle = b.color;
        ctx.lineWidth = 6;
        ctx.globalAlpha = 0.3;
        ctx.beginPath();
        ctx.moveTo(b.x1, b.y1);
        // ... (simplified logic for brevity in glow pass) ...
        ctx.lineTo(b.x2, b.y2); // Straight line for glow pass to save perf
        ctx.stroke();

        // Inner Bolt
        ctx.lineWidth = 2;
        ctx.globalAlpha = 1;
        ctx.shadowBlur = 10;
        ctx.shadowColor = b.color;
        ctx.beginPath();
        ctx.moveTo(b.x1, b.y1);
        const dist = Math.hypot(b.x2 - b.x1, b.y2 - b.y1);
        const steps = Math.max(2, Math.floor(dist / 20)); 
        for(let i=1; i<steps; i++) {
            const t = i/steps;
            const tx = b.x1 + (b.x2 - b.x1) * t;
            const ty = b.y1 + (b.y2 - b.y1) * t;
            const offset = (Math.random() - 0.5) * 30; // Bigger chaos
            ctx.lineTo(tx + offset, ty + offset);
        }
        ctx.lineTo(b.x2, b.y2);
        ctx.stroke();
        ctx.shadowBlur = 0;
    });

    // Draw Melee Swings (ENHANCED)
    meleeSwingsRef.current.forEach(s => {
        ctx.save();
        ctx.translate(s.x + p.width/2, s.y + p.height/2);
        ctx.rotate(s.angle);
        
        const alpha = s.life / 12;
        ctx.globalAlpha = alpha;
        
        // Glowing Slash
        ctx.shadowColor = s.color;
        ctx.shadowBlur = 15;
        ctx.fillStyle = s.color;
        
        ctx.beginPath();
        ctx.arc(0, 0, 70, -0.6, 0.6); // Outer edge
        ctx.arc(0, 0, 40, 0.6, -0.6, true); // Inner edge
        ctx.closePath();
        ctx.fill();
        
        // White core
        ctx.fillStyle = '#fff';
        ctx.beginPath();
        ctx.arc(0, 0, 65, -0.5, 0.5);
        ctx.arc(0, 0, 45, 0.5, -0.5, true);
        ctx.fill();
        
        ctx.restore();
    });

    // Draw Projectiles (ENHANCED)
    projectilesRef.current.forEach(pr => {
        ctx.save();
        ctx.translate(pr.x, pr.y);
        
        // Trail
        if (pr.trail && pr.trail.length > 0) {
            ctx.save();
            ctx.strokeStyle = pr.color;
            ctx.lineWidth = pr.radius;
            ctx.lineCap = 'round';
            ctx.globalAlpha = 0.3;
            ctx.beginPath();
            ctx.moveTo(0,0); // Current pos relative to translate
            pr.trail.forEach(t => {
                ctx.lineTo(t.x - pr.x, t.y - pr.y);
            });
            ctx.stroke();
            ctx.restore();
        }

        // Check if Arrow (Bow color is #a8a29e)
        if (pr.owner === 'PLAYER' && pr.color === '#a8a29e') {
            const angle = Math.atan2(pr.vy, pr.vx);
            ctx.rotate(angle);
            
            // Draw Arrow Sprite
            // Shaft
            ctx.strokeStyle = '#d6d3d1';
            ctx.lineWidth = 2;
            ctx.beginPath(); ctx.moveTo(-12, 0); ctx.lineTo(12, 0); ctx.stroke();
            
            // Head
            ctx.fillStyle = '#e7e5e4';
            ctx.beginPath(); ctx.moveTo(8, -4); ctx.lineTo(14, 0); ctx.lineTo(8, 4); ctx.fill();
            
            // Fletching
            ctx.fillStyle = '#fff';
            ctx.beginPath(); ctx.moveTo(-12, -3); ctx.lineTo(-8, 0); ctx.lineTo(-12, 3); ctx.lineTo(-16, 0); ctx.fill();
            
        } else {
            // Standard Orb
            ctx.fillStyle = pr.color;
            ctx.beginPath(); ctx.arc(0, 0, pr.radius, 0, Math.PI*2); ctx.fill();
            ctx.shadowColor = pr.color; ctx.shadowBlur = 8; ctx.fill(); 
        }
        
        ctx.restore();
    });

    particlesRef.current.forEach(pt => { ctx.fillStyle = pt.color; ctx.fillRect(pt.x, pt.y, 4, 4); });

    ctx.textAlign = 'center'; ctx.font = 'bold 16px "VT323"';
    textsRef.current.forEach(t => {
        ctx.fillStyle = 'black'; ctx.fillText(t.text, t.x+2, t.y+2);
        ctx.fillStyle = t.color; ctx.fillText(t.text, t.x, t.y);
    });

    ctx.restore(); // Undo camera and shake

    // --- HUD VIGNETTE ---
    // Drawn in screen space (after restore)
    const grad = ctx.createRadialGradient(VIEWPORT_WIDTH/2, VIEWPORT_HEIGHT/2, 250, VIEWPORT_WIDTH/2, VIEWPORT_HEIGHT/2, 500);
    grad.addColorStop(0, 'rgba(0,0,0,0)');
    grad.addColorStop(1, 'rgba(0,0,0,0.85)'); // Darker vignette
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, VIEWPORT_WIDTH, VIEWPORT_HEIGHT);

  }, []);

  // --- LOOPS ---
  useEffect(() => {
    let fid: number;
    const loop = () => { update(); draw(); fid = requestAnimationFrame(loop); };
    if (gameState === 'PLAYING') loop();
    return () => cancelAnimationFrame(fid);
  }, [gameState, update, draw]);

  useEffect(() => {
    const d = (e: KeyboardEvent) => keysRef.current[e.key.toLowerCase()] = true;
    const u = (e: KeyboardEvent) => keysRef.current[e.key.toLowerCase()] = false;
    window.addEventListener('keydown', d); window.addEventListener('keyup', u);
    return () => { window.removeEventListener('keydown', d); window.removeEventListener('keyup', u); };
  }, []);

  // --- UI ---

  const formatTime = (s: number) => {
      const m = Math.floor(s / 60);
      const sec = s % 60;
      return `${m}:${sec.toString().padStart(2, '0')}`;
  };

  if (gameState === 'MENU') {
      return (
        <div className="flex flex-col items-center justify-center h-screen bg-neutral-900 text-white font-mono gap-8 relative overflow-hidden">
            <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-30"></div>
            <h1 className="text-8xl text-red-600 font-black animate-pulse drop-shadow-[0_0_15px_rgba(220,38,38,0.8)] z-10">SURVIVOR.IO</h1>
            <div className="flex gap-8 z-10">
                {[
                    { id: 'WARRIOR', icon: <Sword size={48} />, desc: 'Berserker' }, 
                    { id: 'ROGUE', icon: <Crosshair size={48} />, desc: 'Knife Storm' }, 
                    { id: 'SORCERER', icon: <Zap size={48} />, desc: 'Armageddon' }
                ].map(c => (
                    <button key={c.id} onClick={() => startGame(c.id as ClassType)} 
                        className="w-40 h-48 bg-stone-800 border-b-8 border-stone-950 hover:border-red-500 hover:-translate-y-2 transition-all flex flex-col items-center justify-center gap-4 group">
                        <span className="group-hover:scale-125 transition-transform">{c.icon}</span>
                        <div className="flex flex-col items-center">
                            <span className="font-bold text-xl">{c.id}</span>
                            <span className="text-xs text-stone-500 uppercase">{c.desc}</span>
                        </div>
                    </button>
                ))}
            </div>
            <p className="z-10 text-stone-500">SPACE to use ULTIMATE ability</p>
        </div>
      );
  }

  return (
    <div className="flex flex-col items-center justify-center h-screen bg-neutral-950">
        <div className="relative border-8 border-stone-800 bg-black shadow-2xl">
            <canvas ref={canvasRef} width={VIEWPORT_WIDTH} height={VIEWPORT_HEIGHT} className="rendering-pixelated cursor-crosshair" />
            
            {/* HUD */}
            <div className="absolute top-0 left-0 w-full p-4 flex justify-between text-white font-bold font-mono text-lg pointer-events-none">
                <div className="flex gap-4">
                    <div className="flex flex-col">
                        <div className="w-64 h-6 bg-stone-900 border-2 border-stone-600 skew-x-[-15deg] overflow-hidden relative">
                            <div className="h-full bg-red-600 transition-all duration-300" style={{ width: `${Math.max(0, (playerRef.current.hp / playerRef.current.stats.maxHp)*100)}%` }}></div>
                            <span className="absolute inset-0 flex items-center justify-center skew-x-[15deg] text-xs drop-shadow">{Math.floor(playerRef.current.hp)} / {playerRef.current.stats.maxHp} HP</span>
                        </div>
                        {/* ULT BAR */}
                         <div className="w-48 h-4 bg-stone-900 border-2 border-stone-600 mt-2 skew-x-[-15deg] overflow-hidden relative self-start">
                            <div className="h-full bg-yellow-500 transition-all duration-100" style={{ width: `${playerRef.current.ultCharge}%` }}></div>
                            {playerRef.current.ultCharge >= 100 && <span className="absolute inset-0 flex items-center justify-center text-[10px] text-black font-black animate-pulse">PRESS SPACE</span>}
                        </div>
                    </div>
                </div>

                <div className="flex flex-col items-center">
                    <div className="text-4xl text-yellow-500 drop-shadow-md">{formatTime(playerRef.current.survivedTime)}</div>
                    <div className="text-stone-400 text-xs">WAVE {Math.floor(playerRef.current.survivedTime/60)+1}</div>
                </div>

                <div className="flex flex-col items-end">
                     <div className="text-stone-400 text-sm">KILLS: {playerRef.current.kills}</div>
                     <div className="w-64 h-4 bg-stone-900 border-2 border-stone-600 mt-1">
                        <div className="h-full bg-blue-500 transition-all" style={{ width: `${(playerRef.current.xp / playerRef.current.maxXp)*100}%` }}></div>
                     </div>
                     <div className="text-blue-300 text-sm">LVL {playerRef.current.level}</div>
                </div>
            </div>

            {/* UPGRADE MODAL */}
            {gameState === 'LEVEL_UP' && (
                <div className="absolute inset-0 bg-black/90 flex flex-col items-center justify-center z-20 animate-in fade-in duration-300">
                    <h2 className="text-6xl text-transparent bg-clip-text bg-gradient-to-b from-yellow-300 to-yellow-600 font-black mb-12 pixel-font drop-shadow-lg">LEVEL UP!</h2>
                    <div className="flex gap-6">
                        {upgrades.map((u, i) => (
                            <button key={i} onClick={() => applyUpgrade(u)}
                                className={`w-48 h-72 p-4 border-4 flex flex-col items-center justify-between text-center transition-all hover:scale-105 hover:brightness-110 cursor-pointer
                                ${u.rarity === 'LEGENDARY' ? 'bg-orange-950 border-orange-500 text-orange-100 shadow-[0_0_30px_rgba(249,115,22,0.4)]' : 
                                  u.rarity === 'RARE' ? 'bg-yellow-950 border-yellow-500 text-yellow-100 shadow-[0_0_20px_rgba(234,179,8,0.3)]' : 
                                  'bg-slate-900 border-slate-500 text-slate-200'}`}>
                                <div className="text-xs font-bold uppercase tracking-widest mb-2 bg-black/50 px-2 py-1 rounded">{u.rarity}</div>
                                <div className="text-lg font-bold leading-tight">{u.name}</div>
                                <div className="my-4 flex justify-center filter drop-shadow-lg text-6xl">
                                    {/* Icon Render */}
                                    {u.type === 'WEAPON' && ICON_MAP[u.payload.icon] ? ICON_MAP[u.payload.icon] : 
                                     u.payload.key === 'maxHp' ? <Heart size={48} /> :
                                     u.payload.key === 'speed' ? <ArrowUp size={48} /> : 
                                     <Star size={48} />
                                    }
                                </div>
                                <div className="text-sm text-stone-300 font-medium">{u.description}</div>
                                <div className="w-full py-2 bg-white/10 rounded hover:bg-white/20 font-bold mt-2">CHOOSE</div>
                            </button>
                        ))}
                    </div>
                </div>
            )}

            {/* GAME OVER */}
            {gameState === 'GAME_OVER' && (
                <div className="absolute inset-0 bg-red-950/95 flex flex-col items-center justify-center z-20">
                    <h2 className="text-8xl text-white font-black mb-4 tracking-tighter">YOU DIED</h2>
                    <div className="bg-black/50 p-8 rounded border border-red-800 text-center mb-8">
                        <p className="text-2xl text-red-200 mb-2 font-mono">TIME SURVIVED: {formatTime(playerRef.current.survivedTime)}</p>
                        <p className="text-xl text-stone-400 font-mono">ENEMIES DEFEATED: {playerRef.current.kills}</p>
                    </div>
                    <button onClick={() => setGameState('MENU')} className="px-12 py-4 bg-white text-red-900 font-black text-xl rounded hover:bg-stone-200 hover:scale-105 transition-transform">
                        TRY AGAIN
                    </button>
                </div>
            )}
        </div>
    </div>
  );
};

export default App;