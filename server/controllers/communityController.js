const MissingPerson = require('../models/MissingPerson');
const Volunteer = require('../models/Volunteer');

const getMissingPersons = async (_req, res, next) => {
  try {
    const items = await MissingPerson.find().sort({ createdAt: -1 });
    res.json({ success: true, count: items.length, data: items });
  } catch (err) {
    next(err);
  }
};

const reportMissingPerson = async (req, res, next) => {
  try {
    const item = await MissingPerson.create(req.body);
    res.status(201).json({ success: true, data: item });
  } catch (err) {
    next(err);
  }
};

const updateMissingStatus = async (req, res, next) => {
  try {
    const item = await MissingPerson.findByIdAndUpdate(
      req.params.id,
      { status: req.body.status },
      { new: true }
    );
    res.json({ success: true, data: item });
  } catch (err) {
    next(err);
  }
};

const getVolunteers = async (_req, res, next) => {
  try {
    const items = await Volunteer.find().sort({ createdAt: -1 });
    res.json({ success: true, count: items.length, data: items });
  } catch (err) {
    next(err);
  }
};

const registerVolunteer = async (req, res, next) => {
  try {
    const body = { ...req.body };
    if (typeof body.skills === 'string') {
      body.skills = body.skills.split(',').map((s) => s.trim()).filter(Boolean);
    }
    const item = await Volunteer.create(body);
    res.status(201).json({ success: true, data: item });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getMissingPersons,
  reportMissingPerson,
  updateMissingStatus,
  getVolunteers,
  registerVolunteer,
};
