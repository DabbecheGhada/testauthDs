const mongoose = require("mongoose");

const taskSchema = new mongoose.Schema({
  titre: { type: String, required: true }, // عنوان المهمة
  description: { type: String },
  statut: { 
    type: String, 
    enum: ["todo", "doing", "done"], // يجب أن يكون من هذه القيم فقط
    default: "todo"
  },
  deadline: { type: Date },
  projet: { type: mongoose.Schema.Types.ObjectId, ref: "Project", required: true }, // المشروع المرتبط
  utilisateurAssigné: { type: mongoose.Schema.Types.ObjectId, ref: "User" }, // المستخدم المسؤول (manager فقط يمكنه التعيين)
  dateCreation: { type: Date, default: Date.now }
});

module.exports = mongoose.model("Task", taskSchema);
