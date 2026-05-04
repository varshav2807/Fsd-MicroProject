const express = require('express');
const router = express.Router();
const { createIssue, getIssues, getIssueById, updateIssue, deleteIssue, addComment, getIssuesByCategory } = require('../controllers/issueController');
const { protect } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

router.route('/')
  .post(protect, upload.single('image'), createIssue)
  .get(protect, getIssues);

router.route('/:id')
  .get(protect, getIssueById)
  .put(protect, updateIssue)
  .delete(protect, deleteIssue);

router.route('/:id/comment')
  .post(protect, addComment);

router.route('/category/:category')
  .get(protect, getIssuesByCategory);

module.exports = router;
