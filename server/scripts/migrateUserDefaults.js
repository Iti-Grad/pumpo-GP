import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { User } from '../models/User.model.js';

// Load environment variables from .env file
dotenv.config();

const migrate = async () => {
    try {
        console.log('Starting migration...');
        
        if (!process.env.MONGODB_URI) {
            throw new Error('MONGODB_URI is not defined in environment variables');
        }

        await mongoose.connect(process.env.MONGODB_URI);
        console.log('Connected to MongoDB');

        // Find users where status or planType is missing and set defaults
        const result = await User.updateMany(
            {
                $or: [
                    { status: { $exists: false } },
                    { planType: { $exists: false } }
                ]
            },
            [
                {
                    $set: {
                        status: { $ifNull: ["$status", "ACTIVE"] },
                        planType: { $ifNull: ["$planType", "FREE"] }
                    }
                }
            ]
        );

        console.log('-----------------------------------------');
        console.log(`Migration Summary:`);
        console.log(`Matched documents: ${result.matchedCount}`);
        console.log(`Modified documents: ${result.modifiedCount}`);
        console.log('-----------------------------------------');
        
        console.log('Migration complete successfully');
        process.exit(0);
    } catch (error) {
        console.error('Migration failed:', error);
        process.exit(1);
    }
};

migrate();
