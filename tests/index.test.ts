import request from 'supertest';
import app from '../src/index'; // importa o servidor

describe('PIX Service API', () => {
  it('deve responder na rota raiz', async () => {
    const res = await request(app).get('/');
    expect(res.status).toBe(200);
    expect(res.text).toContain('PIX Service está rodando');
  });

  it('deve retornar participante válido pelo ISPB', async () => {
    // ISPB do Banco Central do Brasil
    const res = await request(app).get('/pix/participants/60701190');
    expect(res.status).toBe(200);
    expect(res.body.ISPB).toBe('60701190');
    expect(res.body['Nome Reduzido']).toBeDefined();

  });

  it('deve retornar erro 404 para ISPB inexistente', async () => {
    const res = await request(app).get('/pix/participants/000000');
    expect(res.status).toBe(404);
    expect(res.body.error).toBe('Participant not found');
  });
});
