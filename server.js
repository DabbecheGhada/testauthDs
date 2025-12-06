// Importation des packages
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const authRoutes = require("./routes/auth");
const taskRoutes = require("./routes/tasks"); // <-- importer les routes tasks


require("dotenv").config(); // bech nkraw .env

// Création de l'application Express
const app = express();

// Middlewares
app.use(express.json());
app.use(cors());
app.use("/api/auth", authRoutes);

app.use("/api/tasks", taskRoutes); // <-- utiliser les routes tasks
// Route test (bech net3daw eli l'API t5dem)
app.get("/", (req, res) => {
  res.send("API fonctionne !");
});

// Connexion MongoDB
mongoose.connect(process.env.MONGO_URL)
  .then(() => console.log("✔️ MongoDB connecté"))
  .catch(err => console.log("❌ Erreur MongoDB:", err));

// Démarrage du serveur
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log("🚀 Serveur lancé sur le port " + PORT);
});
