jest.mock('axios');

const axios = require('axios');
const request = require('supertest');
const app = require('../app');

const testUrl = 'https://example.com';
const authString = Buffer.from('admin:admin123').toString('base64');
const authHeader = `Basic ${authString}`;

describe('Scraping API Endpoints', () => {
  jest.setTimeout(30000); // Scraping can take some time

  beforeEach(() => {
    axios.get.mockResolvedValue({
      data: `
        <html>
          <body>
            <h1>Example Domain</h1>
            <a href="https://www.iana.org/domains/example">More information...</a>
          </body>
        </html>
      `
    });
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should extract text from a webpage', async () => {
    const response = await request(app)
      .post('/api/v1/scrape/text')
      .set('Authorization', authHeader)
      .send({
        url: testUrl,
        selector: 'h1'
      });

    expect(response.status).toBe(200);
    expect(response.body).toHaveProperty('url', testUrl);
    expect(response.body).toHaveProperty('result');
    expect(Array.isArray(response.body.result)).toBe(true);
    expect(response.body.result).toContain('Example Domain');
    expect(axios.get).toHaveBeenCalledTimes(1);
  });

  it('should extract links from a webpage', async () => {
    const response = await request(app)
      .post('/api/v1/scrape/links')
      .set('Authorization', authHeader)
      .send({
        url: testUrl,
        selector: 'a'
      });

    expect(response.status).toBe(200);
    expect(response.body).toHaveProperty('result');
    expect(Array.isArray(response.body.result)).toBe(true);
    expect(response.body.result.length).toBeGreaterThan(0);
    expect(response.body.result[0]).toHaveProperty('href');
    expect(axios.get).toHaveBeenCalledTimes(1);
  });
});
