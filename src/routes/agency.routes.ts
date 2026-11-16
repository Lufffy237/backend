import { Router } from 'express';
import { 
  getAllAgencies, 
  createAgency, 
  updateAgency, 
  deleteAgency,
  getPublicAgencies 
} from '../controllers/agency.controller';
import { protect, authorize } from '../middlewares/auth.middleware';

const router = Router();

// ✅ 1. ROUTE PUBLIQUE : ABSOLUMENT AUCUN MIDDLEWARE 'protect' ICI
router.get('/public', getPublicAgencies);

// ✅ 2. ROUTES PROTÉGÉES : Le middleware 'protect' est appliqué SEULEMENT ici
router.get('/', protect, getAllAgencies);
router.post('/', protect, authorize('SUPER_ADMIN', 'ADMIN'), createAgency);
router.put('/:id', protect, authorize('SUPER_ADMIN', 'ADMIN'), updateAgency);
router.delete('/:id', protect, authorize('SUPER_ADMIN', 'ADMIN'), deleteAgency);

export default router;