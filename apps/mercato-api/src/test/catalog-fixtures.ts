import type { Category, Product, Seller } from '@prisma/client';

import { prisma } from '../db/prisma';

type FixtureUser = {
	id: string;
	email: string;
};

type FixtureSeller = Pick<Seller, 'id' | 'name' | 'userId'>;
type FixtureCategory = Pick<Category, 'id' | 'slug' | 'name'>;
type FixtureProduct = Pick<
	Product,
	'id' | 'sellerId' | 'categoryId' | 'slug' | 'name' | 'priceCents' | 'createdAt'
>;

type CreateFixtureProductInput = {
	sellerId: string;
	categoryId: string;
	slug: string;
	name: string;
	description: string;
	priceCents: number;
	stock: number;
	createdAt: Date;
};

export type CatalogFixture = {
	prefix: string;
	sellers: {
		alpha: FixtureSeller;
		beta: FixtureSeller;
	};
	categories: {
		drinks: FixtureCategory;
		desserts: FixtureCategory;
		meals: FixtureCategory;
	};
	products: FixtureProduct[];
	addProduct: (input: Omit<CreateFixtureProductInput, 'description'>) => Promise<FixtureProduct>;
};

export async function withCatalogFixture<T>(
	run: (fixture: CatalogFixture) => Promise<T>,
): Promise<T> {
	const fixture = await createCatalogFixture();

	try {
		return await run(fixture);
	} finally {
		await cleanupCatalogFixture(fixture.prefix);
	}
}

async function createCatalogFixture(): Promise<CatalogFixture> {
	const prefix = `task6-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

	const [alphaUser, betaUser] = await Promise.all([
		createFixtureUser(`${prefix}-alpha@example.test`, `${prefix} Alpha Owner`),
		createFixtureUser(`${prefix}-beta@example.test`, `${prefix} Beta Owner`),
	]);

	const [alphaSeller, betaSeller] = await Promise.all([
		prisma.seller.create({
			data: {
				userId: alphaUser.id,
				name: `${prefix} Alpha Seller`,
			},
			select: {
				id: true,
				name: true,
				userId: true,
			},
		}),
		prisma.seller.create({
			data: {
				userId: betaUser.id,
				name: `${prefix} Beta Seller`,
			},
			select: {
				id: true,
				name: true,
				userId: true,
			},
		}),
	]);

	const [drinksCategory, dessertsCategory, mealsCategory] = await Promise.all([
		createFixtureCategory(`${prefix}-drinks`, `${prefix} Drinks`),
		createFixtureCategory(`${prefix}-desserts`, `${prefix} Desserts`),
		createFixtureCategory(`${prefix}-meals`, `${prefix} Meals`),
	]);

	// CreatedAt values are explicit so pagination tests can reason about order.
	const products = await Promise.all([
		createFixtureProduct({
			sellerId: alphaSeller.id,
			categoryId: drinksCategory.id,
			slug: `${prefix}-citrus-tonic`,
			name: `${prefix} Citrus Tonic`,
			description: `${prefix} Bright citrus tonic for drinks filter coverage`,
			priceCents: 1200,
			stock: 20,
			createdAt: new Date('2026-01-01T10:00:06.000Z'),
		}),
		createFixtureProduct({
			sellerId: betaSeller.id,
			categoryId: mealsCategory.id,
			slug: `${prefix}-pepper-bowl`,
			name: `${prefix} Pepper Bowl`,
			description: `${prefix} Savory bowl that should match search filters`,
			priceCents: 2400,
			stock: 10,
			createdAt: new Date('2026-01-01T10:00:05.000Z'),
		}),
		createFixtureProduct({
			sellerId: alphaSeller.id,
			categoryId: dessertsCategory.id,
			slug: `${prefix}-cocoa-cake`,
			name: `${prefix} Cocoa Cake`,
			description: `${prefix} Dessert entry for category coverage`,
			priceCents: 1500,
			stock: 12,
			createdAt: new Date('2026-01-01T10:00:04.000Z'),
		}),
		createFixtureProduct({
			sellerId: betaSeller.id,
			categoryId: mealsCategory.id,
			slug: `${prefix}-garden-wrap`,
			name: `${prefix} Garden Wrap`,
			description: `${prefix} Lunch option for seller filter coverage`,
			priceCents: 1800,
			stock: 14,
			createdAt: new Date('2026-01-01T10:00:03.000Z'),
		}),
		createFixtureProduct({
			sellerId: alphaSeller.id,
			categoryId: drinksCategory.id,
			slug: `${prefix}-espresso-shot`,
			name: `${prefix} Espresso Shot`,
			description: `${prefix} Strong drink for pagination coverage`,
			priceCents: 900,
			stock: 22,
			createdAt: new Date('2026-01-01T10:00:02.000Z'),
		}),
	]);

	return {
		prefix,
		sellers: {
			alpha: alphaSeller,
			beta: betaSeller,
		},
		categories: {
			drinks: drinksCategory,
			desserts: dessertsCategory,
			meals: mealsCategory,
		},
		products,
		addProduct: async (input) =>
			createFixtureProduct({
				...input,
				description: `${input.name} inserted during pagination regression test`,
			}),
	};
}

async function createFixtureUser(
	email: string,
	name: string,
): Promise<FixtureUser> {
	return prisma.user.create({
		data: {
			email,
			name,
		},
		select: {
			id: true,
			email: true,
		},
	});
}

async function createFixtureCategory(
	slug: string,
	name: string,
): Promise<FixtureCategory> {
	return prisma.category.create({
		data: {
			slug,
			name,
		},
		select: {
			id: true,
			slug: true,
			name: true,
		},
	});
}

async function createFixtureProduct(
	input: CreateFixtureProductInput,
): Promise<FixtureProduct> {
	const product = await prisma.product.create({
		data: {
			sellerId: input.sellerId,
			categoryId: input.categoryId,
			slug: input.slug,
			name: input.name,
			description: input.description,
			priceCents: input.priceCents,
			currency: 'USD',
			stock: input.stock,
			createdAt: input.createdAt,
			updatedAt: input.createdAt,
		},
		select: {
			id: true,
			sellerId: true,
			categoryId: true,
			slug: true,
			name: true,
			priceCents: true,
			createdAt: true,
		},
	});

	return product;
}

async function cleanupCatalogFixture(prefix: string): Promise<void> {
	const sellers = await prisma.seller.findMany({
		where: {
			name: {
				startsWith: prefix,
			},
		},
		select: {
			id: true,
			userId: true,
		},
	});

	await prisma.product.deleteMany({
		where: {
			slug: {
				startsWith: prefix,
			},
		},
	});

	await prisma.category.deleteMany({
		where: {
			slug: {
				startsWith: prefix,
			},
		},
	});

	if (sellers.length > 0) {
		await prisma.seller.deleteMany({
			where: {
				id: {
					in: sellers.map((seller) => seller.id),
				},
			},
		});

		await prisma.user.deleteMany({
			where: {
				id: {
					in: sellers.map((seller) => seller.userId),
				},
			},
		});
	}
}
