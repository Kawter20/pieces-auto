// À utiliser APRÈS authMiddleware — req.user est déjà disponible
const adminMiddleware = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({ message: "Accès refusé. Non authentifié." });
  }

  if (req.user.role !== "admin") {
    return res.status(403).json({ message: "Accès refusé. Réservé aux administrateurs." });
  }

  next();
};

export default adminMiddleware;
