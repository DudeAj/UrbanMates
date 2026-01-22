import dotenv from "dotenv";
dotenv.config();
import { createServer } from "node:http";
import { Server } from "socket.io";
import { connectDB } from "./connect.js";
import { Message, MessageStatus } from "./models/Message.js";
import BlockUser from "./models/BlockUser.js";
import Conversation from "./models/Conversation.js";
import process from "process";
import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET;

const dev = process.env.NODE_ENV !== "production";

const activeUsers = new Map();
const typingUsers = new Map();

const getUserSocket = (userId) => {
  return activeUsers.get(userId);
};

connectDB()
  .then(() => {
    console.log("✅ Database connected successfully");
  })
  .catch((error) => {
    console.error("❌ Failed to connect to the database:", error);
    process.exit(1);
  });

const server = createServer();
const io = new Server(server, {
  cors: {
    origin: process.env.NEXT_PUBLIC_CLIENT_URL || "http://localhost:3000",
    methods: ["GET", "POST"],
    credentials: true,
  },
  connectionStateRecovery: {
    maxDisconnectionDuration: 2 * 60 * 1000,
    skipMiddlewares: true,
  },
});

io.use((socket, next) => {
  const token = socket.handshake.auth.token;
  if (!token) {
    return next(new Error("Authentication error: No token provided"));
  }
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    if (!decoded.phoneNumber) {
      return { error: "Invalid token", status: 401 };
    }

    socket.user = decoded;
    next();
  } catch (err) {
    console.log("Token verification error:", err);
    return next(new Error("Authentication error: Invalid token"));
  }
});

// Handle new connections
io.on("connection", async (socket) => {
  console.log(`✅ New connection: ${socket.id}`);

  // Add user to active users
  socket.on("addUser", async (userId) => {
    if (!userId) return;

    // Handle existing connections
    if (activeUsers.has(userId)) {
      const oldSocketId = activeUsers.get(userId);
      io.to(oldSocketId).emit("forceDisconnect", "New login detected");
      io.sockets.sockets.get(oldSocketId)?.disconnect();
    }

    activeUsers.set(userId, socket.id);
    socket.join(`user_${userId}`);
    io.emit("onlineUsers", Array.from(activeUsers.keys()));

    // Mark messages as delivered when user comes online
    // try {
    //   await Message.updateMany(
    //     { receiver: userId, status: MessageStatus.SENT },
    //     {
    //       status: MessageStatus.DELIVERED,
    //       deliveredAt: new Date(),
    //     }
    //   );
    // } catch (error) {
    //   console.error("Error marking messages as delivered:", error);
    // }
  });

  // Handle private messages
  socket.on("sendMessage", async (messageData) => {
    try {
      // Step 1: Find or create a conversation
      const participantIds = [messageData.sender, messageData.receiver].sort();
      const isBlocked = await BlockUser.findOne({
        $or: [
          { blockerId: messageData.sender, blockedId: messageData.receiver },
          { blockerId: messageData.receiver, blockedId: messageData.sender },
        ],
      });
      if (isBlocked) {
        socket.emit("error", {
          message: "User Is Blocked",
          originalMessage: messageData,
        });
      }

      let conversation = await Conversation.findOne({
        participants: participantIds,
      });

      if (!conversation) {
        conversation = new Conversation({ participants: participantIds });
        await conversation.save();
      }

      // Step 2: Save the message with conversation reference
      const message = new Message({
        content: messageData.content,
        sender: messageData.sender,
        receiver: messageData.receiver,
        conversation: conversation._id,
        status: MessageStatus.SENT,
        ...(messageData.metadata && { metadata: messageData.metadata }),
      });

      const savedMessage = await message.save();

      // Step 3: Update latestMessage in conversation
      conversation.latestMessage = savedMessage._id;
      await conversation.save();

      // No population here; just return the IDs
      const messageToSend = {
        _id: savedMessage._id.toString(),
        content: savedMessage.content,
        sender: savedMessage.sender.toString(),
        receiver: savedMessage.receiver.toString(),
        conversation: savedMessage.conversation.toString(),
        status: savedMessage.status,
        metadata: savedMessage.metadata,
        createdAt: savedMessage.createdAt,
        updatedAt: savedMessage.updatedAt,
      };

      const receiverSocketId = getUserSocket(messageData.receiver);

      if (receiverSocketId) {
        messageToSend.status = MessageStatus.DELIVERED;
        await Message.findByIdAndUpdate(savedMessage._id, {
          status: MessageStatus.DELIVERED,
          deliveredAt: new Date(),
        });
        io.to(receiverSocketId).emit("receiveMessage", messageToSend);
      }

      socket.emit("messageSent", { ...messageToSend, isMine: true });
    } catch (error) {
      console.error("Error sending message:", error);
      socket.emit("error", {
        message: "Failed to send message",
        originalMessage: messageData,
      });
    }
  });

  // Handle read receipts
  socket.on("messageRead", async ({ messageId, sender }) => {
    try {
      const message = await Message.findByIdAndUpdate(
        messageId,
        {
          status: MessageStatus.READ,
        },
        { new: true }
      );

      if (message) {
        const senderSocketId = getUserSocket(sender);
        if (senderSocketId) {
          io.to(senderSocketId).emit("messageRead", {
            messageId: message._id,
            //@ts-ignore
            readAt: message?.readAt,
          });
        }
      }
    } catch (error) {
      console.error("Error marking message as read:", error);
    }
  });

  // Handle disconnection
  socket.on("disconnect", () => {
    for (const [userId, socketId] of activeUsers.entries()) {
      if (socketId === socket.id) {
        activeUsers.delete(userId);
        io.emit("onlineUsers", Array.from(activeUsers.keys()));
        break;
      }
    }
  });
});

const PORT = process.env.SOCKET_PORT;
server.listen(PORT, () => {
  console.log(`🚀 WebSocket server running on port ${PORT}`);
});
