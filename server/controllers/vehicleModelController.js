import { VehicleModel, Brand } from "../models/index.js";

// ─── GET /api/brands/:id/models ───────────────────────────────────────────────
export const getModelsByBrand = async (req, res) => {
  try {
    const brand = await Brand.findById(req.params.id);
    if (!brand)
      return res.status(404).json({ message: "Marque introuvable." });

    const models = await VehicleModel.find({ brand: req.params.id })
      .select("_id name")   // ← seulement id + nom
      .sort({ name: 1 });

    return res.status(200).json({
      brand: brand.name,
      models,
    });
  } catch (error) {
    console.error("[getModelsByBrand]", error);
    return res.status(500).json({ message: "Erreur serveur." });
  }
};

// ─── POST /api/models ─────────────────────────────────────────────────────────
export const createModel = async (req, res) => {
  try {
    const { name, brandId, yearStart, yearEnd } = req.body;

    if (!name || !name.trim()) return res.status(400).json({ message: "Le nom du modèle est requis." });
    if (!brandId) return res.status(400).json({ message: "L'identifiant de la marque (brandId) est requis." });

    const brand = await Brand.findById(brandId);
    if (!brand) return res.status(404).json({ message: "Marque introuvable." });

    // Unicité : même nom + même marque + même yearStart
    // Si yearStart est différent, on autorise le doublon de nom
    const existing = await VehicleModel.findOne({
      name:      name.trim(),
      brand:     brandId,
      yearStart: yearStart || null,
    });
    if (existing) {
      return res.status(409).json({
        message: `Le modèle "${name.trim()}" avec la même année existe déjà pour "${brand.name}".`,
      });
    }

    const vehicleModel = await VehicleModel.create({
      name:      name.trim(),
      brand:     brandId,
      yearStart: yearStart || undefined,
      yearEnd:   yearEnd   || undefined,
    });

    await vehicleModel.populate("brand", "name logo");
    return res.status(201).json({ message: "Modèle créé avec succès.", model: vehicleModel });
  } catch (error) {
    console.error("[createModel]", error);
    return res.status(500).json({ message: "Erreur serveur." });
  }
};

// ─── PUT /api/models/:id ──────────────────────────────────────────────────────
export const updateModel = async (req, res) => {
  try {
    const { name, brandId, yearStart, yearEnd } = req.body;

    if (brandId) {
      const brand = await Brand.findById(brandId);
      if (!brand) return res.status(404).json({ message: "Marque introuvable." });
    }

    const vehicleModel = await VehicleModel.findByIdAndUpdate(
      req.params.id,
      {
        ...(name      && { name: name.trim() }),
        ...(brandId   && { brand: brandId }),
        ...(yearStart !== undefined && { yearStart }),
        ...(yearEnd   !== undefined && { yearEnd }),
      },
      { new: true, runValidators: true }
    ).populate("brand", "name logo");

    if (!vehicleModel) return res.status(404).json({ message: "Modèle introuvable." });
    return res.status(200).json({ message: "Modèle mis à jour.", model: vehicleModel });
  } catch (error) {
    console.error("[updateModel]", error);
    return res.status(500).json({ message: "Erreur serveur." });
  }
};

// ─── DELETE /api/models/:id ───────────────────────────────────────────────────
export const deleteModel = async (req, res) => {
  try {
    const vehicleModel = await VehicleModel.findByIdAndDelete(req.params.id);
    if (!vehicleModel) return res.status(404).json({ message: "Modèle introuvable." });
    return res.status(200).json({ message: `Modèle "${vehicleModel.name}" supprimé.` });
  } catch (error) {
    console.error("[deleteModel]", error);
    return res.status(500).json({ message: "Erreur serveur." });
  }
};