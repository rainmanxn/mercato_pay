-- CreateIndex
CREATE INDEX "Product_createdAt_id_idx" ON "Product"("createdAt", "id");

-- CreateIndex
CREATE INDEX "Product_priceCents_createdAt_id_idx" ON "Product"("priceCents", "createdAt", "id");

-- CreateIndex
CREATE INDEX "Product_name_createdAt_id_idx" ON "Product"("name", "createdAt", "id");
