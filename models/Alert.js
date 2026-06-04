const { db, nextId } = require('../db/database');

const Alert = {
  create: ({ type, session_id, worker_id, worker_name, product_id, message }) => {
    const id = nextId('alerts');
    db.get('alerts').push({
      id, type, session_id, worker_id, worker_name, product_id,
      message, resolved: false,
      created_at: new Date().toISOString()
    }).write();
    return id;
  },

  getAll: () =>
    db.get('alerts').orderBy('created_at', 'desc').value(),

  getUnresolved: () =>
    db.get('alerts').filter({ resolved: false }).orderBy('created_at', 'desc').value(),

  resolve: (id) =>
    db.get('alerts').find({ id: parseInt(id) })
      .assign({ resolved: true, resolved_at: new Date().toISOString() }).write(),
};

module.exports = Alert;
