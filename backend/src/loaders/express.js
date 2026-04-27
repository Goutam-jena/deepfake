import cors from 'cors';
import { json, urlencoded } from 'express';
import helmet from 'helmet';
import morgan from 'morgan';
import swaggerJSDoc from 'swagger-jsdoc';
import swaggerUi from 'swagger-ui-express';
import errorHandler from '../middleware/errorHandler.js';
import AnalysisRoutes from '../routes/AnalysisRoutes.js';
import documentRoutes from '../routes/DocumentRoutes.js';
import profileRoutes from '../routes/ProfileRoutes.js';
import userRoutes from '../routes/UserRoutes.js';
import authRoutes from '../routes/AuthRoutes.js';

function loadExpress(app) {
  app.use(json());
  app.use(urlencoded({ extended: true }));
  app.use(helmet());
  app.use(cors());
  app.use(morgan('dev'));

  // swagger Docs
  const swaggerOptions = {
    definition: {
      openapi: '3.0.0',
      info: {
        title: 'DeepFake API Documentations',
        version: '1.0.0',
        description: 'API Docs For DeepFake backend Using Swagger Docs',
      },
      servers: [
        {
          url: 'http://localhost:4000/api/v1',
          description: 'Local Server',
        },
      ],
      components: {
        securitySchemes: {
          bearerAuth: {
            type: 'http',
            scheme: 'bearer',
            bearerFormat: 'JWT',
          },
        },
      },
    },
    apis: ['./src/routes/*.js'],
  };

  const swaggerSpecs = swaggerJSDoc(swaggerOptions);
  app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpecs));

  // API versioning
  app.use('/api/v1/auth', authRoutes);
  app.use(`/api/v1/user`, profileRoutes);
  app.use(`/api/v1/users`, userRoutes);
  app.use(`/api/v1/document`, documentRoutes);
  app.use(`/api/v1/analysis`, AnalysisRoutes);

  // Health check
  app.get('/health', (req, res) =>
    res.status(200).json({ success: true, message: 'Healthy' }),
  );

  // Error handler (last middleware)
  app.use(errorHandler);
}

export default loadExpress;
