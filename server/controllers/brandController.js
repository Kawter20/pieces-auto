import { Brand, VehicleModel } from "../models/index.js";

// ─── GET /api/brands ──────────────────────────────────────────────────────────
export const getBrands = async (req, res) => {
  try {
    const { limit, sort = "createdAt", order = "desc" } = req.query;
    const sortDir = order === "desc" ? -1 : 1;

    let query = Brand.find().sort({ [sort]: sortDir });
    if (limit) query = query.limit(Number(limit));

    const brands = await query;

    const brandsWithCount = await Promise.all(
      brands.map(async (brand) => {
        const modelsCount = await VehicleModel.countDocuments({ brand: brand._id });
        return { ...brand.toObject(), modelsCount };
      })
    );

    return res.status(200).json({ brands: brandsWithCount });
  } catch (error) {
    console.error("[getBrands]", error);
    return res.status(500).json({ message: "Erreur serveur." });
  }
};

// ─── GET /api/brands/:id ──────────────────────────────────────────────────────
export const getBrandById = async (req, res) => {
  try {
    const brand = await Brand.findById(req.params.id);
    if (!brand) return res.status(404).json({ message: "Marque introuvable." });
    return res.status(200).json({ brand });
  } catch (error) {
    console.error("[getBrandById]", error);
    return res.status(500).json({ message: "Erreur serveur." });
  }
};

// ─── POST /api/brands ─────────────────────────────────────────────────────────
export const createBrand = async (req, res) => {
  try {
    const { name, logo, description } = req.body;
    if (!name || !name.trim()) return res.status(400).json({ message: "Le nom de la marque est requis." });
    const existing = await Brand.findOne({ name: name.trim() });
    if (existing) return res.status(409).json({ message: `La marque "${name.trim()}" existe déjà.` });
    const brand = await Brand.create({
      name:        name.trim(),
      logo:        logo?.trim()        || undefined,
      description: description?.trim() || undefined,
    });
    return res.status(201).json({ message: "Marque créée avec succès.", brand });
  } catch (error) {
    console.error("[createBrand]", error);
    return res.status(500).json({ message: "Erreur serveur." });
  }
};

// ─── PUT /api/brands/:id ──────────────────────────────────────────────────────
export const updateBrand = async (req, res) => {
  try {
    const { name, logo, description } = req.body;
    if (name) {
      const duplicate = await Brand.findOne({ name: name.trim(), _id: { $ne: req.params.id } });
      if (duplicate) return res.status(409).json({ message: `Le nom "${name.trim()}" est déjà utilisé.` });
    }
    const brand = await Brand.findByIdAndUpdate(
      req.params.id,
      {
        ...(name        && { name: name.trim() }),
        ...(logo        !== undefined && { logo: logo.trim() }),
        ...(description !== undefined && { description: description.trim() }),
      },
      { new: true, runValidators: true }
    );
    if (!brand) return res.status(404).json({ message: "Marque introuvable." });
    return res.status(200).json({ message: "Marque mise à jour.", brand });
  } catch (error) {
    console.error("[updateBrand]", error);
    return res.status(500).json({ message: "Erreur serveur." });
  }
};

// ─── DELETE /api/brands/:id ───────────────────────────────────────────────────
export const deleteBrand = async (req, res) => {
  try {
    const brand = await Brand.findByIdAndDelete(req.params.id);
    if (!brand) return res.status(404).json({ message: "Marque introuvable." });
    return res.status(200).json({ message: `Marque "${brand.name}" supprimée.` });
  } catch (error) {
    console.error("[deleteBrand]", error);
    return res.status(500).json({ message: "Erreur serveur." });
  }
};