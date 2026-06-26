// ─── POST /api/upload ─────────────────────────────────────────────────────────
// Admin — upload une ou plusieurs images, retourne leurs URLs publiques
export const uploadImages = (req, res) => {
  try {
    const files = req.files || (req.file ? [req.file] : []);

    if (files.length === 0) {
      return res.status(400).json({ message: "Aucun fichier reçu." });
    }

    const urls = files.map((file) => `/uploads/${file.filename}`);

    return res.status(201).json({
      message: `${urls.length} image(s) uploadée(s) avec succès.`,
      urls,
    });
  } catch (error) {
    console.error("[uploadImages]", error);
    return res.status(500).json({ message: "Erreur serveur lors de l'upload." });
  }
};
