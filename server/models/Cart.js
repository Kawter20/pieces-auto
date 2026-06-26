import { Schema, model } from "mongoose";

const cartSchema = new Schema({
  user: {
    type: Schema.Types.ObjectId,
    ref: "User",
    required: true,
    unique: true, // Un seul panier par utilisateur
  },
  items: [
    {
      part:     { type: Schema.Types.ObjectId, ref: "Part", required: true },
      quantity: { type: Number, required: true, min: 1 },
    },
  ],
  updatedAt: { type: Date, default: Date.now },
});

cartSchema.pre("save", function (next) {
  this.updatedAt = new Date();
  next();
});

export default model("Cart", cartSchema);
