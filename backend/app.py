from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer
from reportlab.lib.styles import getSampleStyleSheet
from bson import ObjectId
from flask import Flask, request, jsonify
from flask_cors import CORS
from pymongo import MongoClient
from flask import send_file
from reportlab.pdfgen import canvas



app = Flask(__name__)
CORS(app)

client = MongoClient(
    "mongodb+srv://sagnikhalder06_db_user:uK4tMlW77fdhpQUD@cluster0.1amzwnm.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0"
)

db = client["motor_shop"]

collection = db["products"]
sales_collection = db["sales"]


@app.route('/')
def home():
    return jsonify({
        "message": "MongoDB Connected"
    })


@app.route('/products', methods=['GET'])
def get_products():

    products = []

    for p in collection.find():
        products.append({
            "id": str(p["_id"]),
            "name": p["name"],
            "price": p["price"],
            "quantity": p["quantity"]
        })

    return jsonify(products)


@app.route('/products', methods=['POST'])
def add_product():

    data = request.json

    product = {
        "name": data["name"],
        "price": data["price"],
        "quantity": data["quantity"]
    }

    collection.insert_one(product)

    return jsonify({
        "message": "Product Added"
    })


@app.route('/products/<id>', methods=['DELETE'])
def delete_product(id):

    collection.delete_one({
        "_id": ObjectId(id)
    })

    return jsonify({
        "message": "Deleted"
    })


@app.route('/products/<id>', methods=['PUT'])
def update_product(id):

    data = request.json

    collection.update_one(
        {"_id": ObjectId(id)},
        {
            "$set": {
                "name": data["name"],
                "price": data["price"],
                "quantity": data["quantity"]
            }
        }
    )

    return jsonify({
        "message": "Updated"
    })


@app.route('/sell/<id>', methods=['POST'])
def sell_product(id):

    data = request.json

    qty_to_sell = int(data["quantity"])

    product = collection.find_one({
        "_id": ObjectId(id)
    })

    if not product:
        return jsonify({
            "message": "Product not found"
        }), 404

    current_qty = int(product["quantity"])

    if qty_to_sell > current_qty:
        return jsonify({
            "message": "Not enough stock"
        }), 400

    new_qty = current_qty - qty_to_sell

    sale_amount = qty_to_sell * int(product["price"])

    sales_collection.insert_one({
        "product_name": product["name"],
        "quantity": qty_to_sell,
        "amount": sale_amount
    })

    collection.update_one(
        {"_id": ObjectId(id)},
        {
            "$set": {
                "quantity": str(new_qty)
            }
        }
    )

    return jsonify({
        "message": "Sale Recorded"
    })


@app.route('/revenue', methods=['GET'])
def get_revenue():

    total_revenue = 0

    for sale in sales_collection.find():
        total_revenue += sale["amount"]

    return jsonify({
        "revenue": total_revenue
    })

@app.route('/report')
def generate_report():

    pdf = canvas.Canvas("inventory_report.pdf")

    pdf.drawString(100, 800, "Motor Shop Inventory Report")

    y = 760

    for p in collection.find():
        pdf.drawString(
            100,
            y,
            f"{p['name']} | Price: {p['price']} | Qty: {p['quantity']}"
        )
        y -= 20

    pdf.save()

    return send_file(
        "inventory_report.pdf",
        as_attachment=True
    )
@app.route('/sales', methods=['GET'])
def get_sales():

    sales = []

    for sale in sales_collection.find():
        sales.append({
            "product_name": sale["product_name"],
            "quantity": sale["quantity"],
            "amount": sale["amount"]
        })

    return jsonify(sales)
if __name__ == "__main__":
    app.run(debug=True)