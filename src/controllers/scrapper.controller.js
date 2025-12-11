import { load } from 'cheerio';
import puppeteer from 'puppeteer-extra';
import StealthPlugin from 'puppeteer-extra-plugin-stealth';

puppeteer.use(StealthPlugin());

// Obtener búsqueda, usando queryParams para buscar de manera estándar 
export const getData = async (req, res) => {
    const query = req.query.q;
    if (!query) {
        return res.status(400).json({
            error: 'Por favor ingresa un término de búsqueda. Ejemplo: /buscar?q=tv+32'
        });
    }
    const resultados = await scraperData(query);
    res.json({
        termino: query,
        cantidad: resultados.length,
        resultados: resultados
    });
}

// Hacer búsqueda por Postman
export const doSearch = async (req, res) => {
    const { busqueda } = req.body;
    if (!busqueda) {
        return res.status(400).json({ error: 'Falta el campo "busqueda" en el body' });
    }
    const resultados = await scraperData(busqueda);
    res.json({ resultados });
}

// Usar el scrapper
async function scraperData(busqueda) {
    let browser;
    try {
        browser = await puppeteer.launch({
            headless: false, 
            slowMo: 100, 
            
            args: [
                '--start-maximized', 
                '--no-sandbox',
                '--disable-setuid-sandbox'
            ],
            defaultViewport: null 
        });
        const page = await browser.newPage();
        await page.goto('https://www.mercadolibre.com.ve', { waitUntil: 'domcontentloaded' });
        await page.waitForSelector('.nav-search-input');
        await page.click('.nav-search-input'); 
        await page.type('.nav-search-input', busqueda);
        await page.keyboard.press('Enter');
        try {
            await page.waitForSelector('.ui-search-layout__item', { timeout: 10000 });
        } catch (e) {
            console.log("Tiempo de espera agotado o captcha detectado");
        }
        const content = await page.content();
        const $ = load(content);
        const productos = [];

        $('.ui-search-layout__item').each((i, el) => {
            let titulo = $(el).find('.poly-component__title').text().trim() || $(el).find('.ui-search-item__title').text().trim();
            let link = $(el).find('.poly-component__title').attr('href') || $(el).find('.ui-search-link').attr('href');
            let precio = $(el).find('.andes-money-amount__fraction').first().text();
            
            if(titulo) productos.push({ titulo, precio, link });
        });

        return productos;

    } catch (error) {
        console.error('Error:', error);
        return [];
    } finally {
        await browser.close(); 
    }
}