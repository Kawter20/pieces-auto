import { Schema, model } from "mongoose";

const messageSchema = new Schema({
  sender:    { type: Schema.Types.ObjectId, ref: "User", required: true },
  recipient: { type: Schema.Types.ObjectId, ref: "User", default: null },
  relatedOrder: { type: Schema.Types.ObjectId, ref: "Order", default: null },
  content:   { type: String, required: true },
  read:      { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now },
});

// Récupération d'une conversation + tri chronologique
messageSchema.index({ sender: 1, recipient: 1, createdAt: -1 });

export default model("Message", messageSchema);
