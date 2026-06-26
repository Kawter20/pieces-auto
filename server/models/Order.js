import { Schema, model } from "mongoose";

const orderSchema = new Schema({
  user: { type: Schema.Types.ObjectId, ref: "User", required: true },

  // Snapshot des pièces au moment de la commande (prix figé)
  items: [
    {
      part:      { type: Schema.Types.ObjectId, ref: "Part", required: true },
      reference: String,
      name:      String,
      price:     Number,
      quantity:  { type: Number, required: true, min: 1 },
    },
  ],

  subtotal:   { type: Number, required: true },
  shippingFee:{ type: Number, default: 0 },
  discount:   { type: Number, default: 0 },
  total:      { type: Number, required: true },

  paymentMethod: {
    type: String,
    enum: ["cash", "baridimob"],
    required: true,
  },
  paymentStatus: {
    type: String,
    enum: ["en_attente", "paye", "echec"],
    default: "en_attente",
  },
  // Référence de transaction BaridiMob (si applicable)
  transactionRef: { type: String, default: null },

  deliveryType: {
    type: String,
    enum: ["domicile", "retrait_atelier"],
    required: true,
  },
  deliveryAddress: {
    wilaya:  String,
    commune: String,
    details: String,
  },

  status: {
    type: String,
    enum: ["en_attente", "en_preparation", "expediee", "livree", "annulee"],
    default: "en_attente",
  },

  createdAt: { type: Date, default: Date.now },
});

// Tri par date des commandes d'un utilisateur
orderSchema.index({ user: 1, createdAt: -1 });

export default model("Order", orderSchema);
