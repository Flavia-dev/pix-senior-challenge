import app from './index';
import { setupSwagger } from './swagger';

const port = process.env.PORT || 3000;

// Configuração Swagger
setupSwagger(app);

app.listen(port, () => {
  console.log(`PIX Service running on port ${port}`);
  console.log(`Swagger disponível em http://localhost:${port}/api-docs`);
});
