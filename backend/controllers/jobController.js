const Job = require('../models/Job');
const Application = require('../models/Application');

exports.createJob = async (req, res) => {
  try {
    const job = new Job({ ...req.body, postedBy: req.user.id });
    await job.save();
    res.status(201).json(job);
  } catch (err) { res.status(500).json({ msg: 'Server error' }); }
};

exports.getAllJobs = async (req, res) => {
  try {
    const jobs = await Job.find({ isActive: true });
    res.json(jobs);
  } catch (err) { res.status(500).json({ msg: 'Server error' }); }
};

exports.applyJob = async (req, res) => {
  try {
    const existing = await Application.findOne({ job: req.params.id, student: req.user.id });
    if (existing) return res.status(400).json({ msg: 'Already applied' });
    const application = new Application({ job: req.params.id, student: req.user.id });
    await application.save();
    res.status(201).json(application);
  } catch (err) { res.status(500).json({ msg: 'Server error' }); }
};

exports.getMyApplications = async (req, res) => {
  try {
    const apps = await Application.find({ student: req.user.id }).populate('job');
    res.json(apps);
  } catch (err) { res.status(500).json({ msg: 'Server error' }); }
};