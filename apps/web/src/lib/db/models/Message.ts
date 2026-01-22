import mongoose, { Schema, Document, Types } from "mongoose";
import User from "./User";

export enum MessageStatus {
  SENT = "sent",
  DELIVERED = "delivered",
  READ = "read",
  FAILED = "failed",
}

export interface IMessage extends Document {
  sender: Types.ObjectId;
  receiver: Types.ObjectId;
  content: string;
  status: MessageStatus;
  conversation: Types.ObjectId;
}

const MessageSchema = new Schema<IMessage>(
  {
    sender: { type: Schema.Types.ObjectId, ref: "User", required: true },
    receiver: { type: Schema.Types.ObjectId, ref: "User", required: true },
    content: { type: String, required: true },
    status: {
      type: String,
      enum: Object.values(MessageStatus),
      default: MessageStatus.SENT,
    },
    conversation: {
      type: Schema.Types.ObjectId,
      ref: "Conversation",
      required: true,
    },
  },
  { timestamps: true }
);

// Add indexes for frequently queried fields
MessageSchema.index({ conversation: 1, createdAt: -1 }); // For fetching messages in a conversation
MessageSchema.index({ receiver: 1, status: 1 }); // For unread message counts
MessageSchema.index({ sender: 1, createdAt: -1 }); // For sender's message history

export default mongoose.models?.Message ||
  mongoose.model<IMessage>("Message", MessageSchema);
