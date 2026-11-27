const express = require('express');
const defects = require('../controllers/defectController');

const router = express.Router();

// Fixed paths come before "/:id", otherwise "stats" would be read as an id.
router.get('/stats', defects.getStats);
router.get('/category/:category', defects.getByCategory);
router.get('/section/:sectionId', defects.getBySection);

router.route('/').get(defects.getAll).post(defects.create);
router.route('/:id').get(defects.getOne).put(defects.update).delete(defects.remove);
router.patch('/:id/status', defects.updateStatus);

module.exports = router;
