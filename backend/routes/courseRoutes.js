const router = require('express').Router();
const auth = require('../middleware/authMiddleware');
const role = require('../middleware/roleMiddleware');
const { createCourse, getAllCourses, enrollCourse, getMyEnrollments } = require('../controllers/courseController');

router.get('/', auth, getAllCourses);
router.post('/', auth, role('trainer', 'admin'), createCourse);
router.post('/enroll/:id', auth, role('student'), enrollCourse);
router.get('/my-enrollments', auth, role('student'), getMyEnrollments);
module.exports = router;