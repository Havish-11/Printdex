const { Server } = require("socket.io");
const jwt = require("jsonwebtoken");

const ShopStatus = require("../models/printershopstatus");

let io;

const initSocket = (server) => {
  io = new Server(server, {
    cors: {
      origin: [
        "http://localhost:5173",
        "http://localhost:5174",
        "http://127.0.0.1:5173",
        "http://127.0.0.1:5174",
      ],
      credentials: true,
    },
  });

  // Only logged-in accounts may connect. The identity comes from the
  // login cookie, never from anything the client sends.
  io.use((socket, next) => {
    const cookie = socket.handshake.headers.cookie || "";
    const token = cookie.match(/(?:^|;\s*)token=([^;]+)/)?.[1];
    try {
      const { id, role } = jwt.verify(token, process.env.SECRET_KEY);
      if (!role) throw new Error("no role");
      socket.userId = id;
      socket.role = role;
      next();
    } catch {
      next(new Error("not authenticated"));
    }
  });

  io.on("connection", (socket) => {
    console.log("Socket connected:", socket.id);

    socket.on("join_printer_room", async () => {
      if (socket.role !== "printer") return;
      const printershopid = socket.userId;
      socket.printershopid = printershopid;
      socket.join(`printer_${printershopid}`);
      console.log(`Socket joined printer room: printer_${printershopid}`);

      try {
        await ShopStatus.findOneAndUpdate(
          { printershopid },
          { status: "Active" },
          { upsert: true, new: true }
        );
        console.log(`Printer shop status set to Active for: ${printershopid}`);
         
        // Broadcast the real-time status change to all user dashboards
        io.emit("printer_status_changed", {
          printershopid,
          status: "Active"
        });
      } catch (error) {
        console.error("Error setting printer shop status to Active:", error);
      }
    });

    socket.on("join_user_room", () => {
      if (socket.role !== "user") return;
      const userid = socket.userId;
      socket.join(`user_${userid}`);
      console.log(`Socket ${socket.id} joined user room: user_${userid}`);
    });

    socket.on("disconnect", async () => {
      console.log("Socket disconnected:", socket.id);
      if (socket.printershopid) {
        try {
          await ShopStatus.findOneAndUpdate(
            { printershopid: socket.printershopid },
            { status: "Inactive" },
            { new: true }
          );
          console.log(`Printer shop status set to Inactive for: ${socket.printershopid}`);

          // Broadcast the real-time status change to all user dashboards
          io.emit("printer_status_changed", {
            printershopid: socket.printershopid,
            status: "Inactive"
          });
        } catch (error) {
          console.error("Error setting printer shop status to Inactive:", error);
        }
      }
    });
  });

  return io;
};

const getIO = () => {
  if (!io) {
    throw new Error("Socket.io is not initialized!");
  }
  return io;
};

module.exports = { initSocket, getIO };