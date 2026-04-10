const { Router } = require("express");
const Cart = require("../models/Cart");
const Product = require("../models/Product");

const router = Router();

router.post("/", async (req, res) => {
    try {
        const cart = await Cart.create({ products: [] });
        res.status(201).json(cart);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

router.get("/:cid", async (req, res) => {
    try {
        const cart = await Cart.findById(req.params.cid)
            .populate("products.product")
            .lean();

        if (!cart) return res.status(404).json({ error: "Carrito no encontrado" });

        res.status(200).json(cart);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

router.post("/:cid/product/:pid", async (req, res) => {
    try {
        const { cid, pid } = req.params;

        const cart = await Cart.findById(cid);
        if (!cart) return res.status(404).json({ error: "Carrito no encontrado" });

        const product = await Product.findById(pid);
        if (!product) return res.status(404).json({ error: "Producto no encontrado" });

        const productInCart = cart.products.find(
            item => item.product.toString() === pid
        );

        if (productInCart) {
            productInCart.quantity += 1;
        } else {
            cart.products.push({ product: pid, quantity: 1 });
        }

        await cart.save();

        return res.redirect(`/carts/${cid}`);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});
router.delete("/:cid/products/:pid", async (req, res) => {
    try {
        const { cid, pid } = req.params;

        const cart = await Cart.findById(cid);
        if (!cart) return res.status(404).json({ error: "Carrito no encontrado" });

        cart.products = cart.products.filter(
            item => item.product.toString() !== pid
        );

        await cart.save();
        res.status(200).json(cart);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

router.put("/:cid", async (req, res) => {
    try {
        const { cid } = req.params;
        const { products } = req.body;

        const updatedCart = await Cart.findByIdAndUpdate(
            cid,
            { products },
            { new: true }
        );

        if (!updatedCart) return res.status(404).json({ error: "Carrito no encontrado" });

        res.status(200).json(updatedCart);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

router.put("/:cid/products/:pid", async (req, res) => {
    try {
        const { cid, pid } = req.params;
        const { quantity } = req.body;

        const cart = await Cart.findById(cid);
        if (!cart) return res.status(404).json({ error: "Carrito no encontrado" });

        const productInCart = cart.products.find(
            item => item.product.toString() === pid
        );

        if (!productInCart) {
            return res.status(404).json({ error: "Producto no encontrado en el carrito" });
        }

        productInCart.quantity = quantity;
        await cart.save();

        res.status(200).json(cart);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

router.delete("/:cid", async (req, res) => {
    try {
        const cart = await Cart.findById(req.params.cid);
        if (!cart) return res.status(404).json({ error: "Carrito no encontrado" });

        cart.products = [];
        await cart.save();

        res.status(200).json(cart);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;