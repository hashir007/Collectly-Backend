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

// Professional pool data to replace test entries
const POOL_UPDATES = [
  {
    id: 95,
    name: 'Sneaker Collection Fund',
    description: 'Group buy for limited edition Jordan retros and Nike collabs. Everyone chips in, everyone scores.',
    defaultBuy_in_amount: 75.00, goal_amount: 900.00,
    category: 'shopping', emoji: '👟'
  },
  {
    id: 100,
    name: 'Warriors Youth Basketball Uniforms',
    description: 'Team uniforms for the 2025-26 season. Full kit includes jersey, shorts, and warm-up jacket.',
    defaultBuy_in_amount: 65.00, goal_amount: 975.00,
    category: 'sports', emoji: '🏀'
  },
  {
    id: 101,
    name: 'Hawaii Family Reunion 2026',
    description: 'Annual Reyes family trip to Maui — flights, oceanfront Airbnb, and island excursions.',
    defaultBuy_in_amount: 300.00, goal_amount: 4500.00,
    category: 'travel', emoji: '🌺'
  },
  {
    id: 102,
    name: 'Chicago Downtown Food Tour',
    description: 'Group dining experience across 5 top-rated spots — deep dish, steakhouse, rooftop bar, and more.',
    defaultBuy_in_amount: 80.00, goal_amount: 960.00,
    category: 'food', emoji: '🍕'
  },
  {
    id: 103,
    name: 'Lake Tahoe Ski Weekend',
    description: 'End of season ski trip for the crew. Includes lodging at Heavenly Village and 2-day lift passes.',
    defaultBuy_in_amount: 350.00, goal_amount: 4200.00,
    category: 'travel', emoji: '⛷️'
  },
  {
    id: 104,
    name: '5th Grade Teacher Appreciation',
    description: "End of year gift fund for Ms. Thompson. Our class's favorite teacher deserves something amazing.",
    defaultBuy_in_amount: 25.00, goal_amount: 500.00,
    category: 'events', emoji: '🍎'
  },
  {
    id: 105,
    name: 'Q4 Corporate Retreat 2025',
    description: 'All-hands team outing at Laguna Beach — team building, catered dinner, and overnight stay.',
    defaultBuy_in_amount: 150.00, goal_amount: 3750.00,
    category: 'events', emoji: '🏢'
  },
  {
    id: 106,
    name: 'Phoenix FC Soccer Kits',
    description: 'Custom kits and training gear for the spring season. Includes home/away jerseys and training bibs.',
    defaultBuy_in_amount: 85.00, goal_amount: 1020.00,
    category: 'sports', emoji: '⚽'
  },
  {
    id: 107,
    name: "Emma's Vegas Bachelorette",
    description: "Emma's last hurrah! 3 nights in Vegas — luxury suite, VIP club access, and pool day.",
    defaultBuy_in_amount: 300.00, goal_amount: 2700.00,
    category: 'events', emoji: '🎉'
  },
  {
    id: 108,
    name: 'Community Garden Spring Setup',
    description: 'Spring season tools, organic seeds, compost bins, and drip irrigation for the neighborhood garden.',
    defaultBuy_in_amount: 35.00, goal_amount: 525.00,
    category: 'shopping', emoji: '🌱'
  },
  {
    id: 109,
    name: "New Year's Eve Rooftop Party",
    description: 'Annual neighborhood celebration — rooftop venue, catering, DJ, and midnight champagne toast.',
    defaultBuy_in_amount: 175.00, goal_amount: 3500.00,
    category: 'events', emoji: '🎆'
  },
  {
    id: 110,
    name: 'Rams Season Watch Party Fund',
    description: 'Home game spreads, halftime snacks, playoff viewing parties. Go Rams! 🏈',
    defaultBuy_in_amount: 50.00, goal_amount: 750.00,
    category: 'sports', emoji: '🏈'
  },
  {
    id: 111,
    name: 'Office Fantasy Football 2025',
    description: '12-team league with weekly cash prizes and a $500 championship pot. May the best team win.',
    defaultBuy_in_amount: 50.00, goal_amount: 1000.00,
    category: 'sports', emoji: '🏆'
  },
  {
    id: 112,
    name: 'Pacific Coast Road Trip',
    description: '2-week California coast drive from San Francisco to San Diego — Airbnbs, state parks, and surf lessons.',
    defaultBuy_in_amount: 500.00, goal_amount: 5000.00,
    category: 'travel', emoji: '🌊'
  },
  {
    id: 113,
    name: 'Co-Ed Soccer League Registration',
    description: 'Spring registration fees + field rental for our co-ed adult league. 10 weeks of competitive play.',
    defaultBuy_in_amount: 80.00, goal_amount: 960.00,
    category: 'sports', emoji: '⚽'
  },
  {
    id: 114,
    name: 'Photography Club Lens Fund',
    description: 'Group purchase of a Sony 85mm f/1.4 GM lens to share for club shoots and events.',
    defaultBuy_in_amount: 60.00, goal_amount: 720.00,
    category: 'shopping', emoji: '📷'
  },
  {
    id: 115,
    name: 'Monthly Office Pantry Fund',
    description: 'Coffee, snacks, sparkling water, and protein bars for the break room. Fueling productivity.',
    defaultBuy_in_amount: 25.00, goal_amount: 500.00,
    category: 'shopping', emoji: '☕'
  },
  {
    id: 116,
    name: 'Padres Opening Day Group Tickets',
    description: 'Group tickets and tailgate for Padres vs. Dodgers opening weekend at Petco Park.',
    defaultBuy_in_amount: 75.00, goal_amount: 1500.00,
    category: 'sports', emoji: '⚾'
  },
  {
    id: 117,
    name: "Marcus's 30th Birthday Party Bus",
    description: "Celebrating Marcus's 30th right — party bus, rooftop venue, open bar, and a DJ.",
    defaultBuy_in_amount: 100.00, goal_amount: 2000.00,
    category: 'events', emoji: '🎂'
  },
  {
    id: 118,
    name: 'Sedona Yoga Wellness Retreat',
    description: '3-day yoga and mindfulness retreat at Red Rock Inn — meals, sessions, and spa included.',
    defaultBuy_in_amount: 250.00, goal_amount: 2000.00,
    category: 'travel', emoji: '🧘'
  },
  {
    id: 119,
    name: 'Q3 Team Golf Tournament',
    description: 'Quarterly golf outing at Torrey Pines — 18 holes, cart rental, and post-round dinner.',
    defaultBuy_in_amount: 120.00, goal_amount: 1440.00,
    category: 'sports', emoji: '⛳'
  },
  {
    id: 120,
    name: 'Annual Block Party Cookout',
    description: 'Annual neighborhood BBQ with catering, bounce house, live music, and lawn games.',
    defaultBuy_in_amount: 40.00, goal_amount: 800.00,
    category: 'events', emoji: '🍖'
  },
  {
    id: 121,
    name: 'Youth Baseball Equipment Drive',
    description: 'New batting helmets, catching gear, and practice jerseys for the spring travel team.',
    defaultBuy_in_amount: 55.00, goal_amount: 825.00,
    category: 'sports', emoji: '⚾'
  },
  {
    id: 122,
    name: 'Cabo Spring Break 2026',
    description: 'All-inclusive resort package in Cabo San Lucas — 5 nights, excursions, and sunset cruise.',
    defaultBuy_in_amount: 600.00, goal_amount: 7200.00,
    category: 'travel', emoji: '🏖️'
  },
  {
    id: 123,
    name: 'Office Holiday Secret Santa',
    description: 'Annual gift exchange — everyone draws a name, everyone gives and receives a thoughtful gift.',
    defaultBuy_in_amount: 30.00, goal_amount: 600.00,
    category: 'events', emoji: '🎁'
  },
  {
    id: 124,
    name: "Alexis's Graduation Celebration",
    description: "Celebrating Alexis's MBA graduation with dinner at Mastro's Steakhouse. So proud!",
    defaultBuy_in_amount: 50.00, goal_amount: 600.00,
    category: 'events', emoji: '🎓'
  },
  {
    id: 125,
    name: 'Adult Hockey League Season',
    description: 'Full season fees for our co-ed adult hockey league — ice time, referees, and league playoffs.',
    defaultBuy_in_amount: 90.00, goal_amount: 1080.00,
    category: 'sports', emoji: '🏒'
  },
  {
    id: 126,
    name: 'Coachella Weekend 2 Crew',
    description: 'Coachella 2026 Weekend 2 — festival passes, camping, shuttle, and group outfits fund.',
    defaultBuy_in_amount: 450.00, goal_amount: 5400.00,
    category: 'events', emoji: '🎵'
  },
  {
    id: 127,
    name: 'CrossFit Regionals Team Fund',
    description: 'Team registration, travel, and lodging for the SoCal CrossFit regional competition.',
    defaultBuy_in_amount: 80.00, goal_amount: 960.00,
    category: 'sports', emoji: '💪'
  },
  {
    id: 128,
    name: 'Guatemala Mission Trip 2025',
    description: 'Community service trip to build housing and provide medical care in rural Guatemala.',
    defaultBuy_in_amount: 200.00, goal_amount: 4000.00,
    category: 'travel', emoji: '❤️'
  },
  {
    id: 129,
    name: 'Friends Fantasy Basketball League',
    description: '10-team NBA fantasy league with weekly cash prizes and a $500 championship trophy.',
    defaultBuy_in_amount: 100.00, goal_amount: 1000.00,
    category: 'sports', emoji: '🏀'
  },
  {
    id: 130,
    name: 'LA Marathon Training Group',
    description: 'Group coaching fees, gear discounts, and registration for the 2026 LA Marathon.',
    defaultBuy_in_amount: 75.00, goal_amount: 1500.00,
    category: 'sports', emoji: '🏃'
  },
  {
    id: 131,
    name: '6-Week Gourmet Cooking Series',
    description: 'Hands-on cooking classes covering French, Italian, and Japanese cuisine with a top chef.',
    defaultBuy_in_amount: 120.00, goal_amount: 1440.00,
    category: 'food', emoji: '👨‍🍳'
  },
  {
    id: 132,
    name: "Vegas Guys' Trip 2025",
    description: 'Annual boys trip — luxury hotel, club tables, sports betting, and a golf day at Shadow Creek.',
    defaultBuy_in_amount: 500.00, goal_amount: 5000.00,
    category: 'travel', emoji: '🎰'
  },
  {
    id: 133,
    name: 'Tennis Club Annual Dues',
    description: 'Annual membership, court reservations, and group lessons at Westwood Tennis Club.',
    defaultBuy_in_amount: 150.00, goal_amount: 1800.00,
    category: 'sports', emoji: '🎾'
  },
  {
    id: 134,
    name: "Sarah's Escape Room Birthday",
    description: "Celebrating Sarah's birthday with an escape room adventure followed by dinner and drinks.",
    defaultBuy_in_amount: 35.00, goal_amount: 420.00,
    category: 'events', emoji: '🔐'
  },
  {
    id: 135,
    name: 'Youth Football Season Equipment',
    description: 'Shoulder pads, helmets, practice jerseys, and mouth guards for the fall travel team.',
    defaultBuy_in_amount: 70.00, goal_amount: 1050.00,
    category: 'sports', emoji: '🏈'
  },
  {
    id: 136,
    name: 'Italy & France Anniversary Trip',
    description: '10-day dream trip through Rome, Florence, and Paris. Celebrating 5 years together.',
    defaultBuy_in_amount: 1500.00, goal_amount: 7500.00,
    category: 'travel', emoji: '🗼'
  },
  {
    id: 137,
    name: 'Monthly Poker Night Buy-In',
    description: 'Monthly home game buy-in with rotating host. Winner takes 60%, runner-up takes 40%.',
    defaultBuy_in_amount: 100.00, goal_amount: 1000.00,
    category: 'events', emoji: '🃏'
  }
];

// SVG gradient configs per category
const CATEGORY_STYLES = {
  sports: {
    gradient: ['#1a237e', '#0d47a1', '#1565c0'],
    accent: '#64b5f6',
    icon: `<circle cx="200" cy="180" r="80" fill="none" stroke="rgba(255,255,255,0.3)" stroke-width="3"/>
           <circle cx="200" cy="180" r="55" fill="rgba(255,255,255,0.15)" stroke="rgba(255,255,255,0.4)" stroke-width="2"/>
           <line x1="200" y1="125" x2="200" y2="235" stroke="rgba(255,255,255,0.25)" stroke-width="2"/>
           <path d="M145,155 Q200,145 255,155" stroke="rgba(255,255,255,0.25)" stroke-width="2" fill="none"/>
           <path d="M145,205 Q200,215 255,205" stroke="rgba(255,255,255,0.25)" stroke-width="2" fill="none"/>`
  },
  travel: {
    gradient: ['#004d40', '#00695c', '#00897b'],
    accent: '#80cbc4',
    icon: `<path d="M200,110 L230,175 L200,165 L170,175 Z" fill="rgba(255,255,255,0.4)"/>
           <path d="M160,190 L240,190 L235,210 L165,210 Z" fill="rgba(255,255,255,0.3)"/>
           <rect x="195" y="175" width="10" height="15" fill="rgba(255,255,255,0.3)"/>
           <ellipse cx="200" cy="235" rx="45" ry="8" fill="rgba(0,0,0,0.2)"/>`
  },
  events: {
    gradient: ['#4a148c', '#6a1b9a', '#7b1fa2'],
    accent: '#ce93d8',
    icon: `<path d="M200,120 L210,155 L248,155 L218,175 L228,210 L200,190 L172,210 L182,175 L152,155 L190,155 Z"
           fill="rgba(255,255,255,0.35)" stroke="rgba(255,255,255,0.2)" stroke-width="1"/>
           <circle cx="200" cy="240" r="8" fill="rgba(255,255,255,0.3)"/>`
  },
  shopping: {
    gradient: ['#e65100', '#ef6c00', '#f57c00'],
    accent: '#ffcc80',
    icon: `<rect x="155" y="150" width="90" height="75" rx="6" fill="rgba(255,255,255,0.25)" stroke="rgba(255,255,255,0.4)" stroke-width="2"/>
           <path d="M175,150 Q175,125 200,125 Q225,125 225,150" fill="none" stroke="rgba(255,255,255,0.5)" stroke-width="3"/>
           <line x1="185" y1="175" x2="215" y2="175" stroke="rgba(255,255,255,0.5)" stroke-width="2"/>
           <line x1="185" y1="190" x2="205" y2="190" stroke="rgba(255,255,255,0.4)" stroke-width="2"/>`
  },
  food: {
    gradient: ['#b71c1c', '#c62828', '#d32f2f'],
    accent: '#ef9a9a',
    icon: `<ellipse cx="200" cy="175" rx="65" ry="50" fill="rgba(255,255,255,0.2)" stroke="rgba(255,255,255,0.35)" stroke-width="2"/>
           <ellipse cx="200" cy="175" rx="65" ry="12" fill="rgba(255,255,255,0.15)" stroke="rgba(255,255,255,0.3)" stroke-width="1"/>
           <rect x="197" y="125" width="6" height="40" rx="3" fill="rgba(255,255,255,0.4)"/>
           <path d="M187,128 Q187,115 197,115 Q207,115 207,128" fill="rgba(255,255,255,0.3)"/>`
  }
};

function generateSVG(pool, style) {
  const [c1, c2, c3] = style.gradient;
  const ts = Math.floor(Date.now() / 1000);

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

  <!-- Background -->
  <rect width="400" height="300" fill="url(#bg)"/>
  <rect width="400" height="300" fill="url(#shine)"/>

  <!-- Decorative circles -->
  <circle cx="350" cy="50" r="120" fill="rgba(255,255,255,0.04)"/>
  <circle cx="50" cy="280" r="100" fill="rgba(255,255,255,0.04)"/>
  <circle cx="380" cy="220" r="60" fill="rgba(255,255,255,0.03)"/>

  <!-- Icon area -->
  ${style.icon}

  <!-- Bottom bar -->
  <rect x="0" y="245" width="400" height="55" fill="rgba(0,0,0,0.35)"/>
  <rect x="0" y="245" width="400" height="1" fill="${style.accent}" opacity="0.6"/>

  <!-- Pool name text -->
  <text x="200" y="272"
    font-family="'Segoe UI', Arial, sans-serif"
    font-size="15"
    font-weight="700"
    fill="white"
    text-anchor="middle"
    filter="url(#shadow)"
    letter-spacing="0.3">${escapeXml(pool.name.length > 32 ? pool.name.substring(0, 32) + '…' : pool.name)}</text>

  <!-- Goal amount -->
  <text x="200" y="290"
    font-family="'Segoe UI', Arial, sans-serif"
    font-size="11"
    fill="${style.accent}"
    text-anchor="middle"
    opacity="0.9">Goal: $${pool.goal_amount.toLocaleString()}</text>

  <!-- Collectly watermark -->
  <text x="16" y="22"
    font-family="'Segoe UI', Arial, sans-serif"
    font-size="10"
    fill="rgba(255,255,255,0.4)"
    letter-spacing="2">COLLECTLY</text>
</svg>`;
}

function escapeXml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

async function run() {
  const conn = await mysql.createConnection(DB_CONFIG);
  console.log('Connected to database.');

  const UPLOADS_BASE = path.resolve(__dirname, '../uploads/pool');

  for (const pool of POOL_UPDATES) {
    const style = CATEGORY_STYLES[pool.category];
    const ts = Math.floor(Date.now() / 1000) + pool.id;
    const filename = `${ts}_${pool.category}-pool-cover.svg`;
    const poolDir = path.join(UPLOADS_BASE, String(pool.id));
    const filePath = path.join(poolDir, filename);

    // Ensure directory exists
    if (!fs.existsSync(poolDir)) {
      fs.mkdirSync(poolDir, { recursive: true });
    }

    // Write SVG file
    const svgContent = generateSVG(pool, style);
    fs.writeFileSync(filePath, svgContent, 'utf8');
    console.log(`  ✓ Image written: uploads/pool/${pool.id}/${filename}`);

    // Insert file record (ignore if event log causes issues - use raw query)
    const [fileResult] = await conn.execute(
      `INSERT INTO files (name, original_name, type, createdAt) VALUES (?, ?, ?, NOW())`,
      [filename, `${pool.category}-pool-cover.svg`, 'image/svg+xml']
    );
    const fileId = fileResult.insertId;

    // Update pool record
    await conn.execute(
      `UPDATE pools SET
        name = ?,
        description = ?,
        defaultBuy_in_amount = ?,
        goal_amount = ?,
        photo_id = ?,
        type = 12,
        format = 12,
        updatedAt = NOW()
      WHERE id = ?`,
      [pool.name, pool.description, pool.defaultBuy_in_amount, pool.goal_amount, fileId, pool.id]
    );

    console.log(`  ✓ Pool ${pool.id} updated → "${pool.name}" | photo_id: ${fileId}`);
  }

  // Also update descriptions on the well-established real pools that lack one
  const DESCRIPTION_UPDATES = [
    { id: 28, description: 'IE Kingz breakdance crew uniform and gear fund for the 2025 competition season.' },
    { id: 29, description: 'LA Empire collective hoodie order — custom design, pre-order pricing for the whole crew.' },
    { id: 31, description: 'Full team uniform order: jerseys, pants, hats, and batting helmets for the season.' },
    { id: 33, description: 'Platinum Softball team fees covering uniforms, league registration, and tournament entries.' },
    { id: 36, description: 'SF Giants fan group order for custom jerseys and hoodies — GO GIANTS!' },
    { id: 37, description: 'Strictly Family annual civil war flag football game. January 6-7. Bragging rights on the line.' },
    { id: 46, description: 'SoCal Prospects 3/23 tournament entry fees. Let\'s bring home the hardware!' },
    { id: 47, description: 'Platinum 3/21 league night fees — umpire costs, field rental, and post-game. See you out there.' },
    { id: 52, description: 'SoCal Prospects team fund for ongoing season expenses — hotels, gas, and tournament gear.' },
    { id: 55, description: 'SoCal Prospects full uniform package: jersey, pants, batting helmet, and team bag.' },
    { id: 73, description: 'Family Airbnb fund for a long weekend getaway. Covering the deposit and first night upfront.' },
    { id: 83, description: 'SoCal Prospects 4/19 Fallbrook tournament entry and travel expenses for the team.' },
    { id: 87, description: 'SoCal Prospects 2025 Worlds fund — travel, lodging, tournament fees for nationals.' },
    { id: 90, description: 'Big Bear family weekend — cabin rental, snow gear, and groceries for a cozy mountain trip.' },
    { id: 91, description: 'SF Fantasy Basketball 25-26 league — 12-team draft, weekly matchups, and end-of-season prize pot.' },
  ];

  for (const update of DESCRIPTION_UPDATES) {
    await conn.execute(
      `UPDATE pools SET description = ?, updatedAt = NOW() WHERE id = ? AND (description IS NULL OR description = '' OR description = name)`,
      [update.description, update.id]
    );
  }
  console.log(`\n✓ Updated descriptions on ${DESCRIPTION_UPDATES.length} existing real pools.`);

  await conn.end();
  console.log('\n✅ All done! Professional pool data seeded successfully.');
}

run().catch(err => {
  console.error('Error:', err.message);
  process.exit(1);
});
