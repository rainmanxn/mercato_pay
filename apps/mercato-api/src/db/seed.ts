import 'dotenv/config';
import { createPrismaClient } from './prisma-client';

const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
	throw new Error('DATABASE_URL is required to run Prisma seed');
}

const prisma = createPrismaClient(databaseUrl);

function getCategoryId(
	categoryBySlug: Map<string, string>,
	slug: string,
): string {
	const categoryId = categoryBySlug.get(slug);

	if (!categoryId) {
		throw new Error(`Missing seeded category for slug: ${slug}`);
	}

	return categoryId;
}

async function main(): Promise<void> {
	const users = [
		{
			email: 'seller@mercato.dev',
			name: 'Demo Seller Owner',
		},
	];

	for (const user of users) {
		await prisma.user.upsert({
			where: { email: user.email },
			update: user,
			create: user,
		});
	}

	const sellerUser = await prisma.user.findUniqueOrThrow({
		where: { email: 'seller@mercato.dev' },
	});

	const seller = await prisma.seller.upsert({
		where: { userId: sellerUser.id },
		update: {},
		create: {
			userId: sellerUser.id,
			name: 'Mercato Demo Shop',
		},
	});

	const categories = [
		{ slug: 'drinks', name: 'Drinks' },
		{ slug: 'desserts', name: 'Desserts' },
		{ slug: 'meals', name: 'Meals' },
	];

	for (const category of categories) {
		await prisma.category.upsert({
			where: { slug: category.slug },
			update: category,
			create: category,
		});
	}

	const categoryList = await prisma.category.findMany({
		where: {
			slug: {
				in: categories.map((category) => category.slug),
			},
		},
	});

	const categoryBySlug = new Map(
		categoryList.map((category: { slug: string; id: string }) => [
			category.slug,
			category.id,
		]),
	);

	const products = [
		{
			slug: 'ethiopian-filter-coffee',
			name: 'Ethiopian Filter Coffee',
			description: 'Bright single-origin filter coffee.',
			priceCents: 1500,
			stock: 25,
			categoryId: getCategoryId(categoryBySlug, 'drinks'),
			currency: 'USD',
		},
		{
			slug: 'iced-matcha-latte',
			name: 'Iced Matcha Latte',
			description: 'Ceremonial matcha with milk over ice.',
			priceCents: 1700,
			stock: 20,
			categoryId: getCategoryId(categoryBySlug, 'drinks'),
			currency: 'USD',
		},
		{
			slug: 'citrus-cold-brew',
			name: 'Citrus Cold Brew',
			description: 'Smooth cold brew with orange zest.',
			priceCents: 1600,
			stock: 18,
			categoryId: getCategoryId(categoryBySlug, 'drinks'),
			currency: 'USD',
		},
		{
			slug: 'ginger-lemon-tea',
			name: 'Ginger Lemon Tea',
			description: 'Hot herbal tea with fresh ginger.',
			priceCents: 900,
			stock: 30,
			categoryId: getCategoryId(categoryBySlug, 'drinks'),
			currency: 'USD',
		},
		{
			slug: 'chocolate-brownie',
			name: 'Chocolate Brownie',
			description: 'Dense brownie with dark chocolate chunks.',
			priceCents: 800,
			stock: 22,
			categoryId: getCategoryId(categoryBySlug, 'desserts'),
			currency: 'USD',
		},
		{
			slug: 'blueberry-cheesecake-slice',
			name: 'Blueberry Cheesecake Slice',
			description: 'Creamy cheesecake topped with blueberry compote.',
			priceCents: 1200,
			stock: 14,
			categoryId: getCategoryId(categoryBySlug, 'desserts'),
			currency: 'USD',
		},
		{
			slug: 'salted-caramel-tart',
			name: 'Salted Caramel Tart',
			description: 'Buttery tart shell with salted caramel filling.',
			priceCents: 1100,
			stock: 16,
			categoryId: getCategoryId(categoryBySlug, 'desserts'),
			currency: 'USD',
		},
		{
			slug: 'vanilla-croissant-pudding',
			name: 'Vanilla Croissant Pudding',
			description: 'Warm croissant pudding with vanilla glaze.',
			priceCents: 1000,
			stock: 12,
			categoryId: getCategoryId(categoryBySlug, 'desserts'),
			currency: 'USD',
		},
		{
			slug: 'grilled-chicken-panini',
			name: 'Grilled Chicken Panini',
			description: 'Toasted panini with chicken and pesto.',
			priceCents: 2200,
			stock: 10,
			categoryId: getCategoryId(categoryBySlug, 'meals'),
			currency: 'USD',
		},
		{
			slug: 'roasted-veggie-wrap',
			name: 'Roasted Veggie Wrap',
			description: 'Whole wheat wrap with roasted seasonal vegetables.',
			priceCents: 1900,
			stock: 11,
			categoryId: getCategoryId(categoryBySlug, 'meals'),
			currency: 'USD',
		},
		{
			slug: 'beef-teriyaki-rice-bowl',
			name: 'Beef Teriyaki Rice Bowl',
			description: 'Rice bowl with teriyaki beef and pickled vegetables.',
			priceCents: 2600,
			stock: 9,
			categoryId: getCategoryId(categoryBySlug, 'meals'),
			currency: 'USD',
		},
		{
			slug: 'mushroom-alfredo-pasta',
			name: 'Mushroom Alfredo Pasta',
			description: 'Creamy pasta with sauteed mushrooms.',
			priceCents: 2400,
			stock: 8,
			categoryId: getCategoryId(categoryBySlug, 'meals'),
			currency: 'USD',
		},
	];

	for (const product of products) {
		await prisma.product.upsert({
			where: { slug: product.slug },
			update: product,
			create: {
				...product,
				sellerId: seller.id,
			},
		});
	}
}

main()
	.then(async () => {
		await prisma.$disconnect();
	})
	.catch(async (error) => {
		console.error(error);
		await prisma.$disconnect();
		process.exit(1);
	});
