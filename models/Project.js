const mongoose = require('mongoose');

const projectSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true
    },
    description: {
      type: String,
      required: true,
      trim: true
    },
    techStack: {
      type: [String],
      required: true,
      default: []
    },
    year: {
      type: Number,
      required: true
    }
  },
  {
    timestamps: true,
    collection: 'Projects'
  }
);

const Project = mongoose.model('Project', projectSchema);

module.exports = Project;