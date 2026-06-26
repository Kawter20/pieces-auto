import { Category } from "../models/index.js";

// ─── Helper : génère un slug unique depuis le nom ─────────────────────────────
const generateSlug = async (name, excludeId = null) => {
  // Translittération basique des caractères accentués français
  const base = name.trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")   // supprime les accents
    .replace(/[^a-z0-9\s-]/g, "")      // garde lettres, chiffres, tirets
    .trim()
    .replace(/\s+/g, "-");             // espaces → tirets

  // Vérifier si le slug de base est disponible
  const filter = { slug: base };
  if (excludeId) filter._id = { $ne: excludeId };
  const existing = await Category.findOne(filter);
  if (!existing) return base;

  // Si conflit, ajouter un suffixe numérique
  let n = 2;
  while (true) {
    const candidate = `${base}-${n}`;
    const conflict  = await Category.findOne({ slug: candidate, ...(excludeId && { _id: { $ne: excludeId } }) });
    if (!conflict) return candidate;
    n++;
  }
};

// ─── GET /api/categories ──────────────────────────────────────────────────────
export const getCategories = async (req, res) => {
  try {
    const all = await Category.find().sort({ name: 1 }).lean();
    const map = {};
    all.forEach((cat) => { map[cat._id] = { ...cat, children: [] }; });
    const tree = [];
    all.forEach((cat) => {
      if (cat.parentCategory) {
        const p = map[cat.parentCategory];
        if (p) p.children.push(map[cat._id]);
      } else {
        tree.push(map[cat._id]);
      }
    });
    return res.status(200).json({ categories: tree });
  } catch (error) {
    console.error("[getCategories]", error);
    return res.status(500).json({ message: "Erreur serveur." });
  }
};

// ─── GET /api/categories/flat ─────────────────────────────────────────────────
export const getCategoriesFlat = async (req, res) => {
  try {
    const categories = await Category.find()
      .populate("parentCategory", "name slug")
      .sort({ name: 1 });
    return res.status(200).json({ categories });
  } catch (error) {
    return res.status(500).json({ message: "Erreur serveur." });
  }
};

// ─── POST /api/categories ─────────────────────────────────────────────────────
export const createCategory = async (req, res) => {
  try {
    const { name, parentCategory } = req.body;

    if (!name?.trim()) {
      return res.status(400).json({ message: "Le nom est requis." });
    }

    // Slug généré automatiquement
    const slug = await generateSlug(name);

    if (parentCategory) {
      const parent = await Category.findById(parentCategory);
      if (!parent) return res.status(404).json({ message: "Catégorie parente introuvable." });
      if (parent.parentCategory) return res.status(400).json({ message: "Maximum 2 niveaux de catégories." });
    }

    const category = await Category.create({
      name: name.trim(),
      slug,
      parentCategory: parentCategory || null,
    });

    return res.status(201).json({ message: "Catégorie créée.", category });
  } catch (error) {
    console.error("[createCategory]", error);
    return res.status(500).json({ message: "Erreur serveur." });
  }
};

// ─── PUT /api/categories/:id ──────────────────────────────────────────────────
export const updateCategory = async (req, res) => {
  try {
    const { name, parentCategory } = req.body;

    const updateData = {};

    if (name?.trim()) {
      updateData.name = name.trim();
      // Régénère le slug si le nom change
      updateData.slug = await generateSlug(name, req.params.id);
    }

    if (parentCategory !== undefined) {
      updateData.parentCategory = parentCategory || null;
    }

    const category = await Category.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    );

    if (!category) return res.status(404).json({ message: "Catégorie introuvable." });
    return res.status(200).json({ message: "Catégorie mise à jour.", category });
  } catch (error) {
    console.error("[updateCategory]", error);
    return res.status(500).json({ message: "Erreur serveur." });
  }
};

// ─── DELETE /api/categories/:id ───────────────────────────────────────────────
export const deleteCategory = async (req, res) => {
  try {
    const hasChildren = await Category.findOne({ parentCategory: req.params.id });
    if (hasChildren) {
      return res.status(400).json({ message: "Cette catégorie a des sous-catégories. Supprimez-les d'abord." });
    }
    const category = await Category.findByIdAndDelete(req.params.id);
    if (!category) return res.status(404).json({ message: "Catégorie introuvable." });
    return res.status(200).json({ message: `Catégorie "${category.name}" supprimée.` });
  } catch (error) {
    return res.status(500).json({ message: "Erreur serveur." });
  }
};
