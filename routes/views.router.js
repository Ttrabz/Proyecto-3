const { Router } = require("express");
const Product = require("../models/Product");
const Cart = require("../models/Cart");
const router = Router();

router.get("/", (req, res) => {
    res.redirect("/products");
});

router.get("/products", async (req, res) => {
    try {
        let { limit = 10, page = 1, sort, query } = req.query;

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
        const totalPages = Math.ceil(totalProducts / limit) || 1;
        const products = await Product.find(filter)
            .sort(sortOption)
            .skip((page - 1) * limit)
            .limit(limit)
            .lean();
        const prevLink = page > 1
            ? `/products?limit=${limit}&page=${page - 1}${sort ? `&sort=${sort}` : ""}${query ? `&query=${query}` : ""}`
            : null;
        const nextLink = page < totalPages
            ? `/products?limit=${limit}&page=${page + 1}${sort ? `&sort=${sort}` : ""}${query ? `&query=${query}` : ""}`
            : null;
            res.render("home", {
                products,
                hasPrevPage: page > 1,
                hasNextPage: page < totalPages,
                prevLink,
                nextLink,
                page,
                totalPages
            });
    } catch (error) {
        res.status(500).send("Error al cargar productos");
    }
});
router.get("/products/:pid", async (req, res) => {
    try {
        const product = await Product.findById(req.params.pid).lean();

        if (!product) {
            return res.status(404).send("Producto no encontrado");
        }
        res.render("productDetail", { product });
    } catch (error) {
        res.status(500).send("Error al cargar el producto");
    }
});
router.get("/carts/:cid", async (req, res) => {
    try {
        const cart = await Cart.findById(req.params.cid)
            .populate("products.product")
            .lean();
        if (!cart) {
            return res.status(404).send("Carrito no encontrado");
        }
        res.render("cart", { cart });
    } catch (error) {
        res.status(500).send("Error al cargar el carrito");
    }
});

module.exports = router;