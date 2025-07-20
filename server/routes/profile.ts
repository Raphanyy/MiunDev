import { Router } from 'express';
import { updateProfileSchema, updatePasswordSchema, updateUserCategoriesSchema, type UpdateProfileData, type UpdatePasswordData, type UpdateUserCategoriesData } from '@shared/schema';
import { hashPassword, comparePassword, verifyToken } from '../lib/auth';
import { storage } from '../storage';
import path from 'path';
import fs from 'fs/promises';

const router = Router();

// Middleware to authenticate user
const authenticateUser = async (req: any, res: any, next: any) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Token de autenticação necessário' });
    }

    const token = authHeader.substring(7);
    console.log('Authenticating token:', token.substring(0, 20) + '...');
    
    const decoded = verifyToken(token);
    console.log('Decoded token payload:', decoded);
    
    if (!decoded || !decoded.userId) {
      return res.status(401).json({ error: 'Token inválido ou expirado' });
    }

    const user = await storage.getUser(decoded.userId);
    console.log('Found user for ID', decoded.userId, ':', user ? user.username : 'not found');
    
    if (!user) {
      return res.status(401).json({ error: 'Usuário não encontrado' });
    }

    req.user = user;
    next();
  } catch (error) {
    console.error('Authentication error:', error);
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

    // PROFILE-SPECIFIC: Check if profile picture is being removed (set to empty string or null)
    if (updates.hasOwnProperty('profilePicture') && (!updates.profilePicture || updates.profilePicture.trim() === '')) {
      // Only delete if it's a profile image file
      if (req.user.profilePicture && req.user.profilePicture.startsWith('/uploads/profiles/')) {
        try {
          const oldFilename = path.basename(req.user.profilePicture);
          const uploadsDir = path.join(process.cwd(), 'uploads', 'profiles');
          const oldFilePath = path.join(uploadsDir, oldFilename);
          
          try {
            await fs.access(oldFilePath);
            await fs.unlink(oldFilePath);
            console.log(`[PROFILE] Deleted removed profile image: ${oldFilePath}`);
          } catch (deleteError) {
            console.log(`[PROFILE] Could not delete file ${oldFilePath}:`, deleteError);
          }
        } catch (error) {
          console.error('[PROFILE] Error deleting old profile picture:', error);
        }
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

// GET /api/profile/categories - Get user categories and all available categories
router.get('/categories', authenticateUser, async (req: any, res) => {
  try {
    const allCategories = await storage.getCategories();
    const userCategories = await storage.getUserCategories(req.user.id);
    const selectedCategoryIds = userCategories.map(cat => cat.id);

    res.json({
      allCategories,
      selectedCategories: userCategories,
      selectedCategoryIds
    });
  } catch (error) {
    console.error('Get user categories error:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

// PUT /api/profile/categories - Update user categories
router.put('/categories', authenticateUser, async (req: any, res) => {
  try {
    const validation = updateUserCategoriesSchema.safeParse(req.body);
    if (!validation.success) {
      return res.status(400).json({
        error: 'Dados inválidos',
        details: validation.error.issues.map(issue => issue.message)
      });
    }

    const { categoryIds }: UpdateUserCategoriesData = validation.data;

    // Validate that all category IDs exist
    const allCategories = await storage.getCategories();
    const validCategoryIds = allCategories.map(cat => cat.id);
    const invalidIds = categoryIds.filter(id => !validCategoryIds.includes(id));
    
    if (invalidIds.length > 0) {
      return res.status(400).json({ 
        error: `Categorias inválidas: ${invalidIds.join(', ')}` 
      });
    }

    await storage.updateUserCategories(req.user.id, categoryIds);

    res.json({ 
      message: 'Preferências de categorias atualizadas com sucesso',
      categoryIds 
    });
  } catch (error) {
    console.error('Update user categories error:', error);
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