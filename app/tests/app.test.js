const request = require('supertest');
const { createApp } = require('../src/index');

describe('API', () => {
  let app;

  beforeEach(() => {
    app = createApp();
  });

  test('GET /health retorna ok', async () => {
    const res = await request(app).get('/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
  });

  test('GET /items começa vazio', async () => {
    const res = await request(app).get('/items');
    expect(res.status).toBe(200);
    expect(res.body).toEqual([]);
  });

  test('POST /items cria item', async () => {
    const res = await request(app).post('/items').send({ name: ' teste ' });
    expect(res.status).toBe(201);
    expect(res.body).toEqual({ id: 1, name: 'teste' });
  });

  test('POST /items sem name retorna 400', async () => {
    const res = await request(app).post('/items').send({});
    expect(res.status).toBe(400);
  });

  test('GET /items/:id retorna item existente e 404 para inexistente', async () => {
    await request(app).post('/items').send({ name: 'a' });
    expect((await request(app).get('/items/1')).body).toEqual({ id: 1, name: 'a' });
    expect((await request(app).get('/items/99')).status).toBe(404);
  });

  test('PUT /items/:id atualiza item', async () => {
    await request(app).post('/items').send({ name: 'a' });
    const res = await request(app).put('/items/1').send({ name: 'b' });
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ id: 1, name: 'b' });
  });

  test('PUT /items/:id valida entrada e existência', async () => {
    expect((await request(app).put('/items/1').send({ name: 'x' })).status).toBe(404);
    await request(app).post('/items').send({ name: 'a' });
    expect((await request(app).put('/items/1').send({ name: '' })).status).toBe(400);
  });

  test('DELETE /items/:id remove item', async () => {
    await request(app).post('/items').send({ name: 'a' });
    expect((await request(app).delete('/items/1')).status).toBe(204);
    expect((await request(app).delete('/items/1')).status).toBe(404);
  });

  test('rota inexistente retorna 404', async () => {
    const res = await request(app).get('/nao-existe');
    expect(res.status).toBe(404);
  });
});
