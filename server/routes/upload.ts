import { Router } from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs/promises';
import { verifyToken } from '../lib/auth';
import { storage as userStorage } from '../storage';

const router = Router();

// Create uploads directory if it doesn't exist
const uploadsDir = path.join(process.cwd(), 'uploads', 'profiles');

// Ensure uploads directory exists
async function ensureUploadsDir() {
  try {
    await fs.access(uploadsDir);
  } catch {
    await fs.mkdir(uploadsDir, { recursive: true });
  }
}

// Configure multer for image upload
const storage = multer.diskStorage({
  destination: async (req, file, cb) => {
    await ensureUploadsDir();
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const ext = path.extname(file.originalname);
    cb(null, `profile-${uniqueSuffix}${ext}`);
  }
});

const upload = multer({
  storage,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB limit
  },
  fileFilter: (req, file, cb) => {
    // Accept only image files
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Apenas arquivos de imagem são permitidos'));
    }
  }
});

// Middleware to authenticate user
const authenticateUser = async (req: any, res: any, next: any) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Token de autenticação necessário' });
    }

    const token = authHeader.substring(7);
    const decoded = verifyToken(token);
    
    if (!decoded || !decoded.userId) {
      return res.status(401).json({ error: 'Token inválido ou expirado' });
    }

    req.user = { id: decoded.userId };
    next();
  } catch (error) {
    console.error('Authentication error:', error);
    res.status(401).json({ error: 'Erro de autenticação' });
  }
};

// Helper function to delete old profile image (only for profile context)
const deleteOldProfileImage = async (oldImageUrl: string) => {
  try {
    // Only delete if it's a profile image (starts with /uploads/profiles/)
    if (!oldImageUrl.startsWith('/uploads/profiles/')) {
      console.log(`Skipping deletion - not a profile image: ${oldImageUrl}`);
      return;
    }

    const oldFilename = path.basename(oldImageUrl);
    const oldFilePath = path.join(uploadsDir, oldFilename);
    
    try {
      await fs.access(oldFilePath);
      await fs.unlink(oldFilePath);
      console.log(`[PROFILE] Deleted old profile image: ${oldFilePath}`);
    } catch (deleteError) {
      console.log(`[PROFILE] Could not delete file ${oldFilePath}:`, deleteError);
    }
  } catch (error) {
    console.error('[PROFILE] Error processing old profile picture:', error);
  }
};

// POST /api/upload/profile-image - Upload profile image (with automatic cleanup)
router.post('/profile-image', authenticateUser, upload.single('profileImage'), async (req: any, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'Nenhum arquivo enviado' });
    }

    // Get current user to check for existing profile picture
    const currentUser = await userStorage.getUser(req.user.id);
    
    // PROFILE-SPECIFIC: Delete old profile image if exists
    if (currentUser?.profilePicture) {
      await deleteOldProfileImage(currentUser.profilePicture);
    }

    // Generate URL for the uploaded file
    const imageUrl = `/uploads/profiles/${req.file.filename}`;
    
    res.json({
      message: 'Imagem enviada com sucesso',
      imageUrl
    });
  } catch (error) {
    console.error('Upload error:', error);
    res.status(500).json({ error: 'Erro ao fazer upload da imagem' });
  }
});

export default router;