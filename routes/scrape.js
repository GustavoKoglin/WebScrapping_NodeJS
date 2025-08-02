const express = require('express');
const router = express.Router();
const scrapingService = require('../services/scrapingService');
const { basicAuth } = require('../middleware/auth');
const { validateScrapeRequest } = require('../middleware/validation');
const { asyncHandler } = require('../utils/asyncHandler');

/**
 * @swagger
 * components:
 *   schemas:
 *     TextScrapeRequest:
 *       type: object
 *       required:
 *         - url
 *       properties:
 *         url:
 *           type: string
 *           example: "https://example.com"
 *         selector:
 *           type: string
 *           example: "h1, p"
 *     LinkScrapeRequest:
 *       type: object
 *       required:
 *         - url
 *       properties:
 *         url:
 *           type: string
 *           example: "https://example.com"
 *         selector:
 *           type: string
 *           example: "a"
 *     TableScrapeRequest:
 *       type: object
 *       required:
 *         - url
 *       properties:
 *         url:
 *           type: string
 *           example: "https://example.com/table-page"
 *         table_selector:
 *           type: string
 *           example: "table.data-table"
 *     ScrapeResponse:
 *       type: object
 *       properties:
 *         url:
 *           type: string
 *         selector:
 *           type: string
 *         result:
 *           type: array
 *           items:
 *             oneOf:
 *               - type: string
 *               - type: object
 */

/**
 * @swagger
 * /api/v1/scrape/text:
 *   post:
 *     summary: Extract text content from a webpage
 *     description: Extract text content from any webpage using CSS selectors
 *     tags:
 *       - Scraping
 *     security:
 *       - basicAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/TextScrapeRequest'
 *     responses:
 *       200:
 *         description: Successfully extracted text content
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ScrapeResponse'
 *       400:
 *         description: Bad request
 *       401:
 *         description: Unauthorized
 */
router.post('/text', basicAuth, validateScrapeRequest, asyncHandler(async (req, res) => {
  const { url, selector = 'body' } = req.body;
  
  const result = await scrapingService.extractText(url, selector);
  
  res.json({
    url,
    selector,
    result
  });
}));

/**
 * @swagger
 * /api/v1/scrape/links:
 *   post:
 *     summary: Extract links from a webpage
 *     description: Extract all links from webpages with filtering capabilities
 *     tags:
 *       - Scraping
 *     security:
 *       - basicAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/LinkScrapeRequest'
 *     responses:
 *       200:
 *         description: Successfully extracted links
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ScrapeResponse'
 *       400:
 *         description: Bad request
 *       401:
 *         description: Unauthorized
 */
router.post('/links', basicAuth, validateScrapeRequest, asyncHandler(async (req, res) => {
  const { url, selector = 'a' } = req.body;
  
  const result = await scrapingService.extractLinks(url, selector);
  
  res.json({
    url,
    selector,
    result
  });
}));

/**
 * @swagger
 * /api/v1/scrape/table:
 *   post:
 *     summary: Extract data from HTML tables
 *     description: Extract structured data from HTML tables
 *     tags:
 *       - Scraping
 *     security:
 *       - basicAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/TableScrapeRequest'
 *     responses:
 *       200:
 *         description: Successfully extracted table data
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ScrapeResponse'
 *       400:
 *         description: Bad request
 *       401:
 *         description: Unauthorized
 */
router.post('/table', basicAuth, validateScrapeRequest, asyncHandler(async (req, res) => {
  const { url, table_selector = 'table' } = req.body;
  
  const result = await scrapingService.extractTable(url, table_selector);
  
  res.json({
    url,
    table_selector,
    result
  });
}));

/**
 * @swagger
 * /api/v1/scrape/screenshot:
 *   post:
 *     summary: Take a screenshot of a webpage
 *     description: Capture a screenshot of any webpage using Puppeteer
 *     tags:
 *       - Scraping
 *     security:
 *       - basicAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - url
 *             properties:
 *               url:
 *                 type: string
 *                 example: "https://example.com"
 *               width:
 *                 type: integer
 *                 example: 1920
 *               height:
 *                 type: integer
 *                 example: 1080
 *               fullPage:
 *                 type: boolean
 *                 example: false
 *     responses:
 *       200:
 *         description: Successfully captured screenshot
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 url:
 *                   type: string
 *                 screenshot:
 *                   type: string
 *                   description: Base64 encoded screenshot
 *       400:
 *         description: Bad request
 *       401:
 *         description: Unauthorized
 */
router.post('/screenshot', basicAuth, validateScrapeRequest, asyncHandler(async (req, res) => {
  const { url, width = 1920, height = 1080, fullPage = false } = req.body;
  
  const screenshot = await scrapingService.takeScreenshot(url, { width, height, fullPage });
  
  res.json({
    url,
    screenshot: screenshot.toString('base64')
  });
}));

module.exports = router;
