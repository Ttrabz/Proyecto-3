const { Router } = require("express");
const Product = require("../models/Product");

const router = Router();

router.get("/", async (req, res) => {
    try {
        let { 
            limit = 10, page = 1, sort, query } = req.query;
            limit = Number(limit);
            page = Number(page);
            const filter = {};
            if (query) {
            if (query === "true" || query === "false") {
            filter.status = query === "true";
            } else {
                filter.category = query;
            }
        }
        const sortOption = {};
        if (sort === "asc") sortOption.price = 1;
        if (sort === "desc") sortOption.price = -1;
        const totalProducts = await Product.countDocuments(filter);
        const totalPages = Math.ceil(totalProducts / limit);
        const products = await Product.find(filter)
        .sort(sortOption)
        .skip((page - 1) * limit)
        .limit(limit)
        .lean();
        res.status(200).json({
            status: "success",
            payload: products,
            totalPages,
            prevPage: page > 1 ? page - 1 : null,
            nextPage: page < totalPages ? page + 1 : null,
            page,
            hasPrevPage: page > 1,
            hasNextPage: page < totalPages,
            prevLink: page > 1 ? `/api/products?limit=${limit}&page=${page - 1}` : null,
            nextLink: page < totalPages ? `/api/products?limit=${limit}&page=${page + 1}` : null
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});
router.get("/:pid", async (req, res) => {
    try {
        const product = await Product.findById(req.params.pid).lean();
        if (!product) return res.status(404).json({ error: "Producto no encontrado" });
        res.status(200).json(product);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});
router.post("/", async (req, res) => {
    try {
        const created = await Product.create(req.body);
        res.status(201).json(created);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});
router.put("/:pid", async (req, res) => {
    try {
        const updated = await Product.findByIdAndUpdate(req.params.pid, req.body, {
        new: true
        });
        if (!updated) return res.status(404).json({ error: "Producto no encontrado" });
        res.status(200).json(updated);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});
router.delete("/:pid", async (req, res) => {
    try {
        const deleted = await Product.findByIdAndDelete(req.params.pid);
        if (!deleted) return res.status(404).json({ error: "Producto no encontrado" });
        res.status(200).json({ message: "Producto eliminado" });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;