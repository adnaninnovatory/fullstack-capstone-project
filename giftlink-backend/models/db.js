require('dotenv').config();
const MongoClient = require('mongodb').MongoClient;

let url = process.env.MONGO_URL || 'mongodb://127.0.0.1:27017';
let dbInstance = null;
const dbName = 'giftdb';

async function connectToDatabase() {
    if (dbInstance) {
        return dbInstance;
    }

    const client = new MongoClient(url);
    await client.connect();
    dbInstance = client.db(dbName);
    return dbInstance;
}

module.exports = connectToDatabase;