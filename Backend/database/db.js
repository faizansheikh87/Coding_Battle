const mongoose = require('mongoose');

mongoose
  .connect("mongodb://localhost:27017/Coding_battle")
  .then(() => console.log("MongoDB Connected Successfully!"))
  .catch(err => console.error("MongoDB Connection Failed:", err));

const UserSchema = new mongoose.Schema({
  name: String,
  email: { type: String, unique: true },
  password: String,  // use this name
  points : {type: Number, default:0}
});

const UserModel = mongoose.model('User', UserSchema);
module.exports = UserModel;
