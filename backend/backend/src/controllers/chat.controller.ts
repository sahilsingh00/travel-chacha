import { Response } from "express";
import mongoose from "mongoose";
import { Message } from "../models/Message.js";
import { Buddy } from "../models/Buddy.js";
import { ConnectRequest } from "../models/ConnectRequest.js";
import { AuthedRequest } from "../middleware/auth.js";

const AUTO_REPLIES = [
  "Hey there! I would love to connect about visiting the area. I'm actually planning to hit up a spot around that time.",
  "That sounds like a great plan! What's your travel style? Let's meet up for a tea or sunset drink.",
  "Oh awesome! I can definitely recommend a few pristine secret spots in the area. Let's create a shared list!",
];

async function authorizeChatAccess(
  chatId: string,
  userId: string
): Promise<{ authorized: boolean; buddy: any | null }> {
  if (!chatId || !userId) {
    return { authorized: false, buddy: null };
  }

  // 1. Seeded travel buddy chat (chatId is a Buddy ObjectId)
  if (mongoose.Types.ObjectId.isValid(chatId)) {
    const buddy = await Buddy.findById(chatId).select("_id name").catch(() => null);
    if (buddy) {
      return { authorized: true, buddy };
    }
  }

  // 2. User-to-user DM chat: canonical ["dm", userA, userB].sort().join("-")
  const parts = chatId.split("-");
  if (parts.length === 3 && parts.includes("dm")) {
    const userIds = parts.filter((p) => p !== "dm");
    if (
      userIds.length === 2 &&
      mongoose.Types.ObjectId.isValid(userIds[0]) &&
      mongoose.Types.ObjectId.isValid(userIds[1]) &&
      userIds[0] !== userIds[1] &&
      parts.join("-") === ["dm", userIds[0], userIds[1]].sort().join("-") &&
      userIds.includes(String(userId))
    ) {
      const [userA, userB] = userIds;
      const accepted = await ConnectRequest.exists({
        status: "accepted",
        $or: [
          { fromUserId: userA, toUserId: userB },
          { fromUserId: userB, toUserId: userA },
        ],
      });
      if (accepted) {
        return { authorized: true, buddy: null };
      }
    }
  }

  return { authorized: false, buddy: null };
}

export async function listMessages(req: AuthedRequest, res: Response) {
  const { chatId } = req.params;
  const { authorized } = await authorizeChatAccess(chatId, req.userId || "");
  if (!authorized) {
    return res.status(403).json({ error: "Not authorized to access this chat" });
  }

  const messages = await Message.find({ chatId }).sort({ createdAt: 1 });
  res.json(messages);
}

export async function sendMessage(req: AuthedRequest, res: Response) {
  const { chatId } = req.params;
  const { content, senderName } = req.body;

  const { authorized, buddy } = await authorizeChatAccess(chatId, req.userId || "");
  if (!authorized) {
    return res.status(403).json({ error: "Not authorized to access this chat" });
  }

  if (typeof content !== "string" || !content.trim()) {
    return res.status(400).json({ error: "Message content is required" });
  }

  const message = await Message.create({
    chatId,
    senderId: req.userId,
    senderName: senderName || "You",
    content: content.trim(),
  });

  // Simulate the buddy replying a couple seconds later, same as before
  if (buddy) {
    setTimeout(async () => {
      const reply = AUTO_REPLIES[Math.floor(Math.random() * AUTO_REPLIES.length)];
      await Message.create({
        chatId,
        senderId: buddy.id,
        senderName: buddy.name,
        content: reply,
      });
    }, 1500);
  }

  res.status(201).json(message);
}
