// const express = require("express");
// const router = express.Router();
// const authMiddleware = require("../middlewares/authMiddleware");
// // const userController = require("../controllers/userController");
// const { login, createUser } = require("../controllers/userController");
// // Middleware rôle
// const isManager = (req, res, next) => {
//   if (req.user.role !== "manager") return res.status(403).json({ error: "Accès refusé" });
//   next();
// };

// // Routes
// router.post("/login", login);
// router.post("/createUser", createUser);


// module.exports = router;
const express = require("express");
const router = express.Router();
const { login, createUserWithAuth } = require("../controllers/userController");

// Routes
router.post("/login", login);
router.post("/createUser", createUserWithAuth);

module.exports = router;
//userController
const User = require("../models/User");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcrypt");
