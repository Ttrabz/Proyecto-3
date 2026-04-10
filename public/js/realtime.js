const socket = io();

const productForm = document.getElementById("productForm");
const deleteForm = document.getElementById("deleteForm");
const productList = document.getElementById("productList");
const message = document.getElementById("message");

productForm.addEventListener("submit", (e) => {
    e.preventDefault();

    const formData = new FormData(productForm);
    const product = Object.fromEntries(formData.entries());

    socket.emit("addProduct", product);
    productForm.reset();
});

deleteForm.addEventListener("submit", (e) => {
    e.preventDefault();

    const formData = new FormData(deleteForm);
    const { pid } = Object.fromEntries(formData.entries());

    socket.emit("deleteProduct", pid);
    deleteForm.reset();
});

socket.on("updateProducts", (products) => {
    productList.innerHTML = "";

    products.forEach((product) => {
        const li = document.createElement("li");
        li.innerHTML = `
            <strong>${product.title}</strong> |
            Precio: ${product.price} |
            Stock: ${product.stock} |
            Categoría: ${product.category} |
            ID: ${product.id}
        `;
        productList.appendChild(li);
    });

    message.textContent = "Lista actualizada en tiempo real";
});

socket.on("errorMessage", (text) => {
    message.textContent = text;
});