import { Schema, model } from "mongoose";

const partSchema = new Schema({
  reference:    { type: String, unique: false, sparse: true },
  position:     { type: String, enum: ["", "avant_gauche", "avant_droite", "arriere_gauche", "arriere_droite"], default: "" },
  name:         { type: String, required: true },
  description:  { type: String },
  price:        { type: Number, required: true },
  stock:        { type: Number, default: 0 },
  availability: {
    type: String,
    enum: ["en_stock", "rupture", "sur_commande"],
    default: "en_stock",
  },
  images:   [{ type: String }],
  brand:    { type: Schema.Types.ObjectId, ref: "Brand", required: true },
  models:   [{ type: Schema.Types.ObjectId, ref: "VehicleModel" }],
  category: { type: Schema.Types.ObjectId, ref: "Category", required: true },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
});

// Filtre combiné marque + catégorie + modèle (page catalogue)
partSchema.index({ brand: 1, category: 1, models: 1 });
// Recherche textuelle sur nom et références
partSchema.index({ name: "text", reference: "text" });

// Mise à jour automatique de updatedAt et recalcul de availability
partSchema.pre("save", function (next) {
  this.updatedAt = new Date();

  if (this.stock === 0) {
    this.availability = "rupture";
  } else if (this.availability === "rupture") {
    // Réouvrir en stock si le stock remonte
    this.availability = "en_stock";
  }

  next();
});

export default model("Part", partSchema);
