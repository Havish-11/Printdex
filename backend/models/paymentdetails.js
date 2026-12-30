const mongoose = require("mongoose");

const paymentDetailsSchema = new mongoose.Schema(
    {
        printerjobid: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Printdetails",
            // Made optional because it is only populated after successful payment verification
        },
        userid: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Userreg",
            required: true,
        },
        amount: {
            type: Number,
            required: true,
        },
        currency: {
            type: String,
            required: true,
            default: "INR"
        },
        receipt: {
            type: String,
            required: true,
        },
        status: {
            type: String,
            required: true,
            enum: ["Created", "Paid", "Failed"],
            default: "Created",
        },
        razorpay_order_id: {
            type: String,
            required: true,
        },
        razorpay_payment_id: {
            type: String,
        },
        razorpay_signature: {
            type: String,
        },
        // Store print specifications to be saved in PrintJob after successful payment
        printSpecs: {
            printershopid: {
                type: mongoose.Schema.Types.ObjectId,
                ref: "Printershopreg",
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
            }
        }
    },
    {
        timestamps: true,
    },
);

const Payment = mongoose.model(
    "Paymentdetails",
    paymentDetailsSchema,
);

module.exports = Payment;