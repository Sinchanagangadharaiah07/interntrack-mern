const router = require('express').Router();
const auth = require('../middleware/auth');
const controller = require('../controllers/crudController');
router.use(auth);
router.route('/').get(controller.listFollowUps).post(controller.createFollowUp);
router.route('/:id').put(controller.updateFollowUp).delete(controller.deleteFollowUp);
module.exports = router;
