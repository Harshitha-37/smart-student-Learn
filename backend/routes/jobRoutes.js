const router = require('express').Router();
const auth = require('../middleware/authMiddleware');
const role = require('../middleware/roleMiddleware');
const { createJob, getAllJobs, applyJob, getMyApplications } = require('../controllers/jobController');

router.get('/', auth, getAllJobs);
router.post('/', auth, role('admin'), createJob);
router.post('/apply/:id', auth, role('student'), applyJob);
router.get('/my-applications', auth, role('student'), getMyApplications);
module.exports = router;