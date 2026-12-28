const PrintJob = require("../models/printdetails");
const { getIO } = require("../config/socket");

const updateJobStatus = async (req, res) => {
  const { jobId, status } = req.body;

  if (!jobId || !status) {
    return res.status(400).json({ message: "Job ID and Status are required" });
  }

  // Map frontend status to database status enums
  let dbStatus = status;
  if (status === "Printing" || status === "Queued" || status === "In Progress" || status === "printing") {
    dbStatus = "In Progress";
  } else if (status === "Ready for Collection" || status === "Completed" || status === "ready") {
    dbStatus = "Completed";
  } else if (status === "Collected" || status === "collected") {
    dbStatus = "Collected";
  } else if (status === "Cancelled" || status === "cancelled") {
    dbStatus = "Cancelled";
  }

  // A shop can update only its own jobs. A student can only mark
  // their own finished job as collected.
  const filter = { _id: jobId };
  if (req.role === "printer") {
    filter.printershopid = req.userId;
  } else {
    if (dbStatus !== "Collected") {
      return res.status(403).json({ message: "You can only mark a job as collected" });
    }
    filter.userid = req.userId;
    filter.printstatus = "Completed";
  }

  try {
    const job = await PrintJob.findOneAndUpdate(
      filter,
      { printstatus: dbStatus },
      { new: true, runValidators: true }
    );

    if (!job) {
      return res.status(404).json({ message: "Print job not found" });
    }

    console.log(`Job ${jobId} status updated to ${dbStatus}`);

    // Emit real-time status update to the specific user's socket room
    try {
      const io = getIO();
      io.to(`user_${job.userid.toString()}`).emit("job_status_changed", {
        jobId: job._id.toString(),
        status: dbStatus
      });
      console.log(`Real-time job status emitted to user_${job.userid.toString()} for: ${jobId} -> ${dbStatus}`);
    } catch (socketError) {
      console.error("Failed to broadcast job status change socket event:", socketError.message);
    }

    res.json(job);
  } catch (error) {
    if (error.name === "ValidationError" || error.name === "CastError") {
      return res.status(400).json({ message: error.message });
    }
    console.error("Error updating job status:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

module.exports = { updateJobStatus };