const { query, pool } = require('./config/db');

const categories = [
    { id: 1, name: "Classic Sodas", slug: "classic-sodas", description: "Timeless flavors that never go out of style", image: "https://images.unsplash.com/photo-1622483767028-3f66f32aef97?w=400" },
    { id: 2, name: "Energy Drinks", slug: "energy-drinks", description: "Power up your day with natural energy", image: "https://images.unsplash.com/photo-1527960471264-932f39eb5846?w=400" },
    { id: 3, name: "Sparkling Water", slug: "sparkling-water", description: "Pure refreshment with zero calories", image: "https://images.unsplash.com/photo-1523362628745-0c100150b504?w=400" },
    { id: 4, name: "Fruit Fizz", slug: "fruit-fizz", description: "Real fruit flavor with effervescent bubbles", image: "https://images.unsplash.com/photo-1534353473418-4cfa6c56fd38?w=400" }
];

const products = [
    { id: 1, name: "Ocean Breeze Cola", description: "A refreshing twist on classic cola with hints of tropical citrus and a smooth, crisp finish. Made with natural cane sugar.", price: 2.99, originalPrice: 3.49, image: "https://images.unsplash.com/photo-1629203851122-3726ecdf080e?w=400", category: "Classic Sodas", flavor: "Cola Citrus", size: "355ml", stock: 150, rating: 4.8, reviews: 234, isNew: true, isFeatured: true, ingredients: ["Carbonated Water", "Natural Cane Sugar", "Natural Flavors", "Citric Acid", "Caramel Color"], nutritionFacts: { calories: 140, sugar: "35g" } },
    { id: 2, name: "Sunset Mango Fizz", description: "Exotic mango blended with sparkling water for a tropical escape in every sip. No artificial sweeteners.", price: 3.49, image: "https://images.unsplash.com/photo-1625772299848-391b6a87d7b3?w=400", category: "Fruit Fizz", flavor: "Mango", size: "330ml", stock: 89, rating: 4.9, reviews: 189, isFeatured: true, ingredients: ["Sparkling Water", "Mango Puree", "Natural Sweeteners", "Vitamin C"], nutritionFacts: { calories: 90, sugar: "20g" } },
    { id: 3, name: "Arctic Mint Splash", description: "Cool peppermint meets crisp sparkling water for an invigorating experience that awakens your senses.", price: 2.49, image: "https://images.unsplash.com/photo-1558645836-e44122a743ee?w=400", category: "Sparkling Water", flavor: "Mint", size: "500ml", stock: 200, rating: 4.6, reviews: 156, ingredients: ["Carbonated Water", "Natural Mint Extract", "Natural Flavors"], nutritionFacts: { calories: 0, sugar: "0g" } },
    { id: 4, name: "Thunder Bolt Energy", description: "Unleash your potential with natural caffeine from green tea, B-vitamins, and zero sugar. Clean energy without the crash.", price: 3.99, image: "https://images.unsplash.com/photo-1527960471264-932f39eb5846?w=400", category: "Energy Drinks", flavor: "Citrus Blast", size: "473ml", stock: 120, rating: 4.7, reviews: 312, isNew: true, isFeatured: true, ingredients: ["Carbonated Water", "Green Tea Extract", "B-Vitamins", "Taurine", "Natural Flavors"], nutritionFacts: { calories: 10, sugar: "0g", caffeine: "150mg" } },
    { id: 5, name: "Berry Burst Soda", description: "A vibrant blend of wild berries with a fizzy kick. Made with real berry extracts and natural sweeteners.", price: 2.79, image: "https://images.unsplash.com/photo-1624517452488-04869289c4ca?w=400", category: "Classic Sodas", flavor: "Mixed Berry", size: "355ml", stock: 175, rating: 4.5, reviews: 198, ingredients: ["Carbonated Water", "Berry Extracts", "Natural Sweeteners", "Citric Acid"], nutritionFacts: { calories: 120, sugar: "28g" } },
    { id: 6, name: "Lime Zest Sparkler", description: "Zesty lime with a hint of ginger creates a perfectly balanced, effervescent drink that refreshes and revitalizes.", price: 2.99, originalPrice: 3.29, image: "https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?w=400", category: "Sparkling Water", flavor: "Lime Ginger", size: "330ml", stock: 95, rating: 4.8, reviews: 145, isFeatured: true, ingredients: ["Sparkling Water", "Lime Juice", "Ginger Extract", "Natural Flavors"], nutritionFacts: { calories: 5, sugar: "1g" } },
    { id: 7, name: "Peach Paradise", description: "Sweet Georgia peaches meet sparkling perfection. A summer favorite that tastes like sunshine in a bottle.", price: 3.29, image: "https://images.unsplash.com/photo-1534353473418-4cfa6c56fd38?w=400", category: "Fruit Fizz", flavor: "Peach", size: "355ml", stock: 68, rating: 4.9, reviews: 223, isNew: true, ingredients: ["Sparkling Water", "Peach Puree", "Natural Sweeteners", "Vitamin C"], nutritionFacts: { calories: 85, sugar: "18g" } },
    { id: 8, name: "Voltage Rush", description: "Maximum energy with tropical flavors. Packed with electrolytes and natural caffeine for peak performance.", price: 4.49, image: "https://images.unsplash.com/photo-1622543925917-763c34d1a86e?w=400", category: "Energy Drinks", flavor: "Tropical Storm", size: "500ml", stock: 85, rating: 4.6, reviews: 267, ingredients: ["Carbonated Water", "Electrolytes", "Natural Caffeine", "Tropical Extracts", "B-Vitamins"], nutritionFacts: { calories: 15, sugar: "2g", caffeine: "200mg" } }
];

const sectionsData = [
    { id: 1, title: "Featured Products", type: "featured", isHidden: false, displayOrder: 1 },
    { id: 2, title: "New Arrivals", type: "new-arrivals", isHidden: false, displayOrder: 2 },
    { id: 3, title: "Shop by Category", type: "categories", isHidden: false, displayOrder: 3 },
    { id: 4, title: "Best Sellers", type: "best-sellers", isHidden: false, displayOrder: 4 }
];

async function seed() {
    const client = await pool.connect();
    try {
        const getCols = async (table) => {
            const res = await client.query("SELECT column_name, data_type FROM information_schema.columns WHERE table_name = $1", [table]);
            return res.rows;
        };

        const catColsInfo = await getCols('categories');
        const prodColsInfo = await getCols('products');
        const secColsInfo = await getCols('sections');

        const catCols = catColsInfo.map(c => c.column_name);
        const prodCols = prodColsInfo.map(c => c.column_name);
        const secCols = secColsInfo.map(c => c.column_name);

        const isUuid = (tableCols) => tableCols.some(c => c.column_name === 'id' && c.data_type === 'uuid');

        const catIsUuid = isUuid(catColsInfo);
        const prodIsUuid = isUuid(prodColsInfo);
        const secIsUuid = isUuid(secColsInfo);

        await client.query('BEGIN');

        console.log('Clearing existing data...');
        await client.query('DELETE FROM order_items');
        await client.query('DELETE FROM orders');
        await client.query('DELETE FROM products');
        await client.query('DELETE FROM categories');
        await client.query('DELETE FROM sections');

        console.log('Seeding categories...');
        for (const cat of categories) {
            const fields = {
                name: cat.name,
                slug: cat.slug,
                description: cat.description,
                image: cat.image,
                display_order: cat.id
            };
            if (!catIsUuid) fields.id = cat.id;

            const keys = Object.keys(fields);
            const placeholders = keys.map((_, i) => `$${i + 1}`).join(', ');
            await client.query(`INSERT INTO categories (${keys.join(', ')}) VALUES (${placeholders})`, Object.values(fields));
        }

        console.log('Seeding products...');
        for (const prod of products) {
            const fields = {
                name: prod.name,
                description: prod.description,
                price: prod.price,
                original_price: prod.originalPrice || null,
                image: prod.image,
                category: prod.category,
                flavor: prod.flavor,
                size: prod.size,
                stock: prod.stock,
                rating: prod.rating,
                reviews: prod.reviews,
                is_new: prod.isNew || false,
                is_featured: prod.isFeatured || false
            };
            if (!prodIsUuid) fields.id = prod.id;
            if (prodCols.includes('ingredients')) fields.ingredients = prod.ingredients;
            if (prodCols.includes('nutrition_facts')) fields.nutrition_facts = JSON.stringify(prod.nutritionFacts);

            const keys = Object.keys(fields);
            const placeholders = keys.map((_, i) => `$${i + 1}`).join(', ');
            await client.query(`INSERT INTO products (${keys.join(', ')}) VALUES (${placeholders})`, Object.values(fields));
        }

        console.log('Seeding sections...');
        for (const sec of sectionsData) {
            const fields = {
                title: sec.title,
                type: sec.type,
                is_hidden: sec.isHidden,
                display_order: sec.displayOrder
            };
            if (!secIsUuid) fields.id = sec.id;

            const keys = Object.keys(fields);
            const placeholders = keys.map((_, i) => `$${i + 1}`).join(', ');
            await client.query(`INSERT INTO sections (${keys.join(', ')}) VALUES (${placeholders})`, Object.values(fields));
        }

        // Reset sequences if not UUID
        if (!catIsUuid) await client.query("SELECT setval(pg_get_serial_sequence('categories', 'id'), (SELECT MAX(id) FROM categories))");
        if (!prodIsUuid) await client.query("SELECT setval(pg_get_serial_sequence('products', 'id'), (SELECT MAX(id) FROM products))");
        if (!secIsUuid) await client.query("SELECT setval(pg_get_serial_sequence('sections', 'id'), (SELECT MAX(id) FROM sections))");

        await client.query('COMMIT');
        console.log('✅ Seeding completed successfully');
    } catch (err) {
        if (client) await client.query('ROLLBACK');
        console.error('❌ Error seeding database:');
        console.error(err);
    } finally {
        if (client) client.release();
        process.exit();
    }
}

seed();
