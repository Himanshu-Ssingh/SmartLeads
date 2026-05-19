import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { connectDB } from './server/config/db.ts';
import leadRoutes from './server/routes/leadRoutes.ts';
import authRoutes from './server/routes/authRoutes.ts';
import { errorHandler } from './server/middleware/errorMiddleware.ts';
import { GoogleGenAI } from '@google/genai';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

dotenv.config();

// Fix for __dirname in ESM vs CJS
const isProd = process.env.NODE_ENV === 'production';
const PORT = process.env.PORT || 3000;

let __dirname = '';
if (typeof __dirname === 'undefined') {
  const __filename = fileURLToPath(import.meta.url);
  __dirname = path.dirname(__filename);
}


async function startServer() {
  const app = express();

  // Connect to Database
  await connectDB();

  // Seed Data (Development Only)
  import('./server/models/Lead.ts').then(async (m) => {
    const Lead = m.default;
    const UserModule = await import('./server/models/User.ts');
    const User = UserModule.default;
    
    const count = await Lead.countDocuments();
    if (count === 0) {
      console.log('🌱 Seeding initial records...');
      
      // Ensure we have at least one user to assign leads to
      let adminUser = await User.findOne({ email: 'admin@smartleads.com' });
      if (!adminUser) {
        adminUser = new User({
          name: 'Admin User',
          email: 'admin@smartleads.com',
          password: 'password123',
          role: 'admin'
        });
        await adminUser.save();
        console.log('👤 Created default admin user: admin@smartleads.com / password123');
      }

      await Lead.insertMany([
        { name: 'Sarah Jenkins', email: 'sarah@techflow.io', company: 'TechFlow', status: 'qualified', source: 'website', value: 12000, score: 85, createdBy: adminUser._id },
        { name: 'Marcus Chen', email: 'm.chen@global-logistics.com', company: 'Global Logistics', status: 'new', source: 'instagram', value: 4500, score: 42, createdBy: adminUser._id },
        { name: 'Elena Rodriguez', email: 'elena@creative-pulse.net', company: 'Creative Pulse', status: 'contacted', source: 'referral', value: 8900, score: 67, createdBy: adminUser._id },
      ]);
    }
  });

  // Middleware
  app.use(express.json());

  // API Routes
  app.use('/api/auth', authRoutes);
  app.use('/api/leads', leadRoutes);
  
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', environment: process.env.NODE_ENV });
  });

  // Example AI Endpoint
  app.post('/api/ai/score-lead', async (req, res) => {
    try {
      const { leadData } = req.body;
      const apiKey = process.env.GEMINI_API_KEY;

      if (!apiKey) {
        return res.status(500).json({ error: 'Gemini API key is not configured.' });
      }

      const ai = new GoogleGenAI({ 
        apiKey,
        httpOptions: { headers: { 'User-Agent': 'aistudio-build' } } 
      });
      
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `Analyze this lead and provide a score between 0-100 and a brief summary of why. Lead: ${JSON.stringify(leadData)}`,
        config: {
          responseMimeType: 'application/json',
        }
      });

      res.json(JSON.parse(response.text || '{}'));
    } catch (error) {
      console.error('AI Processing Error:', error);
      res.status(500).json({ error: 'Failed to process lead score' });
    }
  });

  app.use(errorHandler);

  // Vite Integration
  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(Number(PORT), '0.0.0.0', () => {
    console.log(`🚀 Smart Leads Dashboard running at http://0.0.0.0:${PORT}`);
  });
}

startServer();
