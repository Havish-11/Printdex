const bcrypt = require("bcryptjs");
const generateToken = require("../config/gen");
const PrintShop = require("../models/printershopereg");

const loginPrintShop = async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    res.json({ mess: "pleas fill the field" });
    return;
  }

  try {
    const printer = await PrintShop.findOne({ email });
    if (!printer) {
      res.json({ mess: "printer shop not found" });
      return;
    }

    const isMatch = await bcrypt.compare(password, printer.password);
    if (!isMatch) {
      res.json({ mess: "invalid credentials" });
      return;
    }

    const token = await generateToken(printer._id, "printer");

    res.cookie("token", token, {
      httpOnly: true,
      maxAge: 7 * 24 * 60 * 60 * 1000,
      sameSite: "Lax",
      secure: false,
    });

    console.log("printer logged in");
    res.json(printer);
  } catch (error) {
    console.error("Error during printer login:", error);
    res.status(500).json({ mess: "internal server error" });
  }
};

module.exports = { loginPrintShop };