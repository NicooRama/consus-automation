import { chromium, Browser, BrowserContext, Page } from 'playwright';

export interface PlaywrightHelper {
    browser: Browser;
    context: BrowserContext;
    goTo: (url: string, options?: any) => Promise<void>;
    wait: (timeout: number) => Promise<void>;
    fill: (selector: string, value: string | number, element?: Page) => Promise<void>;
    fillById: (id: string, value: string | number, element?: Page) => Promise<void>;
    clickById: (id: string, element?: Page) => Promise<void>;
    activePage: Page;
    setActivePage: (page: Page) => void;
    selectOptionInBrowser: (id: string, value: string) => Promise<void>;
}

export const createPlaywrightHelper = async (): Promise<PlaywrightHelper> => {
    let browser: Browser | undefined;
    let context: BrowserContext | undefined;
    let page: Page | undefined = undefined;

    try {
        browser = await chromium.launch({ headless: true });
    } catch (error) {
        throw new Error(
            `Could not launch Chromium (is it installed? run "npx playwright install --with-deps chromium"): ${error.message}`,
        );
    }
    context = await browser.newContext();
    page = await context.newPage();
    page.setDefaultTimeout(10000);

    let activePage = page;

    const goTo = async (url: string, options = {}) => {
        await activePage.goto(url, { waitUntil: 'domcontentloaded', ...options });
    }

    const wait = async (timeout: number) => {
        await activePage.waitForTimeout(timeout);
    }

    const fill = async (selector: string, value: string | number, element = activePage) => {
        await element.fill(selector, value.toString());
    }

    const fillById = async (id: string, value: string | number, element = activePage) => {
        await element.fill(`[id="${id}"]`, value.toString());
    }

    const clickById = async (id: string, element = activePage) => {
        await element.click(`[id="${id}"]`);
    }

    const setActivePage = (page: Page) => {
        activePage = page;
    }

    const selectOptionInBrowser = async (id: string, value: string) => {
        return await activePage.evaluate(({id, value}) => {
            const sel = document.getElementById(id) as HTMLSelectElement;
            sel.value = value;
            sel.dispatchEvent(new Event('change', { bubbles: true }));
        }, {id, value});
    }

    return { browser, context, goTo, wait, fill, fillById, clickById, activePage, setActivePage, selectOptionInBrowser };
}
