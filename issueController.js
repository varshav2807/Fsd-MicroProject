const Issue = require('../models/Issue');

exports.createIssue = async (req, res) => {
  try {
    const { title, description, category } = req.body;
    let imageUrl = '';
    if (req.file) {
      imageUrl = `/uploads/${req.file.filename}`;
    }

    const issue = await Issue.create({
      title,
      description,
      category,
      imageUrl,
      reportedBy: req.user._id
    });

    const populatedIssue = await issue.populate('reportedBy', 'name email');
    res.status(201).json(populatedIssue);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getIssues = async (req, res) => {
  try {
    let issues;
    if (req.user.role === 'admin') {
      issues = await Issue.find()
        .populate('reportedBy', 'name email')
        .populate('assignedTo', 'name email')
        .populate('comments.postedBy', 'name email')
        .sort('-createdAt');
    } else if (req.user.role === 'staff') {
      issues = await Issue.find({ assignedTo: req.user._id })
        .populate('reportedBy', 'name email')
        .populate('assignedTo', 'name email')
        .populate('comments.postedBy', 'name email')
        .sort('-createdAt');
    } else {
      issues = await Issue.find({ reportedBy: req.user._id })
        .populate('reportedBy', 'name email')
        .populate('assignedTo', 'name email')
        .populate('comments.postedBy', 'name email')
        .sort('-createdAt');
    }
    res.json(issues);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getIssueById = async (req, res) => {
  try {
    const issue = await Issue.findById(req.params.id)
      .populate('reportedBy', 'name email')
      .populate('assignedTo', 'name email')
      .populate('comments.postedBy', 'name email');

    if (!issue) return res.status(404).json({ message: 'Issue not found' });

    res.json(issue);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.updateIssue = async (req, res) => {
  try {
    const { status, priority, assignedTo } = req.body;
    const issue = await Issue.findById(req.params.id);

    if (!issue) return res.status(404).json({ message: 'Issue not found' });

    if (status) issue.status = status;
    if (priority && req.user.role === 'admin') issue.priority = priority;
    if (assignedTo && req.user.role === 'admin') issue.assignedTo = assignedTo;

    const updatedIssue = await issue.save();
    await updatedIssue.populate('reportedBy', 'name email');
    await updatedIssue.populate('assignedTo', 'name email');
    res.json(updatedIssue);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.deleteIssue = async (req, res) => {
  try {
    const issue = await Issue.findById(req.params.id);

    if (!issue) return res.status(404).json({ message: 'Issue not found' });

    // Only allow the reporter or admin to delete
    if (issue.reportedBy.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(401).json({ message: 'Not authorized to delete this issue' });
    }

    await Issue.findByIdAndDelete(req.params.id);
    res.json({ message: 'Issue deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.addComment = async (req, res) => {
  try {
    const { text } = req.body;
    const issue = await Issue.findById(req.params.id);

    if (!issue) return res.status(404).json({ message: 'Issue not found' });

    issue.comments.push({ text, postedBy: req.user._id });
    await issue.save();

    await issue.populate('comments.postedBy', 'name email');
    res.json(issue);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getIssuesByCategory = async (req, res) => {
  try {
    const { category } = req.params;
    const issues = await Issue.find({ category })
      .populate('reportedBy', 'name email')
      .populate('assignedTo', 'name email')
      .sort('-createdAt');

    res.json(issues);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
