const mongoose = require("mongoose");
const bcrypt = require("bcrypt");

// Schema User
const userSchema = new mongoose.Schema({
  nom: { type: String, required: true },
  login: { type: String, required: true, unique: true },
  motDePasse: { type: String, required: true },
  role: { type: String, enum: ["user", "manager"], default: "user" },
  actif: { type: Boolean, default: false }, // false = compte désactivé
  dateCreation: { type: Date, default: Date.now }
});

// // Crypter le mot de passe avant de sauvegarder
// userSchema.pre("save", async function(next) {
//   if (!this.isModified("motDePasse")) return next();
//   const salt = await bcrypt.genSalt(10);
//   this.motDePasse = await bcrypt.hash(this.motDePasse, salt);
//   next();
// });


// // Vérifier le mot de passe lors du login
// userSchema.methods.comparePassword = async function(password) {
//   return await bcrypt.compare(password, this.motDePasse);
// };

module.exports = mongoose.model("User", userSchema);
