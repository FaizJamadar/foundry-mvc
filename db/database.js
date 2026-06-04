const low = require('lowdb');
const FileSync = require('lowdb/adapters/FileSync');
const path = require('path');

const adapter = new FileSync(path.join(__dirname, 'foundry.db.json'));
const db = low(adapter);

db.defaults({
  products: [],
  process_stages: [],
  inventory: [],
  work_sessions: [],
  stage_completions: [],
  workers: [],
  alerts: [],
  _seq: { products: 0, process_stages: 0, inventory: 0, work_sessions: 0, stage_completions: 0, workers: 0, alerts: 0 }
}).write();

// Auto-increment helper
function nextId(table) {
  const seq = db.get(`_seq.${table}`).value() + 1;
  db.set(`_seq.${table}`, seq).write();
  return seq;
}

module.exports = { db, nextId };
