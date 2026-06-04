const { db } = require('../db/database');

const Worker = {
  getAll: () => db.get('workers').value(),
  findByPin: (pin) => db.get('workers').find({ pin }).value(),
  findById: (id) => db.get('workers').find({ id }).value(),
};

module.exports = Worker;
