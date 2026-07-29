const express = require("express");
const router = express.Router();
const {
  createJob,
  getAllJobs,
  getJobById,
  searchJobs,
  updateJob,
  deleteJob,
} = require("../controllers/jobController");

// NOTE: /search must be declared before /:id so "search" isn't parsed as an ID
router.get("/search", searchJobs);

router.route("/").post(createJob).get(getAllJobs);

router.route("/:id").get(getJobById).put(updateJob).delete(deleteJob);

module.exports = router;
