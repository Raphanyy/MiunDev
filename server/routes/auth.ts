import { Router } from 'express';
import { registerSchema, loginSchema, type RegisterData, type LoginData } from '@shared/schema';
import { hashPassword, comparePassword, generateToken } from '../lib/auth';
import { storage } from '../storage';

const router = Router();

// POST /api/auth/register
router.post('/register', async (req, res) => {
  try {
    // Validate request body
    const validation = registerSchema.safeParse(req.body);
    if (!validation.success) {
      return res.status(400).json({
        error: 'Dados inválidos',
        details: validation.error.issues.map(issue => issue.message)
      });
    }

    const { username, email, password }: RegisterData = validation.data;

    // Check if email already exists
    const existingUserByEmail = await storage.getUserByEmail(email);
    if (existingUserByEmail) {
      return res.status(409).json({
        error: 'E-mail ou usuário já existe'
      });
    }

    // Check if username already exists
    const existingUserByUsername = await storage.getUserByUsername(username);
    if (existingUserByUsername) {
      return res.status(409).json({
        error: 'E-mail ou usuário já existe'
      });
    }

    // Hash password
    const hashedPassword = await hashPassword(password);

    // Create user
    const newUser = await storage.createUser({
      username,
      email,
      password: hashedPassword,
    });

    // Remove password from response
    const { password: _, ...userResponse } = newUser;

    res.status(201).json({
      message: 'Usuário criado com sucesso',
      user: userResponse
    });

  } catch (error) {
    console.error('Register error:', error);
    res.status(500).json({
      error: 'Erro interno do servidor'
    });
  }
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    // Validate request body
    const validation = loginSchema.safeParse(req.body);
    if (!validation.success) {
      return res.status(400).json({
        error: 'Dados inválidos',
        details: validation.error.issues.map(issue => issue.message)
      });
    }

    const { email, password }: LoginData = validation.data;

    // Find user by email
    const user = await storage.getUserByEmail(email);
    if (!user) {
      return res.status(401).json({
        error: 'E-mail ou senha inválidos'
      });
    }

    // Compare password
    const isPasswordValid = await comparePassword(password, user.password);
    if (!isPasswordValid) {
      return res.status(401).json({
        error: 'E-mail ou senha inválidos'
      });
    }

    // Generate JWT token
    const token = generateToken({
      userId: user.id,
      email: user.email
    });

    console.log('Generated token for user', user.id, ':', token.substring(0, 20) + '...');

    // Remove password from response
    const { password: _, ...userResponse } = user;

    res.status(200).json({
      message: 'Login realizado com sucesso',
      token,
      user: userResponse
    });

  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      error: 'Erro interno do servidor'
    });
  }
});

export default router;