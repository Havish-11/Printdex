const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const generateToken = require("../config/gen");
const User = require("../models/user");
const createUser = async (req, res) => {
  const { fullname, email, mobile, college, password } = req.body;
  if (!fullname || !email || !mobile || !college || !password) {
    res.json({ mess: "please fill the field" });
    return;
  }
  const existingEmail = await User.findOne({ email });
  const existingMobile = await User.findOne({ mobile });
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

  const userf = await User.create({
    fullname,
    email,
    mobile,
    college,
    password: hashpass,
  });

  const token = await generateToken(userf._id, "user");

  res.cookie("token", token, {
    httpOnly: true,
    maxAge: 7 * 24 * 60 * 60 * 1000,
    sameSite: "Lax",
    secure: false,
  });
  console.log("usercreated");
  res.json(userf);
};

module.exports = { createUser };