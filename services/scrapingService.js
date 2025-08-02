const axios = require('axios');
const cheerio = require('cheerio');
const puppeteer = require('puppeteer');
const NodeCache = require('node-cache');
const { logger } = require('../utils/logger');

// Cache for 5 minutes
const cache = new NodeCache({ stdTTL: 300 });

class ScrapingService {
  constructor() {
    this.browser = null;
    this.userAgent = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36';
  }

  async getBrowser() {
    if (!this.browser) {
      this.browser = await puppeteer.launch({
        headless: 'new',
        args: ['--no-sandbox', '--disable-setuid-sandbox']
      });
    }
    return this.browser;
  }

  async extractText(url, selector = 'body') {
    try {
      const cacheKey = `text:${url}:${selector}`;
      const cached = cache.get(cacheKey);
      if (cached) {
        logger.info(`Cache hit for text extraction: ${url}`);
        return cached;
      }

      const response = await axios.get(url, {
        headers: { 'User-Agent': this.userAgent },
        timeout: 10000
      });

      const $ = cheerio.load(response.data);
      const results = [];

      $(selector).each((i, element) => {
        const text = $(element).text().trim();
        if (text) {
          results.push(text);
        }
      });

      cache.set(cacheKey, results);
      logger.info(`Extracted ${results.length} text elements from ${url}`);
      return results;
    } catch (error) {
      logger.error(`Error extracting text from ${url}:`, error.message);
      throw new Error('Failed to fetch the page');
    }
  }

  async extractLinks(url, selector = 'a') {
    try {
      const cacheKey = `links:${url}:${selector}`;
      const cached = cache.get(cacheKey);
      if (cached) {
        logger.info(`Cache hit for links extraction: ${url}`);
        return cached;
      }

      const response = await axios.get(url, {
        headers: { 'User-Agent': this.userAgent },
        timeout: 10000
      });

      const $ = cheerio.load(response.data);
      const results = [];

      $(selector).each((i, element) => {
        const href = $(element).attr('href');
        if (href) {
          results.push({
            text: $(element).text().trim(),
            href: href
          });
        }
      });

      cache.set(cacheKey, results);
      logger.info(`Extracted ${results.length} links from ${url}`);
      return results;
    } catch (error) {
      logger.error(`Error extracting links from ${url}:`, error.message);
      throw new Error('Failed to fetch the page');
    }
  }

  async extractTable(url, tableSelector = 'table') {
    try {
      const cacheKey = `table:${url}:${tableSelector}`;
      const cached = cache.get(cacheKey);
      if (cached) {
        logger.info(`Cache hit for table extraction: ${url}`);
        return cached;
      }

      const response = await axios.get(url, {
        headers: { 'User-Agent': this.userAgent },
        timeout: 10000
      });

      const $ = cheerio.load(response.data);
      const table = $(tableSelector).first();

      if (table.length === 0) {
        return [];
      }

      const results = [];
      let headers = [];

      // Get headers from thead or first row
      const headerRow = table.find('thead tr').first();
      if (headerRow.length > 0) {
        headerRow.find('th').each((i, element) => {
          headers.push($(element).text().trim());
        });
      } else {
        // Try first row
        const firstRow = table.find('tr').first();
        firstRow.find('th, td').each((i, element) => {
          headers.push($(element).text().trim());
        });
      }

      // Get data rows
      const dataRows = table.find('tbody tr');
      if (dataRows.length > 0) {
        dataRows.each((i, row) => {
          const rowData = {};
          $(row).find('td').each((j, cell) => {
            if (j < headers.length) {
              rowData[headers[j]] = $(cell).text().trim();
            }
          });
          if (Object.keys(rowData).length > 0) {
            results.push(rowData);
          }
        });
      } else {
        // If no tbody, use all rows except first (header)
        table.find('tr').slice(1).each((i, row) => {
          const rowData = {};
          $(row).find('td').each((j, cell) => {
            if (j < headers.length) {
              rowData[headers[j]] = $(cell).text().trim();
            }
          });
          if (Object.keys(rowData).length > 0) {
            results.push(rowData);
          }
        });
      }

      cache.set(cacheKey, results);
      logger.info(`Extracted ${results.length} table rows from ${url}`);
      return results;
    } catch (error) {
      logger.error(`Error extracting table from ${url}:`, error.message);
      throw new Error('Failed to fetch the page');
    }
  }

  async takeScreenshot(url, options = {}) {
    try {
      const cacheKey = `screenshot:${url}:${JSON.stringify(options)}`;
      const cached = cache.get(cacheKey);
      if (cached) {
        logger.info(`Cache hit for screenshot: ${url}`);
        return Buffer.from(cached, 'base64');
      }

      const browser = await this.getBrowser();
      const page = await browser.newPage();

      await page.setUserAgent(this.userAgent);
      
      if (options.width && options.height) {
        await page.setViewport({
          width: options.width,
          height: options.height
        });
      }

      await page.goto(url, { waitUntil: 'networkidle0', timeout: 30000 });

      const screenshot = await page.screenshot({
        fullPage: options.fullPage || false,
        type: 'png'
      });

      await page.close();

      const base64Screenshot = screenshot.toString('base64');
      cache.set(cacheKey, base64Screenshot);

      logger.info(`Captured screenshot of ${url}`);
      return screenshot;
    } catch (error) {
      logger.error(`Error taking screenshot of ${url}:`, error.message);
      throw new Error('Failed to capture screenshot');
    }
  }

  async extractWithJS(url, jsCode) {
    try {
      const browser = await this.getBrowser();
      const page = await browser.newPage();

      await page.setUserAgent(this.userAgent);
      await page.goto(url, { waitUntil: 'networkidle0', timeout: 30000 });

      const result = await page.evaluate(jsCode);
      await page.close();

      logger.info(`Executed JavaScript extraction on ${url}`);
      return result;
    } catch (error) {
      logger.error(`Error executing JavaScript on ${url}:`, error.message);
      throw new Error('Failed to execute JavaScript');
    }
  }

  async close() {
    if (this.browser) {
      await this.browser.close();
      this.browser = null;
    }
  }
}

module.exports = new ScrapingService();
