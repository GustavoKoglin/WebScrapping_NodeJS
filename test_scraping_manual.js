const scrapingService = require('./services/scrapingService');

async function testScraping() {
  try {
    console.log('Testing text extraction...');
    const textResult = await scrapingService.extractText('https://example.com', 'h1');
    if (!textResult || !textResult.includes('Example Domain')) {
      throw new Error(`Text extraction failed: Expected 'Example Domain', got ${textResult}`);
    }
    console.log('✅ Text extraction works!');

    console.log('Testing links extraction...');
    const linkResult = await scrapingService.extractLinks('https://example.com', 'a');
    if (!linkResult || linkResult.length === 0 || !linkResult[0].text.includes('More information')) {
      throw new Error(`Link extraction failed: ${JSON.stringify(linkResult)}`);
    }
    console.log('✅ Link extraction works!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Scraping test failed:', error);
    process.exit(1);
  } finally {
    await scrapingService.close();
  }
}

testScraping();
