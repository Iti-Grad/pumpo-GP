import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

import dns from 'dns';

dns.setServers(['8.8.8.8', '1.1.1.1']);

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, '.env') });

const uri = process.env.MONGODB_URI;
console.log('Testing URI:', uri ? uri.replace(/:([^@]+)@/, ':****@') : 'UNDEFINED');

if (!uri) {
    console.error('MONGODB_URI is not defined in .env');
    process.exit(1);
}

try {
    console.log('Connecting...');
    await mongoose.connect(uri, { family: 4 });
    console.log('✅ Connected successfully');
    await mongoose.disconnect();
} catch (error) {
    console.error('❌ Connection failed:');
    console.error(error);
}
