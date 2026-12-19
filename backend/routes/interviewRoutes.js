const router = require('express').Router();
const auth = require('../middleware/auth');
const controller = require('../controllers/crudController');
router.use(auth);
router.route('/').get(controller.listInterviews).post(controller.createInterview);
router.route('/:id').put(controller.updateInterview).delete(controller.deleteInterview);
module.exports = router;
