const mongoose = require('mongoose');

const applicationSchema = new mongoose.Schema({
  job: { type: mongoose.Schema.Types.ObjectId, ref: 'Job' },
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  status: { type: String, enum: ['applied', 'shortlisted', 'rejected'], default: 'applied' },
  resume: String
}, { timestamps: true });

module.exports = mongoose.model('Application', applicationSchema);