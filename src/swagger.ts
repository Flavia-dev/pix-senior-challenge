import swaggerJsdoc from 'swagger-jsdoc';
import swaggerUi from 'swagger-ui-express';
import { Express } from 'express';
import path from 'path';

const options: swaggerJsdoc.Options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'PIX Participants API',
      version: '1.0.0',
      description: 'API para consulta de participantes do PIX usando dados públicos do Bacen',
    },
    servers: [{ url: 'http://localhost:3000' }],
  },
  // aponta para os arquivos compilados em dist
  apis: [path.join(__dirname, './*.js')],
};

const swaggerSpec = swaggerJsdoc(options);

export function setupSwagger(app: Express) {
  app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));
}
