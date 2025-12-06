const User = require("../models/User");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcrypt");

// ---- LOGIN ----
const login = async (req, res) => {
  try {
    const { login, motDePasse } = req.body;
    console.log("le request", req.body)
    const user = await User.findOne({ login });
    if (!user) return res.status(400).json({ error: "Utilisateur non trouvé" });
    if (!user.actif) return res.status(403).json({ error: "Compte désactivé" });

    const isMatch = await user.comparePassword(motDePasse);
    if (!isMatch) return res.status(400).json({ error: "Mot de passe incorrect" });

    const token = jwt.sign(
      { id: user._id, role: user.role },
      process.env.JWT_SECRET || "secret123",
      { expiresIn: "1h" }
    );

    res.json({ token });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ---- ACTIVER / DESACTIVER USER (Manager only) ----
const updateStatus = async (req, res) => {
  try {
    if (req.user.role !== "manager") return res.status(403).json({ error: "Accès refusé" });

    const { actif } = req.body;
    const user = await User.findByIdAndUpdate(req.params.id, { actif }, { new: true });
    if (!user) return res.status(404).json({ error: "Utilisateur non trouvé" });

    res.json({ message: `Statut modifié à ${actif}`, user });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Middleware d'authentification et vérification manager
const verifyManager = (req, res, next) => {
  try {
    // Récupérer le token depuis l'en-tête Authorization
    const authHeader = req.headers.authorization;
    if (!authHeader) {
      return res.status(401).json({ error: "Token manquant. Veuillez vous authentifier." });
    }

    // Extraire le token (supporte "Bearer " ou token seul)
    const token = authHeader.startsWith("Bearer ")
      ? authHeader.split(" ")[1]
      : authHeader;

    if (!token) {
      return res.status(401).json({ error: "Format de token invalide." });
    }

    // Vérifier et décoder le token
    const decoded = jwt.verify(token, process.env.JWT_SECRET || "secret123");

    // Vérifier si l'utilisateur est un manager
    if (decoded.role !== "manager") {
      return res.status(403).json({
        error: "Accès refusé. Seuls les managers peuvent créer des utilisateurs."
      });
    }

    // Attacher les informations utilisateur à la requête
    req.user = decoded;
    next();

  } catch (err) {
    if (err.name === 'JsonWebTokenError') {
      return res.status(401).json({ error: "Token invalide." });
    }
    if (err.name === 'TokenExpiredError') {
      return res.status(401).json({ error: "Token expiré." });
    }
    console.error("Erreur middleware:", err);
    return res.status(500).json({ error: "Erreur d'authentification." });
  }
};

// ---- CREATE USER (Manager only) ----
const createUser = async (req, res) => {
  try {
    // Récupérer les données de la requête
    const { nom, login, motDePasse, role, actif } = req.body;

    // Validation des champs obligatoires
    if (!nom || !login || !motDePasse || !role) {
      return res.status(400).json({
        error: "Champs manquants",
        details: "Les champs nom, login, motDePasse et role sont obligatoires"
      });
    }

    // Vérifier si c'est bien "motDePasse" et non "motoPasse" (erreur courante dans Postman)
    if (req.body.motDePasse) {
      return res.status(400).json({
        error: "Nom de champ incorrect",
        details: "Utilisez 'motDePasse' au lieu de 'motoPasse'"
      });
    }

    // Validation du rôle
    const rolesValides = ["manager", "user"]; // Ajustez selon vos besoins
    if (!rolesValides.includes(role)) {
      return res.status(400).json({
        error: "Rôle invalide",
        details: `Rôles valides: ${rolesValides.join(", ")}`,
        received: role
      });
    }

    // Vérifier si le login existe déjà (insensible à la casse)
    const existingUser = await User.findOne({
      login: { $regex: new RegExp(`^${login}$`, 'i') }
    });

    if (existingUser) {
      return res.status(409).json({
        error: "Login déjà utilisé",
        message: `Le login '${login}' est déjà utilisé. Veuillez en choisir un autre.`
      });
    }

    // Hasher le mot de passe
    const hashedPassword = await bcrypt.hash(motDePasse, 10);

    // Créer le nouvel utilisateur
    const newUser = new User({
      nom,
      login,
      motDePasse: hashedPassword,
      role,
      actif: actif !== undefined ? actif : true // Valeur par défaut: true
    });

    // Sauvegarder l'utilisateur
    await newUser.save();

    // Retourner une réponse sans le mot de passe
    res.status(201).json({
      success: true,
      message: "Utilisateur créé avec succès !",
      user: {
        id: newUser._id,
        nom: newUser.nom,
        login: newUser.login,
        role: newUser.role,
        actif: newUser.actif,
        createdAt: newUser.createdAt
      }
    });

  } catch (err) {
    console.error("Erreur lors de la création de l'utilisateur:", err);

    if (err.name === 'ValidationError') {
      return res.status(400).json({
        error: "Erreur de validation",
        details: err.message
      });
    }

    res.status(500).json({
      error: "Erreur serveur",
      message: "Une erreur est survenue lors de la création de l'utilisateur"
    });
  }
};

// Fonction combinée qui utilise le middleware
const createUserWithAuth = async (req, res) => {
  // Appeler le middleware d'abord
  verifyManager(req, res, () => {
    // Si le middleware passe, exécuter createUser
    createUser(req, res);
  });
};

// EXPORTS (CommonJS)
module.exports = {
  createUser,
  createUserWithAuth,
  verifyManager,
  login
};