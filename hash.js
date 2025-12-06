const bcrypt = require("bcrypt");

async function run() {
  const password = "123456"; // mot de passe à hasher
  const hash = await bcrypt.hash(password, 10); // 10 = nombre de "salt rounds"
  console.log("Hash généré :", hash);
}

run();
