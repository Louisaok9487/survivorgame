export type ClassType = 'WARRIOR' | 'ROGUE' | 'SORCERER';

export enum LoadingState {
  IDLE = 'IDLE',
  LOADING = 'LOADING',
  ERROR = 'ERROR'
}

export interface Stats {
  maxHp: number;
  hpRegen: number;
  damagePercent: number;
  attackSpeed: number; // Percentage (e.g. 1.0 = 100%)
  speed: number;
  pickupRange: number;
  armor: number;
  amount: number; // For projectiles (multishot)
}

export interface Weapon {
  id: string;
  name: string;
  type: 'MELEE' | 'RANGED' | 'AURA' | 'ORBITAL' | 'LIGHTNING' | 'SUMMON';
  damage: number;
  range: number;
  cooldownMax: number;
  cooldown: number;
  color: string;
  icon: string; // Now a key for the IconMap
  projectileSpeed?: number;
  knockback?: number;
  level: number;
}

export interface Player {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  hp: number;
  level: number;
  xp: number;
  maxXp: number;
  stats: Stats;
  weapons: Weapon[];
  class: ClassType;
  facingLeft: boolean;
  isMoving: boolean;
  invulnTimer: number; 
  kills: number;
  survivedTime: number;
  ultCharge: number; // 0 to 100
  ultActiveTimer: number; // How long ult is active
}

export interface Minion {
  id: string;
  x: number;
  y: number;
  damage: number;
  speed: number;
  attackCooldown: number;
  targetId: string | null;
}

export interface Monster {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  hp: number;
  maxHp: number;
  speed: number;
  damage: number;
  xpValue: number;
  type: 'ZOMBIE' | 'SKELETON' | 'DEMON' | 'BOSS';
  behavior: 'CHASE' | 'SHOOT';
  color: string;
  facingLeft: boolean;
  knockbackX: number;
  knockbackY: number;
  attackTimer: number;
  isElite: boolean; // New property
}

export interface Pickup {
  id: string;
  x: number;
  y: number;
  value: number; // XP amount
  type: 'XP' | 'HEALTH' | 'GEM';
  bobOffset: number;
  color: string;
}

export interface Projectile {
  id: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  damage: number;
  life: number;
  color: string;
  radius: number;
  pierce: number;
  owner: 'PLAYER' | 'ENEMY';
  trail: {x: number, y: number}[]; // For visual trails
}

export interface LightningBolt {
  id: string;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  life: number;
  color: string;
}

export interface MeleeSwing {
  id: string;
  x: number;
  y: number;
  angle: number;
  life: number;
  color: string;
}

export interface FloatingText {
  id: string;
  x: number;
  y: number;
  text: string;
  color: string;
  life: number;
  vy: number;
}

export interface Particle {
  id: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  color: string;
}

export interface Decal {
  id: string;
  x: number;
  y: number;
  scale: number;
  opacity: number;
  rotation: number;
  color: string; 
}

export interface UpgradeOption {
  id: string;
  name: string;
  description: string;
  rarity: 'COMMON' | 'RARE' | 'LEGENDARY';
  type: 'STAT' | 'WEAPON';
  payload: any; 
}