import prisma from '../config/db.js';
import { connectMongodb } from '../config/mongo.js';

async function connectDb() {
  try {
    await prisma.$connect();
    console.log('MySQL Database Connected');
    await connectMongodb();
  } catch (error) {
    console.error('Database Connection Error', error);
    throw error;
  }
}

const shutdown = async () => {
  try {
    await prisma.$disconnect();
    console.log('Database Disconnected');
    process.exit(0);
  } catch (error) {
    process.exit(1);
  }
};

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);

export default connectDb;
