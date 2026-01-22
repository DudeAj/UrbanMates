import mongoose, { Schema, Document } from "mongoose";

export interface IBlockUser extends Document {
  blockerId: mongoose.Types.ObjectId;
  blockedId: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const BlockUserSchema: Schema<IBlockUser> = new Schema(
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
  mongoose.model<IBlockUser>("BlockUser", BlockUserSchema);
