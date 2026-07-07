import mongoose from "mongoose";

const ChatMessageSchema = new mongoose.Schema(
  {
    author: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    body: { type: String, required: true, maxlength: 2000 },
  },
  { timestamps: true }
);

export default mongoose.models.ChatMessage || mongoose.model("ChatMessage", ChatMessageSchema);
