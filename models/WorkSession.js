const { db, nextId } = require('../db/database');

const WorkSession = {
  create: (product_id, worker_id) => {
    const id = nextId('work_sessions');
    db.get('work_sessions').push({
      id, product_id: parseInt(product_id), worker_id,
      current_stage: 1, status: 'in_progress',
      started_at: new Date().toISOString(), completed_at: null
    }).write();
    return { lastInsertRowid: id };
  },

  getById: (id) =>
    db.get('work_sessions').find({ id: parseInt(id) }).value(),

  completeStage: (session_id, stage_id) => {
    const scId = nextId('stage_completions');
    db.get('stage_completions').push({
      id: scId, session_id: parseInt(session_id),
      stage_id: parseInt(stage_id), completed_at: new Date().toISOString()
    }).write();
    db.get('work_sessions').find({ id: parseInt(session_id) })
      .update('current_stage', n => n + 1).write();
  },

  complete: (session_id) => {
    db.get('work_sessions').find({ id: parseInt(session_id) })
      .assign({ status: 'completed', completed_at: new Date().toISOString() }).write();
  },

  getCompletedStages: (session_id) =>
    db.get('stage_completions').filter({ session_id: parseInt(session_id) }).map('stage_id').value(),
};

module.exports = WorkSession;
