const express = require("express");
const router = express.Router();
const Task = require("../models/Task");
const Project = require("../models/Project");
const authMiddleware = require("../middlewares/authMiddleware");

// ---- Créer une tâche (tout utilisateur authentifié) ----
router.post("/", authMiddleware, async (req, res) => {
  try {
    const { titre, description, statut, deadline, projet } = req.body;

    // Vérifie que le projet existe
    const projetExist = await Project.findById(projet);
    if (!projetExist) return res.status(404).json({ error: "Projet non trouvé" });

    const task = new Task({ titre, description, statut, deadline, projet });
    await task.save();

    res.status(201).json({ message: "Tâche créée !", task });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// ---- Affecter une tâche à un utilisateur (manager uniquement) ----
router.patch("/assign/:id", authMiddleware, async (req, res) => {
  try {
    if (req.user.role !== "manager")
      return res.status(403).json({ error: "Accès refusé" });

    const { utilisateurAssigné } = req.body;
    const task = await Task.findByIdAndUpdate(
      req.params.id,
      { utilisateurAssigné },
      { new: true }
    );

    if (!task) return res.status(404).json({ error: "Tâche non trouvée" });

    res.json({ message: "Tâche assignée !", task });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ---- Lister toutes les tâches d’un projet ----
router.get("/project/:projectId", authMiddleware, async (req, res) => {
  try {
    const tasks = await Task.find({ projet: req.params.projectId })
      .populate("utilisateurAssigné", "nom login")
      .populate("projet", "nom description");

    res.json({ tasks });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ---- Filtrer les tâches par statut ----
router.get("/status/:statut", authMiddleware, async (req, res) => {
  try {
    const { statut } = req.params;
    const tasks = await Task.find({ statut })
      .populate("utilisateurAssigné", "nom login")
      .populate("projet", "nom description");

    res.json({ tasks });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
