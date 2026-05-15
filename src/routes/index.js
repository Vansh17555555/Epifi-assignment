const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const noteController = require('../controllers/noteController');
const authMiddleware = require('../middleware/auth');
const fs = require('fs');
const path = require('path');

// Public routes
router.post('/register', authController.register);
router.post('/login', authController.login);

// Protected routes
router.get('/notes', authMiddleware, noteController.getAllNotes);
router.get('/notes/:id', authMiddleware, noteController.getNoteById);
router.post('/notes', authMiddleware, noteController.createNote);
router.put('/notes/:id', authMiddleware, noteController.updateNote);
router.delete('/notes/:id', authMiddleware, noteController.deleteNote);
router.post('/notes/:id/share', authMiddleware, noteController.shareNote);

// Stretch/Extra features
router.get('/search', authMiddleware, noteController.searchNotes);
router.patch('/notes/:id/archive', authMiddleware, noteController.toggleArchive);

// Metadata routes
router.get('/about', (req, res) => {
  res.json({
    name: "Vansh Verma",
    email: "vvansh739@gmail.com",
    "my features": {
      "Note Archiving": "Allows users to hide notes from the main list without deleting them. Useful for organization.",
      "Full-text Search": "Fast searching across titles and content using PostgreSQL's native capabilities via Prisma.",
      "Pagination": "GET /notes supports page and limit parameters for performance.",
      "Prisma 7": "Utilizes the latest Prisma features with adapter-pg for robust database connectivity."
    }
  });
});

router.get('/openapi.json', (req, res) => {
  res.json({
    openapi: "3.0.0",
    info: {
      title: "Notes App API",
      version: "1.0.0",
      description: "A multi-user notes service API"
    },
    paths: {
      "/register": {
        "post": {
          "summary": "Register a new user",
          "responses": { "201": { "description": "User created" } }
        }
      },
      "/login": {
        "post": {
          "summary": "User authentication",
          "responses": { "200": { "description": "JWT returned" } }
        }
      },
      "/notes": {
        "get": { "summary": "Get all notes", "responses": { "200": { "description": "List of notes" } } },
        "post": { "summary": "Create a note", "responses": { "201": { "description": "Note created" } } }
      }
      // Add more paths as needed or keep it compact
    }
  });
});

module.exports = router;
