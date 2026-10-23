import * as path from 'path';
import * as fs from 'fs/promises';
import { Page } from 'playwright';
import { Result } from '@consus/node-core';
import { createPlaywrightHelper, PlaywrightHelper } from "../../core/playwright.helpers";
import {
    ArcaUser,
    CreateArcaBillingParams,
    CreateArcaBillingResponseParams,
    QueryArcaBillingResponseParams
} from "./arca.interfaces";
import {logger} from '../../core/logger';

const LOGS_DIR = path.resolve(__dirname, '../../../logs');
const LOGIN_URL = 'https://auth.afip.gob.ar/contribuyente_/login.xhtml';

// Error raised by a step, carrying the step name so the response says where
// the automation broke and not only Playwright's generic timeout message.
class ArcaStepError extends Error {
    constructor(public step: string, message: string) {
        super(`ARCA automation failed at step "${step}": ${message}`);
        this.name = 'ArcaStepError';
    }
}

const createStepRunner = (action: string) => async <T>(step: string, fn: () => Promise<T>): Promise<T> => {
    logger.info(`ARCA step: ${step}`, {action, result: Result.IN_PROGRESS});
    try {
        return await fn();
    } catch (error) {
        if (error instanceof ArcaStepError) throw error;
        throw new ArcaStepError(step, error.message?.split('\n')[0] ?? String(error));
    }
};

async function takeScreenshot(page: Page | undefined, action: string): Promise<string | undefined> {
    if (!page || page.isClosed()) return undefined;
    try {
        await fs.mkdir(LOGS_DIR, {recursive: true});
        const screenshotPath = path.join(LOGS_DIR, `arca-error-${Date.now()}.png`);
        await page.screenshot({path: screenshotPath, fullPage: true});
        logger.info('ARCA error screenshot saved', {action, result: Result.FAIL, params: {screenshotPath, url: page.url()}});
        return screenshotPath;
    } catch (screenshotError) {
        logger.error('Failed to save ARCA error screenshot', {action, error: screenshotError});
        return undefined;
    }
}

// Best-effort read of the error ARCA shows on the login form (wrong CUIT or
// password, blocked user, captcha...).
async function readLoginError(page: Page): Promise<string | undefined> {
    const texts = await page
        .locator('.alert, .ui-messages-error, .text-danger, [id$="msg"], [id$="Msg"], [class*="error"]')
        .allInnerTexts()
        .catch(() => [] as string[]);
    const message = texts.map(t => t.trim()).filter(Boolean).join(' | ');
    return message || undefined;
}

const continueAction = async (page: any) => {
    await page.getByRole('button', { name: /Continuar/ }).click();
}

const closeAll = async (helper: PlaywrightHelper | undefined, page: Page | undefined) => {
    await page?.close().catch(() => undefined);
    await helper?.activePage?.close().catch(() => undefined);
    await helper?.context?.close().catch(() => undefined);
    await helper?.browser?.close().catch(() => undefined);
}

/**
 * Returns the amount of the year billing
 * @param user
 */
export const queryArcaBilling = async (user: ArcaUser): Promise<QueryArcaBillingResponseParams> => {
    const action = 'ARCA_BILLING_QUERY';
    const step = createStepRunner(action);
    logger.info('Querying ARCA billing', {action, result: Result.IN_PROGRESS});
    let helper: PlaywrightHelper | undefined;
    let newPage: Page | undefined;

    try {
        helper = await step('launch browser', () => createPlaywrightHelper());
        newPage = await navigateToSection(helper, 'Comprobantes en línea', user, action);
        const page = newPage;
        const {fillById, wait, setActivePage} = helper;

        await step('open "Comprobantes en línea"', () => page.waitForLoadState('domcontentloaded'));
        setActivePage(page);

        await step('select company', () => page.locator('input.btn_empresa').click());
        await step('open "Consultas"', () => page.locator('.ui-button-text', { hasText: 'Consultas' }).click());
        await step('wait for query form', () => page.waitForURL('https://fe.afip.gob.ar/rcel/jsp/filtrarComprobantesGenerados.do'));

        await step('fill start date', async () => {
            await fillById('fed', `01/01/${new Date().getFullYear()}`);
            await wait(500);
        });
        await step('search invoices', () => page.locator('input[value="Buscar"]').click());

        const cells = await step('read invoice totals', () => page
            .locator('td[title="Importe Total: Pesos Argentinos"]')
            .allTextContents());

        const amount = cells.reduce((sum, text) => {
            const parsed = parseFloat(
                text.replace(/[^\d,.-]/g, '').replace(/\./g, '').replace(',', '.')
            );
            return sum + (isNaN(parsed) ? 0 : parsed);
        }, 0);

        logger.info('ARCA billing queried successfully', {action, result: Result.SUCCESS, params: {amount, invoices: cells.length}});
        return {
            success: true,
            amount
        };
    } catch (error) {
        logger.error('Error querying ARCA billing', {action, error});
        await takeScreenshot(newPage ?? helper?.activePage, action);
        return {
            success: false,
            amount: 0,
            message: error.message,
        };
    } finally {
        await closeAll(helper, newPage);
    }
}

export const createArcaBilling = async (
    params: CreateArcaBillingParams,
    user: ArcaUser
): Promise<CreateArcaBillingResponseParams> => {
    const action = 'ARCA_BILLING';
    const step = createStepRunner(action);
    logger.info('Creating ARCA billing', {action, result: Result.IN_PROGRESS, params: {amount: params.amount, submit: params.submit}});
    let helper: PlaywrightHelper | undefined;
    let newPage: Page | undefined;

    try {
        helper = await step('launch browser', () => createPlaywrightHelper());
        newPage = await navigateToSection(helper, 'Comprobantes en línea', user, action);
        const page = newPage;
        const {fillById, wait, setActivePage, selectOptionInBrowser} = helper;

        await step('open "Comprobantes en línea"', () => page.waitForLoadState('domcontentloaded'));
        setActivePage(page);

        await step('select company', () => page.locator('input.btn_empresa').click());
        await step('open "Generar Comprobantes"', () => page.locator('.ui-button-text', { hasText: 'Generar Comprobantes' }).click());

        await step('select point of sale and invoice type', async () => {
            await page.waitForURL('https://fe.afip.gob.ar/rcel/jsp/buscarPtosVtas.do');
            await page.selectOption('#puntodeventa', '1');
            await selectOptionInBrowser('universocomprobante', '1');
            await wait(500);
            await continueAction(page);
        });

        await step('select concept and activity', async () => {
            await page.selectOption('#idconcepto', '2');
            await selectOptionInBrowser('actiAsociadaId', '620100');
            await continueAction(page);
        });

        await step('fill receiver data', async () => {
            await page.selectOption('#idivareceptor', '5');
            await page.locator('#formadepago1').check();
            await continueAction(page);
        });

        await step('fill invoice items', async () => {
            await fillById('detalle_descripcion1', 'Honorarios profesionales');
            await page.selectOption('#detalle_medida1', '7');
            await fillById('detalle_precio1', params.amount);
            await continueAction(page);
        });

        await step('confirm data', () => page.getByRole('button', { name: /Confirmar Datos/ }).click());

        if (params.submit) {
            await step('submit invoice', () =>
                page.locator('.ui-dialog-buttonset button').filter({ hasText: 'Confirmar' }).first().click());
        }
        logger.info('ARCA billing created successfully', {action, result: Result.SUCCESS, params: {amount: params.amount, submit: params.submit}});
        return {
            success: true
        };
    } catch (error) {
        logger.error('Error creating ARCA billing', {action, error, params: {amount: params.amount, submit: params.submit}});
        await takeScreenshot(newPage ?? helper?.activePage, action);
        return {
            success: false,
            message: error.message,
        };
    } finally {
        await closeAll(helper, newPage);
    }
};

async function navigateToSection(helper: PlaywrightHelper, section: string, user: ArcaUser, action: string): Promise<Page> {
    const step = createStepRunner(action);
    const page = helper.activePage;

    await step('open ARCA login page', () => helper.goTo(LOGIN_URL));
    await step('login: enter CUIT', async () => {
        await helper.fillById('F1:username', user.cuil);
        await helper.clickById('F1:btnSiguiente');
    });

    try {
        await page.locator('[id="F1:password"]').waitFor({state: 'visible'});
    } catch {
        const loginError = await readLoginError(page);
        throw new ArcaStepError('login: enter CUIT',
            `ARCA did not ask for the password, the CUIT was probably rejected${loginError ? `: ${loginError}` : ''}`);
    }

    await step('login: enter password', async () => {
        await helper.fillById('F1:password', user.password);
        await helper.clickById('F1:btnIngresar');
    });

    const pagePromise = helper.context.waitForEvent('page');
    try {
        await page.locator('h3').getByText(section).click();
    } catch (error) {
        // Still on the login page means the login itself failed (bad password,
        // blocked user, captcha), which is far more useful than the timeout.
        if (page.url().includes('auth.afip.gob.ar')) {
            const loginError = await readLoginError(page);
            throw new ArcaStepError('login: enter password',
                `ARCA login failed, check the CUIT and password${loginError ? `: ${loginError}` : ''}`);
        }
        throw new ArcaStepError(`open section "${section}"`, error.message?.split('\n')[0] ?? String(error));
    }
    return step(`open section "${section}" in new tab`, () => pagePromise);
}
