import { Types } from "mongoose";
import Conversation from "@/lib/db/models/Conversation";

export const getOrCreateConversation = async (
  user1Id: Types.ObjectId,
  user2Id: Types.ObjectId,
  propertyId: Types.ObjectId
) => {
  const sortedParticipants = [user1Id.toString(), user2Id.toString()].sort((a, b) =>
    a.localeCompare(b)
  );

  const existingConversation = await Conversation.findOne({
    participants: { $all: sortedParticipants, $size: 2 },
    propertyId: propertyId,
  });

  if (existingConversation) {
    return existingConversation;
  }

  const newConversation = await Conversation.create({
    participants: sortedParticipants,
    propertyId: propertyId,
  });

  return newConversation;
};
