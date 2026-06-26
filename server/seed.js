/**
 * seed.js — Données de test pour pieces-auto
 * Usage : npm run seed
 * Vide les collections avant chaque insertion (idempotent).
 */

import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import dotenv from "dotenv";

dotenv.config();

// ─── Import des modèles ───────────────────────────────────────────────────────
import { User, Brand, VehicleModel, Category, Part } from "./models/index.js";

// ─── Connexion ────────────────────────────────────────────────────────────────
const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("✅ MongoDB connecté");
  } catch (err) {
    console.error("❌ Connexion MongoDB échouée :", err.message);
    process.exit(1);
  }
};

// ─── Seed ─────────────────────────────────────────────────────────────────────
const seed = async () => {
  await connectDB();

  // ── 0. Nettoyage des collections ──────────────────────────────────────────
  console.log("\n🗑  Nettoyage des collections…");
  await Promise.all([
    User.deleteMany({}),
    Brand.deleteMany({}),
    VehicleModel.deleteMany({}),
    Category.deleteMany({}),
    Part.deleteMany({}),
  ]);
  console.log("   Collections vidées ✓");

  // ── 1. Admin ──────────────────────────────────────────────────────────────
  console.log("\n👤 Création de l'admin…");
  const hashedPassword = await bcrypt.hash("admin123", 12);
  const admin = await User.create({
    firstName: "Admin",
    lastName:  "Pièces Auto",
    email:     "admin@pieces-auto.com",
    phone:     "0555000000",
    password:  hashedPassword,
    role:      "admin",
    address:   { wilaya: "Oran", commune: "Oran", details: "Atelier central" },
  });
  console.log(`   ✓ ${admin.email} (role: ${admin.role})`);

  // ── 2. Marques ────────────────────────────────────────────────────────────
  console.log("\n🏷  Création des marques…");
  const [bmw, seat, audi, mercedes] = await Brand.insertMany([
    { name: "BMW",          logo: "", description: "Bayerische Motoren Werke — Allemagne" },
    { name: "Seat",         logo: "", description: "Sociedad Española de Automóviles de Turismo — Espagne" },
    { name: "Audi",         logo: "", description: "Auto Union — Allemagne" },
    { name: "Mercedes-Benz",logo: "", description: "Daimler AG — Allemagne" },
  ]);
  console.log(`   ✓ ${[bmw, seat, audi, mercedes].map((b) => b.name).join(", ")}`);

  // ── 3. Catégories ─────────────────────────────────────────────────────────
  console.log("\n📂 Création des catégories…");

  // Principales
  const [catExt, catInt, catAcc] = await Category.insertMany([
    { name: "Extérieur",    slug: "exterieur"   },
    { name: "Intérieur",    slug: "interieur"   },
    { name: "Accessoires",  slug: "accessoires" },
  ]);

  // Sous-catégories Extérieur
  const [catVitres, catRetro, catPhares] = await Category.insertMany([
    { name: "Vitres & pare-brise", slug: "vitres-pare-brise", parentCategory: catExt._id },
    { name: "Rétroviseurs",        slug: "retroviseurs",       parentCategory: catExt._id },
    { name: "Phares & feux",       slug: "phares-feux",        parentCategory: catExt._id },
  ]);

  // Sous-catégories Intérieur
  const [catTableau, catTapis] = await Category.insertMany([
    { name: "Tableau de bord",     slug: "tableau-de-bord",    parentCategory: catInt._id },
    { name: "Tapis & revêtements", slug: "tapis-revetements",  parentCategory: catInt._id },
  ]);

  // Sous-catégories Accessoires
  const [catEntretien, catElec] = await Category.insertMany([
    { name: "Entretien & fluides", slug: "entretien-fluides",  parentCategory: catAcc._id },
    { name: "Électronique",        slug: "electronique",        parentCategory: catAcc._id },
  ]);

  console.log(`   ✓ 3 catégories principales, 7 sous-catégories`);

  // ── 4. Modèles ────────────────────────────────────────────────────────────
  console.log("\n🚗 Création des modèles…");
  const [bmwSerie3, seatIbiza, audiA3] = await VehicleModel.insertMany([
    { name: "Série 3 (F30)", brand: bmw._id,  yearStart: 2012, yearEnd: 2019 },
    { name: "Ibiza (6F)",    brand: seat._id, yearStart: 2017, yearEnd: null  },
    { name: "A3 (8V)",       brand: audi._id, yearStart: 2012, yearEnd: 2020 },
  ]);
  console.log(`   ✓ ${[bmwSerie3, seatIbiza, audiA3].map((m) => m.name).join(", ")}`);

  // ── 5. Pièces ─────────────────────────────────────────────────────────────
  console.log("\n🔧 Création des pièces…");
  const parts = await Part.insertMany([
    // ─ BMW Série 3 — Vitres
    {
      reference:    "BM-VL-3201",
      oemReference: "51357182769",
      name:         "Vitre avant gauche — BMW Série 3 F30",
      description:  "Vitre de porte avant côté conducteur, compatible F30/F31.",
      price:        8500,
      stock:        6,
      availability: "en_stock",
      images:       [],
      brand:        bmw._id,
      models:       [bmwSerie3._id],
      category:     catVitres._id,
    },
    // ─ BMW Série 3 — Rétroviseurs
    {
      reference:    "BM-RT-3101",
      oemReference: "51167281547",
      name:         "Rétroviseur extérieur gauche électrique — BMW F30",
      description:  "Rétroviseur gauche avec dégivrage et réglage électrique.",
      price:        12000,
      stock:        3,
      availability: "en_stock",
      images:       [],
      brand:        bmw._id,
      models:       [bmwSerie3._id],
      category:     catRetro._id,
    },
    // ─ BMW Série 3 — Phares
    {
      reference:    "BM-PH-3401",
      oemReference: "63117296907",
      name:         "Phare avant droit Xénon — BMW Série 3 F30",
      description:  "Projecteur avant droit adaptatif, technologie Xénon D1S.",
      price:        32000,
      stock:        2,
      availability: "en_stock",
      images:       [],
      brand:        bmw._id,
      models:       [bmwSerie3._id],
      category:     catPhares._id,
    },
    // ─ Seat Ibiza — Vitres
    {
      reference:    "SE-VL-6F01",
      oemReference: "6F4845201",
      name:         "Vitre avant droite — Seat Ibiza 6F",
      description:  "Vitre de porte avant passager, Seat Ibiza à partir de 2017.",
      price:        5500,
      stock:        8,
      availability: "en_stock",
      images:       [],
      brand:        seat._id,
      models:       [seatIbiza._id],
      category:     catVitres._id,
    },
    // ─ Seat Ibiza — Phares
    {
      reference:    "SE-PH-6F02",
      oemReference: "6F1941008",
      name:         "Phare avant gauche LED — Seat Ibiza 6F",
      description:  "Phare avant gauche full LED, Ibiza MK5 (6F) 2017+.",
      price:        18500,
      stock:        0,
      availability: "rupture",
      images:       [],
      brand:        seat._id,
      models:       [seatIbiza._id],
      category:     catPhares._id,
    },
    // ─ Audi A3 — Rétroviseurs
    {
      reference:    "AU-RT-8V01",
      oemReference: "8V1857409",
      name:         "Rétroviseur intérieur anti-éblouissement — Audi A3 8V",
      description:  "Rétroviseur intérieur électrochrome, Audi A3 berline/sportback.",
      price:        7200,
      stock:        5,
      availability: "en_stock",
      images:       [],
      brand:        audi._id,
      models:       [audiA3._id],
      category:     catRetro._id,
    },
    // ─ Audi A3 — Tableau de bord
    {
      reference:    "AU-TB-8V01",
      oemReference: "8V0857003",
      name:         "Tableau de bord complet — Audi A3 8V",
      description:  "Planche de bord complète avec airbag passager, Audi A3 8V 2013-2020.",
      price:        45000,
      stock:        1,
      availability: "sur_commande",
      images:       [],
      brand:        audi._id,
      models:       [audiA3._id],
      category:     catTableau._id,
    },
    // ─ Multi-marque — Tapis
    {
      reference:    "GEN-TP-001",
      name:         "Jeu de tapis velours universels (4 pièces)",
      description:  "Tapis de sol velours noir avec liseré gris, compatibles avec la plupart des berlines.",
      price:        2800,
      stock:        25,
      availability: "en_stock",
      images:       [],
      brand:        bmw._id,
      models:       [bmwSerie3._id, audiA3._id],
      category:     catTapis._id,
    },
    // ─ Entretien
    {
      reference:    "GEN-EN-002",
      name:         "Kit vidange complet — Huile 5W30 + filtre",
      description:  "Kit vidange : 5L huile synthétique 5W30 + filtre à huile, compatible BMW/Audi/Seat.",
      price:        3500,
      stock:        40,
      availability: "en_stock",
      images:       [],
      brand:        bmw._id,
      models:       [bmwSerie3._id, audiA3._id, seatIbiza._id],
      category:     catEntretien._id,
    },
    // ─ Électronique
    {
      reference:    "BM-EL-3001",
      oemReference: "61359253428",
      name:         "Capteur de stationnement arrière — BMW F30",
      description:  "Kit 4 capteurs PDC arrière avec module, BMW Série 3 F30. Couleur : noir métal.",
      price:        6900,
      stock:        7,
      availability: "en_stock",
      images:       [],
      brand:        bmw._id,
      models:       [bmwSerie3._id],
      category:     catElec._id,
    },
  ]);

  console.log(`   ✓ ${parts.length} pièces créées`);

  // ── Résumé ────────────────────────────────────────────────────────────────
  console.log("\n" + "─".repeat(50));
  console.log("✅ Seed terminé avec succès !\n");
  console.log("   Admin     : admin@pieces-auto.com / admin123");
  console.log("   Marques   : 4");
  console.log("   Modèles   : 3");
  console.log("   Catégories: 10 (3 principales + 7 sous-catégories)");
  console.log(`   Pièces    : ${parts.length}`);
  console.log("─".repeat(50) + "\n");

  await mongoose.disconnect();
  process.exit(0);
};

seed().catch((err) => {
  console.error("❌ Erreur seed :", err);
  mongoose.disconnect();
  process.exit(1);
});
