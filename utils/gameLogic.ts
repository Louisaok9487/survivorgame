import { Weapon, UpgradeOption, Player } from '../types';

// Icons are now string keys mapped in App.tsx to Lucide Icons
export const BASE_WEAPONS: Record<string, Omit<Weapon, 'id' | 'cooldown' | 'level'>> = {
  'SWORD': { name: 'Rusty Blade', type: 'MELEE', damage: 20, range: 70, cooldownMax: 40, color: '#cbd5e1', icon: 'Sword', knockback: 8 },
  'WAND': { name: 'Magic Wand', type: 'RANGED', damage: 12, range: 300, cooldownMax: 45, color: '#60a5fa', icon: 'Wand', projectileSpeed: 5, knockback: 2 },
  'AXE': { name: 'Battle Axe', type: 'MELEE', damage: 35, range: 80, cooldownMax: 70, color: '#94a3b8', icon: 'Axe', knockback: 12 },
  'BOW': { name: 'Shortbow', type: 'RANGED', damage: 10, range: 350, cooldownMax: 30, color: '#a8a29e', icon: 'Crosshair', projectileSpeed: 7, knockback: 1 },
  'AURA': { name: 'Holy Aura', type: 'AURA', damage: 3, range: 90, cooldownMax: 15, color: '#facc15', icon: 'Sparkles', knockback: 0 },
  'SHIELD': { name: 'Orbital Shield', type: 'ORBITAL', damage: 15, range: 60, cooldownMax: 0, color: '#ec4899', icon: 'Shield', knockback: 10 },
  'THUNDER': { name: 'Thunder Caller', type: 'LIGHTNING', damage: 50, range: 400, cooldownMax: 90, color: '#0ea5e9', icon: 'Zap', knockback: 0 },
  'NECRO': { name: 'Necro Staff', type: 'SUMMON', damage: 15, range: 400, cooldownMax: 120, color: '#a855f7', icon: 'Skull', knockback: 2 },
};

export const generateUpgrades = (level: number, currentWeapons: Weapon[]): UpgradeOption[] => {
  const options: UpgradeOption[] = [];
  
  const getRarity = () => {
    const r = Math.random();
    if (r > 0.90) return 'LEGENDARY';
    if (r > 0.60) return 'RARE';
    return 'COMMON';
  };

  for (let i = 0; i < 3; i++) {
    const rarity = getRarity();
    const isWeapon = Math.random() > 0.5 || currentWeapons.length < 1;
    
    // Weapon Upgrade
    if (isWeapon && currentWeapons.length < 6) {
      const keys = Object.keys(BASE_WEAPONS);
      const key = keys[Math.floor(Math.random() * keys.length)];
      const base = BASE_WEAPONS[key];
      
      options.push({
        id: Math.random().toString(),
        name: base.name,
        description: `New Weapon! Dmg: ${base.damage}`,
        rarity: 'RARE',
        type: 'WEAPON',
        payload: { ...base }
      });
    } else {
      // Stat Upgrade
      const stats = [
        { name: 'Max HP', key: 'maxHp', val: 20, desc: '+20 Max Health' },
        { name: 'Damage', key: 'damagePercent', val: 0.1, desc: '+10% Damage' },
        { name: 'Atk Speed', key: 'attackSpeed', val: 0.1, desc: '+10% Attack Speed' },
        { name: 'Speed', key: 'speed', val: 0.3, desc: '+ Move Speed' },
        { name: 'Pickup', key: 'pickupRange', val: 20, desc: '+ Pickup Range' },
        { name: 'Armor', key: 'armor', val: 1, desc: '+1 Armor (Dmg Reduc)' },
        { name: 'Multishot', key: 'amount', val: 1, desc: '+1 Projectile Amount' }
      ];
      
      const stat = stats[Math.floor(Math.random() * stats.length)];
      
      // Scale by rarity
      let multiplier = 1;
      if (rarity === 'RARE') multiplier = 2;
      if (rarity === 'LEGENDARY') multiplier = 3;

      // Special case for Amount/Armor which shouldn't scale linearly wildly
      if (stat.key === 'amount') multiplier = 1;
      if (stat.key === 'armor' && rarity === 'COMMON') multiplier = 1;

      options.push({
        id: Math.random().toString(),
        name: `${rarity === 'COMMON' ? '' : rarity + ' '}${stat.name}`,
        description: stat.desc.replace(/(\+)(\d+(\.\d+)?)/, (m, p1, p2) => `+${parseFloat(p2) * multiplier}`),
        rarity,
        type: 'STAT',
        payload: { key: stat.key, value: stat.val * multiplier }
      });
    }
  }
  return options;
};

export const checkCollision = (c1: {x: number, y: number, width: number, height: number}, c2: {x: number, y: number, width: number, height: number}) => {
    return c1.x < c2.x + c2.width &&
           c1.x + c1.width > c2.x &&
           c1.y < c2.y + c2.height &&
           c1.y + c1.height > c2.y;
};