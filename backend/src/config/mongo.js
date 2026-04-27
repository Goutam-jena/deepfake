import mongoose from 'mongoose';

const mongo_url = process.env.MONGO_URL;

export async function connectMongodb() {
  try {
    await mongoose.connect(mongo_url);
    console.log('Connected to MongoDB');
  } catch (error) {
    console.error('Error connecting to MongoDB:', error);
    process.exit(1);
  }
}

export async function disconnectMongodb(params) {
  try {
    await mongoose.disconnect();
    console.log('Disconnected from MongoDB');
  } catch (error) {
    console.error('Error disconnecting from MongoDB:', error);
    process.exit(1);
  }
}

process.on('SIGINT', disconnectMongodb);
process.on('SIGTERM', disconnectMongodb);
