import { Schema, model } from "mongoose";

const modelSchema = new Schema({
  name:      { type: String, required: true },
  brand:     { type: Schema.Types.ObjectId, ref: "Brand", required: true },
  yearStart: { type: String },
  yearEnd:   { type: String },
  createdAt: { type: Date, default: Date.now },
});

modelSchema.index({ brand: 1 });

export default model("VehicleModel", modelSchema);