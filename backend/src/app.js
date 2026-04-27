/*
 Author : Ayush Tripathy
 Project : Deepfake
 Signature : AyushTripathy @oct 14 2025
 License : MIT
 Message : If you are reading this, it means you value my work. Thank you.
*/

import 'dotenv/config'; // ✅ loads .env automatically
import express from 'express';
import loadExpress from './loaders/express.js';

function createApp() {
  const app = express();
  loadExpress(app);
  return app;
}

export default createApp;
