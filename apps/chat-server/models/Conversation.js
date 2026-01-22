import mongoose, { Schema, model } from "mongoose";

const ConversationSchema = new Schema(
  {
    participants: [
      {
        type: Schema.Types.ObjectId,
        ref: "User",
        required: true,
      },
    ],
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
  { "participants.0": 1, "participants.1": 1 },
  { unique: true }
);

const Conversation =
  mongoose.models.Conversation || model("Conversation", ConversationSchema);

export default Conversation;
