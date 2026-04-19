'use strict';

const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');

const DB_CONFIG = {
  host: 'localhost',
  user: 'root',
  password: 'TomorrowNeverDies88!@#',
  database: 'collectly',
  charset: 'utf8mb4'
};

const POOL_UPDATES = [
  {
    id: 28,
    name: 'IE Kingz',
    description: 'IE Kingz breakdance crew uniform and gear fund for the 2025 competition season.',
    defaultBuy_in_amount: 30.00, goal_amount: 375.00,
    category: 'sports'
  },
  {
    id: 29,
    name: 'LA Empire Hoodies',
    description: 'LA Empire collective hoodie order — custom design with pre-order pricing for the whole crew.',
    defaultBuy_in_amount: 30.00, goal_amount: 330.00,
    category: 'shopping'
  },
  {
    id: 31,
    name: 'Team Uniforms',
    description: 'Full team uniform order: jerseys, pants, hats, and batting helmets for the season.',
    defaultBuy_in_amount: 70.00, goal_amount: 1050.00,
    category: 'sports'
  },
  {
    id: 36,
    name: 'SF Jerseys and Hoodies',
    description: 'SF Giants fan group order for custom jerseys and hoodies. Go Giants!',
    defaultBuy_in_amount: 30.00, goal_amount: 1390.00,
    category: 'sports'
  },
  {
    id: 37,
    name: 'Strictly Family Civil War',
    description: 'Annual Strictly Family flag football civil war game — January 6 & 7. Bragging rights on the line.',
    defaultBuy_in_amount: 43.00, goal_amount: 473.00,
    category: 'events'
  },
  {
    id: 46,
    name: 'SoCal Prospects 3/23 Tournament',
    description: 'SoCal Prospects tournament entry and travel fees for the March 23rd event. Let\'s bring home hardware!',
    defaultBuy_in_amount: 35.00, goal_amount: 490.00,
    category: 'sports'
  },
  {
    id: 47,
    name: 'Platinum 3/21 League Night',
    description: 'Platinum softball league night fees — umpire costs, field rental, and post-game. See you out there.',
    defaultBuy_in_amount: 55.00, goal_amount: 675.00,
    category: 'sports'
  },
  {
    id: 52,
    name: 'SoCal Prospects Team Fund',
    description: 'Ongoing season fund covering hotels, gas, and tournament gear for SoCal Prospects travel team.',
    defaultBuy_in_amount: 20.00, goal_amount: 500.00,
    category: 'sports'
  },
  {
    id: 55,
    name: 'SoCal Prospects Uniform Package',
    description: 'Full uniform package for SoCal Prospects: jersey, pants, batting helmet, and team bag.',
    defaultBuy_in_amount: 53.00, goal_amount: 1032.00,
    category: 'sports'
  },
  {
    id: 73,
    name: 'Family Airbnb Getaway',
    description: 'Family long-weekend getaway fund. Covering the deposit and first night upfront.',
    defaultBuy_in_amount: 1000.00, goal_amount: 10000.00,
    category: 'travel'
  },
  {
    id: 90,
    name: 'Big Bear Mountain Trip',
    description: 'Big Bear family weekend — cabin rental, snow gear, sledding, and groceries for a cozy mountain trip.',
    defaultBuy_in_amount: 10.00, goal_amount: 60.00,
    category: 'travel'
  },
  {
    id: 91,
    name: 'SF Fantasy Basketball 25-26',
    description: '12-team NBA fantasy basketball league for the 2025-26 season with weekly matchups and cash prizes.',
    defaultBuy_in_amount: 25.00, goal_amount: 1400.00,
    category: 'sports'
  }
];

const CATEGORY_STYLES = {
  sports: {
    gradient: ['#1a237e', '#0d47a1', '#1565c0'],
    accent: '#64b5f6',
    icon: `<circle cx="200" cy="175" r="75" fill="none" stroke="rgba(255,255,255,0.3)" stroke-width="3"/>
           <circle cx="200" cy="175" r="52" fill="rgba(255,255,255,0.12)" stroke="rgba(255,255,255,0.35)" stroke-width="2"/>
           <line x1="200" y1="100" x2="200" y2="250" stroke="rgba(255,255,255,0.2)" stroke-width="2"/>
           <path d="M145,150 Q200,138 255,150" stroke="rgba(255,255,255,0.2)" stroke-width="2" fill="none"/>
           <path d="M145,200 Q200,212 255,200" stroke="rgba(255,255,255,0.2)" stroke-width="2" fill="none"/>`
  },
  travel: {
    gradient: ['#004d40', '#00695c', '#00897b'],
    accent: '#80cbc4',
    icon: `<path d="M200,105 L232,172 L200,162 L168,172 Z" fill="rgba(255,255,255,0.38)"/>
           <path d="M158,188 L242,188 L237,208 L163,208 Z" fill="rgba(255,255,255,0.28)"/>
           <rect x="196" y="172" width="8" height="16" fill="rgba(255,255,255,0.28)"/>
           <ellipse cx="200" cy="232" rx="42" ry="7" fill="rgba(0,0,0,0.18)"/>`
  },
  events: {
    gradient: ['#4a148c', '#6a1b9a', '#7b1fa2'],
    accent: '#ce93d8',
    icon: `<path d="M200,115 L212,152 L252,152 L220,174 L232,211 L200,189 L168,211 L180,174 L148,152 L188,152 Z"
           fill="rgba(255,255,255,0.32)" stroke="rgba(255,255,255,0.18)" stroke-width="1"/>
           <circle cx="200" cy="237" r="7" fill="rgba(255,255,255,0.28)"/>`
  },
  shopping: {
    gradient: ['#e65100', '#ef6c00', '#f57c00'],
    accent: '#ffcc80',
    icon: `<rect x="153" y="148" width="94" height="78" rx="7" fill="rgba(255,255,255,0.22)" stroke="rgba(255,255,255,0.38)" stroke-width="2"/>
           <path d="M174,148 Q174,122 200,122 Q226,122 226,148" fill="none" stroke="rgba(255,255,255,0.48)" stroke-width="3"/>
           <line x1="184" y1="173" x2="216" y2="173" stroke="rgba(255,255,255,0.48)" stroke-width="2"/>
           <line x1="184" y1="188" x2="206" y2="188" stroke="rgba(255,255,255,0.36)" stroke-width="2"/>`
  }
};

function escapeXml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function generateSVG(pool, style) {
  const [c1, c2, c3] = style.gradient;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300" viewBox="0 0 400 300">
  <defs>
    <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" style="stop-color:${c1}"/>
      <stop offset="50%" style="stop-color:${c2}"/>
      <stop offset="100%" style="stop-color:${c3}"/>
    </linearGradient>
    <linearGradient id="shine" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" style="stop-color:rgba(255,255,255,0.08)"/>
      <stop offset="100%" style="stop-color:rgba(255,255,255,0)"/>
    </linearGradient>
    <filter id="shadow">
      <feDropShadow dx="0" dy="2" stdDeviation="4" flood-color="rgba(0,0,0,0.3)"/>
    </filter>
  </defs>
  <rect width="400" height="300" fill="url(#bg)"/>
  <rect width="400" height="300" fill="url(#shine)"/>
  <circle cx="355" cy="48" r="115" fill="rgba(255,255,255,0.04)"/>
  <circle cx="45" cy="275" r="95" fill="rgba(255,255,255,0.04)"/>
  ${style.icon}
  <rect x="0" y="245" width="400" height="55" fill="rgba(0,0,0,0.38)"/>
  <rect x="0" y="245" width="400" height="1" fill="${style.accent}" opacity="0.6"/>
  <text x="200" y="272"
    font-family="'Segoe UI', Arial, sans-serif"
    font-size="15" font-weight="700" fill="white"
    text-anchor="middle" filter="url(#shadow)" letter-spacing="0.3">${escapeXml(pool.name.length > 32 ? pool.name.substring(0, 32) + '\u2026' : pool.name)}</text>
  <text x="200" y="291"
    font-family="'Segoe UI', Arial, sans-serif"
    font-size="11" fill="${style.accent}"
    text-anchor="middle" opacity="0.9">Goal: $${pool.goal_amount.toLocaleString()}</text>
  <text x="16" y="22"
    font-family="'Segoe UI', Arial, sans-serif"
    font-size="10" fill="rgba(255,255,255,0.4)" letter-spacing="2">COLLECTLY</text>
</svg>`;
}

async function run() {
  const conn = await mysql.createConnection(DB_CONFIG);
  console.log('Connected to database.\n');

  const UPLOADS_BASE = path.resolve(__dirname, '../uploads/pool');

  for (const pool of POOL_UPDATES) {
    const style = CATEGORY_STYLES[pool.category];
    const ts = Math.floor(Date.now() / 1000) + pool.id;
    const filename = `${ts}_${pool.category}-pool-cover.svg`;
    const poolDir = path.join(UPLOADS_BASE, String(pool.id));
    const filePath = path.join(poolDir, filename);

    if (!fs.existsSync(poolDir)) {
      fs.mkdirSync(poolDir, { recursive: true });
    }

    fs.writeFileSync(filePath, generateSVG(pool, style), 'utf8');
    console.log(`  ✓ Image written: uploads/pool/${pool.id}/${filename}`);

    const [fileResult] = await conn.execute(
      `INSERT INTO files (name, original_name, type, createdAt) VALUES (?, ?, ?, NOW())`,
      [filename, `${pool.category}-pool-cover.svg`, 'image/svg+xml']
    );
    const fileId = fileResult.insertId;

    await conn.execute(
      `UPDATE pools SET photo_id = ?, description = ?, updatedAt = NOW() WHERE id = ?`,
      [fileId, pool.description, pool.id]
    );

    console.log(`  ✓ Pool ${pool.id} updated → "${pool.name}" | photo_id: ${fileId}\n`);
  }

  await conn.end();
  console.log('✅ All remaining pools updated successfully.');
}

run().catch(err => {
  console.error('Error:', err.message);
  process.exit(1);
});
