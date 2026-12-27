const PrintJob = require("../models/printdetails");
const { getIO } = require("../config/socket");

const createPrintJob = async (req, res) => {
  const { printershopid, urlofprinddocument, printcopies, printpagenos, printpapersize, printcolor } = req.body;
  const userid = req.userId; 

  if (!printershopid || !urlofprinddocument || !printcopies || !printpagenos || !printpapersize || !printcolor) {
    res.json({ mess: "please fill all the print details" });
    return;
  }

  try {
    const job = await PrintJob.create({
      printershopid,
      userid,
      urlofprinddocument,
      printcopies,
      printpagenos,
      printpapersize,
      printcolor,
      printstatus: "Pending", 
    });

    console.log("print job created");

    try {
      const io = getIO();
      io.to(`printer_${printershopid}`).emit("new_print_job", job);
      console.log(`Real-time print job emitted to room printer_${printershopid}`);
    } catch (socketError) {
      console.error("Failed to emit socket event:", socketError.message);
    }

    res.json(job);
  } catch (error) {
    if (error.name === "ValidationError" || error.name === "CastError") {
      return res.status(400).json({ mess: error.message });
    }
    console.error("Error creating print job:", error);
    res.status(500).json({ mess: "internal server error" });
  }
};

module.exports = { createPrintJob };