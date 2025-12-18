const express = require('express');
const mongoose = require('mongoose');
const app = express();

// 1. Database Connection String
// 'SmartPanDB' is the name of your database in the cloud
const dbURI = 'mongodb+srv://khadiryassine:khadir123@cluster0.cmozljg.mongodb.net/SmartPanDB?retryWrites=true&w=majority';

mongoose.connect(dbURI)
    .then(async () => {
        console.log('Connected to MongoDB Atlas! ✅');

        try {
            const count = await Product.countDocuments();
            if (count === 0) {
                const initial = [
                    { name: 'Smart Airfryer Pro', price: 129.99, category: 'cooking', image: 'images/airfair.png' },
                    { name: 'Digital Electric Kettle', price: 45.00, category: 'drinking', image: 'images/Smartkettle.png' },
                    { name: 'Smart Autocuiseur', price: 89.50, category: 'cooking', image: 'images/Smartautocuiseur.png' },
                    { name: 'Precision Kitchen Scale', price: 19.99, category: 'accessories', image: 'images/SmartKitchenScale.png' },
                    { name: 'Smart Coffee Machine', price: 249.00, category: 'drinking', image: 'images/coffe.png' },
                    { name: 'High-Speed Smart Blender', price: 75.00, category: 'cooking', image: 'images/blender.png' }
                ];
                await Product.insertMany(initial);
                console.log('Inserted initial demo products ✅');
            } else {
                console.log(`Database already has ${count} products.`);
            }
        } catch (err) {
            console.error('Error checking/inserting demo products:', err);
        }

    })
    .catch((err) => console.error('Connection error ❌:', err));

// 2. Product Schema & Model
// Defines how a product looks in our database
const productSchema = new mongoose.Schema({
    name: { type: String, required: true },
    price: { type: Number, required: true },
    category: String,
    image: String
});

const Product = mongoose.model('Product', productSchema);

// 3. Application Settings
app.set('view engine', 'ejs');
app.use(express.static('public')); // To serve images and CSS from the public folder

// 4. Routes

// --- [A] Seed Data Route ---
// Purpose: Fills the database with initial products if the collection is empty
app.get('/seed-data', async (req, res) => {
    try {
        // 1. مسح كل المنتجات القديمة من قاعدة البيانات تماماً
        await Product.deleteMany({});
        console.log("Old data cleared.");

        // 2. قائمة المنتجات بالمسارات التي اختبرتها ونجحت (بدءاً بـ /)
        const mockProducts = [
            { name: 'Smart Airfryer Pro', price: 129.99, category: 'cooking', image: 'images/airfair.png' },
            { name: 'Digital Electric Kettle', price: 45.00, category: 'drinking', image: 'images/Smartkettle.png' },
            { name: 'Smart Autocuiseur', price: 89.50, category: 'cooking', image: 'images/Smartautocuiseur.png' },
            { name: 'Precision Kitchen Scale', price: 19.99, category: 'accessories', image: 'images/SmartKitchenScale.png' },
            { name: 'Smart Coffee Machine', price: 249.00, category: 'drinking', image: 'images/coffe.png' },
            { name: 'High-Speed Smart Blender', price: 75.00, category: 'cooking', image: 'images/blender.png' }
        ];

        // 3. إدخال البيانات الجديدة
        await Product.insertMany(mockProducts);
        
        res.send('<h1>Success! ✅</h1><p>Database updated with correct image paths. <a href="/">Go to Homepage</a></p>');
    } catch (error) {
        res.status(500).send('Error: ' + error.message);
    }
});


// --- [B] Home Page Route ---
// Purpose: Fetch and display products with search and category filters
app.get('/', async (req, res) => {
    try {
        const { category, search } = req.query; // Extract query parameters from URL
        let filter = {};

        if (category) filter.category = category;
        if (search) filter.name = { $regex: search, $options: 'i' }; // Case-insensitive search

        // .lean() converts Mongoose documents into plain JavaScript objects for better EJS performance
        const productsFromDB = await Product.find(filter).lean();
        
        res.render('index', { productList: productsFromDB });
    } catch (err) {
        res.status(500).send('Server Error: ' + err.message);
    }
});

// --- [C] Product Details Route ---
// Purpose: Show full info for a single product using its unique ID
app.get('/product/:id', async (req, res) => {
    try {
        const product = await Product.findById(req.params.id).lean();
        if (product) {
            res.render('product-details', { product });
        } else {
            res.status(404).send('Product not found');
        }
    } catch (err) {
        res.status(500).send('Invalid product ID');
    }
});

// 5. Server Initialization
const PORT = 3000;
app.listen(PORT, () => {
    console.log(`🚀 Server started on http://localhost:${PORT}`);
});