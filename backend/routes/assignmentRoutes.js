const router = require('express').Router();
const auth = require('../middleware/authMiddleware');
const role = require('../middleware/roleMiddleware');
const { createAssignment, getAssignments, submitAssignment, evaluateSubmission } = require('../controllers/assignmentController');

router.get('/', auth, getAssignments);
router.post('/', auth, role('trainer', 'admin'), createAssignment);
router.post('/submit/:id', auth, role('student'), submitAssignment);
router.put('/evaluate/:id', auth, role('trainer', 'admin'), evaluateSubmission);
module.exports = router;