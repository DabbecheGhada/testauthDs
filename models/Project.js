const mongoose = require("mongoose");

const projectSchema = new mongoose.Schema({
  nom: { type: String, required: true },           // اسم المشروع
  description: { type: String },
  proprietaire: { type: mongoose.Schema.Types.ObjectId, ref: "User" }, // صاحب المشروع
  statut: { type: String, default: "en cours" },  // en cours, terminé, en pause
  dateCreation: { type: Date, default: Date.now }
});

module.exports = mongoose.model("Project", projectSchema);
