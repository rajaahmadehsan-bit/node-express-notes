'use strict';

function createHealthController(store) {
  return {
    check(req, res) {
      res.json({
        status: 'ok',
        uptime: Math.round(process.uptime()),
        notes: store.count(),
        timestamp: new Date().toISOString(),
      });
    },
  };
}

module.exports = createHealthController;
