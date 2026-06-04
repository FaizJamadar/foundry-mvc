const { db, nextId } = require('../db/database');

const WorkSession = {
  create: (product_id, worker_id, worker_name) => {
    const id = nextId('work_sessions');
    db.get('work_sessions').push({
      id, product_id: parseInt(product_id), worker_id, worker_name,
      current_stage: 1, status: 'in_progress',
      last_heartbeat: new Date().toISOString(),
      started_at: new Date().toISOString(), completed_at: null
    }).write();
    return { lastInsertRowid: id };
  },

  heartbeat: (session_id) => {
    db.get('work_sessions').find({ id: parseInt(session_id) })
      .assign({ last_heartbeat: new Date().toISOString() }).write();
  },

  getInactive: (thresholdMinutes = 5) => {
    const cutoff = new Date(Date.now() - thresholdMinutes * 60 * 1000).toISOString();
    return db.get('work_sessions')
      .filter(s => s.status === 'in_progress' && s.last_heartbeat < cutoff)
      .value();
  },

  getById: (id) =>
    db.get('work_sessions').find({ id: parseInt(id) }).value(),

  getByWorker: (worker_id) =>
    db.get('work_sessions').filter({ worker_id }).orderBy('started_at', 'desc').value(),

  getAll: (limit = 50) =>
    db.get('work_sessions').orderBy('started_at', 'desc').take(limit).value(),

  completeStage: (session_id, stage_id) => {
    const scId = nextId('stage_completions');
    db.get('stage_completions').push({
      id: scId, session_id: parseInt(session_id),
      stage_id: parseInt(stage_id), completed_at: new Date().toISOString()
    }).write();
    db.get('work_sessions').find({ id: parseInt(session_id) })
      .update('current_stage', n => n + 1).write();
  },

  complete: (session_id, { finished_weight, scrap_weight } = {}) => {
    const fw = finished_weight ? parseFloat(finished_weight) : null;
    const sw = scrap_weight   ? parseFloat(scrap_weight)    : null;
    const yield_pct = (fw != null && sw != null && (fw + sw) > 0)
      ? parseFloat(((fw / (fw + sw)) * 100).toFixed(2))
      : null;
    db.get('work_sessions').find({ id: parseInt(session_id) })
      .assign({
        status: 'completed',
        completed_at: new Date().toISOString(),
        finished_weight: fw,
        scrap_weight: sw,
        yield_pct
      }).write();
  },

  getCompletedStages: (session_id) =>
    db.get('stage_completions').filter({ session_id: parseInt(session_id) }).map('stage_id').value(),
};

module.exports = WorkSession;
