import { Schema, model } from "mongoose";

const userSchema = new Schema({
  firstName: { type: String, required: true },
  lastName:  { type: String, required: true },
  email:     { type: String, required: true, unique: true },
  phone:     { type: String, required: true },
  password: { type: String, required: true, select: false },
  role:      { type: String, enum: ["client", "admin"], default: "client" },
  address: {
    wilaya:  String,
    commune: String,
    details: String,
  },
  // ─── Réinitialisation mot de passe ───────────────────────────────────────
  resetToken:       { type: String,  default: null },
  resetTokenExpiry: { type: Date,    default: null },
  active:           { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now },
});

export default model("User", userSchema);
