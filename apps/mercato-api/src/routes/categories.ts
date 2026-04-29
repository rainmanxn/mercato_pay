import { Router } from "express";

const categories = [
	{ id: "c1", name: "Drinks" },
	{ id: "c2", name: "Desserts" },
];

export const categoriesRouter = Router();

categoriesRouter.get("/api/v1/categories", (_req, res) => {
	res.json({ data: categories, error: null });
});
