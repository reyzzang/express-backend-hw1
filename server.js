const express = require('express');

const app = express();
const PORT = 3000;

app.use(express.json());

let users = [
  {
    id: 1,
    firstName: 'Mate',
    lastName: 'Gaprindashvili',
    age: 18,
    city: 'Kutaisi',
    role: 'Full-Stack Developer',
    skills: ['JavaScript', 'React', 'Node.js', 'Express', 'Python']
  }
];

let projects = [
  {
    id: 1,
    title: 'Developer Portfolio',
    description: 'Personal multi-page portfolio built with React and REST API integration',
    techStack: ['React', 'Vite', 'CSS'],
    year: 2026
  },
  {
    id: 2,
    title: 'POS System',
    description: 'Offline-capable point of sale web app with shift accounting',
    techStack: ['JavaScript', 'HTML', 'CSS'],
    year: 2026
  },
  {
    id: 3,
    title: 'Crypto & AI News Bot',
    description: 'Automated Discord bot that aggregates daily tech and market updates',
    techStack: ['Node.js', 'MongoDB'],
    year: 2026
  }
];

let courses = [
  { id: 1, name: 'Object-Oriented Programming (C++)', status: 'Completed' },
  { id: 2, name: 'Data Structures', status: 'Completed' },
  { id: 3, name: 'Full-Stack Web Development', status: 'In Progress' }
];

// ================= USERS CRUD =================
app.get('/api/users', (req, res) => {
  res.status(200).json(users);
});

app.get('/api/users/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const user = users.find((u) => u.id === id);
  if (!user) return res.status(404).json({ message: 'User not found' });
  res.status(200).json(user);
});

app.post('/api/users', (req, res) => {
  const newUser = {
    id: users.length > 0 ? users[users.length - 1].id + 1 : 1,
    ...req.body
  };
  users.push(newUser);
  res.status(201).json(newUser);
});

app.put('/api/users/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const index = users.findIndex((u) => u.id === id);
  if (index === -1) return res.status(404).json({ message: 'User not found' });

  users[index] = { ...users[index], ...req.body, id };
  res.status(200).json(users[index]);
});

app.delete('/api/users/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const index = users.findIndex((u) => u.id === id);
  if (index === -1) return res.status(404).json({ message: 'User not found' });

  const deletedUser = users.splice(index, 1)[0];
  res.status(200).json({ message: 'User deleted', user: deletedUser });
});

// ================= PROJECTS CRUD =================
app.get('/api/projects', (req, res) => {
  res.status(200).json(projects);
});

app.get('/api/projects/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const project = projects.find((p) => p.id === id);
  if (!project) return res.status(404).json({ message: 'Project not found' });
  res.status(200).json(project);
});

app.post('/api/projects', (req, res) => {
  const newProject = {
    id: projects.length > 0 ? projects[projects.length - 1].id + 1 : 1,
    ...req.body
  };
  projects.push(newProject);
  res.status(201).json(newProject);
});

app.put('/api/projects/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const index = projects.findIndex((p) => p.id === id);
  if (index === -1) return res.status(404).json({ message: 'Project not found' });

  projects[index] = { ...projects[index], ...req.body, id };
  res.status(200).json(projects[index]);
});

app.delete('/api/projects/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const index = projects.findIndex((p) => p.id === id);
  if (index === -1) return res.status(404).json({ message: 'Project not found' });

  const deletedProject = projects.splice(index, 1)[0];
  res.status(200).json({ message: 'Project deleted', project: deletedProject });
});

// ================= COURSES CRUD =================
app.get('/api/courses', (req, res) => {
  res.status(200).json(courses);
});

app.get('/api/courses/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const course = courses.find((c) => c.id === id);
  if (!course) return res.status(404).json({ message: 'Course not found' });
  res.status(200).json(course);
});

app.post('/api/courses', (req, res) => {
  const newCourse = {
    id: courses.length > 0 ? courses[courses.length - 1].id + 1 : 1,
    ...req.body
  };
  courses.push(newCourse);
  res.status(201).json(newCourse);
});

app.put('/api/courses/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const index = courses.findIndex((c) => c.id === id);
  if (index === -1) return res.status(404).json({ message: 'Course not found' });

  courses[index] = { ...courses[index], ...req.body, id };
  res.status(200).json(courses[index]);
});

app.delete('/api/courses/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const index = courses.findIndex((c) => c.id === id);
  if (index === -1) return res.status(404).json({ message: 'Course not found' });

  const deletedCourse = courses.splice(index, 1)[0];
  res.status(200).json({ message: 'Course deleted', course: deletedCourse });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});