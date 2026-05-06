import type { PrismaClient } from '@prisma/client';
import { UnauthorizedError } from '../../common/errors';
import type { SellerContext } from './auth.types';

export class AuthService {
	constructor(private readonly db: PrismaClient) {}

	async requireSellerById(sellerId: string): Promise<SellerContext> {
		const seller = await this.db.seller.findUnique({
			where: { id: sellerId },
			select: { id: true },
		});

		if (!seller) {
			throw new UnauthorizedError('Seller not found');
		}

		return { sellerId: seller.id };
	}
}
