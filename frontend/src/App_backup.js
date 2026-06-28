import React, { useState, useEffect } from "react";

function App() {
  const [products, setProducts] = useState([]);
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [quantity, setQuantity] = useState("");
  const [searchTerm, setSearchTerm] = useState("");

  const fetchProducts = async () => {
    const res = await fetch("http://127.0.0.1:5000/products");
    const data = await res.json();
    setProducts(data);
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const addProduct = async () => {
    if (!name || !price || !quantity) {
      alert("Please fill all fields");
      return;
    }

    await fetch("http://127.0.0.1:5000/products", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        name,
        price,
        quantity,
      }),
    });

    setName("");
    setPrice("");
    setQuantity("");

    fetchProducts();
  };

  const deleteProduct = async (id) => {
    await fetch(`http://127.0.0.1:5000/products/${id}`, {
      method: "DELETE",
    });

    fetchProducts();
  };

  const filteredProducts = products.filter((product) =>
    product.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const totalProducts = products.length;

  const lowStockProducts = products.filter(
    (product) => Number(product.quantity) < 10
  ).length;

  const inventoryValue = products.reduce(
    (total, product) =>
      total + Number(product.price) * Number(product.quantity),
    0
  );

  return (
    <div
      style={{
        padding: "30px",
        fontFamily: "Arial",
      }}
    >
      <h1>🚗 Motor Shop Inventory System</h1>

      <div
        style={{
          display: "flex",
          gap: "20px",
          marginBottom: "20px",
        }}
      >
        <div
          style={{
            border: "1px solid black",
            padding: "15px",
            width: "200px",
            borderRadius: "8px",
          }}
        >
          <h3>Total Products</h3>
          <h2>{totalProducts}</h2>
        </div>

        <div
          style={{
            border: "1px solid black",
            padding: "15px",
            width: "200px",
            borderRadius: "8px",
          }}
        >
          <h3>Low Stock Items</h3>
          <h2>{lowStockProducts}</h2>
        </div>

        <div
          style={{
            border: "1px solid black",
            padding: "15px",
            width: "200px",
            borderRadius: "8px",
          }}
        >
          <h3>Inventory Value</h3>
          <h2>₹{inventoryValue}</h2>
        </div>
      </div>

      <div style={{ marginBottom: "20px" }}>
        <input
          type="text"
          placeholder="Product Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          style={{
            padding: "10px",
            marginRight: "10px",
          }}
        />

        <input
          type="number"
          placeholder="Price"
          value={price}
          onChange={(e) => setPrice(e.target.value)}
          style={{
            padding: "10px",
            marginRight: "10px",
          }}
        />

        <input
          type="number"
          placeholder="Quantity"
          value={quantity}
          onChange={(e) => setQuantity(e.target.value)}
          style={{
            padding: "10px",
            marginRight: "10px",
          }}
        />

        <button
          onClick={addProduct}
          style={{
            padding: "10px 20px",
            cursor: "pointer",
          }}
        >
          Add Product
        </button>
      </div>

      <div style={{ marginBottom: "20px" }}>
        <input
          type="text"
          placeholder="🔍 Search Product"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          style={{
            padding: "10px",
            width: "300px",
          }}
        />
      </div>

      <hr />

      <h2>📦 Inventory</h2>

      {filteredProducts.length === 0 ? (
        <p>No products found.</p>
      ) : (
        filteredProducts.map((product) => (
          <div
            key={product.id}
            style={{
              border: "1px solid #ccc",
              padding: "15px",
              marginBottom: "10px",
              borderRadius: "5px",
            }}
          >
            <strong>{product.name}</strong>

            <p>Price: ₹{product.price}</p>

            <p>Quantity: {product.quantity}</p>

            <button
              onClick={() => deleteProduct(product.id)}
              style={{
                backgroundColor: "red",
                color: "white",
                border: "none",
                padding: "8px 12px",
                cursor: "pointer",
                borderRadius: "4px",
              }}
            >
              Delete
            </button>
          </div>
        ))
      )}
    </div>
  );
}

export default App;