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
import { authenticateBusinessUser, AuthenticatedBusinessRequest } from '../middleware/businessAuth';

const router = Router();

// Business authentication routes
router.post('/auth/register', async (req, res) => {
  try {
    const data = businessRegisterSchema.parse(req.body);
    
    // Check if business user already exists (by username or email)
    const existingUserByEmail = await storage.getBusinessUserByEmail(data.email);
    const existingUserByUsername = await storage.getBusinessUserByUsername(data.username);
    
    if (existingUserByEmail) {
      return res.status(400).json({ message: 'E-mail já cadastrado' });
    }
    
    if (existingUserByUsername) {
      return res.status(400).json({ message: 'Nome de usuário já está sendo usado' });
    }

    // Hash password
    const hashedPassword = await hashPassword(data.password);

    // Create business user
    const newUser = await storage.createBusinessUser({
      username: data.username,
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

    // Find business user by username
    const user = await storage.getBusinessUserByUsername(data.username);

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
router.get('/profile', authenticateBusinessUser, async (req: AuthenticatedBusinessRequest, res) => {
  try {
    const userId = req.businessUser!.userId;
    console.log(`Found user for ID ${userId} : ${req.businessUser!.email}`);
    
    const businessUser = await storage.getBusinessUser(userId);
    
    if (!businessUser) {
      return res.status(404).json({ message: 'Usuário não encontrado' });
    }

    // Return the actual user data without password
    res.json({
      id: businessUser.id,
      email: businessUser.email,
      businessName: businessUser.businessName,
      ownerName: businessUser.ownerName,
      phone: businessUser.phone,
      cnpj: businessUser.cnpj,
      isActive: businessUser.isActive
    });
  } catch (error) {
    console.error('Get business profile error:', error);
    res.status(500).json({ message: 'Erro interno do servidor' });
  }
});

// Business details routes
router.get('/details', authenticateBusinessUser, async (req: AuthenticatedBusinessRequest, res) => {
  try {
    const userId = req.businessUser!.userId;
    const business = await storage.getBusinessByOwnerId(userId);
    
    if (!business) {
      return res.status(404).json({ message: 'Negócio não encontrado' });
    }

    // Calculate review count and average rating from the business data
    const reviewCount = business.reviewCount || 0;
    const rating = business.rating || '0.0';
    
    res.json({
      id: business.id,
      name: business.name || 'Sem nome',
      rating: rating,
      reviewCount: reviewCount,
      planType: 'premium', // This can be dynamic based on business subscription
      verificationStatus: business.isVerified ? 'verified' : 'pending',
      isActive: business.isActive !== false // Default to true if not specified
    });
  } catch (error) {
    console.error('Get business details error:', error);
    res.status(500).json({ message: 'Erro interno do servidor' });
  }
});

// Business metrics routes
router.get('/metrics', authenticateBusinessUser, async (req: AuthenticatedBusinessRequest, res) => {
  try {
    const userId = req.businessUser!.userId;
    
    // First get the business to get the correct business ID
    const business = await storage.getBusinessByOwnerId(userId);
    if (!business) {
      return res.status(404).json({ message: 'Negócio não encontrado' });
    }
    
    const metrics = await storage.getBusinessMetrics(business.id);
    
    if (!metrics) {
      // Create default metrics if none exist - use business.id not userId
      const defaultMetrics = await storage.createBusinessMetrics({
        businessId: business.id,
        views: 0,
        clicks: 0,
        calls: 0,
        websiteVisits: 0,
        favoritesCount: 0,
        reviewsReceived: 0
      });
      return res.json([defaultMetrics]);
    }
    
    res.json([metrics]);
  } catch (error) {
    console.error('Get business metrics error:', error);
    res.status(500).json({ message: 'Erro interno do servidor' });
  }
});

// Dashboard "Meu negócio" routes

// Update business basic info
router.put('/dashboard/info', authenticateBusinessUser, async (req: AuthenticatedBusinessRequest, res) => {
  try {
    const data = updateBusinessInfoSchema.parse(req.body);
    const businessUserId = req.businessUser!.userId;
    
    const updatedUser = await storage.updateBusinessInfo(businessUserId, data);
    if (!updatedUser) {
      return res.status(404).json({ message: 'Negócio não encontrado' });
    }

    // Trigger automatic profile completeness check and activation
    const business = await storage.getBusinessByOwnerId(businessUserId);
    if (business) {
      const profileUpdate = await storage.triggerBusinessProfileUpdate(business.id);
      console.log('[INFO UPDATE] Profile check triggered:', profileUpdate.success);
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
router.put('/dashboard/categories', authenticateBusinessUser, async (req: AuthenticatedBusinessRequest, res) => {
  try {
    const data = updateBusinessCategoriesSchema.parse(req.body);
    const businessUserId = req.businessUser!.userId;
    
    await storage.updateBusinessCategories(businessUserId, data);

    // Trigger automatic profile completeness check and activation
    const business = await storage.getBusinessByOwnerId(businessUserId);
    if (business) {
      const profileUpdate = await storage.triggerBusinessProfileUpdate(business.id);
      console.log('[CATEGORIES UPDATE] Profile check triggered:', profileUpdate.success);
    }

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
router.get('/dashboard/categories', authenticateBusinessUser, async (req: AuthenticatedBusinessRequest, res) => {
  try {
    const businessUserId = req.businessUser!.userId;
    
    const categories = await storage.getBusinessCategories(businessUserId);

    res.json(categories);
  } catch (error) {
    console.error('Get business categories error:', error);
    res.status(500).json({ message: 'Erro interno do servidor' });
  }
});

// Update business location
router.put('/dashboard/location', authenticateBusinessUser, async (req: AuthenticatedBusinessRequest, res) => {
  try {
    const data = updateBusinessLocationSchema.parse(req.body);
    const businessUserId = req.businessUser!.userId;
    
    const updatedBusiness = await storage.updateBusinessLocation(businessUserId, data);
    if (!updatedBusiness) {
      return res.status(404).json({ message: 'Negócio não encontrado' });
    }

    // Trigger automatic profile completeness check and activation
    const profileUpdate = await storage.triggerBusinessProfileUpdate(updatedBusiness.id);
    console.log('[LOCATION UPDATE] Profile check triggered:', profileUpdate.success);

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
router.put('/dashboard/details', authenticateBusinessUser, async (req: AuthenticatedBusinessRequest, res) => {
  try {
    const data = updateBusinessDetailsSchema.parse(req.body);
    const businessUserId = req.businessUser!.userId;
    
    const updatedBusiness = await storage.updateBusinessDetails(businessUserId, data);
    if (!updatedBusiness) {
      return res.status(404).json({ message: 'Negócio não encontrado' });
    }

    // Trigger automatic profile completeness check and activation
    const profileUpdate = await storage.triggerBusinessProfileUpdate(updatedBusiness.id);
    console.log('[DETAILS UPDATE] Profile check triggered:', profileUpdate.success);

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
router.put('/dashboard/photos', authenticateBusinessUser, async (req: AuthenticatedBusinessRequest, res) => {
  try {
    const data = businessPhotoUploadSchema.parse(req.body);
    const businessUserId = req.businessUser!.userId;
    
    const updatedBusiness = await storage.uploadBusinessPhotosWithCleanup(businessUserId, data);
    if (!updatedBusiness) {
      return res.status(404).json({ message: 'Negócio não encontrado' });
    }

    // Trigger automatic profile completeness check and activation - Critical for photos!
    const profileUpdate = await storage.triggerBusinessProfileUpdate(updatedBusiness.id);
    console.log('[PHOTOS UPDATE] Profile check triggered:', profileUpdate.success);
    
    // Check if business was just activated due to photos being added
    let message = 'Fotos atualizadas com sucesso';
    if (profileUpdate.success && profileUpdate.visibilityUpdate?.wasActivated) {
      message = `🎉 Fotos atualizadas com sucesso! Seu negócio agora está visível na plataforma!`;
    }

    res.json({ 
      success: true, 
      message: message,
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

// Get business by owner ID (auto-creates if doesn't exist)
router.get('/dashboard/business', authenticateBusinessUser, async (req: AuthenticatedBusinessRequest, res) => {
  try {
    const businessUserId = req.businessUser!.userId;
    const businessUser = req.businessUser!;
    
    let business = await storage.getBusinessByOwnerId(businessUserId);
    
    // Auto-create business if it doesn't exist
    if (!business) {
      console.log(`Business not found for user ${businessUserId}, creating initial business...`);
      business = await storage.createInitialBusinessForUser(businessUserId, businessUser);
      
      // Trigger initial profile check for newly created business
      await storage.triggerBusinessProfileUpdate(business.id);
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
router.put('/dashboard/extended-details', authenticateBusinessUser, async (req: AuthenticatedBusinessRequest, res) => {
  try {
    const businessUserId = req.businessUser!.userId;
    const data = updateBusinessExtendedDetailsSchema.parse(req.body);
    
    console.log('=== SALVANDO DETALHES ESTENDIDOS ===');
    console.log('User ID:', businessUserId);
    console.log('Extended Details:', data);
    
    const updatedBusiness = await storage.updateBusinessExtendedDetails(businessUserId, data);
    
    if (!updatedBusiness) {
      return res.status(404).json({ message: 'Negócio não encontrado' });
    }

    // Trigger automatic profile completeness check and activation
    const profileUpdate = await storage.triggerBusinessProfileUpdate(updatedBusiness.id);
    console.log('[EXTENDED DETAILS UPDATE] Profile check triggered:', profileUpdate.success);
    console.log('✅ Detalhes estendidos salvos!');
    
    res.json({ 
      success: true, 
      message: 'Detalhes estendidos atualizados com sucesso!',
      business: updatedBusiness
    });
  } catch (error) {
    console.error('❌ Erro ao salvar detalhes estendidos:', error);
    if (error instanceof z.ZodError) {
      return res.status(400).json({ message: 'Dados inválidos', errors: error.errors });
    }
    res.status(500).json({ message: 'Erro interno do servidor' });
  }
});

router.get('/dashboard/amenities', authenticateBusinessUser, async (req: AuthenticatedBusinessRequest, res) => {
  try {
    const businessUserId = req.businessUser!.userId;
    const business = await storage.getBusinessByOwnerId(businessUserId);
    
    if (!business) {
      return res.status(404).json({ message: 'Negócio não encontrado' });
    }
    
    const amenities = await storage.getBusinessAmenities(business.id);
    
    res.json({
      success: true,
      amenities: amenities.map(a => a.name)
    });
  } catch (error) {
    console.error('Get amenities error:', error);
    res.status(500).json({ message: 'Erro interno do servidor' });
  }
});

router.get('/dashboard/policies', authenticateBusinessUser, async (req: AuthenticatedBusinessRequest, res) => {
  try {
    const businessUserId = req.businessUser!.userId;
    const business = await storage.getBusinessByOwnerId(businessUserId);
    
    if (!business) {
      return res.status(404).json({ message: 'Negócio não encontrado' });
    }
    
    const policies = await storage.getBusinessPolicies(business.id);
    
    res.json({
      success: true,
      policies: policies
    });
  } catch (error) {
    console.error('Get policies error:', error);
    res.status(500).json({ message: 'Erro interno do servidor' });
  }
});

router.get('/dashboard/faq', authenticateBusinessUser, async (req: AuthenticatedBusinessRequest, res) => {
  try {
    const businessUserId = req.businessUser!.userId;
    const business = await storage.getBusinessByOwnerId(businessUserId);
    
    if (!business) {
      return res.status(404).json({ message: 'Negócio não encontrado' });
    }
    
    const faqs = await storage.getBusinessFaqs(business.id);
    
    res.json({
      success: true,
      faqs: faqs
    });
  } catch (error) {
    console.error('Get FAQ error:', error);
    res.status(500).json({ message: 'Erro interno do servidor' });
  }
});

router.put('/dashboard/amenities', authenticateBusinessUser, async (req: AuthenticatedBusinessRequest, res) => {
  try {
    const businessUserId = req.businessUser!.userId;
    const { amenities } = req.body;
    
    console.log('=== SALVANDO AMENIDADES ===');
    console.log('User ID:', businessUserId);
    console.log('Amenidades recebidas:', amenities);
    console.log('Tipo:', typeof amenities, 'Array?', Array.isArray(amenities));
    
    if (!Array.isArray(amenities)) {
      return res.status(400).json({ message: 'Amenidades devem ser um array' });
    }
    
    await storage.updateBusinessAmenities(businessUserId, amenities);
    
    console.log('✅ Amenidades salvas com sucesso!');
    
    res.json({
      success: true,
      message: 'Amenidades atualizadas com sucesso!'
    });
  } catch (error) {
    console.error('❌ Erro ao salvar amenidades:', error);
    res.status(500).json({ message: 'Erro interno do servidor' });
  }
});

// Extended business details endpoints for dashboard integration
router.put('/dashboard/policies', authenticateBusinessUser, async (req: AuthenticatedBusinessRequest, res) => {
  try {
    const businessUserId = req.businessUser!.userId;
    const { policies } = req.body;
    
    console.log('=== SALVANDO POLÍTICAS ===');
    console.log('User ID:', businessUserId);
    console.log('Políticas recebidas:', policies);
    console.log('Tipo do objeto:', typeof policies, 'Keys:', Object.keys(policies || {}));
    
    const business = await storage.getBusinessByOwnerId(businessUserId);
    if (!business) {
      return res.status(404).json({ message: 'Negócio não encontrado' });
    }
    
    await storage.updateBusinessPolicies(business.id, policies);
    
    console.log('✅ Políticas salvas com sucesso!');
    
    res.json({ 
      success: true, 
      message: 'Políticas atualizadas com sucesso!'
    });
  } catch (error) {
    console.error('❌ Erro ao salvar políticas:', error);
    res.status(500).json({ message: 'Erro interno do servidor' });
  }
});

router.put('/dashboard/faq', authenticateBusinessUser, async (req: AuthenticatedBusinessRequest, res) => {
  try {
    const businessUserId = req.businessUser!.userId;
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

router.get('/dashboard/proprietor', authenticateBusinessUser, async (req: AuthenticatedBusinessRequest, res) => {
  try {
    const businessUserId = req.businessUser!.userId;
    const business = await storage.getBusinessByOwnerId(businessUserId);
    
    if (!business) {
      return res.status(404).json({ message: 'Negócio não encontrado' });
    }
    
    // Get proprietor info from business hostInfo field
    const proprietorInfo = business.hostInfo || {};
    
    res.json({
      success: true,
      proprietorInfo: proprietorInfo || {}
    });
  } catch (error) {
    console.error('Get proprietor info error:', error);
    res.status(500).json({ message: 'Erro interno do servidor' });
  }
});

router.put('/dashboard/proprietor', authenticateBusinessUser, async (req: AuthenticatedBusinessRequest, res) => {
  try {
    const businessUserId = req.businessUser!.userId;
    const hostInfo = req.body;
    
    console.log('=== SALVANDO INFORMAÇÕES DO PROPRIETÁRIO ===');
    console.log('User ID:', businessUserId);
    console.log('Host Info:', hostInfo);
    
    const business = await storage.getBusinessByOwnerId(businessUserId);
    if (!business) {
      return res.status(404).json({ message: 'Negócio não encontrado' });
    }
    
    await storage.updateBusinessProprietorInfo(business.id, hostInfo);
    
    console.log('✅ Informações do proprietário salvas!');
    
    res.json({ 
      success: true, 
      message: 'Informações do proprietário atualizadas com sucesso!'
    });
  } catch (error) {
    console.error('❌ Erro ao salvar informações do proprietário:', error);
    res.status(500).json({ message: 'Erro interno do servidor' });
  }
});

// Get business reviews for dashboard
router.get('/dashboard/reviews', authenticateBusinessUser, async (req: AuthenticatedBusinessRequest, res) => {
  try {
    const businessUserId = req.businessUser!.userId;
    
    const business = await storage.getBusinessByOwnerId(businessUserId);
    if (!business) {
      return res.status(404).json({ message: 'Negócio não encontrado' });
    }
    
    const reviews = await storage.getBusinessReviews(business.id);
    const reviewsWithUserData = await Promise.all(
      reviews.map(async (review) => {
        const user = await storage.getUser(review.userId);
        return {
          ...review,
          userName: user?.username || 'Usuário anônimo',
          userProfileImage: user?.profilePicture
        };
      })
    );
    
    res.json(reviewsWithUserData);
  } catch (error) {
    console.error('Get business reviews error:', error);
    res.status(500).json({ message: 'Erro interno do servidor' });
  }
});

// New endpoint for checking profile completeness status in real-time
router.get('/dashboard/profile-status', authenticateBusinessUser, async (req: AuthenticatedBusinessRequest, res) => {
  try {
    const businessUserId = req.businessUser!.userId;
    const business = await storage.getBusinessByOwnerId(businessUserId);
    
    if (!business) {
      return res.status(404).json({ message: 'Negócio não encontrado' });
    }

    // Get current profile completeness status
    const profileCheck = await storage.checkBusinessProfileCompleteness(business.id);
    
    res.json({
      success: true,
      businessId: business.id,
      businessName: business.name,
      isActive: business.isActive,
      profileCompleteness: {
        isComplete: profileCheck.isComplete,
        completionPercentage: profileCheck.completionPercentage,
        missingFields: profileCheck.missingFields
      },
      visibilityStatus: business.isActive 
        ? 'Seu negócio está visível na plataforma' 
        : `Seu negócio não está visível. Complete: ${profileCheck.missingFields.join(', ')}`
    });
  } catch (error) {
    console.error('Get profile status error:', error);
    res.status(500).json({ message: 'Erro interno do servidor' });
  }
});

// Manual trigger endpoint for profile verification (for testing/debugging)
router.post('/dashboard/verify-profile', authenticateBusinessUser, async (req: AuthenticatedBusinessRequest, res) => {
  try {
    const businessUserId = req.businessUser!.userId;
    const business = await storage.getBusinessByOwnerId(businessUserId);
    
    if (!business) {
      return res.status(404).json({ message: 'Negócio não encontrado' });
    }

    // Force profile verification and activation check
    const result = await storage.triggerBusinessProfileUpdate(business.id);
    
    res.json({
      success: result.success,
      businessId: business.id,
      profileCheck: result.profileStatus,
      visibilityUpdate: result.visibilityUpdate,
      message: result.visibilityUpdate?.message || 'Verificação concluída'
    });
  } catch (error) {
    console.error('Manual profile verification error:', error);
    res.status(500).json({ message: 'Erro interno do servidor' });
  }
});

export default router;