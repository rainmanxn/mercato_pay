import 'dotenv/config';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '@prisma/client';

const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
	throw new Error('DATABASE_URL is required to run Prisma seed');
}

const adapter = new PrismaPg({ connectionString: databaseUrl });
const prisma = new PrismaClient({ adapter });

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
			categoryId: categoryBySlug.get('drinks')!,
		},
		{
			slug: 'iced-matcha-latte',
			name: 'Iced Matcha Latte',
			description: 'Ceremonial matcha with milk over ice.',
			priceCents: 1700,
			stock: 20,
			categoryId: categoryBySlug.get('drinks')!,
		},
		{
			slug: 'citrus-cold-brew',
			name: 'Citrus Cold Brew',
			description: 'Smooth cold brew with orange zest.',
			priceCents: 1600,
			stock: 18,
			categoryId: categoryBySlug.get('drinks')!,
		},
		{
			slug: 'ginger-lemon-tea',
			name: 'Ginger Lemon Tea',
			description: 'Hot herbal tea with fresh ginger.',
			priceCents: 900,
			stock: 30,
			categoryId: categoryBySlug.get('drinks')!,
		},
		{
			slug: 'chocolate-brownie',
			name: 'Chocolate Brownie',
			description: 'Dense brownie with dark chocolate chunks.',
			priceCents: 800,
			stock: 22,
			categoryId: categoryBySlug.get('desserts')!,
		},
		{
			slug: 'blueberry-cheesecake-slice',
			name: 'Blueberry Cheesecake Slice',
			description: 'Creamy cheesecake topped with blueberry compote.',
			priceCents: 1200,
			stock: 14,
			categoryId: categoryBySlug.get('desserts')!,
		},
		{
			slug: 'salted-caramel-tart',
			name: 'Salted Caramel Tart',
			description: 'Buttery tart shell with salted caramel filling.',
			priceCents: 1100,
			stock: 16,
			categoryId: categoryBySlug.get('desserts')!,
		},
		{
			slug: 'vanilla-croissant-pudding',
			name: 'Vanilla Croissant Pudding',
			description: 'Warm croissant pudding with vanilla glaze.',
			priceCents: 1000,
			stock: 12,
			categoryId: categoryBySlug.get('desserts')!,
		},
		{
			slug: 'grilled-chicken-panini',
			name: 'Grilled Chicken Panini',
			description: 'Toasted panini with chicken and pesto.',
			priceCents: 2200,
			stock: 10,
			categoryId: categoryBySlug.get('meals')!,
		},
		{
			slug: 'roasted-veggie-wrap',
			name: 'Roasted Veggie Wrap',
			description: 'Whole wheat wrap with roasted seasonal vegetables.',
			priceCents: 1900,
			stock: 11,
			categoryId: categoryBySlug.get('meals')!,
		},
		{
			slug: 'beef-teriyaki-rice-bowl',
			name: 'Beef Teriyaki Rice Bowl',
			description: 'Rice bowl with teriyaki beef and pickled vegetables.',
			priceCents: 2600,
			stock: 9,
			categoryId: categoryBySlug.get('meals')!,
		},
		{
			slug: 'mushroom-alfredo-pasta',
			name: 'Mushroom Alfredo Pasta',
			description: 'Creamy pasta with sauteed mushrooms.',
			priceCents: 2400,
			stock: 8,
			categoryId: categoryBySlug.get('meals')!,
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
