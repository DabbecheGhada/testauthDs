const jwt = require("jsonwebtoken");

function authMiddleware(req, res, next) {
  const authHeader = req.headers.authorization; // récupère le header
  if (!authHeader) return res.status(401).json({ error: "Token manquant" });

  // Si le token commence par "Bearer ", on enlève "Bearer "
  const token = authHeader.startsWith("Bearer ") 
    ? authHeader.split(" ")[1] 
    : authHeader;

  if (!token) return res.status(401).json({ error: "Token manquant" });

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || "secret123");
    req.user = decoded; // infos du user disponibles pour la route
    next(); // ⚠️ Très important
  } catch (err) {
    return res.status(401).json({ error: "Token invalide" });
  }
 

}

module.exports = authMiddleware;
