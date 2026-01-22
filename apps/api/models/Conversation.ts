import mongoose, { Schema, Document, Types } from "mongoose";

/* ===================== CONVERSATION ===================== */

export interface IConversation extends Document {
  participants: Types.ObjectId[];
}

const ConversationSchema = new Schema<IConversation>(
  {
    participants: [{ type: Schema.Types.ObjectId, ref: "User" }],
  },
  { timestamps: true },
);

export const ConversationModel = mongoose.model<IConversation>(
  "Conversation",
  ConversationSchema,
);
