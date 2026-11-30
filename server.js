const express = require('express');

const app = express();
const PORT = 3000;

app.use(express.json());

const user = {
  id: 1,
  firstName: 'Mate',
  lastName: 'Gaprindashvili',
  age: 18,
  city: 'Kutaisi',
  role: 'Full-Stack Developer',
  skills: ['JavaScript', 'React', 'Node.js', 'Express', 'Python']
};

const projects = [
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

const courses = [
  { id: 1, name: 'Object-Oriented Programming (C++)', status: 'Completed' },
  { id: 2, name: 'Data Structures', status: 'Completed' },
  { id: 3, name: 'Full-Stack Web Development', status: 'In Progress' }
];

app.get('/api/user', (req, res) => {
  res.status(200).json(user);
});

app.get('/api/projects', (req, res) => {
  res.status(200).json(projects);
});

app.get('/api/courses', (req, res) => {
  res.status(200).json(courses);
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});