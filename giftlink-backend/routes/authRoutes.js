const express = require('express');
const bcryptjs = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { body, validationResult } = require('express-validator');
const connectToDatabase = require('../models/db');
const router = express.Router();
require('dotenv').config();

const JWT_SECRET = process.env.JWT_SECRET || 'giftlink_jwt_secret_key';

// POST /api/auth/register
router.post('/register', async (req, res) => {
    try {
        const db = await connectToDatabase();
        const collection = db.collection('users');

        const existingUser = await collection.findOne({ email: req.body.email });
        if (existingUser) {
            return res.status(400).json({ error: 'Email already registered' });
        }

        const salt = await bcryptjs.genSalt(10);
        const hash = await bcryptjs.hash(req.body.password, salt);

        const newUser = await collection.insertOne({
            email: req.body.email,
            firstName: req.body.firstName,
            lastName: req.body.lastName,
            password: hash,
            createdAt: new Date()
        });

        const payload = {
            user: {
                id: newUser.insertedId
            }
        };

        const authtoken = jwt.sign(payload, JWT_SECRET);
        res.json({ authtoken, email: req.body.email });
    } catch (e) {
        return res.status(500).send('Internal server error');
    }
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
    try {
        const db = await connectToDatabase();
        const collection = db.collection('users');
        const theUser = await collection.findOne({ email: req.body.email });

        if (!theUser) {
            return res.status(404).json({ error: 'User not found' });
        }

        const passwordMatch = await bcryptjs.compare(req.body.password, theUser.password);
        if (!passwordMatch) {
            return res.status(401).json({ error: 'Password does not match' });
        }

        const payload = {
            user: {
                id: theUser._id.toString()
            }
        };

        const authtoken = jwt.sign(payload, JWT_SECRET);
        res.json({
            authtoken,
            userName: theUser.firstName,
            userEmail: theUser.email
        });
    } catch (e) {
        return res.status(500).send('Internal server error');
    }
});

// PUT /api/auth/update
router.put(
    '/update',
    [body('name').notEmpty().withMessage('Name is required')],
    async (req, res) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }

        try {
            const email = req.headers.email;
            if (!email) {
                return res.status(400).json({ error: 'Email not found in the request headers' });
            }

            const db = await connectToDatabase();
            const collection = db.collection('users');
            const existingUser = await collection.findOne({ email });

            if (!existingUser) {
                return res.status(404).json({ error: 'User not found' });
            }

            existingUser.firstName = req.body.name;
            existingUser.updatedAt = new Date();

            await collection.findOneAndUpdate(
                { email },
                { $set: existingUser },
                { returnDocument: 'after' }
            );

            const payload = {
                user: {
                    id: existingUser._id.toString()
                }
            };

            const authtoken = jwt.sign(payload, JWT_SECRET);
            res.json({ authtoken });
        } catch (e) {
            return res.status(500).send('Internal server error');
        }
    }
);

module.exports = router;