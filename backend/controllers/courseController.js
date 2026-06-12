const Course = require('../models/Course');
const Enrollment = require('../models/Enrollment');

exports.createCourse = async (req, res) => {
  try {
    const course = new Course({ ...req.body, trainer: req.user.id });
    await course.save();
    res.status(201).json(course);
  } catch (err) { res.status(500).json({ msg: 'Server error' }); }
};

exports.getAllCourses = async (req, res) => {
  try {
    const courses = await Course.find().populate('trainer', 'name email');
    res.json(courses);
  } catch (err) { res.status(500).json({ msg: 'Server error' }); }
};

exports.enrollCourse = async (req, res) => {
  try {
    const existing = await Enrollment.findOne({ student: req.user.id, course: req.params.id });
    if (existing) return res.status(400).json({ msg: 'Already enrolled' });
    const enrollment = new Enrollment({ student: req.user.id, course: req.params.id });
    await enrollment.save();
    res.json(enrollment);
  } catch (err) { res.status(500).json({ msg: 'Server error' }); }
};

exports.getMyEnrollments = async (req, res) => {
  try {
    const enrollments = await Enrollment.find({ student: req.user.id }).populate('course');
    res.json(enrollments);
  } catch (err) { res.status(500).json({ msg: 'Server error' }); }
};