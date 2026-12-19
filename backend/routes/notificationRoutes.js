const router = require('express').Router();
const auth = require('../middleware/auth');
const controller = require('../controllers/crudController');
router.use(auth);
router.get('/', controller.listNotifications);
router.put('/:id/read', controller.readNotification);
router.delete('/:id', controller.deleteNotification);
module.exports = router;
