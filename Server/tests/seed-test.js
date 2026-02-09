const { query, pool } = require('../config/db');

const categories = [
    { id: 1, name: "Classic Sodas", slug: "classic-sodas", description: "Timeless flavors that never go out of style", image: "https://images.unsplash.com/photo-1622483767028-3f66f32aef97?w=400" },
    { id: 2, name: "Energy Drinks", slug: "energy-drinks", description: "Power up your day with natural energy", image: "https://images.unsplash.com/photo-1527960471264-932f39eb5846?w=400" },
    { id: 3, name: "Sparkling Water", slug: "sparkling-water", description: "Pure refreshment with zero calories", image: "https://images.unsplash.com/photo-1523362628745-0c100150b504?w=400" },
    { id: 4, name: "Fruit Fizz", slug: "fruit-fizz", description: "Real fruit flavor with effervescent bubbles", image: "https://images.unsplash.com/photo-1534353473418-4cfa6c56fd38?w=400" }
];

async function seed() {
    const client = await pool.connect();
    try {
        console.log('Checking ID column types...');
        const idTypeRes = await client.query(`
        SELECT column_name, data_type 
        FROM information_schema.columns 
        WHERE table_name = 'categories' AND column_name = 'id'
    `);
        const idType = idTypeRes.rows[0]?.data_type;
        console.log(`ID type for categories: ${idType}`);

        await client.query('BEGIN');

        console.log('Clearing existing data...');
        // Clear in order of dependencies
        await client.query('DELETE FROM order_items');
        await client.query('DELETE FROM orders');
        await client.query('DELETE FROM products');
        await client.query('DELETE FROM categories');
        await client.query('DELETE FROM sections');

        console.log('Seeding categories...');
        for (const cat of categories) {
            const values = [cat.name, cat.slug, cat.description, cat.image, cat.id];
            let sql = 'INSERT INTO categories (name, slug, description, image, display_order)';
            let placeholders = 'VALUES ($1, $2, $3, $4, $5)';

            if (idType === 'integer' || idType === 'bigint') {
                sql = 'INSERT INTO categories (id, name, slug, description, image, display_order)';
                placeholders = 'VALUES ($1, $2, $3, $4, $5, $6)';
                values.unshift(cat.id);
            }

            console.log(`Running: ${sql} ${placeholders}`);
            console.log(`With values: ${JSON.stringify(values)}`);
            await client.query(`${sql} ${placeholders}`, values);
        }

        await client.query('COMMIT');
        console.log('✅ Seeding completed safely for categories');
        process.exit(0);
    } catch (err) {
        if (client) await client.query('ROLLBACK');
        console.error('❌ Error seeding database:');
        console.error(err);
        process.exit(1);
    } finally {
        if (client) client.release();
    }
}

seed();
