import { Router } from 'express';
import { z } from 'zod';
import { db } from '../db';
import { businessUsers, businesses, businessMetrics } from '@shared/schema';
import { businessRegisterSchema, businessLoginSchema } from '@shared/schema';
import { hashPassword, comparePassword, generateToken } from '../lib/auth';
import { eq, desc } from 'drizzle-orm';

const router = Router();

// Business authentication routes
router.post('/auth/register', async (req, res) => {
  try {
    const data = businessRegisterSchema.parse(req.body);
    
    // Check if business user already exists
    const existingUser = await db.select()
      .from(businessUsers)
      .where(eq(businessUsers.email, data.email))
      .limit(1);
    
    if (existingUser.length > 0) {
      return res.status(400).json({ message: 'E-mail já cadastrado' });
    }

    // Hash password
    const hashedPassword = await hashPassword(data.password);

    // Create business user
    const [newUser] = await db.insert(businessUsers).values({
      email: data.email,
      password: hashedPassword,
      businessName: data.businessName,
      ownerName: data.ownerName,
      phone: data.phone,
      cnpj: data.cnpj,
    }).returning();

    // Generate token
    const token = generateToken({ id: newUser.id, email: newUser.email, type: 'business' });

    res.json({ 
      success: true, 
      message: 'Conta empresarial criada com sucesso!',
      user: { ...newUser, password: undefined },
      token
    });
  } catch (error) {
    console.error('Business registration error:', error);
    if (error instanceof z.ZodError) {
      return res.status(400).json({ message: 'Dados inválidos', errors: error.errors });
    }
    res.status(500).json({ message: 'Erro interno do servidor' });
  }
});

router.post('/auth/login', async (req, res) => {
  try {
    const data = businessLoginSchema.parse(req.body);

    // Find business user
    const [user] = await db.select()
      .from(businessUsers)
      .where(eq(businessUsers.email, data.email))
      .limit(1);

    if (!user) {
      return res.status(401).json({ message: 'Credenciais inválidas' });
    }

    // Verify password
    const isValidPassword = await comparePassword(data.password, user.password);
    if (!isValidPassword) {
      return res.status(401).json({ message: 'Credenciais inválidas' });
    }

    // Generate token
    const token = generateToken({ id: user.id, email: user.email, type: 'business' });

    res.json({
      success: true,
      message: 'Login realizado com sucesso!',
      user: { ...user, password: undefined },
      token
    });
  } catch (error) {
    console.error('Business login error:', error);
    if (error instanceof z.ZodError) {
      return res.status(400).json({ message: 'Dados inválidos', errors: error.errors });
    }
    res.status(500).json({ message: 'Erro interno do servidor' });
  }
});

router.post('/auth/logout', (req, res) => {
  res.json({ success: true, message: 'Logout realizado com sucesso!' });
});

// Business profile routes  
router.get('/profile', async (req, res) => {
  try {
    // For now, return mock data until proper auth middleware is implemented
    res.json({
      id: 1,
      email: 'empresa@miun.com',
      businessName: 'Minha Empresa',
      ownerName: 'João Silva',
      phone: '(11) 99999-9999',
      cnpj: '12.345.678/0001-90',
      isActive: true
    });
  } catch (error) {
    console.error('Get business profile error:', error);
    res.status(500).json({ message: 'Erro interno do servidor' });
  }
});

// Business details routes
router.get('/details', async (req, res) => {
  try {
    // Return mock business data for now
    res.json({
      id: 1,
      name: 'Minha Empresa',
      rating: '4.5',
      reviewCount: 23,
      planType: 'premium',
      verificationStatus: 'verified',
      isActive: true
    });
  } catch (error) {
    console.error('Get business details error:', error);
    res.status(500).json({ message: 'Erro interno do servidor' });
  }
});

// Business metrics routes
router.get('/metrics', async (req, res) => {
  try {
    // Return mock metrics data for demo
    res.json([{
      views: 1250,
      clicks: 342,
      calls: 89,
      websiteVisits: 156,
      favoritesCount: 45,
      reviewsReceived: 12
    }]);
  } catch (error) {
    console.error('Get business metrics error:', error);
    res.status(500).json({ message: 'Erro interno do servidor' });
  }
});

export default router;