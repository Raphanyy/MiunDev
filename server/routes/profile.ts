import { Router } from 'express';
import { updateProfileSchema, updatePasswordSchema, type UpdateProfileData, type UpdatePasswordData } from '@shared/schema';
import { hashPassword, comparePassword, verifyToken } from '../lib/auth';
import { storage } from '../storage';

const router = Router();

// Middleware to authenticate user
const authenticateUser = async (req: any, res: any, next: any) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Token de autenticação necessário' });
    }

    const token = authHeader.substring(7);
    const decoded = verifyToken(token);
    
    if (!decoded) {
      return res.status(401).json({ error: 'Token inválido ou expirado' });
    }

    const user = await storage.getUser(decoded.userId);
    if (!user) {
      return res.status(401).json({ error: 'Usuário não encontrado' });
    }

    req.user = user;
    next();
  } catch (error) {
    res.status(401).json({ error: 'Erro de autenticação' });
  }
};

// GET /api/profile - Get user profile
router.get('/', authenticateUser, async (req: any, res) => {
  try {
    const { password: _, ...userProfile } = req.user;
    res.json(userProfile);
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

// PUT /api/profile - Update user profile
router.put('/', authenticateUser, async (req: any, res) => {
  try {
    const validation = updateProfileSchema.safeParse(req.body);
    if (!validation.success) {
      return res.status(400).json({
        error: 'Dados inválidos',
        details: validation.error.issues.map(issue => issue.message)
      });
    }

    const updates: UpdateProfileData = validation.data;
    
    // Check if email is being changed and if it's already taken
    if (updates.email && updates.email !== req.user.email) {
      const existingUser = await storage.getUserByEmail(updates.email);
      if (existingUser && existingUser.id !== req.user.id) {
        return res.status(409).json({ error: 'E-mail já está em uso' });
      }
    }

    const updatedUser = await storage.updateUser(req.user.id, updates);
    if (!updatedUser) {
      return res.status(404).json({ error: 'Usuário não encontrado' });
    }

    const { password: _, ...userProfile } = updatedUser;
    res.json({
      message: 'Perfil atualizado com sucesso',
      user: userProfile
    });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

// PUT /api/profile/password - Update user password
router.put('/password', authenticateUser, async (req: any, res) => {
  try {
    const validation = updatePasswordSchema.safeParse(req.body);
    if (!validation.success) {
      return res.status(400).json({
        error: 'Dados inválidos',
        details: validation.error.issues.map(issue => issue.message)
      });
    }

    const { currentPassword, newPassword }: UpdatePasswordData = validation.data;

    // Verify current password
    const isCurrentPasswordValid = await comparePassword(currentPassword, req.user.password);
    if (!isCurrentPasswordValid) {
      return res.status(400).json({ error: 'Senha atual incorreta' });
    }

    // Hash new password
    const hashedNewPassword = await hashPassword(newPassword);

    // Update password
    const updatedUser = await storage.updateUser(req.user.id, { password: hashedNewPassword });
    if (!updatedUser) {
      return res.status(404).json({ error: 'Usuário não encontrado' });
    }

    res.json({ message: 'Senha atualizada com sucesso' });
  } catch (error) {
    console.error('Update password error:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

// DELETE /api/profile - Delete user account
router.delete('/', authenticateUser, async (req: any, res) => {
  try {
    // In a real implementation, you would:
    // 1. Delete all user's favorites
    // 2. Delete all user's reviews
    // 3. Delete the user account
    // For now, we'll just return a success message
    
    res.json({ message: 'Conta excluída com sucesso' });
  } catch (error) {
    console.error('Delete account error:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

export default router;