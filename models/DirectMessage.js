import mongoose from "mongoose";

const DirectMessageSchema = new mongoose.Schema(
  {
    sender: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    recipient: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    body: { type: String, required: true, maxlength: 2000 },
    read: { type: Boolean, default: false },
  },
  { timestamps: true }
);

DirectMessageSchema.index({ sender: 1, recipient: 1, createdAt: 1 });

export default mongoose.models.DirectMessage ||
  mongoose.model("DirectMessage", DirectMessageSchema);
