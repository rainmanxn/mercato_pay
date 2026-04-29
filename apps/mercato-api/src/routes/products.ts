import { Router } from "express";

import { NotFoundError } from "../common/errors";

const products = [
	{ id: "p1", name: "Coffee", priceCents: 1500 },
	{ id: "p2", name: "Tea", priceCents: 900 },
];

export const productsRouter = Router();

productsRouter.get("/api/v1/products", (_req, res) => {
	res.json({ data: products, error: null });
});

productsRouter.get("/api/v1/products/:id", (req, res) => {
	const product = products.find((item) => item.id === req.params.id);

	if (!product) {
		throw new NotFoundError("Product not found");
	}

	res.json({ data: product, error: null });
});
