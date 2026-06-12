const mongoose = require('mongoose');

const submissionSchema = new mongoose.Schema({
  assignment: { type: mongoose.Schema.Types.ObjectId, ref: 'Assignment' },
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  content: String,
  marks: Number,
  feedback: String,
  status: { type: String, enum: ['submitted', 'evaluated'], default: 'submitted' }
}, { timestamps: true });

module.exports = mongoose.model('Submission', submissionSchema);