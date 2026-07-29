const express = require("express");
const router = express.Router();
const {
  applyForJob,
  getAllApplications,
  getApplicationById,
  updateApplicationStatus,
  deleteApplication,
} = require("../controllers/applicationController");

router.route("/").post(applyForJob).get(getAllApplications);

router
  .route("/:id")
  .get(getApplicationById)
  .put(updateApplicationStatus)
  .delete(deleteApplication);

module.exports = router;
