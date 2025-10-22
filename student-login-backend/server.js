const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');

const app = express();
const PORT = 3001;

// --- Mock Database ---
// IMPORTANT: Changed to 'let' so we can add new users
let mockStudentDatabase = {
  "2025CS101": {
    id: "2025CS101",
    email: "student@school.edu",
    passwordHash: "$2b$10$4z/0oDBs6RLcQq3yOu/h3eNcuR9iaziGzyWDb4l74NCPTDEAEc..6" // Your hash for pass123
  }
};

// --- Middleware ---
app.use(cors());
app.use(express.json());

// --- API Routes ---

/**
 * POST /login
 * Handles existing user login
 */
app.post('/login', async (req, res) => {
  const { studentId, password } = req.body;

  const user = mockStudentDatabase[studentId];

  if (!user) {
    return res.status(401).json({ message: 'Invalid Student ID or Password' });
  }

  const isPasswordCorrect = await bcrypt.compare(password, user.passwordHash);

  if (!isPasswordCorrect) {
    return res.status(401).json({ message: 'Invalid Student ID or Password' });
  }

  res.status(200).json({ 
    message: 'Login successful!',
    student: {
      id: user.id,
      email: user.email
    }
  });
});

/**
 * *** NEW ENDPOINT ***
 * POST /register
 * Creates a new user
 */
app.post('/register', async (req, res) => {
  try {
    const { studentId, email, password } = req.body;

    // 1. Check if user already exists
    if (mockStudentDatabase[studentId]) {
      return res.status(409).json({ message: 'Student ID already exists' });
    }

    // 2. Hash the new password
    const passwordHash = await bcrypt.hash(password, 10);

    // 3. "Save" the new user to our mock database
    mockStudentDatabase[studentId] = {
      id: studentId,
      email: email,
      passwordHash: passwordHash
    };

    console.log('New user registered:', mockStudentDatabase[studentId]);

    // 4. Send success response
    res.status(201).json({ message: 'User registered successfully!' });

  } catch (error) {
    console.error('Error in registration:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});


// --- Start the Server ---
app.listen(PORT, () => {
  console.log(`✅ Server running on http://localhost:${PORT}`);
});