const PrintJob = require("../models/printdetails");

const listUserJobs = async (req, res) => {
  try {
    const userid = req.userId;
    const jobs = await PrintJob.find({ userid })
      .populate("printershopid")
      .sort({ createdAt: -1 });
    res.json(jobs);
  } catch (error) {
    console.error("Error fetching jobs:", error);
    res.status(500).json({ mess: "internal server error" });
  }
};

module.exports = { listUserJobs };
