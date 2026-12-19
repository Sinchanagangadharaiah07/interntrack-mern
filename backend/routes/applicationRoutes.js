const router = require('express').Router();
const auth = require('../middleware/auth');
const controller = require('../controllers/applicationController');
router.use(auth);
router.route('/').get(controller.list).post(controller.create);
router.get('/export', controller.exportCsv);
router.route('/:id').get(controller.getOne).put(controller.update).delete(controller.remove);
module.exports = router;
