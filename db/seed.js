const { db, nextId } = require('./database');

const products = [
  { qr_code: 'PART-001', name: 'Engine Block A', metal_type: 'Gray Iron', weight_kg: 45.5, dimensions: '380x280x220mm' },
  { qr_code: 'PART-002', name: 'Brake Drum B', metal_type: 'Ductile Iron', weight_kg: 12.3, dimensions: '320x320x180mm' },
  { qr_code: 'PART-003', name: 'Pump Housing C', metal_type: 'Aluminum Alloy', weight_kg: 8.7, dimensions: '250x200x150mm' },
  { qr_code: 'PART-004', name: 'Valve Body D', metal_type: 'Bronze', weight_kg: 5.2, dimensions: '180x150x120mm' },
  { qr_code: 'PART-005', name: 'Flywheel E', metal_type: 'Gray Iron', weight_kg: 28.0, dimensions: '420x420x60mm' },
];

const stageTemplates = {
  'Gray Iron': [
    { stage_name: 'Sand Mold Prep', instruction: 'Pack sand mold firmly. Check for cracks or gaps.', icon: '🏗️', min_temp_c: null, max_temp_c: null, duration_min: 30 },
    { stage_name: 'Melting', instruction: 'Heat iron in furnace. Wait for full melt.', icon: '🔥', min_temp_c: 1260, max_temp_c: 1400, duration_min: 45 },
    { stage_name: 'Pouring', instruction: 'Pour molten iron slowly into mold. Keep steady.', icon: '🫗', min_temp_c: 1300, max_temp_c: 1380, duration_min: 5 },
    { stage_name: 'Cooling', instruction: 'Do NOT touch mold. Let it cool completely.', icon: '❄️', min_temp_c: null, max_temp_c: 200, duration_min: 120 },
    { stage_name: 'Shakeout', instruction: 'Break sand mold. Remove casting carefully.', icon: '🔨', min_temp_c: null, max_temp_c: null, duration_min: 20 },
    { stage_name: 'Quality Check', instruction: 'Inspect for cracks, holes, or rough edges.', icon: '✅', min_temp_c: null, max_temp_c: null, duration_min: 15 },
  ],
  'Ductile Iron': [
    { stage_name: 'Sand Mold Prep', instruction: 'Pack sand mold firmly. Check for cracks or gaps.', icon: '🏗️', min_temp_c: null, max_temp_c: null, duration_min: 30 },
    { stage_name: 'Magnesium Treatment', instruction: 'Add magnesium alloy to ladle before pouring.', icon: '⚗️', min_temp_c: null, max_temp_c: null, duration_min: 10 },
    { stage_name: 'Melting', instruction: 'Heat iron in furnace. Wait for full melt.', icon: '🔥', min_temp_c: 1300, max_temp_c: 1450, duration_min: 50 },
    { stage_name: 'Pouring', instruction: 'Pour molten iron slowly into mold. Keep steady.', icon: '🫗', min_temp_c: 1320, max_temp_c: 1400, duration_min: 5 },
    { stage_name: 'Cooling', instruction: 'Do NOT touch mold. Let it cool completely.', icon: '❄️', min_temp_c: null, max_temp_c: 200, duration_min: 150 },
    { stage_name: 'Shakeout', instruction: 'Break sand mold. Remove casting carefully.', icon: '🔨', min_temp_c: null, max_temp_c: null, duration_min: 20 },
    { stage_name: 'Quality Check', instruction: 'Inspect for cracks, holes, or rough edges.', icon: '✅', min_temp_c: null, max_temp_c: null, duration_min: 15 },
  ],
  'Aluminum Alloy': [
    { stage_name: 'Die Prep', instruction: 'Clean and coat die with release agent.', icon: '🏗️', min_temp_c: null, max_temp_c: null, duration_min: 15 },
    { stage_name: 'Melting', instruction: 'Heat aluminum in furnace until fully liquid.', icon: '🔥', min_temp_c: 660, max_temp_c: 750, duration_min: 30 },
    { stage_name: 'Degassing', instruction: 'Purge molten aluminum with nitrogen gas.', icon: '💨', min_temp_c: null, max_temp_c: null, duration_min: 10 },
    { stage_name: 'Pouring', instruction: 'Pour carefully into die. Avoid splashing.', icon: '🫗', min_temp_c: 680, max_temp_c: 730, duration_min: 3 },
    { stage_name: 'Cooling', instruction: 'Allow to cool. Apply water mist if needed.', icon: '❄️', min_temp_c: null, max_temp_c: 100, duration_min: 60 },
    { stage_name: 'Quality Check', instruction: 'Inspect for porosity and surface defects.', icon: '✅', min_temp_c: null, max_temp_c: null, duration_min: 10 },
  ],
  'Bronze': [
    { stage_name: 'Sand Mold Prep', instruction: 'Pack sand mold firmly. Check for cracks or gaps.', icon: '🏗️', min_temp_c: null, max_temp_c: null, duration_min: 25 },
    { stage_name: 'Melting', instruction: 'Heat bronze in crucible furnace.', icon: '🔥', min_temp_c: 950, max_temp_c: 1050, duration_min: 35 },
    { stage_name: 'Pouring', instruction: 'Pour molten bronze into mold steadily.', icon: '🫗', min_temp_c: 980, max_temp_c: 1020, duration_min: 4 },
    { stage_name: 'Cooling', instruction: 'Let cool naturally. Do not rush.', icon: '❄️', min_temp_c: null, max_temp_c: 150, duration_min: 90 },
    { stage_name: 'Finishing', instruction: 'Remove gates and risers. Sand smooth.', icon: '🔧', min_temp_c: null, max_temp_c: null, duration_min: 25 },
    { stage_name: 'Quality Check', instruction: 'Check dimensions and surface finish.', icon: '✅', min_temp_c: null, max_temp_c: null, duration_min: 10 },
  ],
};

const inventory = [
  { material_name: 'Gray Iron Scrap', quantity_tons: 15.5, min_threshold_tons: 5.0 },
  { material_name: 'Ductile Iron Scrap', quantity_tons: 8.2, min_threshold_tons: 3.0 },
  { material_name: 'Aluminum Ingots', quantity_tons: 4.1, min_threshold_tons: 2.0 },
  { material_name: 'Bronze Ingots', quantity_tons: 2.8, min_threshold_tons: 1.0 },
  { material_name: 'Foundry Sand', quantity_tons: 42.0, min_threshold_tons: 10.0 },
  { material_name: 'Magnesium Alloy', quantity_tons: 0.9, min_threshold_tons: 0.5 },
  { material_name: 'Nitrogen Gas (tons eq)', quantity_tons: 1.2, min_threshold_tons: 0.3 },
];

// Clear all data
db.set('products', []).set('process_stages', []).set('inventory', [])
  .set('work_sessions', []).set('stage_completions', []).set('workers', [])
  .set('_seq', { products: 0, process_stages: 0, inventory: 0, work_sessions: 0, stage_completions: 0, workers: 0 })
  .write();

// Seed workers
const workers = [
  { id: 'W-001', name: 'Raju Patil',  pin: '1111', shift: 'Morning' },
  { id: 'W-002', name: 'Suresh Mane', pin: '2222', shift: 'Morning' },
];
for (const w of workers) {
  db.get('workers').push({ ...w, created_at: new Date().toISOString() }).write();
}

for (const p of products) {
  const id = nextId('products');
  db.get('products').push({ id, ...p, created_at: new Date().toISOString() }).write();
  const stages = stageTemplates[p.metal_type];
  stages.forEach((s, i) => {
    const sid = nextId('process_stages');
    db.get('process_stages').push({ id: sid, product_id: id, stage_order: i + 1, ...s }).write();
  });
}

for (const inv of inventory) {
  const id = nextId('inventory');
  db.get('inventory').push({ id, ...inv, updated_at: new Date().toISOString() }).write();
}

console.log(`✅ Seeded ${products.length} products, ${inventory.length} inventory items, ${workers.length} workers.`);
