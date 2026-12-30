const mongoose = require("mongoose");

const printdetailsSchema = new mongoose.Schema(
  {
    printershopid: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Printershopreg",
      required: true,
    },
    userid: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Userreg",
      required: true,
    },
    urlofprinddocument: {
      type: String,
      required: true,
    },
    printcopies: {
      type: Number,
      required: true,
    },
    pagecount: {
      type: Number,
    },
    printpagenos: {
      type: String,
      required: true,
    },
    printpapersize: {
      type: String,
      required: true,
      enum: ["A4", "A3", "A2", "A1", "A0"],
    },
    printcolor: {
      type: String,
      required: true,
      enum: ["Black and White", "Colour"],
    },
    duplex: {
      type: Boolean,
      required: true,
      default: false,
    },
    printstatus: {
      type: String,
      required: true,
      enum: ["Pending", "In Progress", "Completed", "Collected", "Cancelled"],
    },
    amount: {
      type: Number,
      required: true,
      default: 0,
    },
  },

  {
    timestamps: true,
  },
);

const PrintJob = mongoose.model("Printdetails", printdetailsSchema);

module.exports = PrintJob;