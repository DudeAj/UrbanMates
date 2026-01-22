import mongoose, { Schema, Document } from "mongoose";

const BlockUserSchema = new Schema(
  {
    blockerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    blockedId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  { timestamps: true }
);

// Ensure a user can block another user only once
BlockUserSchema.index({ blockerId: 1, blockedId: 1 }, { unique: true });

export default mongoose.models.BlockUser ||
  mongoose.model("BlockUser", BlockUserSchema);
