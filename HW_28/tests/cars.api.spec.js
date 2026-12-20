const { test, expect, request } = require('@playwright/test');
const path = require('node:path');

const authFile = path.resolve(__dirname, '../../playwright/.auth/user.json');
const baseURL = process.env.BASE_URL || 'https://qauto.forstudy.space';

test.describe('Cars API — POST /api/cars', () => {
  let apiContext;

  test.beforeAll(async () => {
    apiContext = await request.newContext({
      baseURL,
      storageState: authFile,
    });
  });

  test.afterAll(async () => {
    await apiContext.dispose();
  });

  test('should create a car with valid payload (positive)', async () => {
    const payload = {
      carBrandId: 1,
      carModelId: 1,
      mileage: 12345,
    };

    const response = await apiContext.post('/api/cars', { data: payload });
    expect(response.status()).toBe(201);

    const body = await response.json();
    expect(body.status).toBe('ok');
    expect(body.data).toMatchObject({
      carBrandId: payload.carBrandId,
      carModelId: payload.carModelId,
      mileage: payload.mileage,
    });
    expect(typeof body.data.id).toBe('number');

    const deleteResponse = await apiContext.delete(`/api/cars/${body.data.id}`);
    expect(deleteResponse.status()).toBe(200);
  });

  test('should return 400 when mileage is missing (negative)', async () => {
    const response = await apiContext.post('/api/cars', {
      data: {
        carBrandId: 1,
        carModelId: 1,
      },
    });

    expect(response.status()).toBe(400);
    const body = await response.json();
    expect(body.status).toBe('error');
  });

  test('should fail for non-existent carBrandId or carModelId (negative)', async () => {
    const response = await apiContext.post('/api/cars', {
      data: {
        carBrandId: 999999,
        carModelId: 999999,
        mileage: 500,
      },
    });

    expect([400, 404]).toContain(response.status());
    const body = await response.json();
    expect(body.status).toBe('error');
  });

  test('should return 401 when unauthenticated (negative)', async () => {
    const guestContext = await request.newContext({ baseURL });

    try {
      const response = await guestContext.post('/api/cars', {
        data: {
          carBrandId: 1,
          carModelId: 1,
          mileage: 100,
        },
      });

      expect(response.status()).toBe(401);
    } finally {
      await guestContext.dispose();
    }
  });
});