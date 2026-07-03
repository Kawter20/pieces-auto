import { Part, Brand, VehicleModel, Category } from "../models/index.js";

const buildFilter = async ({ brand, model, category, minPrice, maxPrice, availability, search, q }) => {
  const filter = {};
  if (brand)        filter.brand        = brand;
  if (category)     filter.category     = category;
  if (model)        filter.models       = model;
  if (availability) filter.availability = availability;

  if (minPrice || maxPrice) {
    filter.price = {};
    if (minPrice) filter.price.$gte = Number(minPrice);
    if (maxPrice) filter.price.$lte = Number(maxPrice);
  }

  if (search) filter.$text = { $search: search };

  if (q?.trim()) {
    const words = q.trim().split(/\s+/);

    const [matchingBrands, matchingModels] = await Promise.all([
      Brand.find({ name: { $in: words.map(w => new RegExp(w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i")) } }).select("_id"),
      VehicleModel.find({ name: { $in: words.map(w => new RegExp(w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i")) } }).select("_id"),
    ]);

    const brandIds = matchingBrands.map((b) => b._id);
    const modelIds = matchingModels.map((m) => m._id);

    const wordConditions = words.flatMap(word => {
      const regex = new RegExp(word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
      return [
        { name:         regex },
        { reference:    regex },
        { oemReference: regex },
        ...(brandIds.length ? [{ brand: { $in: brandIds } }] : []),
        ...(modelIds.length ? [{ models: { $in: modelIds } }] : []),
      ];
    });

    filter.$or = wordConditions;
  }

  return filter;
};

export const getParts = async (req, res) => {
  try {
    const {
      brand, model, category,
      minPrice, maxPrice, availability,
      search, q,
      page = 1, limit = 20,
      sort = "createdAt", order = "desc",
    } = req.query;

    const filter  = await buildFilter({ brand, model, category, minPrice, maxPrice, availability, search, q });
    const skip    = (Number(page) - 1) * Number(limit);
    const sortDir = order === "asc" ? 1 : -1;

    const sortObj = search
      ? { score: { $meta: "textScore" }, [sort]: sortDir }
      : { [sort]: sortDir };

    const projection = search ? { score: { $meta: "textScore" } } : {};

    const [parts, total] = await Promise.all([
      Part.find(filter, projection)
        .populate("brand",    "name logo")
        .populate("models",   "name yearStart yearEnd")
        .populate("category", "name slug")
        .sort(sortObj)
        .skip(skip)
        .limit(Number(limit)),
      Part.countDocuments(filter),
    ]);

    return res.status(200).json({
      parts,
      pagination: {
        total,
        page:       Number(page),
        limit:      Number(limit),
        totalPages: Math.ceil(total / Number(limit)),
      },
    });
  } catch (error) {
    console.error("[getParts]", error);
    return res.status(500).json({ message: "Erreur serveur." });
  }
};
 
export const getPartById = async (req, res) => {
  try {
    const part = await Part.findById(req.params.id)
      .populate("brand", "name logo description")
      .populate("models", "name yearStart yearEnd")
      .populate("category", "name slug parentCategory");
    if (!part) return res.status(404).json({ message: "Pièce introuvable." });
    return res.status(200).json({ part });
  } catch (error) { return res.status(500).json({ message: "Erreur serveur." }); }
};

export const createPart = async (req, res) => {
  try {
    const { reference, oemReference, position, name, description, price, stock, availability, images, brand, models, category } = req.body;
    const missing = [];
    if (!name)     missing.push("name");
    if (!price)    missing.push("price");
    if (!brand)    missing.push("brand");
    if (!category) missing.push("category");
    if (missing.length) return res.status(400).json({ message: `Champs manquants : ${missing.join(", ")}.` });

    if (reference) {
      const existingRef = await Part.findOne({ reference: reference.trim() });
      if (existingRef) return res.status(409).json({ message: `La référence "${reference.trim()}" existe déjà.` });
    }
    const [brandDoc, categoryDoc] = await Promise.all([Brand.findById(brand), Category.findById(category)]);
    if (!brandDoc)    return res.status(404).json({ message: "Marque introuvable." });
    if (!categoryDoc) return res.status(404).json({ message: "Catégorie introuvable." });
    const part = await Part.create({
      reference:
  reference && reference.trim() !== ""
    ? reference.trim()
    : undefined,
      oemReference: oemReference?.trim() || undefined,
      position:     position || "",
      name:         name.trim(),
      description:  description?.trim() || undefined,
      price:        Number(price),
      stock:        stock !== undefined ? Number(stock) : 0,
      availability: availability || "en_stock",
      images:       Array.isArray(images) ? images : [],
      brand,
      models:       Array.isArray(models) ? models : [],
      category,
    });
    await part.populate([
      { path: "brand",    select: "name logo"  },
      { path: "models",   select: "name yearStart yearEnd" },
      { path: "category", select: "name slug" },
    ]);
    return res.status(201).json({ message: "Pièce créée.", part });
  } catch (error) {
    console.error("[createPart]", error);
    return res.status(500).json({ message: "Erreur serveur." });
  }
};

export const updatePart = async (req, res) => {
  try {
    const { reference, oemReference, position, name, description, price, stock, availability, images, brand, models, category } = req.body;
    if (reference) {
      const duplicate = await Part.findOne({ reference: reference.trim(), _id: { $ne: req.params.id } });
      if (duplicate) return res.status(409).json({ message: `La référence "${reference.trim()}" est déjà utilisée.` });
    }
    const updateData = {
      ...(reference    !== undefined && { reference: reference.trim() }),
      ...(oemReference !== undefined && { oemReference: oemReference.trim() }),
      ...(position     !== undefined && { position }),
      ...(name         !== undefined && { name: name.trim() }),
      ...(description  !== undefined && { description: description.trim() }),
      ...(price        !== undefined && { price: Number(price) }),
      ...(stock        !== undefined && { stock: Number(stock) }),
      ...(availability !== undefined && { availability }),
      ...(images       !== undefined && { images }),
      ...(brand        !== undefined && { brand }),
      ...(models       !== undefined && { models }),
      ...(category     !== undefined && { category }),
    };
    const part = await Part.findByIdAndUpdate(req.params.id, updateData, { new: true, runValidators: true })
      .populate([
        { path: "brand",    select: "name logo" },
        { path: "models",   select: "name yearStart yearEnd" },
        { path: "category", select: "name slug" },
      ]);
    if (!part) return res.status(404).json({ message: "Pièce introuvable." });
    return res.status(200).json({ message: "Pièce mise à jour.", part });
  } catch (error) { return res.status(500).json({ message: "Erreur serveur." }); }
};

export const deletePart = async (req, res) => {
  try {
    const part = await Part.findByIdAndDelete(req.params.id);
    if (!part) return res.status(404).json({ message: "Pièce introuvable." });
    return res.status(200).json({ message: `Pièce "${part.name}" supprimée.` });
  } catch (error) { return res.status(500).json({ message: "Erreur serveur." }); }
};