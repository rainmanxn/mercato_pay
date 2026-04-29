const categories = [
	{ id: "c1", name: "Drinks" },
	{ id: "c2", name: "Desserts" },
];

export function listCategories(): typeof categories {
	return categories;
}
