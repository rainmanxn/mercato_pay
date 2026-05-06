import { type RequestHandler, Router } from 'express';
import { UnauthorizedError } from '../../common/errors';
import type { AuthService } from '../auth/auth.service';
import type { ProductsService } from './products.service';

type Deps = {
	productsService: ProductsService;
	authService: AuthService;
};

function requireSeller(authService: AuthService): RequestHandler {
	return async (req, res, next) => {
		try {
			const sellerId = req.headers['x-seller-id'];

			if (typeof sellerId !== 'string' || !sellerId) {
				next(new UnauthorizedError('x-seller-id header required'));
				return;
			}

			res.locals.sellerContext = await authService.requireSellerById(sellerId);
			next();
		} catch (error) {
			next(error);
		}
	};
}

export function createSellerProductsRouter(deps: Deps): Router {
	const router = Router();
	router.use(requireSeller(deps.authService));
	return router;
}
