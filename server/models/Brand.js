import { Schema, model } from "mongoose";

const brandSchema = new Schema({
  name:        { type: String, required: true, unique: true },
  logo:        { type: String },
  description: { type: String },
  createdAt:   { type: Date, default: Date.now },
});

export default model("Brand", brandSchema);
