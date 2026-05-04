const User = require('../models/User');
const Issue = require('../models/Issue');

exports.getAnalytics = async (req, res) => {
  try {
    const totalIssues = await Issue.countDocuments();
    const pendingIssues = await Issue.countDocuments({ status: 'Pending' });
    const inProgressIssues = await Issue.countDocuments({ status: 'In Progress' });
    const resolvedIssues = await Issue.countDocuments({ status: 'Resolved' });
    
    const categoryStats = await Issue.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } }
    ]);

    const priorityStats = await Issue.aggregate([
      { $group: { _id: '$priority', count: { $sum: 1 } } }
    ]);

    const resolutionTime = await Issue.aggregate([
      { $match: { status: 'Resolved' } },
      {
        $group: {
          _id: null,
          avgTime: {
            $avg: { $subtract: ['$updatedAt', '$createdAt'] }
          }
        }
      }
    ]);

    res.json({
      summary: {
        total: totalIssues,
        pending: pendingIssues,
        inProgress: inProgressIssues,
        resolved: resolvedIssues,
        resolutionRate: totalIssues > 0 ? ((resolvedIssues / totalIssues) * 100).toFixed(2) : 0
      },
      categoryStats,
      priorityStats,
      avgResolutionTime: resolutionTime[0]?.avgTime || 0
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getStaff = async (req, res) => {
  try {
    const staffMembers = await User.find({ role: 'staff' }).select('-password');
    res.json(staffMembers);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.createStaff = async (req, res) => {
  try {
    const { name, email, password } = req.body;
    
    const staffExists = await User.findOne({ email });
    if (staffExists) return res.status(400).json({ message: 'Staff member already exists' });

    const bcrypt = require('bcrypt');
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const staff = await User.create({
      name,
      email,
      password: hashedPassword,
      role: 'staff'
    });

    res.status(201).json({
      _id: staff._id,
      name: staff.name,
      email: staff.email,
      role: staff.role
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.deleteStaff = async (req, res) => {
  try {
    const staff = await User.findByIdAndDelete(req.params.id);
    if (!staff) return res.status(404).json({ message: 'Staff member not found' });
    
    res.json({ message: 'Staff member deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.assignIssue = async (req, res) => {
  try {
    const { issueId, staffId, priority } = req.body;

    const issue = await Issue.findById(issueId);
    if (!issue) return res.status(404).json({ message: 'Issue not found' });

    issue.assignedTo = staffId;
    if (priority) issue.priority = priority;
    issue.status = 'In Progress';

    const updatedIssue = await issue.save();
    await updatedIssue.populate('assignedTo', 'name email');
    await updatedIssue.populate('reportedBy', 'name email');

    res.json(updatedIssue);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getStaffWorkload = async (req, res) => {
  try {
    const staffWorkload = await User.aggregate([
      { $match: { role: 'staff' } },
      {
        $lookup: {
          from: 'issues',
          localField: '_id',
          foreignField: 'assignedTo',
          as: 'issues'
        }
      },
      {
        $project: {
          name: 1,
          email: 1,
          totalIssues: { $size: '$issues' },
          completedIssues: {
            $size: {
              $filter: {
                input: '$issues',
                as: 'issue',
                cond: { $eq: ['$$issue.status', 'Resolved'] }
              }
            }
          },
          pendingIssues: {
            $size: {
              $filter: {
                input: '$issues',
                as: 'issue',
                cond: { $eq: ['$$issue.status', 'Pending'] }
              }
            }
          },
          inProgressIssues: {
            $size: {
              $filter: {
                input: '$issues',
                as: 'issue',
                cond: { $eq: ['$$issue.status', 'In Progress'] }
              }
            }
          }
        }
      }
    ]);

    res.json(staffWorkload);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
