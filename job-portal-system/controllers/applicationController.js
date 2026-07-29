const Application = require("../models/Application");
const Job = require("../models/Job");

// @desc    Apply for a job
// @route   POST /api/applications
// @access  Public
const applyForJob = async (req, res, next) => {
  try {
    const { jobId, applicantName, applicantEmail, resumeLink, coverLetter } = req.body;

    if (!jobId || !applicantName || !applicantEmail) {
      return res.status(400).json({
        success: false,
        message: "jobId, applicantName, and applicantEmail are required",
      });
    }

    const job = await Job.findById(jobId);
    if (!job || !job.isActive) {
      return res.status(404).json({ success: false, message: "Job not found or no longer active" });
    }

    const application = await Application.create({
      job: jobId,
      applicantName,
      applicantEmail,
      resumeLink,
      coverLetter,
    });

    res.status(201).json({ success: true, data: application });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all applications (optionally filter by job or applicant email)
// @route   GET /api/applications
// @access  Public
const getAllApplications = async (req, res, next) => {
  try {
    const { jobId, email } = req.query;
    const filter = {};
    if (jobId) filter.job = jobId;
    if (email) filter.applicantEmail = email.toLowerCase();

    const applications = await Application.find(filter)
      .populate("job", "title company location jobType")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: applications.length,
      data: applications,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get a single application by ID
// @route   GET /api/applications/:id
// @access  Public
const getApplicationById = async (req, res, next) => {
  try {
    const application = await Application.findById(req.params.id).populate(
      "job",
      "title company location jobType"
    );
    if (!application) {
      return res.status(404).json({ success: false, message: "Application not found" });
    }
    res.status(200).json({ success: true, data: application });
  } catch (error) {
    next(error);
  }
};

// @desc    Update application status (e.g. Shortlisted, Rejected, Hired)
// @route   PUT /api/applications/:id
// @access  Public (restrict to admin/recruiter in production)
const updateApplicationStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const application = await Application.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true }
    );
    if (!application) {
      return res.status(404).json({ success: false, message: "Application not found" });
    }
    res.status(200).json({ success: true, data: application });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete/withdraw a previously submitted application
// @route   DELETE /api/applications/:id
// @access  Public
const deleteApplication = async (req, res, next) => {
  try {
    const application = await Application.findByIdAndDelete(req.params.id);
    if (!application) {
      return res.status(404).json({ success: false, message: "Application not found" });
    }
    res.status(200).json({ success: true, message: "Application withdrawn successfully" });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  applyForJob,
  getAllApplications,
  getApplicationById,
  updateApplicationStatus,
  deleteApplication,
};
