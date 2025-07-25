import { Router } from 'express';
import { z } from 'zod';
import { 
  businessRegisterSchema, 
  businessLoginSchema,
  updateBusinessInfoSchema,
  updateBusinessCategoriesSchema,
  updateBusinessLocationSchema,
  updateBusinessDetailsSchema,
  businessPhotoUploadSchema,
  updateBusinessExtendedDetailsSchema
} from '@shared/schema';
import { hashPassword, comparePassword, generateToken } from '../lib/auth';
import { storage } from '../storage';

const router = Router();

// Business authentication routes
router.post('/auth/register', async (req, res) => {
  try {
    const data = businessRegisterSchema.parse(req.body);
    
    // Check if business user already exists
    const existingUser = await storage.getBusinessUserByEmail(data.email);
    
    if (existingUser) {
      return res.status(400).json({ message: 'E-mail já cadastrado' });
    }

    // Hash password
    const hashedPassword = await hashPassword(data.password);

    // Create business user
    const newUser = await storage.createBusinessUser({
      email: data.email,
      password: hashedPassword,
      businessName: data.businessName,
      ownerName: data.ownerName,
      phone: data.phone,
      cnpj: data.cnpj,
    });

    // Generate token
    const token = generateToken({ userId: newUser.id, email: newUser.email });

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
    const user = await storage.getBusinessUserByEmail(data.email);

    if (!user) {
      return res.status(401).json({ message: 'Credenciais inválidas' });
    }

    // Verify password
    const isValidPassword = await comparePassword(data.password, user.password);
    if (!isValidPassword) {
      return res.status(401).json({ message: 'Credenciais inválidas' });
    }

    // Generate token
    const token = generateToken({ userId: user.id, email: user.email });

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

// Dashboard "Meu negócio" routes

// Update business basic info
router.put('/dashboard/info', async (req, res) => {
  try {
    const data = updateBusinessInfoSchema.parse(req.body);
    const businessUserId = 1; // Mock for now - should come from auth
    
    const updatedUser = await storage.updateBusinessInfo(businessUserId, data);
    if (!updatedUser) {
      return res.status(404).json({ message: 'Negócio não encontrado' });
    }

    res.json({ 
      success: true, 
      message: 'Informações atualizadas com sucesso',
      user: { ...updatedUser, password: undefined }
    });
  } catch (error) {
    console.error('Update business info error:', error);
    if (error instanceof z.ZodError) {
      return res.status(400).json({ message: 'Dados inválidos', errors: error.errors });
    }
    res.status(500).json({ message: 'Erro interno do servidor' });
  }
});

// Update business categories
router.put('/dashboard/categories', async (req, res) => {
  try {
    const data = updateBusinessCategoriesSchema.parse(req.body);
    const businessUserId = 1; // Mock for now - should come from auth
    
    await storage.updateBusinessCategories(businessUserId, data);

    res.json({ 
      success: true, 
      message: 'Categorias atualizadas com sucesso'
    });
  } catch (error) {
    console.error('Update business categories error:', error);
    if (error instanceof z.ZodError) {
      return res.status(400).json({ message: 'Dados inválidos', errors: error.errors });
    }
    res.status(500).json({ message: 'Erro interno do servidor' });
  }
});

// Get business categories
router.get('/dashboard/categories', async (req, res) => {
  try {
    const businessUserId = 1; // Mock for now - should come from auth
    
    const categories = await storage.getBusinessCategories(businessUserId);

    res.json(categories);
  } catch (error) {
    console.error('Get business categories error:', error);
    res.status(500).json({ message: 'Erro interno do servidor' });
  }
});

// Update business location
router.put('/dashboard/location', async (req, res) => {
  try {
    const data = updateBusinessLocationSchema.parse(req.body);
    const businessUserId = 1; // Mock for now - should come from auth
    
    const updatedBusiness = await storage.updateBusinessLocation(businessUserId, data);
    if (!updatedBusiness) {
      return res.status(404).json({ message: 'Negócio não encontrado' });
    }

    res.json({ 
      success: true, 
      message: 'Localização atualizada com sucesso',
      business: updatedBusiness
    });
  } catch (error) {
    console.error('Update business location error:', error);
    if (error instanceof z.ZodError) {
      return res.status(400).json({ message: 'Dados inválidos', errors: error.errors });
    }
    res.status(500).json({ message: 'Erro interno do servidor' });
  }
});

// Update business details
router.put('/dashboard/details', async (req, res) => {
  try {
    const data = updateBusinessDetailsSchema.parse(req.body);
    const businessUserId = 1; // Mock for now - should come from auth
    
    const updatedBusiness = await storage.updateBusinessDetails(businessUserId, data);
    if (!updatedBusiness) {
      return res.status(404).json({ message: 'Negócio não encontrado' });
    }

    res.json({ 
      success: true, 
      message: 'Detalhes atualizados com sucesso',
      business: updatedBusiness
    });
  } catch (error) {
    console.error('Update business details error:', error);
    if (error instanceof z.ZodError) {
      return res.status(400).json({ message: 'Dados inválidos', errors: error.errors });
    }
    res.status(500).json({ message: 'Erro interno do servidor' });
  }
});

// Upload business photos
router.put('/dashboard/photos', async (req, res) => {
  try {
    const data = businessPhotoUploadSchema.parse(req.body);
    const businessUserId = 1; // Mock for now - should come from auth
    
    const updatedBusiness = await storage.uploadBusinessPhotosWithCleanup(businessUserId, data);
    if (!updatedBusiness) {
      return res.status(404).json({ message: 'Negócio não encontrado' });
    }

    res.json({ 
      success: true, 
      message: 'Fotos atualizadas com sucesso',
      business: updatedBusiness
    });
  } catch (error) {
    console.error('Upload business photos error:', error);
    if (error instanceof z.ZodError) {
      return res.status(400).json({ message: 'Dados inválidos', errors: error.errors });
    }
    res.status(500).json({ message: 'Erro interno do servidor' });
  }
});

// Get business by owner ID
router.get('/dashboard/business', async (req, res) => {
  try {
    const businessUserId = 1; // Mock for now - should come from auth
    
    const business = await storage.getBusinessByOwnerId(businessUserId);
    if (!business) {
      return res.status(404).json({ message: 'Negócio não encontrado' });
    }

    res.json(business);
  } catch (error) {
    console.error('Get business by owner error:', error);
    res.status(500).json({ message: 'Erro interno do servidor' });
  }
});

// Database cleanup endpoint (administrative)
router.post('/admin/cleanup', async (req, res) => {
  try {
    console.log('Executando limpeza administrativa otimizada do banco de dados...');
    await storage.runOptimizedDatabaseCleanup();
    
    res.json({ 
      success: true, 
      message: 'Limpeza otimizada do banco de dados executada com sucesso - mantém apenas dados atuais'
    });
  } catch (error) {
    console.error('Database cleanup error:', error);
    res.status(500).json({ message: 'Erro ao executar limpeza do banco de dados' });
  }
});

// Extended business details endpoints
router.put('/dashboard/extended-details', async (req, res) => {
  try {
    const businessUserId = 1; // TODO: Extract from auth token
    const data = updateBusinessExtendedDetailsSchema.parse(req.body);
    
    const updatedBusiness = await storage.updateBusinessExtendedDetails(businessUserId, data);
    
    if (!updatedBusiness) {
      return res.status(404).json({ message: 'Negócio não encontrado' });
    }
    
    res.json({ 
      success: true, 
      message: 'Detalhes estendidos atualizados com sucesso!',
      business: updatedBusiness
    });
  } catch (error) {
    console.error('Update extended details error:', error);
    if (error instanceof z.ZodError) {
      return res.status(400).json({ message: 'Dados inválidos', errors: error.errors });
    }
    res.status(500).json({ message: 'Erro interno do servidor' });
  }
});

router.get('/dashboard/amenities', async (req, res) => {
  try {
    const businessUserId = 1; // TODO: Extract from auth token
    const business = await storage.getBusinessByOwnerId(businessUserId);
    
    if (!business) {
      return res.status(404).json({ message: 'Negócio não encontrado' });
    }
    
    const amenities = await storage.getBusinessAmenities(business.id);
    
    res.json({
      success: true,
      amenities: amenities
    });
  } catch (error) {
    console.error('Get amenities error:', error);
    res.status(500).json({ message: 'Erro interno do servidor' });
  }
});

router.put('/dashboard/amenities', async (req, res) => {
  try {
    const businessUserId = 1; // TODO: Extract from auth token
    const { amenities } = req.body;
    
    if (!Array.isArray(amenities)) {
      return res.status(400).json({ message: 'Amenidades devem ser um array' });
    }
    
    await storage.updateBusinessAmenities(businessUserId, amenities);
    
    res.json({
      success: true,
      message: 'Amenidades atualizadas com sucesso!'
    });
  } catch (error) {
    console.error('Update amenities error:', error);
    res.status(500).json({ message: 'Erro interno do servidor' });
  }
});

// Extended business details endpoints for dashboard integration
router.put('/dashboard/policies', async (req, res) => {
  try {
    const businessUserId = 1; // TODO: Extract from auth token
    const policies = req.body;
    
    const business = await storage.getBusinessByOwnerId(businessUserId);
    if (!business) {
      return res.status(404).json({ message: 'Negócio não encontrado' });
    }
    
    await storage.updateBusinessPolicies(business.id, policies);
    
    res.json({ 
      success: true, 
      message: 'Políticas atualizadas com sucesso!'
    });
  } catch (error) {
    console.error('Update policies error:', error);
    res.status(500).json({ message: 'Erro interno do servidor' });
  }
});

router.put('/dashboard/faq', async (req, res) => {
  try {
    const businessUserId = 1; // TODO: Extract from auth token
    const { faqs } = req.body;
    
    const business = await storage.getBusinessByOwnerId(businessUserId);
    if (!business) {
      return res.status(404).json({ message: 'Negócio não encontrado' });
    }
    
    await storage.updateBusinessFaq(business.id, faqs);
    
    res.json({ 
      success: true, 
      message: 'FAQ atualizado com sucesso!'
    });
  } catch (error) {
    console.error('Update FAQ error:', error);
    res.status(500).json({ message: 'Erro interno do servidor' });
  }
});

router.put('/dashboard/proprietor', async (req, res) => {
  try {
    const businessUserId = 1; // TODO: Extract from auth token
    const hostInfo = req.body;
    
    const business = await storage.getBusinessByOwnerId(businessUserId);
    if (!business) {
      return res.status(404).json({ message: 'Negócio não encontrado' });
    }
    
    await storage.updateBusinessProprietorInfo(business.id, hostInfo);
    
    res.json({ 
      success: true, 
      message: 'Informações do proprietário atualizadas com sucesso!'
    });
  } catch (error) {
    console.error('Update proprietor info error:', error);
    res.status(500).json({ message: 'Erro interno do servidor' });
  }
});

export default router;