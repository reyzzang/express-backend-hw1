const fs = require('fs');
const path = require('path');
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const User = require('./models/User');
const Project = require('./models/Project');
const Course = require('./models/Course');
const authMiddleware = require('./middleware/authMiddleware');

const envPath = path.join(__dirname, '.env');
if (fs.existsSync(envPath)) {
  process.loadEnvFile(envPath);
}

const app = express();
const PORT = process.env.PORT || 3000;
const JWT_SECRET = process.env.JWT_SECRET || 'my_super_secret_portfolio_jwt_key_2026';

app.use(cors());
app.use(express.json());

function handleMongooseError(res, error, fallbackMessage) {
  if (error.code === 11000) {
    return res.status(400).json({ message: 'ეს ელფოსტა უკვე რეგისტრირებულია' });
  }
  if (error.name === 'ValidationError' || error.name === 'CastError') {
    return res.status(400).json({ message: error.message });
  }
  return res.status(500).json({ message: fallbackMessage, error: error.message });
}

// ================= AUTH (REGISTER & LOGIN) =================
app.post('/api/auth/register', async (req, res) => {
  try {
    const { firstName, lastName, age, role, email, password } = req.body || {};

    if (!firstName || !lastName || !age || !role || !email || !password) {
      return res.status(400).json({ message: 'ყველა ველის შევსება სავალდებულოა' });
    }

    if (password.length < 6) {
      return res.status(400).json({ message: 'პაროლი უნდა შედგებოდეს მინიმუმ 6 სიმბოლოსგან' });
    }

    const existingUser = await User.findOne({ email: email.toLowerCase().trim() });
    if (existingUser) {
      return res.status(400).json({ message: 'მომხმარებელი ამ ელფოსტით უკვე არსებობს' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = await User.create({
      firstName,
      lastName,
      age: Number(age),
      role,
      email,
      password: hashedPassword
    });

    const token = jwt.sign(
      { id: newUser._id, email: newUser.email },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.status(201).json({
      message: 'რეგისტრაცია წარმატებით დასრულდა',
      token,
      user: {
        _id: newUser._id,
        firstName: newUser.firstName,
        lastName: newUser.lastName,
        age: newUser.age,
        role: newUser.role,
        email: newUser.email
      }
    });
  } catch (error) {
    handleMongooseError(res, error, 'რეგისტრაცია ვერ მოხერხდა');
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body || {};

    if (!email || !password) {
      return res.status(400).json({ message: 'შეიყვანეთ ელფოსტა და პაროლი' });
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() });
    if (!user || !user.password) {
      return res.status(401).json({ message: 'არასწორი ელფოსტა ან პაროლი' });
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return res.status(401).json({ message: 'არასწორი ელფოსტა ან პაროლი' });
    }

    const token = jwt.sign(
      { id: user._id, email: user.email },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.status(200).json({
      message: 'ავტორიზაცია წარმატებულია',
      token,
      user: {
        _id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        age: user.age,
        role: user.role,
        email: user.email
      }
    });
  } catch (error) {
    handleMongooseError(res, error, 'ავტორიზაცია ვერ მოხერხდა');
  }
});

// ================= USERS CRUD (PROTECTED WITH JWT) =================
app.get('/api/users', authMiddleware, async (req, res) => {
  try {
    const users = await User.find().select('-password');
    res.status(200).json(users);
  } catch (error) {
    handleMongooseError(res, error, 'Failed to fetch users');
  }
});

app.get('/api/users/:id', authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-password');
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.status(200).json(user);
  } catch (error) {
    handleMongooseError(res, error, 'Failed to fetch user');
  }
});

app.post('/api/users', authMiddleware, async (req, res) => {
  try {
    const { firstName, lastName, age, role, email, password } = req.body || {};
    const hashedPassword = password ? await bcrypt.hash(password, 10) : await bcrypt.hash('default123', 10);
    const newUser = await User.create({ firstName, lastName, age, role, email, password: hashedPassword });
    const userResponse = newUser.toObject();
    delete userResponse.password;
    res.status(201).json(userResponse);
  } catch (error) {
    handleMongooseError(res, error, 'Failed to create user');
  }
});

app.put('/api/users/:id', authMiddleware, async (req, res) => {
  try {
    const updateData = { ...req.body };
    if (updateData.password) {
      updateData.password = await bcrypt.hash(updateData.password, 10);
    }
    const updatedUser = await User.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    ).select('-password');
    if (!updatedUser) return res.status(404).json({ message: 'User not found' });
    res.status(200).json(updatedUser);
  } catch (error) {
    handleMongooseError(res, error, 'Failed to update user');
  }
});

app.delete('/api/users/:id', authMiddleware, async (req, res) => {
  try {
    const deletedUser = await User.findByIdAndDelete(req.params.id).select('-password');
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