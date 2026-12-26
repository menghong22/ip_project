import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from '../src/app.module.js';

describe('LabLend API (e2e)', () => {
  let app: Awaited<ReturnType<typeof createApp>>;

  async function createApp() {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    const nestApp = moduleRef.createNestApplication();
    nestApp.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );
    await nestApp.init();
    return nestApp;
  }

  beforeAll(async () => {
    app = await createApp();
  });

  afterAll(async () => {
    await app.close();
  });

  it('GET /equipment returns 200', async () => {
    const res = await request(app.getHttpServer()).get('/equipment');
    expect(res.status).toBe(200);
  });

  it('GET /loans without token returns 401', async () => {
    const res = await request(app.getHttpServer()).get('/loans');
    expect(res.status).toBe(401);
  });

  it('GET /equipment/not-a-number returns 400', async () => {
    const res = await request(app.getHttpServer()).get('/equipment/not-a-number');
    expect(res.status).toBe(400);
  });

  it('GET /equipment/999999 returns 404', async () => {
    const res = await request(app.getHttpServer()).get('/equipment/999999');
    expect(res.status).toBe(404);
  });
});