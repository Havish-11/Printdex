const PrintShop = require("../models/printershopereg");

const ShopStatus = require("../models/printershopstatus");

const listPrintShops = async (req, res) => {
  try {
    const printers = await PrintShop.find({});
    const statuses = await ShopStatus.find({});

    const shopsWithStatus = printers.map(p => {
      const shopStatus = statuses.find(s => s.printershopid.toString() === p._id.toString());
      return {
        ...p.toObject(),
        statusDetails: shopStatus ? {
          status: shopStatus.status,
          isavailableforbw: shopStatus.isavailableforbw,
          isavailableforcolor: shopStatus.isavailableforcolor
        } : {
          status: "Inactive",
          isavailableforbw: false,
          isavailableforcolor: false
        }
      };
    });

    res.json(shopsWithStatus);
  } catch (error) {
    console.error("Error listing printers:", error);
    res.status(500).json({ mess: "internal server error" });
  }
};

module.exports = { listPrintShops };
