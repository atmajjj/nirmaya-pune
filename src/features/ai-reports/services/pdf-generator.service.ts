import puppeteer, { Browser } from 'puppeteer';
import { logger } from '../../../utils/logger';

class PDFGeneratorService {
  /**
   * Get launch options for Puppeteer
   */
  private getLaunchOptions(): any {
    const launchOptions: any = {
      headless: true,
      args: [
        '--no-sandbox',
        '--disable-setuid-sandbox',
        '--disable-dev-shm-usage',
        '--disable-accelerated-2d-canvas',
        '--disable-gpu',
        '--disable-web-security',
        '--disable-features=IsolateOrigins,site-per-process',
        '--no-first-run',
        '--no-zygote',
        '--disable-extensions',
      ],
      timeout: 30000,
    };

    // Use executablePath in production if PUPPETEER_EXECUTABLE_PATH is set
    if (process.env.PUPPETEER_EXECUTABLE_PATH) {
      launchOptions.executablePath = process.env.PUPPETEER_EXECUTABLE_PATH;
      logger.info(`Using custom Chromium path: ${process.env.PUPPETEER_EXECUTABLE_PATH}`);
    }

    return launchOptions;
  }

  /**
   * Generate PDF from HTML content using Puppeteer with retry logic
   */
  async generatePDF(htmlContent: string, maxRetries: number = 2): Promise<Buffer> {
    let lastError: Error | null = null;
    
    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      let browser: Browser | null = null;
      
      try {
        logger.info(`Launching Puppeteer for PDF generation (attempt ${attempt}/${maxRetries})`);

        // Launch a fresh browser for each PDF generation
        browser = await puppeteer.launch(this.getLaunchOptions());

        const page = await browser.newPage();

        // Set viewport for consistent rendering
        await page.setViewport({ width: 1200, height: 800 });

        // Set content and wait for images to load
        await page.setContent(htmlContent, {
          waitUntil: ['domcontentloaded', 'networkidle2'],
          timeout: 30000,
        });

        // Small delay to ensure all fonts are loaded
        await new Promise(resolve => setTimeout(resolve, 500));

        // Generate PDF
        logger.info('Generating PDF from HTML');
        const pdfBuffer = await page.pdf({
          format: 'A4',
          printBackground: true,
          margin: {
            top: '20mm',
            right: '15mm',
            bottom: '20mm',
            left: '15mm',
          },
          preferCSSPageSize: false,
          timeout: 30000,
        });

        logger.info(`PDF generated successfully, size: ${(pdfBuffer.length / 1024).toFixed(2)} KB`);

        return Buffer.from(pdfBuffer);
      } catch (error: any) {
        lastError = error;
        logger.error(`Error generating PDF (attempt ${attempt}/${maxRetries}):`, {
          message: error.message,
          stack: error.stack,
          env: process.env.NODE_ENV,
        });
        
        // Wait before retry
        if (attempt < maxRetries) {
          await new Promise(resolve => setTimeout(resolve, 1000 * attempt));
        }
      } finally {
        // Always close browser after each attempt
        if (browser) {
          try {
            await browser.close();
            logger.info('Puppeteer browser closed');
          } catch (closeError: any) {
            logger.warn('Error closing browser:', closeError.message);
          }
        }
      }
    }

    throw new Error(`Failed to generate PDF after ${maxRetries} attempts: ${lastError?.message || 'Unknown error'}`);
  }

  /**
   * Generate PDF with custom options
   */
  async generatePDFWithOptions(
    htmlContent: string,
    options: {
      format?: 'A4' | 'Letter' | 'Legal';
      landscape?: boolean;
      displayHeaderFooter?: boolean;
      headerTemplate?: string;
      footerTemplate?: string;
    } = {}
  ): Promise<Buffer> {
    let browser;
    
    try {
      browser = await puppeteer.launch({
        headless: true,
        args: [
          '--no-sandbox',
          '--disable-setuid-sandbox',
          '--disable-dev-shm-usage',
        ],
      });

      const page = await browser.newPage();

      await page.setContent(htmlContent, {
        waitUntil: ['networkidle0', 'load'],
        timeout: 60000,
      });

      const pdfBuffer = await page.pdf({
        format: options.format || 'A4',
        landscape: options.landscape || false,
        printBackground: true,
        displayHeaderFooter: options.displayHeaderFooter || false,
        headerTemplate: options.headerTemplate || '<div></div>',
        footerTemplate: options.footerTemplate || '<div></div>',
        margin: {
          top: options.displayHeaderFooter ? '30mm' : '20mm',
          right: '15mm',
          bottom: options.displayHeaderFooter ? '30mm' : '20mm',
          left: '15mm',
        },
      });

      return Buffer.from(pdfBuffer);
    } catch (error: any) {
      logger.error('Error generating PDF with options:', error);
      throw new Error(`Failed to generate PDF: ${error.message}`);
    } finally {
      if (browser) {
        await browser.close();
      }
    }
  }
}

export default new PDFGeneratorService();
