require('dotenv').config();
const { MongoClient } = require('mongodb');
const fs = require('fs');
const path = require('path');

const url = process.env.MONGO_URL || 'mongodb://127.0.0.1:27017';
const dbName = 'giftdb';
const collectionName = 'gifts';
const filename = path.join(__dirname, 'gifts.json');

const data = JSON.parse(fs.readFileSync(filename, 'utf8')).docs;

async function loadData() {
    const client = new MongoClient(url);
    try {
        await client.connect();
        console.log('Connected successfully to server');

        const db = client.db(dbName);
        const collection = db.collection(collectionName);

        const existingDocs = await collection.find({}).toArray();
        if (existingDocs.length === 0) {
            const insertResult = await collection.insertMany(data);
            console.log('Inserted documents:', insertResult.insertedCount);
        } else {
            console.log('Gifts already exist in DB');
        }
    } catch (err) {
        console.error(err);
    } finally {
        await client.close();
    }
}

loadData();