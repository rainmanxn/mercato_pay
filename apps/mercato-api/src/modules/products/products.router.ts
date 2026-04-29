import { Router } from "express";

import { getProductById, listProducts } from "./products.controller";

export const productsRouter = Router();

productsRouter.get("/", (_req, res) => {
	res.json({ data: listProducts(), error: null });
});

productsRouter.get("/:id", (req, res) => {
	res.json({ data: getProductById(req.params.id), error: null });
});
