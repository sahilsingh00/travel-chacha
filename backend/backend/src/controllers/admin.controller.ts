import { Response } from "express";
import { User } from "../models/User.js";
import { Trip } from "../models/Trip.js";
import { Post } from "../models/Post.js";
import { Comment } from "../models/Comment.js";
import { AuthedRequest } from "../middleware/auth.js";

const ADMIN_EMAIL = "onlycoders143@gmail.com";
const MAX_SEARCH_LENGTH = 100;

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// ─── Dashboard Stats ──────────────────────────────────────────────────────────

export async function getStats(_req: AuthedRequest, res: Response) {
  const [
    totalUsers,
    activeUsers,
    inactiveUsers,
    usersWithAvatar,
    usersWithoutAvatar,
    usersWithoutUsername,
    totalTrips,
    totalPosts,
    totalComments,
  ] = await Promise.all([
    User.countDocuments(),
    User.countDocuments({ isActive: { $ne: false } }),
    User.countDocuments({ isActive: false }),
    User.countDocuments({ avatar: { $nin: ["", null] } }),
    User.countDocuments({ $or: [{ avatar: "" }, { avatar: null }] }),
    User.countDocuments({ $or: [{ username: null }, { username: { $exists: false } }] }),
    Trip.countDocuments(),
    Post.countDocuments(),
    Comment.countDocuments(),
  ]);

  const adminCount = await User.countDocuments({ email: ADMIN_EMAIL });

  const [latestUsers, latestTrips, latestPosts] = await Promise.all([
    User.find().sort({ createdAt: -1 }).limit(10).select("name email avatar username createdAt badges isActive"),
    Trip.find().sort({ createdAt: -1 }).limit(10).populate("userId", "name email").select("destinationName status startDate endDate budget userId createdAt"),
    Post.find().sort({ createdAt: -1 }).limit(10).select("title userName userUsername destinationName likes commentsCount createdAt userId isHidden"),
  ]);

  res.json({
    stats: {
      totalUsers,
      activeUsers,
      inactiveUsers,
      admins: adminCount,
      usersWithAvatar,
      usersWithoutAvatar,
      usersWithoutUsername,
      totalTrips,
      totalPosts,
      totalComments,
    },
    latestUsers,
    latestTrips,
    latestPosts,
  });
}

// ─── Users ────────────────────────────────────────────────────────────────────

export async function getUsers(req: AuthedRequest, res: Response) {
  const page = Math.max(1, parseInt(req.query.page as string) || 1);
  const limit = Math.min(50, parseInt(req.query.limit as string) || 20);
  const skip = (page - 1) * limit;
  const search = typeof req.query.search === "string" ? req.query.search.trim() : "";
  if (search.length > MAX_SEARCH_LENGTH) {
    return res.status(400).json({ error: `Search query must be ${MAX_SEARCH_LENGTH} characters or fewer` });
  }
  const escapedSearch = search ? escapeRegex(search) : "";
  const filter = (req.query.filter as string || "all");

  const query: Record<string, any> = {};

  if (escapedSearch) {
    const regex = new RegExp(escapedSearch, "i");
    query.$or = [{ name: regex }, { email: regex }, { username: regex }];
  }

  if (filter === "active") query.isActive = { $ne: false };
  if (filter === "inactive") query.isActive = false;
  if (filter === "with_avatar") query.avatar = { $nin: ["", null] };
  if (filter === "without_avatar") query.$or = [...(query.$or || []), ...[{ avatar: "" }, { avatar: null }]];
  // Re-build $or properly when filter overrides
  if (filter === "without_avatar") {
    query.avatar = { $in: ["", null] };
    if (escapedSearch) {
      // Combine search + filter via $and
      const searchRegex = new RegExp(escapedSearch, "i");
      delete query.$or;
      query.$and = [
        { $or: [{ name: searchRegex }, { email: searchRegex }, { username: searchRegex }] },
        { avatar: { $in: ["", null] } },
      ];
      delete query.avatar;
    }
  }
  if (filter === "without_username") {
    const noUsername = { $or: [{ username: null }, { username: { $exists: false } }] };
    if (escapedSearch) {
      const searchRegex = new RegExp(escapedSearch, "i");
      delete query.$or;
      query.$and = [
        { $or: [{ name: searchRegex }, { email: searchRegex }] },
        noUsername,
      ];
    } else {
      Object.assign(query, noUsername);
    }
  }

  const sort: Record<string, any> = filter === "newest" ? { createdAt: -1 } : { createdAt: -1 };

  const [users, total] = await Promise.all([
    User.find(query).sort(sort).skip(skip).limit(limit),
    User.countDocuments(query),
  ]);

  res.json({ users, total, page, pages: Math.ceil(total / limit) });
}

export async function getUserById(req: AuthedRequest, res: Response) {
  const user = await User.findById(req.params.id);
  if (!user) return res.status(404).json({ error: "User not found" });

  const [tripCount, postCount] = await Promise.all([
    Trip.countDocuments({ userId: req.params.id }),
    Post.countDocuments({ userId: req.params.id }),
  ]);

  res.json({ ...user.toJSON(), tripCount, postCount });
}

export async function updateUser(req: AuthedRequest, res: Response) {
  const allowedFields = ["name", "bio", "avatar", "gender", "phone", "badges", "visitedCount", "preferences", "isActive", "username"];
  const updates: Record<string, unknown> = {};
  for (const field of allowedFields) {
    if (field in req.body) updates[field] = req.body[field];
  }

  // Validate username uniqueness if being changed
  if (updates.username) {
    const normalized = String(updates.username).trim().toLowerCase();
    updates.username = normalized;
    const existing = await User.findOne({ username: normalized, _id: { $ne: req.params.id } });
    if (existing) {
      return res.status(409).json({ error: "Username is already taken by another user" });
    }
  }

  const user = await User.findByIdAndUpdate(req.params.id, updates, { new: true });
  if (!user) return res.status(404).json({ error: "User not found" });
  res.json(user);
}

export async function toggleUserStatus(req: AuthedRequest, res: Response) {
  const user = await User.findById(req.params.id);
  if (!user) return res.status(404).json({ error: "User not found" });

  // Prevent deactivating the admin
  if (user.email.toLowerCase() === ADMIN_EMAIL) {
    return res.status(403).json({ error: "Cannot deactivate the admin account" });
  }

  user.isActive = !user.isActive;
  await user.save();
  res.json({ isActive: user.isActive, message: user.isActive ? "User activated" : "User deactivated" });
}

export async function deleteUser(req: AuthedRequest, res: Response) {
  const user = await User.findById(req.params.id);
  if (!user) return res.status(404).json({ error: "User not found" });

  if (user.email.toLowerCase() === ADMIN_EMAIL) {
    return res.status(403).json({ error: "Cannot delete the admin account" });
  }

  await Promise.all([
    Trip.deleteMany({ userId: req.params.id }),
    Post.deleteMany({ userId: req.params.id }),
    Comment.deleteMany({ userId: req.params.id }),
    User.findByIdAndDelete(req.params.id),
  ]);

  res.json({ message: "User and all related data deleted successfully" });
}

// ─── Trips ────────────────────────────────────────────────────────────────────

export async function getTrips(req: AuthedRequest, res: Response) {
  const page = Math.max(1, parseInt(req.query.page as string) || 1);
  const limit = Math.min(50, parseInt(req.query.limit as string) || 20);
  const skip = (page - 1) * limit;

  const [trips, total] = await Promise.all([
    Trip.find().sort({ createdAt: -1 }).skip(skip).limit(limit).populate("userId", "name email avatar"),
    Trip.countDocuments(),
  ]);

  res.json({ trips, total, page, pages: Math.ceil(total / limit) });
}

export async function deleteTrip(req: AuthedRequest, res: Response) {
  const trip = await Trip.findByIdAndDelete(req.params.id);
  if (!trip) return res.status(404).json({ error: "Trip not found" });
  res.json({ message: "Trip deleted successfully" });
}

// ─── Posts ────────────────────────────────────────────────────────────────────

export async function getPosts(req: AuthedRequest, res: Response) {
  const page = Math.max(1, parseInt(req.query.page as string) || 1);
  const limit = Math.min(50, parseInt(req.query.limit as string) || 20);
  const skip = (page - 1) * limit;
  const search = typeof req.query.search === "string" ? req.query.search.trim() : "";
  if (search.length > MAX_SEARCH_LENGTH) {
    return res.status(400).json({ error: `Search query must be ${MAX_SEARCH_LENGTH} characters or fewer` });
  }

  const query: Record<string, any> = {};
  if (search) {
    const regex = new RegExp(escapeRegex(search), "i");
    query.$or = [{ title: regex }, { userName: regex }, { destinationName: regex }];
  }

  const [posts, total] = await Promise.all([
    Post.find(query).sort({ createdAt: -1 }).skip(skip).limit(limit),
    Post.countDocuments(query),
  ]);

  res.json({ posts, total, page, pages: Math.ceil(total / limit) });
}

export async function updatePost(req: AuthedRequest, res: Response) {
  const allowed = ["title", "content", "isHidden"];
  const updates: Record<string, unknown> = {};
  for (const field of allowed) {
    if (field in req.body) updates[field] = req.body[field];
  }
  const post = await Post.findByIdAndUpdate(req.params.id, updates, { new: true });
  if (!post) return res.status(404).json({ error: "Post not found" });
  res.json(post);
}

export async function togglePostHidden(req: AuthedRequest, res: Response) {
  const post = await Post.findById(req.params.id);
  if (!post) return res.status(404).json({ error: "Post not found" });
  post.isHidden = !post.isHidden;
  await post.save();
  res.json({ isHidden: post.isHidden });
}

export async function deletePost(req: AuthedRequest, res: Response) {
  const post = await Post.findByIdAndDelete(req.params.id);
  if (!post) return res.status(404).json({ error: "Post not found" });
  await Comment.deleteMany({ postId: req.params.id });
  res.json({ message: "Post and its comments deleted successfully" });
}

// ─── Comments ─────────────────────────────────────────────────────────────────

export async function getComments(req: AuthedRequest, res: Response) {
  const page = Math.max(1, parseInt(req.query.page as string) || 1);
  const limit = Math.min(50, parseInt(req.query.limit as string) || 20);
  const skip = (page - 1) * limit;
  const search = typeof req.query.search === "string" ? req.query.search.trim() : "";
  if (search.length > MAX_SEARCH_LENGTH) {
    return res.status(400).json({ error: `Search query must be ${MAX_SEARCH_LENGTH} characters or fewer` });
  }
  const postId = req.query.postId as string | undefined;

  const query: Record<string, any> = {};
  if (postId) query.postId = postId;
  if (search) {
    const regex = new RegExp(escapeRegex(search), "i");
    query.$or = [{ content: regex }, { userName: regex }];
  }

  const [comments, total] = await Promise.all([
    Comment.find(query).sort({ createdAt: -1 }).skip(skip).limit(limit),
    Comment.countDocuments(query),
  ]);

  res.json({ comments, total, page, pages: Math.ceil(total / limit) });
}

export async function toggleCommentHidden(req: AuthedRequest, res: Response) {
  const comment = await Comment.findById(req.params.id);
  if (!comment) return res.status(404).json({ error: "Comment not found" });
  comment.isHidden = !comment.isHidden;
  await comment.save();
  res.json({ isHidden: comment.isHidden });
}

export async function deleteComment(req: AuthedRequest, res: Response) {
  const comment = await Comment.findByIdAndDelete(req.params.id);
  if (!comment) return res.status(404).json({ error: "Comment not found" });

  await Post.findByIdAndUpdate(comment.postId, { $inc: { commentsCount: -1 } });
  res.json({ message: "Comment deleted successfully" });
}
