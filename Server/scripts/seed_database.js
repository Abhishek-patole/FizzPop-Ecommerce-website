const { query } = require('../config/db');
require('dotenv').config();

/**
 * Seed Database with Sample Data
 * Run this after init_database.js to populate with sample products, categories, etc.
 */

const seedDatabase = async () => {
    console.log('🌱  Starting database seeding...\n');

    try {
        // Seed Categories
        console.log('1️⃣  Seeding categories...');
        const categories = [
            { name: 'Classic Sodas', slug: 'classic-sodas', description: 'Timeless flavors that never go out of style', image: 'https://images.unsplash.com/photo-1622483767028-3f66f32aef97?w=400' },
            { name: 'Energy Drinks', slug: 'energy-drinks', description: 'Power up your day with natural energy', image: 'https://images.unsplash.com/photo-1527960471264-932f39eb5846?w=400' },
            { name: 'Sparkling Water', slug: 'sparkling-water', description: 'Pure refreshment with zero calories', image: 'https://images.unsplash.com/photo-1523362628745-0c100150b504?w=400' },
            { name: 'Fruit Fizz', slug: 'fruit-fizz', description: 'Real fruit flavor with effervescent bubbles', image: 'https://images.unsplash.com/photo-1534353473418-4cfa6c56fd38?w=400' }
        ];

        for (const cat of categories) {
            await query(
                `INSERT INTO categories (name, slug, description, image) 
                 VALUES ($1, $2, $3, $4) 
                 ON CONFLICT (slug) DO NOTHING`,
                [cat.name, cat.slug, cat.description, cat.image]
            );
        }
        console.log('   ✅ Categories seeded\n');

        // Seed Sections
        console.log('2️⃣  Seeding sections...');
        const sections = [
            { title: 'Featured Products', type: 'featured', display_order: 1 },
            { title: 'New Arrivals', type: 'new-arrivals', display_order: 2 },
            { title: 'Best Sellers', type: 'best-sellers', display_order: 3 },
            { title: 'Browse by Category', type: 'categories', display_order: 4 }
        ];

        for (const section of sections) {
            await query(
                `INSERT INTO sections (title, type, display_order) 
                 VALUES ($1, $2, $3)`,
                [section.title, section.type, section.display_order]
            );
        }
        console.log('   ✅ Sections seeded\n');

        // Seed Products
        console.log('3️⃣  Seeding products...');
        const products = [
            {
                name: 'Ocean Breeze Cola',
                description: 'A refreshing twist on classic cola with hints of tropical citrus and a smooth, crisp finish.',
                price: 2.99,
                original_price: 3.49,
                image: 'https://images.unsplash.com/photo-1629203851122-3726ecdf080e?w=400',
                category: 'Classic Sodas',
                flavor: 'Cola Citrus',
                size: '355ml',
                stock: 150,
                rating: 4.8,
                reviews: 234,
                is_new: true,
                is_featured: true
            },
            {
                name: 'Thunder Bolt Energy',
                description: 'Natural energy boost with green tea extract and B-vitamins. Zero crash, pure power.',
                price: 3.99,
                original_price: 4.49,
                image: 'https://images.unsplash.com/photo-1610889556528-9a770e32642f?w=400',
                category: 'Energy Drinks',
                flavor: 'Tropical Thunder',
                size: '473ml',
                stock: 200,
                rating: 4.9,
                reviews: 489,
                is_new: false,
                is_featured: true
            },
            {
                name: 'Pure Sparkle Water',
                description: 'Crystal clear sparkling water with a hint of natural lime. Zero calories, all refreshment.',
                price: 1.99,
                original_price: null,
                image: 'https://images.unsplash.com/photo-1523362628745-0c100150b504?w=400',
                category: 'Sparkling Water',
                flavor: 'Lime',
                size: '355ml',
                stock: 300,
                rating: 4.6,
                reviews: 156,
                is_new: false,
                is_featured: false
            },
            {
                name: 'Mango Tango Fizz',
                description: 'Real mango puree blended with sparkling water. Tropical paradise in every sip.',
                price: 3.49,
                original_price: 3.99,
                image: 'https://images.unsplash.com/photo-1546173159-315724a31696?w=400',
                category: 'Fruit Fizz',
                flavor: 'Mango',
                size: '355ml',
                stock: 125,
                rating: 4.7,
                reviews: 298,
                is_new: true,
                is_featured: false
            },
            {
                name: 'Cherry Blast Soda',
                description: 'Sweet and tangy cherry flavor with natural ingredients. A classic favorite reimagined.',
                price: 2.49,
                original_price: null,
                image: 'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?w=400',
                category: 'Classic Sodas',
                flavor: 'Cherry',
                size: '355ml',
                stock: 180,
                rating: 4.5,
                reviews: 187,
                is_new: false,
                is_featured: false
            }
        ];

        for (const product of products) {
            await query(
                `INSERT INTO products 
                 (name, description, price, original_price, image, category, flavor, size, stock, rating, reviews, is_new, is_featured) 
                 VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)`,
                [
                    product.name, product.description, product.price, product.original_price,
                    product.image, product.category, product.flavor, product.size,
                    product.stock, product.rating, product.reviews, product.is_new, product.is_featured
                ]
            );
        }
        console.log('   ✅ Products seeded\n');

        console.log('🎉 Database seeding completed successfully!');
        console.log('📊 Summary:');
        console.log(`   - ${categories.length} categories`);
        console.log(`   - ${sections.length} sections`);
        console.log(`   - ${products.length} products`);
        
        process.exit(0);
    } catch (err) {
        console.error('❌ Database seeding failed:', err);
        process.exit(1);
    }
};

seedDatabase();
