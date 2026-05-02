import { Router } from 'express';
import {
  adminGetProducts, adminCreateProduct, adminUpdateProduct, adminDeleteProduct,
  adminCreateCategory, adminDeleteCategory,
  adminGetOrders, adminUpdateOrderStatus,
  adminGetUsers, adminGetStats,
} from '../controllers/admin.controller';
import { authenticate, requireAdmin } from '../middleware/auth.middleware';

const router = Router();

router.use(authenticate, requireAdmin);

router.get('/stats', adminGetStats);

router.get('/products', adminGetProducts);
router.post('/products', adminCreateProduct);
router.patch('/products/:id', adminUpdateProduct);
router.delete('/products/:id', adminDeleteProduct);

router.post('/categories', adminCreateCategory);
router.delete('/categories/:id', adminDeleteCategory);

router.get('/orders', adminGetOrders);
router.patch('/orders/:id/status', adminUpdateOrderStatus);

router.get('/users', adminGetUsers);

export default router;
