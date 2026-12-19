const router = require('express').Router();
const auth = require('../middleware/auth');
const controller = require('../controllers/analyticsController');
router.use(auth);
router.get('/dashboard', controller.dashboard);
router.get('/monthly', controller.monthly);
router.get('/status', controller.status);
module.exports = router;
