const fs = require('fs');
const path = require('path');
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const User = require('./models/User');
const Project = require('./models/Project');
const Course = require('./models/Course');

const envPath = path.join(__dirname, '.env');
if (fs.existsSync(envPath)) {
  process.loadEnvFile(envPath);
}

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

function handleMongooseError(res, error, fallbackMessage) {
  if (error.name === 'ValidationError' || error.name === 'CastError') {
    return res.status(400).json({ message: error.message });
  }
  return res.status(500).json({ message: fallbackMessage, error: error.message });
}

// ================= USERS CRUD =================
app.get('/api/users', async (req, res) => {
  try {
    const users = await User.find();
    res.status(200).json(users);
  } catch (error) {
    handleMongooseError(res, error, 'Failed to fetch users');
  }
});

app.get('/api/users/:id', async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.status(200).json(user);
  } catch (error) {
    handleMongooseError(res, error, 'Failed to fetch user');
  }
});

app.post('/api/users', async (req, res) => {
  try {
    const { firstName, lastName, age, role, email } = req.body || {};
    const newUser = await User.create({ firstName, lastName, age, role, email });
    res.status(201).json(newUser);
  } catch (error) {
    handleMongooseError(res, error, 'Failed to create user');
  }
});

app.put('/api/users/:id', async (req, res) => {
  try {
    const updatedUser = await User.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    if (!updatedUser) return res.status(404).json({ message: 'User not found' });
    res.status(200).json(updatedUser);
  } catch (error) {
    handleMongooseError(res, error, 'Failed to update user');
  }
});

app.delete('/api/users/:id', async (req, res) => {
  try {
    const deletedUser = await User.findByIdAndDelete(req.params.id);
    if (!deletedUser) return res.status(404).json({ message: 'User not found' });
    res.status(200).json({ message: 'User deleted', user: deletedUser });
  } catch (error) {
    handleMongooseError(res, error, 'Failed to delete user');
  }
});

// ================= PROJECTS CRUD =================
app.get('/api/projects', async (req, res) => {
  try {
    const projects = await Project.find();
    res.status(200).json(projects);
  } catch (error) {
    handleMongooseError(res, error, 'Failed to fetch projects');
  }
});

app.get('/api/projects/:id', async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) return res.status(404).json({ message: 'Project not found' });
    res.status(200).json(project);
  } catch (error) {
    handleMongooseError(res, error, 'Failed to fetch project');
  }
});

app.post('/api/projects', async (req, res) => {
  try {
    const { title, description, techStack, year } = req.body || {};
    const newProject = await Project.create({ title, description, techStack, year });
    res.status(201).json(newProject);
  } catch (error) {
    handleMongooseError(res, error, 'Failed to create project');
  }
});

app.put('/api/projects/:id', async (req, res) => {
  try {
    const updatedProject = await Project.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    if (!updatedProject) return res.status(404).json({ message: 'Project not found' });
    res.status(200).json(updatedProject);
  } catch (error) {
    handleMongooseError(res, error, 'Failed to update project');
  }
});

app.delete('/api/projects/:id', async (req, res) => {
  try {
    const deletedProject = await Project.findByIdAndDelete(req.params.id);
    if (!deletedProject) return res.status(404).json({ message: 'Project not found' });
    res.status(200).json({ message: 'Project deleted', project: deletedProject });
  } catch (error) {
    handleMongooseError(res, error, 'Failed to delete project');
  }
});

// ================= COURSES CRUD =================
app.get('/api/courses', async (req, res) => {
  try {
    const courses = await Course.find();
    res.status(200).json(courses);
  } catch (error) {
    handleMongooseError(res, error, 'Failed to fetch courses');
  }
});

app.get('/api/courses/:id', async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) return res.status(404).json({ message: 'Course not found' });
    res.status(200).json(course);
  } catch (error) {
    handleMongooseError(res, error, 'Failed to fetch course');
  }
});

app.post('/api/courses', async (req, res) => {
  try {
    const { name, status } = req.body || {};
    const newCourse = await Course.create({ name, status });
    res.status(201).json(newCourse);
  } catch (error) {
    handleMongooseError(res, error, 'Failed to create course');
  }
});

app.put('/api/courses/:id', async (req, res) => {
  try {
    const updatedCourse = await Course.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    if (!updatedCourse) return res.status(404).json({ message: 'Course not found' });
    res.status(200).json(updatedCourse);
  } catch (error) {
    handleMongooseError(res, error, 'Failed to update course');
  }
});

app.delete('/api/courses/:id', async (req, res) => {
  try {
    const deletedCourse = await Course.findByIdAndDelete(req.params.id);
    if (!deletedCourse) return res.status(404).json({ message: 'Course not found' });
    res.status(200).json({ message: 'Course deleted', course: deletedCourse });
  } catch (error) {
    handleMongooseError(res, error, 'Failed to delete course');
  }
});

async function startServer() {
  const mongoUri = process.env.MONGO_URI?.trim();

  if (!mongoUri) {
    console.error('MONGO_URI is not set in .env');
    process.exit(1);
  }

  try {
    await mongoose.connect(mongoUri, { dbName: 'Portfolio' });
    console.log(`Connected to MongoDB (db: ${mongoose.connection.name})`);

    app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('Failed to connect to MongoDB:', error.message);
    process.exit(1);
  }
}

startServer();