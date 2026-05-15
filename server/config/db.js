import mongoose from 'mongoose';
import dns from 'dns';

// Fix for DNS resolution issues (common in certain regions like Egypt)
try {
  dns.setServers(['8.8.8.8', '1.1.1.1', '8.8.4.4']);
} catch (e) {
  console.warn('⚠️ Could not set custom DNS servers, falling back to system default.');
}

export const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/pumpo', {
      family: 4 // Force IPv4 to avoid DNS resolution issues with some ISPs
    });
    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`❌ Error: ${error.message}`);
    process.exit(1);
  }
};
