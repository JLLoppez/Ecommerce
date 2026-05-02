import { Router } from 'express';
import { getProducts, getProduct, getCategories } from '../controllers/product.controller';

const router = Router();

router.get('/', getProducts);
router.get('/categories', getCategories);
router.get('/:slug', getProduct);

export default router;
