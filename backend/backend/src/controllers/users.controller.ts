import { Response } from "express";
import { AuthedRequest } from "../middleware/auth.js";
import { User } from "../models/User.js";
import { Trip } from "../models/Trip.js";
import { Post } from "../models/Post.js";

const MAX_SEARCH_LENGTH = 100;

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// GET /api/users/search?query=
export async function searchUsers(req: AuthedRequest, res: Response) {
  const query = typeof req.query.query === "string" ? req.query.query.trim() : "";
  if (!query) return res.json([]);
  if (query.length > MAX_SEARCH_LENGTH) {
    return res.status(400).json({ error: `Search query must be ${MAX_SEARCH_LENGTH} characters or fewer` });
  }

  const regex = new RegExp(escapeRegex(query), "i");
  const users = await User.find({
    $or: [{ username: regex }, { name: regex }],
  })
    .select("username name avatar bio lastActiveLocation badges")
    .limit(20)
    .lean();

  // Import inline to avoid circular deps
  const { Follow } = await import("../models/Follow.js");
  const userIds = users.map((u: any) => u._id);
  const counts = await Follow.aggregate([
    { $match: { followingId: { $in: userIds }, status: "accepted" } },
    { $group: { _id: "$followingId", count: { $sum: 1 } } },
  ]);
  const countMap: Record<string, number> = {};
  for (const c of counts) countMap[c._id.toString()] = c.count;

  res.json(users.map((u: any) => ({
    id: u._id.toString(),
    username: u.username || null,
    name: u.name,
    avatar: u.avatar || "",
    bio: u.bio || "",
    city: u.lastActiveLocation?.city || "",
    travelerLevel: (u.badges && u.badges[0]) || null,
    followersCount: countMap[u._id.toString()] || 0,
  })));
}

// GET /api/users/:username
export async function getPublicProfile(req: AuthedRequest, res: Response) {
  const { username } = req.params;

  const user = await User.findOne({ username: username.toLowerCase() })
    .select("username name avatar bio createdAt badges lastActiveLocation isPrivate")
    .lean();

  if (!user) return res.status(404).json({ error: "User not found" });

  const { Follow } = await import("../models/Follow.js");
  const uid = (user as any)._id;

  const [tripCount, postCount, followersCount, followingCount] = await Promise.all([
    Trip.countDocuments({ userId: uid }),
    Post.countDocuments({ userId: uid }),
    Follow.countDocuments({ followingId: uid, status: "accepted" }),
    Follow.countDocuments({ followerId: uid, status: "accepted" }),
  ]);

  res.json({
    id: uid.toString(),
    username: (user as any).username,
    name: user.name,
    avatar: user.avatar || "",
    bio: user.bio || "",
    badges: (user as any).badges || [],
    memberSince: (user as any).createdAt,
    totalTrips: tripCount,
    communityPosts: postCount,
    city: (user as any).lastActiveLocation?.city || "",
    isPrivate: (user as any).isPrivate ?? false,
    followersCount,
    followingCount,
  });
}
