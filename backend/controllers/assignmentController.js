const Assignment = require('../models/Assignment');
const Submission = require('../models/Submission');

exports.createAssignment = async (req, res) => {
  try {
    const assignment = new Assignment({ ...req.body, trainer: req.user.id });
    await assignment.save();
    res.status(201).json(assignment);
  } catch (err) { res.status(500).json({ msg: 'Server error' }); }
};

exports.getAssignments = async (req, res) => {
  try {
    const assignments = await Assignment.find().populate('course', 'title');
    res.json(assignments);
  } catch (err) { res.status(500).json({ msg: 'Server error' }); }
};

exports.submitAssignment = async (req, res) => {
  try {
    const { content } = req.body;
    const submission = new Submission({ assignment: req.params.id, student: req.user.id, content });
    await submission.save();
    res.status(201).json(submission);
  } catch (err) { res.status(500).json({ msg: 'Server error' }); }
};

exports.evaluateSubmission = async (req, res) => {
  try {
    const { marks, feedback } = req.body;
    const submission = await Submission.findByIdAndUpdate(
      req.params.id,
      { marks, feedback, status: 'evaluated' },
      { new: true }
    );
    res.json(submission);
  } catch (err) { res.status(500).json({ msg: 'Server error' }); }
};