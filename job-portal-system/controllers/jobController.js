const Job = require("../models/Job");

// @desc    Create a new job posting
// @route   POST /api/jobs
// @access  Public (in a real app, restrict to admin/recruiter)
const createJob = async (req, res, next) => {
  try {
    const job = await Job.create(req.body);
    res.status(201).json({ success: true, data: job });
  } catch (error) {
    next(error);
  }
};

// @desc    List all available jobs (with pagination + optional filters)
// @route   GET /api/jobs
// @access  Public
const getAllJobs = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, jobType, category, location } = req.query;

    const filter = { isActive: true };
    if (jobType) filter.jobType = jobType;
    if (category) filter.category = new RegExp(category, "i");
    if (location) filter.location = new RegExp(location, "i");

    const jobs = await Job.find(filter)
      .sort({ createdAt: -1 })
      .limit(Number(limit))
      .skip((Number(page) - 1) * Number(limit));

    const total = await Job.countDocuments(filter);

    res.status(200).json({
      success: true,
      count: jobs.length,
      total,
      page: Number(page),
      totalPages: Math.ceil(total / Number(limit)),
      data: jobs,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get a single job by ID
// @route   GET /api/jobs/:id
// @access  Public
const getJobById = async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) {
      return res.status(404).json({ success: false, message: "Job not found" });
    }
    res.status(200).json({ success: true, data: job });
  } catch (error) {
    next(error);
  }
};

// @desc    Search jobs by keyword (title, company, location, description, category)
// @route   GET /api/jobs/search?q=keyword
// @access  Public
const searchJobs = async (req, res, next) => {
  try {
    const { q } = req.query;

    if (!q || q.trim() === "") {
      return res.status(400).json({
        success: false,
        message: "Please provide a search keyword using ?q=",
      });
    }

    // Text search first; falls back to regex search for partial matches
    let jobs = await Job.find(
      { $text: { $search: q }, isActive: true },
      { score: { $meta: "textScore" } }
    ).sort({ score: { $meta: "textScore" } });

    if (jobs.length === 0) {
      const regex = new RegExp(q, "i");
      jobs = await Job.find({
        isActive: true,
        $or: [
          { title: regex },
          { company: regex },
          { location: regex },
          { description: regex },
          { category: regex },
        ],
      });
    }

    res.status(200).json({ success: true, count: jobs.length, data: jobs });
  } catch (error) {
    next(error);
  }
};

// @desc    Update a job posting
// @route   PUT /api/jobs/:id
// @access  Public (restrict to admin/recruiter in production)
const updateJob = async (req, res, next) => {
  try {
    const job = await Job.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!job) {
      return res.status(404).json({ success: false, message: "Job not found" });
    }
    res.status(200).json({ success: true, data: job });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a job posting
// @route   DELETE /api/jobs/:id
// @access  Public (restrict to admin/recruiter in production)
const deleteJob = async (req, res, next) => {
  try {
    const job = await Job.findByIdAndDelete(req.params.id);
    if (!job) {
      return res.status(404).json({ success: false, message: "Job not found" });
    }
    res.status(200).json({ success: true, message: "Job deleted successfully" });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createJob,
  getAllJobs,
  getJobById,
  searchJobs,
  updateJob,
  deleteJob,
};
