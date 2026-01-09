import { Request, Response, NextFunction } from 'express';
import express from 'express';
import { PrismaClient } from '@prisma/client';
import dotenv from 'dotenv';
import candidateRoutes from './routes/candidateRoutes';
import positionRoutes from './routes/positionRoutes';
import companyRoutes from './routes/companyRoutes';
import employeeRoutes from './routes/employeeRoutes';
import interviewTypeRoutes from './routes/interviewTypeRoutes';
import interviewFlowRoutes from './routes/interviewFlowRoutes';
import interviewStepRoutes from './routes/interviewStepRoutes';
import applicationRoutes from './routes/applicationRoutes';
import interviewRoutes from './routes/interviewRoutes';
import interviewResultRoutes from './routes/interviewResultRoutes';
import { uploadFile } from './application/services/fileUploadService';
import cors from 'cors';

// Extender la interfaz Request para incluir prisma
declare global {
  namespace Express {
    interface Request {
      prisma: PrismaClient;
    }
  }
}

dotenv.config();
const prisma = new PrismaClient();

export const app = express();
export default app;

// Middleware para parsear JSON. Asegúrate de que esto esté antes de tus rutas.
app.use(express.json());

// Middleware para adjuntar prisma al objeto de solicitud
app.use((req, res, next) => {
  req.prisma = prisma;
  next();
});

// Middleware para permitir CORS desde http://localhost:3000
app.use(cors({
  origin: 'http://localhost:3000',
  credentials: true
}));

// Import and use candidateRoutes
app.use('/candidates', candidateRoutes);

// Import and use positionRoutes
app.use('/positions', positionRoutes);

// Import and use companyRoutes
app.use('/companies', companyRoutes);

// Import and use employeeRoutes
app.use('/employees', employeeRoutes);

// Import and use interview routes
app.use('/interview-types', interviewTypeRoutes);
app.use('/interview-flows', interviewFlowRoutes);
app.use('/interview-steps', interviewStepRoutes);

// Import and use application routes
app.use('/applications', applicationRoutes);

// Import and use interview routes
app.use('/interviews', interviewRoutes);

// Import and use interview result routes
app.use('/interview-results', interviewResultRoutes);

// Route for file uploads
app.post('/upload', uploadFile);

app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  next();
});

const port = 3010;

app.get('/', (req, res) => {
  res.send('Hola LTI!');
});

app.use((err: any, req: Request, res: Response, next: NextFunction) => {
  console.error(err.stack);
  res.type('text/plain'); 
  res.status(500).send('Something broke!');
});

app.listen(port, () => {
  console.log(`Server is running at http://localhost:${port}`);
});
