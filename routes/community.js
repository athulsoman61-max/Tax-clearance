const express = require('express');
const router = express.Router();
const { db, getCategories, getAllSettings } = require('../database/db');
const { userAuthMiddleware, optionalUserAuthMiddleware } = require('../middleware/auth');

function isRealQuestion(q) {
  const title = (q && q.title ? String(q.title) : '').trim();
  if (title.length < 12) return false;
  if (!/[a-zA-Z]{3,}/.test(title)) return false;
  if (/['"`;]|(\)\()|union\s+select|<script/i.test(title)) return false;
  return true;
}

// Community feed
router.get('/community', optionalUserAuthMiddleware, async (req, res) => {
  try {
    const [rawQuestions, rawCategories, settings] = await Promise.all([
      db.all(`
        SELECT q.*, c.name as category_name, c.color as category_color, u.display_name as author_name, u.avatar,
               (SELECT COUNT(*) FROM answers WHERE question_id = q.id) as answer_count
        FROM questions q
        LEFT JOIN categories c ON q.category_id = c.id
        LEFT JOIN users u ON q.user_id = u.id
        ORDER BY q.created_at DESC
        LIMIT 80
      `),
      getCategories(),
      getAllSettings()
    ]);
    const questions = (rawQuestions || []).filter(isRealQuestion).slice(0, 20);
    const categories = (rawCategories || []).filter(c => (c.article_count || 0) > 0);
    res.render('community/index', {
      questions,
      categories,
      settings,
      page: 'community',
      title: `Taxpayer Q&A Community | ${settings.site_name || 'Tax Clearance'}`,
      description: 'Ask plain-English U.S. tax questions and browse real taxpayer discussions reviewed by Enrolled Agents.',
      user: req.user
    });
  } catch (err) {
    console.error(err);
    res.status(500).send('Server Error');
  }
});

// Show question
router.get('/question/:id', optionalUserAuthMiddleware, async (req, res) => {
  try {
    const qid = req.params.id;
    // increment views
    await db.run('UPDATE questions SET views = views + 1 WHERE id = ?', [qid]);
    
    const question = await db.get(`
      SELECT q.*, c.name as category_name, c.color as category_color, u.display_name as author_name, u.avatar
      FROM questions q
      LEFT JOIN categories c ON q.category_id = c.id
      LEFT JOIN users u ON q.user_id = u.id
      WHERE q.id = ?
    `, [qid]);

    if (!question) return res.status(404).render('404');

    const answers = await db.all(`
      SELECT a.*, u.display_name as author_name, u.avatar, u.is_verified_expert, e.verification_type
      FROM answers a
      LEFT JOIN users u ON a.user_id = u.id
      LEFT JOIN expert_profiles e ON u.id = e.user_id
      WHERE a.question_id = ?
      ORDER BY a.is_verified_answer DESC, a.created_at ASC
    `, [qid]);

    res.render('community/show_question', { question, answers, user: req.user });
  } catch (err) {
    console.error(err);
    res.status(500).send('Server Error');
  }
});

// Delete question (admin only)
router.post('/question/:id/delete', userAuthMiddleware, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).send('Forbidden: Admins only');
    }
    const qid = req.params.id;
    await db.run('DELETE FROM questions WHERE id = ?', [qid]);
    res.redirect('/community');
  } catch (err) {
    console.error(err);
    res.status(500).send('Server Error');
  }
});

// Create question page
router.get('/questions/new', optionalUserAuthMiddleware, async (req, res) => {
  try {
    const categories = await getCategories();
    res.render('community/new_question', { categories, user: req.user });
  } catch (err) {
    console.error(err);
    res.status(500).send('Server Error');
  }
});

const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Configure Multer for image uploads
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const dir = path.join(__dirname, '../public/uploads/questions');
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    cb(null, dir);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  }
});
const upload = multer({ 
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Not an image! Please upload an image file.'), false);
    }
  }
});

// Handle question creation
router.post('/questions', optionalUserAuthMiddleware, (req, res, next) => {
  upload.single('image')(req, res, function (err) {
    if (err instanceof multer.MulterError) {
      if (err.code === 'LIMIT_FILE_SIZE') {
        return res.status(400).send('File too large. Maximum size is 5MB. Please go back and try again.');
      }
      return res.status(400).send(err.message);
    } else if (err) {
      return res.status(400).send(err.message);
    }
    next();
  });
}, async (req, res) => {
  try {
    const { title, description, category_id, is_anonymous } = req.body;
    const cleanTitle = (title || '').trim();
    const cleanDesc = (description || '').trim();
    if (cleanTitle.length < 12 || !/[a-zA-Z]{3,}/.test(cleanTitle) || cleanDesc.length < 15 || /['"`;]|(\)\()|union\s+select|<script/i.test(cleanTitle)) {
      return res.status(400).send('Please enter a clear tax question (at least 12 characters for the title and 15 characters for details). <a href="/questions/new">Go back</a>');
    }
    let userId = req.user ? req.user.id : null;
    let imageUrl = req.file ? '/uploads/questions/' + req.file.filename : null;
    
    // If guest, fetch guest user ID
    if (!userId) {
      let guest = await db.get("SELECT id FROM users WHERE email = 'guest@taxclearance.com'");
      if (!guest) {
        const r = await db.run("INSERT INTO users (username, email, password_hash, display_name, role) VALUES ('guest_user', 'guest@taxclearance.com', 'none', 'Guest', 'user')");
        userId = r.lastInsertRowid;
      } else {
        userId = guest.id;
      }
    }

    const result = await db.run(
      'INSERT INTO questions (title, description, user_id, category_id, is_anonymous, image_url) VALUES (?, ?, ?, ?, ?, ?)',
      [title, description, userId, category_id || null, is_anonymous ? 1 : (!req.user ? 1 : 0), imageUrl]
    );
    res.redirect(`/question/${result.lastInsertRowid}`);
  } catch (err) {
    console.error(err);
    res.status(500).send('Server Error');
  }
});

// Handle answer creation
router.post('/answers', optionalUserAuthMiddleware, async (req, res) => {
  try {
    const { question_id, content, reply_mode, fake_name } = req.body;
    let userId = req.user ? req.user.id : null;
    let isVerified = 0;
    
    if (req.user && req.user.role === 'admin') {
      if (reply_mode === 'fake') {
        const dName = fake_name && fake_name.trim() !== '' ? fake_name.trim() : 'Anonymous User';
        const fakeEmail = 'fake_' + Date.now() + '@taxclearance.com';
        const r = await db.run("INSERT INTO users (username, email, password_hash, display_name, role) VALUES (?, ?, 'none', ?, 'user')", ['fake_' + Date.now(), fakeEmail, dName]);
        userId = r.lastInsertRowid;
      } else if (reply_mode === 'admin') {
        isVerified = 1;
      }
    }

    if (!userId) {
      let guest = await db.get("SELECT id FROM users WHERE email = 'guest@taxclearance.com'");
      if (!guest) {
        const r = await db.run("INSERT INTO users (username, email, password_hash, display_name, role) VALUES ('guest_user', 'guest@taxclearance.com', 'none', 'Guest', 'user')");
        userId = r.lastInsertRowid;
      } else {
        userId = guest.id;
      }
    }

    await db.run(
      'INSERT INTO answers (question_id, user_id, content, is_verified_answer) VALUES (?, ?, ?, ?)',
      [question_id, userId, content, isVerified]
    );
    res.redirect(`/question/${question_id}`);
  } catch (err) {
    console.error(err);
    res.status(500).send('Server Error');
  }
});

// Experts directory
router.get('/experts', optionalUserAuthMiddleware, async (req, res) => {
  try {
    const [experts, settings] = await Promise.all([
      db.all(`
        SELECT e.*, u.display_name, u.avatar, u.bio
        FROM expert_profiles e
        LEFT JOIN users u ON e.user_id = u.id
        ORDER BY e.reputation_score DESC
      `),
      getAllSettings()
    ]);
    res.render('community/experts', {
      experts,
      settings,
      page: 'community',
      title: `Verified Tax Experts | ${settings.site_name || 'Tax Clearance'}`,
      description: 'Connect with verified Enrolled Agents, CPAs, and U.S. tax educators.',
      user: req.user
    });
  } catch (err) {
    console.error(err);
    res.status(500).send('Server Error');
  }
});

module.exports = router;
