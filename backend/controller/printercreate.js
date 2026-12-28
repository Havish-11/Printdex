const bcrypt = require("bcryptjs");
const generateToken = require("../config/gen");
const PrintShop = require("../models/printershopereg");

const createPrintShop = async (req, res) => {
  const { fullname, shopname, email, mobile, college, services, pagesizes, password } = req.body;
  
  if (!fullname || !shopname || !email || !mobile || !college || !services || !pagesizes || !password) {
    res.json({ mess: "please fill the field" });
    return;
  }

  try {
    const existingEmail = await PrintShop.findOne({ email });
    const existingMobile = await PrintShop.findOne({ mobile });

    if (existingEmail) {
      res.json({ mess: "email already exists" });
      console.log("email already exists");
      return;
    }
    if (existingMobile) {
      res.json({ mess: "mobile number already exists" });
      console.log("mobile number already exists");
      return;
    }

    const hashpass = await bcrypt.hash(password, 10);

    const newShop = await PrintShop.create({
      fullname,
      shopname,
      email,
      mobile,
      college,
      services,
      pagesizes,
      password: hashpass,
    });

    const token = await generateToken(newShop._id, "printer");

    res.cookie("token", token, {
      httpOnly: true,
      maxAge: 7 * 24 * 60 * 60 * 1000,
      sameSite: "Lax",
      secure: false,
    });
    
    console.log("printercreated");
    res.json(newShop);
  } catch (error) {
    if (error.name === "ValidationError" || error.name === "CastError") {
      return res.status(400).json({ mess: error.message });
    }
    console.error("Error creating printer:", error);
    res.status(500).json({ mess: "internal server error" });
  }
};

module.exports = { createPrintShop };