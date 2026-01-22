import { Message, User } from "@/lib/types/user";
import { IProperty } from "@/lib/db/models/Property";
import mongoose, { Schema, model } from "mongoose";

export interface IConversations {
  participants: User[];
  propertyId: IProperty;
  latestMessage: Message;
  otherPersonMessageCount?: number;
  blockedByMe?: boolean;
  isBlocked?: boolean;
  _id: string;
}

const ConversationSchema = new Schema(
  {
    participants: [
      {
        type: Schema.Types.ObjectId,
        ref: "User",
        required: true,
      },
    ],
    propertyId: {
      type: Schema.Types.ObjectId,
      ref: "Property",
    },
    latestMessage: {
      type: Schema.Types.ObjectId,
      ref: "Message",
    },
  },
  {
    timestamps: true,
  }
);

// Unique 1-on-1 conversation: only one document allowed per user pair
ConversationSchema.index(
  { "participants.0": 1, "participants.1": 1, propertyId: 1 },
  { unique: true }
);

const Conversation =
  mongoose.models.Conversation || model("Conversation", ConversationSchema);

export default Conversation;
