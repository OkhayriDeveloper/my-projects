import { Router } from 'express';
import * as ctrl from '../controllers/user.controller';
import { requireAuth } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { updateProfileSchema } from '../validators/auth.validator';

const router = Router();

router.use(requireAuth);
router.get('/', ctrl.getMe);
router.put('/', validate({ body: updateProfileSchema }), ctrl.updateMe);

export default router;
