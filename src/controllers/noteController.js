const prisma = require('../utils/db');
const Joi = require('joi');

const noteSchema = Joi.object({
  title: Joi.string().required(),
  content: Joi.string().required(),
});

exports.getAllNotes = async (req, res) => {
  try {
    const userId = req.user.id;
    const { page = 1, limit = 10 } = req.query;
    const skip = (page - 1) * limit;

    const notes = await prisma.note.findMany({
      where: {
        OR: [
          { ownerId: userId },
          { sharedWith: { some: { userId } } }
        ]
      },
      skip: parseInt(skip),
      take: parseInt(limit),
      orderBy: { updatedAt: 'desc' },
    });

    res.status(200).json(notes);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Internal server error', error: err.message });
  }
};

exports.getNoteById = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const note = await prisma.note.findFirst({
      where: {
        id,
        OR: [
          { ownerId: userId },
          { sharedWith: { some: { userId } } }
        ]
      }
    });

    if (!note) return res.status(404).json({ message: 'Note not found or access denied' });

    res.status(200).json(note);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Internal server error', error: err.message });
  }
};

exports.createNote = async (req, res) => {
  try {
    const { error } = noteSchema.validate(req.body);
    if (error) return res.status(400).json({ message: error.details[0].message });

    const { title, content } = req.body;
    const userId = req.user.id;

    const note = await prisma.note.create({
      data: {
        title,
        content,
        ownerId: userId,
      },
    });

    res.status(201).json(note);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Internal server error', error: err.message });
  }
};

exports.updateNote = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;
    const { title, content } = req.body;

    const note = await prisma.note.findUnique({ where: { id } });
    if (!note || note.ownerId !== userId) {
      return res.status(403).json({ message: 'Forbidden: You can only update your own notes' });
    }

    const updatedNote = await prisma.note.update({
      where: { id },
      data: { title, content },
    });

    res.status(200).json(updatedNote);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Internal server error', error: err.message });
  }
};

exports.deleteNote = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const note = await prisma.note.findUnique({ where: { id } });
    if (!note || note.ownerId !== userId) {
      return res.status(403).json({ message: 'Forbidden: You can only delete your own notes' });
    }

    await prisma.note.delete({ where: { id } });
    res.status(204).send();
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Internal server error', error: err.message });
  }
};

exports.shareNote = async (req, res) => {
  try {
    const { id } = req.params;
    const { share_with_email } = req.body;
    const userId = req.user.id;

    const note = await prisma.note.findUnique({ where: { id } });
    if (!note || note.ownerId !== userId) {
      return res.status(403).json({ message: 'Forbidden: You can only share your own notes' });
    }

    const targetUser = await prisma.user.findUnique({ where: { email: share_with_email } });
    if (!targetUser) return res.status(404).json({ message: 'User to share with not found' });

    await prisma.sharedNote.upsert({
      where: { noteId_userId: { noteId: id, userId: targetUser.id } },
      update: {},
      create: { noteId: id, userId: targetUser.id },
    });

    res.status(200).json({ message: `Note shared successfully with ${share_with_email}` });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Internal server error', error: err.message });
  }
};

exports.searchNotes = async (req, res) => {
  try {
    const { q } = req.query;
    const userId = req.user.id;

    if (!q) return res.status(400).json({ message: 'Search query is required' });

    const notes = await prisma.note.findMany({
      where: {
        AND: [
          {
            OR: [
              { ownerId: userId },
              { sharedWith: { some: { userId } } }
            ]
          },
          {
            OR: [
              { title: { contains: q, mode: 'insensitive' } },
              { content: { contains: q, mode: 'insensitive' } }
            ]
          }
        ]
      }
    });

    res.status(200).json(notes);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Internal server error', error: err.message });
  }
};

exports.toggleArchive = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const note = await prisma.note.findUnique({ where: { id } });
    if (!note || note.ownerId !== userId) {
      return res.status(403).json({ message: 'Forbidden: You can only archive your own notes' });
    }

    const updatedNote = await prisma.note.update({
      where: { id },
      data: { isArchived: !note.isArchived },
    });

    res.status(200).json(updatedNote);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Internal server error', error: err.message });
  }
};
