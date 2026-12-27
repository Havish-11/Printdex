const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const bodyParser = require('body-parser');
const connectDb = require("./config/db");

dotenv.config();

const app = express();
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(
  cors({
    origin: [
      "http://localhost:5173",
      "http://localhost:5174",
      "http://127.0.0.1:5173",
      "http://127.0.0.1:5174",
    ],
    credentials: true,
  }),
);

const { auth } = require("./config/auth");
const { createUser } = require("./controller/usercreate");
const { loginUser } = require("./controller/userlogin");
const { createPrintShop } = require("./controller/printercreate");
const { loginPrintShop } = require("./controller/printerlogin");
const { createPrintJob } = require("./controller/jobcreate");
const { updateShopStatus } = require("./controller/statusupdate");
const { listPrintShops } = require("./controller/printerlist");
const { verifyUser } = require("./controller/userverify");
const { verifyPrintShop } = require("./controller/printerverify");
const { listUserJobs } = require("./controller/joblist");
const { listShopJobs } = require("./controller/printerjoblist");
const { initSocket } = require("./config/socket");
const { uploadMedia } = require("./controller/media");
const { createPaymentOrder, verifyPayment } = require("./controller/payment");
const { updateJobStatus } = require("./controller/jobstatus");

const PORT = process.env.PORT || 1500;

app.get("/", (req, res) => {
  res.send("Hello, World!");
});

app.post("/api/user/create", createUser);
app.post("/api/user/login", loginUser);
app.post("/api/printer/create", createPrintShop);
app.post("/api/printer/login", loginPrintShop);
app.post("/api/job/create", auth, createPrintJob);
app.post("/api/printer/status", auth, updateShopStatus);
app.get("/api/printer/list", listPrintShops);
app.get("/api/user/verify", auth, verifyUser);
app.get("/api/printer/verify", auth, verifyPrintShop);
app.get("/api/job/user", auth, listUserJobs);
app.get("/api/job/printer", auth, listShopJobs);

// Payment & Job Status persistence endpoints
app.post("/api/payment/create-order", auth, createPaymentOrder);
app.post("/api/payment/verify", auth, verifyPayment);
app.post("/api/job/status", auth, updateJobStatus);

app.post(
  "/api/upload",
  auth,
  require("./middleware/upload").single("file"),
  uploadMedia,
);

const server = app.listen(PORT, async () => {
  await connectDb();
  console.log(`Server Started::: ${PORT}`);
  try {
    const ShopStatus = require("./models/printershopstatus");
    await ShopStatus.updateMany({}, { status: "Inactive" });
    console.log("Initialized: Reset all printer shop statuses to Inactive on startup.");
  } catch (err) {
    console.error("Error resetting printer shop statuses on startup:", err);
  }
});

initSocket(server);

