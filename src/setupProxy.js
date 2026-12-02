const express = require('express');
const submitLead = require('../api/submit-lead');

module.exports = function setupProxy(app) {
  app.all('/api/submit-lead', express.json({ limit: '8kb' }), submitLead);
};
