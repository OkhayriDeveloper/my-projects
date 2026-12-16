import { Router } from 'express';
import adminRoutes from './admin.routes';
import authRoutes from './auth.routes';
import userRoutes from './user.routes';
import productRoutes from './product.routes';
import { ok } from '../utils/response';
import orderRoutes from "./order.routes";

const router = Router();

router.get('/health', (_req, res) => {
  ok(res, { status: 'ok', time: new Date().toISOString() });
});

router.use('/auth', authRoutes);
router.use('/me', userRoutes);
router.use('/admin', adminRoutes);
router.use('/products', productRoutes);
router.use("/orders", orderRoutes);
export default router;