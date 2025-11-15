// Script to initialize admin user
// Run this after starting the server: node init-admin.js

const { MongoClient } = require('mongodb');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017';
const DB_NAME = 'tnp_dashboard';

async function initAdmin() {
  let client;
  try {
    client = await MongoClient.connect(MONGO_URI);
    console.log('Connected to MongoDB');

    const db = client.db(DB_NAME);

    // Check if admin already exists
    const existingAdmin = await db.collection('users').findOne({ email: 'admin@tnp.com' });
    
    if (existingAdmin) {
      console.log('Admin user already exists!');
      console.log('Email: admin@tnp.com');
      console.log('Password: admin123');
    } else {
      // Create admin user
      const admin = {
        name: 'Admin',
        email: 'admin@tnp.com',
        password: 'admin123',
        role: 'admin',
        createdAt: new Date()
      };

      await db.collection('users').insertOne(admin);
      console.log('Admin user created successfully!');
      console.log('Email: admin@tnp.com');
      console.log('Password: admin123');
    }

    await client.close();
    console.log('Done!');
    process.exit(0);
  } catch (error) {
    console.error('Error:', error);
    if (client) await client.close();
    process.exit(1);
  }
}

initAdmin();
