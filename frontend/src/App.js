import React, { useState, useEffect } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
function App() {
  const [products, setProducts] = useState([]);
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [quantity, setQuantity] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [loggedIn, setLoggedIn] = useState(false);
  const [sellQty, setSellQty] = useState("");
const [username, setUsername] = useState("");
const [password, setPassword] = useState("");
const [editingId, setEditingId] = useState(null);
const [editName, setEditName] = useState("");
const [editPrice, setEditPrice] = useState("");
const [editQuantity, setEditQuantity] = useState("");
const [revenue, setRevenue] = useState(0);
const [sales, setSales] = useState([]);
  const fetchProducts = async () => {
    const res = await fetch("http://127.0.0.1:5000/products");
    const data = await res.json();
    setProducts(data);
  };
const fetchRevenue = async () => {
  const res = await fetch("http://127.0.0.1:5000/revenue");
  const data = await res.json();
  setRevenue(data.revenue);
};
const fetchSales = async () => {
  const res = await fetch("http://127.0.0.1:5000/sales");
  const data = await res.json();
  setSales(data);
};
useEffect(() => {
  fetchProducts();
  fetchRevenue();
  fetchSales();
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
  const startEdit = (product) => {
  setEditingId(product.id);
  setEditName(product.name);
  setEditPrice(product.price);
  setEditQuantity(product.quantity);
};

const saveEdit = async (id) => {
  await fetch(`http://127.0.0.1:5000/products/${id}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      name: editName,
      price: editPrice,
      quantity: editQuantity,
    }),
  });

  setEditingId(null);
  fetchProducts();
};
const sellProduct = async (id) => {
  
  if (!sellQty) {
    alert("Enter quantity");
    return;
  }
 const product = products.find((p) => p.id === id);

  if (Number(product.quantity) === 0) {
    alert("Out of Stock");
    return;
  }
  await fetch(`http://127.0.0.1:5000/sell/${id}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      quantity: sellQty,
    }),
  });

  setSellQty("");
  fetchProducts();
  fetchRevenue();
  fetchSales();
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
  const chartData = sales.map((sale) => ({
  name: sale.product_name,
  revenue: sale.amount,
}));
 const generateReport = () => {
  window.open(
    "http://127.0.0.1:5000/report",
    "_blank"
  );
};
  const handleLogin = () => {
  if (
    (username === "admin" && password === "admin123") ||
    (username === "staff" && password === "staff123")
  ) {
    setLoggedIn(true);
  } else {
    alert("Invalid Credentials");
  }
};
if (!loggedIn) {
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        marginTop: "100px",
      }}
    >
      <h1>Motor Shop Login</h1>

      <input
        type="text"
        placeholder="Username"
        value={username}
        onChange={(e) => setUsername(e.target.value)}
        style={{ padding: "10px", margin: "10px" }}
      />

      <input
        type="password"
        placeholder="Password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        style={{ padding: "10px", margin: "10px" }}
      />

      <button
        onClick={handleLogin}
        style={{
          padding: "10px 20px",
          cursor: "pointer",
        }}
      >
        Login
      </button>

      <p>
        Demo Login:
        <br />
        admin / admin123
      </p>
    </div>
  );
}
 

  return (
    <div
      style={{
        padding: "30px",
        fontFamily: "Arial",
      }}
    >
      <h1>🚗 Motor Shop Inventory System</h1>
      <button
  onClick={generateReport}
  style={{
    padding: "10px 20px",
    backgroundColor: "purple",
    color: "white",
    border: "none",
    borderRadius: "5px",
    cursor: "pointer",
    marginBottom: "20px",
  }}
>
  Generate PDF Report
</button>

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
          <h3>⚠ Low Stock Items</h3>
          <h2>{lowStockProducts}</h2>
        </div>

      <div
  style={{
    border: "2px solid red",
    padding: "15px",
    width: "200px",
    borderRadius: "8px",
    backgroundColor: "#fff3f3",
  }}
>
  <h3>Inventory Value</h3>
  <h2>₹{inventoryValue}</h2>
</div>

<div
  style={{
    border: "1px solid green",
    padding: "15px",
    width: "200px",
    borderRadius: "8px",
    backgroundColor: "#f0fff0",
  }}
>
  <h3>Total Revenue</h3>
  <h2>₹{revenue}</h2>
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
            {editingId === product.id ? (
  <>
    <input
      value={editName}
      onChange={(e) => setEditName(e.target.value)}
    />

    <input
      value={editPrice}
      onChange={(e) => setEditPrice(e.target.value)}
    />

    <input
      value={editQuantity}
      onChange={(e) => setEditQuantity(e.target.value)}
    />

    <button
      onClick={() => saveEdit(product.id)}
    >
      Save
    </button>
  </>
) : (
  <>
    <strong>{product.name}</strong>

    <p>Price: ₹{product.price}</p>

    <p>Quantity: {product.quantity}</p>
    {Number(product.quantity) < 10 && (
  <p
    style={{
      color: "red",
      fontWeight: "bold",
    }}
  >
    ⚠ LOW STOCK
  </p>
)}
  </>
  
)}
<input
  type="number"
  placeholder="Qty"
  value={sellQty}
  onChange={(e) => setSellQty(e.target.value)}
  style={{
    marginRight: "10px",
    width: "80px",
  }}
/>

<button
  disabled={Number(product.quantity) === 0}
  onClick={() => sellProduct(product.id)}
  style={{
    backgroundColor:
      Number(product.quantity) === 0 ? "gray" : "orange",
    color: "white",
    border: "none",
    padding: "8px 12px",
    cursor:
      Number(product.quantity) === 0
        ? "not-allowed"
        : "pointer",
    borderRadius: "4px",
    marginRight: "10px",
  }}
>
  Sell
</button>
<button
  onClick={() => startEdit(product)}
  style={{
    backgroundColor: "green",
    color: "white",
    border: "none",
    padding: "8px 12px",
    cursor: "pointer",
    borderRadius: "4px",
    marginRight: "10px",
  }}
>
  Edit
</button>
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
      <hr />
<hr />

<h2>📊 Revenue Analysis</h2>

<BarChart
  width={700}
  height={300}
  data={chartData}
>
  <CartesianGrid strokeDasharray="3 3" />
  <XAxis dataKey="name" />
  <YAxis />
  <Tooltip />
  <Bar dataKey="revenue" />
</BarChart>
<h2>📈 Sales History</h2>

{sales.length === 0 ? (
  <p>No sales yet.</p>
) : (
  sales.map((sale, index) => (
    <div
      key={index}
      style={{
        border: "1px solid #ccc",
        padding: "10px",
        marginBottom: "10px",
        borderRadius: "5px",
      }}
    >
      <strong>{sale.product_name}</strong>

      <p>Quantity Sold: {sale.quantity}</p>

      <p>Revenue: ₹{sale.amount}</p>
    </div>
  ))
)}
    </div>
  );
}

export default App;