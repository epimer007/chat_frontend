import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import path, { dirname } from "path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

dotenv.config();
const app = express();
app.use(cors());
app.use(express.json());
dotenv.config({ path: path.resolve(__dirname, "../.env") });

// 1️⃣ Connect to MongoDB
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("✅ Connected to MongoDB:", mongoose.connection.name))
  .catch(err => console.error("❌ MongoDB connection error:", err));

// 2️⃣ Schema
const messageSchema = new mongoose.Schema({
  waId: String,
  senderName: String,
  messageId: String,
  messageBody: String,
  direction: String,
  status: String,
  timestamp: Date
});
const ProcessedMessage = mongoose.model("processed_messages", messageSchema);

// 3️⃣ GET Conversations (Grouped by waId) - FIXED
app.get("/conversations", async (req, res) => {
  try {
    console.log("🔍 Fetching conversations...");
    
    const conversations = await ProcessedMessage.aggregate([
      { $sort: { timestamp: -1 } }, // Sort newest first
      {
        $group: {
          _id: "$waId",
          // Get the sender name from the first incoming message (from user)
          senderName: { 
            $first: {
              $cond: [
                { $eq: ["$direction", "incoming"] },
                "$senderName",
                null
              ]
            }
          },
          // If no incoming message found, get any sender name
          fallbackSenderName: { $first: "$senderName" },
          lastMessage: { $first: "$messageBody" },
          lastTimestamp: { $first: "$timestamp" },
          lastStatus: { $first: "$status" },
          messageCount: { $sum: 1 }
        }
      },
      {
        $addFields: {
          // Use senderName if available, otherwise use fallbackSenderName
          finalSenderName: {
            $cond: [
              { $ne: ["$senderName", null] },
              "$senderName",
              "$fallbackSenderName"
            ]
          }
        }
      },
      {
        $project: {
          _id: 1,
          senderName: "$finalSenderName",
          lastMessage: 1,
          lastTimestamp: 1,
          lastStatus: 1,
          messageCount: 1
        }
      },
      { $sort: { lastTimestamp: -1 } }
    ]);
    
    console.log("📋 Conversations found:", conversations.length);
    conversations.forEach(conv => {
      console.log(`📞 ${conv._id}: ${conv.senderName} (${conv.messageCount} messages)`);
    });
    
    res.json(conversations);
  } catch (err) {
    console.error("❌ Error fetching conversations:", err);
    res.status(500).json({ error: "Failed to fetch conversations" });
  }
});

// 4️⃣ GET Messages for a waId
app.get("/messages/:waId", async (req, res) => {
  try {
    const waIdParam = req.params.waId.trim();
    console.log(`🔍 Fetching messages for waId: ${waIdParam}`);
    
    const messages = await ProcessedMessage.find({
      waId: { $regex: `^${waIdParam}$`, $options: "i" }
    }).sort({ timestamp: 1 });
    
    console.log(`📨 Found ${messages.length} messages for ${waIdParam}`);
    
    res.json(messages);
  } catch (err) {
    console.error("❌ Error fetching messages:", err);
    res.status(500).json({ error: "Failed to fetch messages" });
  }
});

// 5️⃣ POST New Message (Storage Only)
app.post("/messages", async (req, res) => {
  try {
    const { waId, senderName, messageBody, direction } = req.body;
    console.log(`📤 Sending message to ${waId}: ${messageBody}`);
    
    const newMsg = await ProcessedMessage.create({
      waId,
      senderName,
      messageId: `local_${Date.now()}`,
      messageBody,
      direction,
      status: "sent",
      timestamp: new Date()
    });
    
    console.log("✅ Message sent successfully");
    res.status(201).json(newMsg);
  } catch (err) {
    console.error("❌ Error sending message:", err);
    res.status(500).json({ error: "Failed to send message" });
  }
});

// 6️⃣ Debug endpoint to check raw data
app.get("/debug/messages", async (req, res) => {
  try {
    const allMessages = await ProcessedMessage.find({}).sort({ timestamp: -1 }).limit(10);
    console.log("🐛 Debug - Recent messages:");
    allMessages.forEach(msg => {
      console.log(`${msg.waId} | ${msg.senderName} | ${msg.direction} | ${msg.messageBody?.substring(0, 50)}`);
    });
    res.json(allMessages);
  } catch (err) {
    res.status(500).json({ error: "Debug failed" });
  }
});

// 6️⃣ Start Server
const PORT = 3000;
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
