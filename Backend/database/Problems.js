const mongoose = require("mongoose");

const ProblemSchema = new mongoose.Schema({
  problemId: {
    type: Number,
    required: true,
    unique: true
  },

  title: {
    type: String,
    required: true
  },

  difficulty: {
    type: String,
    enum: ["Easy", "Medium", "Hard"],
    required: true
  },

  statement: {
    type: String,
    required: true
  },

  inputFormat: {
    type: String,
    required: true
  },

  outputFormat: {
    type: String,
    required: true
  },

  constraints: {
    type: String,
    required: true
  },

  examples: [
    {
      input: String,
      output: String,
      explanation: String
    }
  ],

  testCases: [
    {
      input: String,
      output: String
    }
  ]
});

const Problem = mongoose.model("Problems", ProblemSchema);
module.exports = Problem;