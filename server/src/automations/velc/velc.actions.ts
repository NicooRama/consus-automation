import {chromium, Browser, BrowserContext, Page, Locator} from 'playwright';
import * as path from 'path';
import * as fs from 'fs/promises';
import {logger} from '../../core/logger';
import {Result} from "@consus/node-core";
import {CreateVelcRequestParams, CreateVelcRequestResult, ReceiveType, SendType} from "./velc.interfaces";

const LOGS_DIR = path.resolve(__dirname, '../../../logs');

const methodTypeToImageNameMap: Record<SendType, string> = {
    payo_usd: "Iconos-WEB-calcu_PAYO-USD.png",
    usdt: 'Iconos-WEB-calcu_USDT-copia.png',
    wise: 'wise-logo.png',
    international_transfer: 'Iconos-WEB-calcu_EFECTIVO-USD-copia-3.png',
    cash_usd: 'ICONOS_EFECTIVO-USD.png',
    cash_eur: 'euro_EFECTIVO-USD-copia.png',
    cash_ars: 'ICONOS_EFECTIVO-PESOS-.png',
    cash_reals: 'Iconos-WEB-calcu_EFECTIVO-USD-copia-2.png',
    transfer_ars: 'Sin-ti%CC%81tulo-1_PESOS-TRANSFER-DEPO.png',
    paypal: 'Iconos-WEB-calcu_EFECTIVO-USD-copia-4.png',
    zelle: 'Iconos-WEB-calcu_EFECTIVO-USD-copia-5.png'
}

const VELC_URL = 'https://velcfinanzas.com/';

const slowMo = process.env.VELC_SLOWMO ? Number(process.env.VELC_SLOWMO) : 0;

const openPaymentMethodSelector = async (div) => {
    return await div.locator('.v-img__img.v-img__img--contain').first().click();
}

const selectPaymentMethod = async (page: Page, methodType: SendType | ReceiveType) => {
    await page
        .locator('.v-overlay__content')
        .getByRole('listbox')
        .locator(`img[src*="${methodTypeToImageNameMap[methodType]}"]`)
        .click();
}

const fillAmount = async (div, amount: number) => {
    return await div.locator('#amount').fill(amount.toString());
}

async function takeScreenshot(page: Page) {
    if (page) {
        try {
            await fs.mkdir(LOGS_DIR, {recursive: true});
            const screenshotPath = path.join(LOGS_DIR, `velc-error-${Date.now()}.png`);
            await page.screenshot({path: screenshotPath, fullPage: true});
        } catch (screenshotError) {
            logger.error('Failed to save VELC error screenshot', {action: 'VELC_REQUEST', error: screenshotError})
        }
    }
}

const goToNextStep = async (page: Page) => {
    await page.locator('button').getByText('Siguiente').click();
    await page.waitForTimeout(250);
}

const submitRequest = async (page: Page) => {
    await page.locator('button').getByText('Finalizar').click();
    await page.waitForTimeout(8000);
}

async function fillPersonalInformation(activeForm: Locator, params: CreateVelcRequestParams, page: Page) {
    const inputs = await activeForm.locator('input').all();
    await inputs[0].fill(params.name);
    await inputs[1].fill(params.mail);
    await inputs[3].fill(params.phone);
    await activeForm.locator('[role="combobox"].v-field--appended').last().click({force: true});
    await page.waitForTimeout(500);
    await page.locator('.v-overlay--active').getByRole('option').last().click({force: true});
}

async function selectBranchAndDate(activeForm: Locator, page: Page, params: CreateVelcRequestParams) {
    await activeForm.locator('[role="combobox"].v-field--appended').last().click({force: true});
    await page.waitForTimeout(500);
    await page.locator('.v-overlay--active').getByRole('option').first().click({force: true});
    await page.waitForTimeout(500)
    await activeForm.click({force: true});
    await page.waitForTimeout(250);
    const dateContainer = await page.locator('.v-input--readonly').first();
    await dateContainer.click();

    //Selecciono el dia de hoy
    await page.locator('.dialog-content [data-v-date] button').first().click();
    await page.waitForTimeout(250);
    const timeContainer = await page.locator('.v-input--readonly').last();
    await timeContainer.click();

    const [hourInput, timeInput] = await page.locator('.dialog-content input').all();
    const [hour, minutes] = params.time.split(':');
    await hourInput.fill(hour);
    await timeInput.fill(minutes);
}

export const createVelcRequest = async (
    params: CreateVelcRequestParams,
): Promise<CreateVelcRequestResult> => {
    logger.info('Creating VELC request', {action: 'VELC_REQUEST', result: Result.IN_PROGRESS, params})
    let browser: Browser | undefined;
    let context: BrowserContext | undefined;
    let page: Page | undefined = undefined;

    try {
        browser = await chromium.launch({headless: false, slowMo});
        context = await browser.newContext();
        page = await context.newPage();
        page.setDefaultTimeout(10000);

        const sendType = 'usdt'

        await page.goto(VELC_URL, {waitUntil: 'domcontentloaded'});
        await page.waitForTimeout(3000);
        const [sendDiv, receiveDiv] = (await page.locator('form .border.rounded').all());
        logger.info('Opening send payment selector select VELC request', {
            action: 'VELC_REQUEST',
            result: Result.IN_PROGRESS
        })
        await openPaymentMethodSelector(sendDiv);
        logger.info('Selecting send payment method select VELC request', {
            action: 'VELC_REQUEST',
            result: Result.IN_PROGRESS
        })
        await selectPaymentMethod(page, sendType)
        logger.info('Opening receive payment selector select VELC request', {
            action: 'VELC_REQUEST',
            result: Result.IN_PROGRESS
        })
        await openPaymentMethodSelector(receiveDiv);
        logger.info('Selecting receive payment method select VELC request', {
            action: 'VELC_REQUEST',
            result: Result.IN_PROGRESS
        })
        await selectPaymentMethod(page, params.receiveType);
        logger.info('Filling receive amount VELC request', {action: 'VELC_REQUEST', result: Result.IN_PROGRESS})
        await fillAmount(receiveDiv, params.receiveAmount);
        //TODO: Agregar redondeo de 6 decimales para el campo "sendAmount" (actualmente si pongo 2kk en pesos, me queda 1416.4326039999999 y fall)
        logger.info('Going to personal information form', {action: 'VELC_REQUEST', result: Result.IN_PROGRESS})
        await goToNextStep(page);
        logger.info('Filling personal information', {action: 'VELC_REQUEST', result: Result.IN_PROGRESS})
        const activeForm = await page.locator('.v-window-item--active');
        await fillPersonalInformation(activeForm, params, page);
        logger.info('Going to branch and date form', {action: 'VELC_REQUEST', result: Result.IN_PROGRESS})
        await goToNextStep(page);
        logger.info('Filling branch and date', {action: 'VELC_REQUEST', result: Result.IN_PROGRESS})
        await selectBranchAndDate(activeForm, page, params);

        if(params.submit) {
            logger.info('Submitting request', {action: 'VELC_REQUEST', result: Result.IN_PROGRESS})
            await submitRequest(page);
        }

        logger.info('Request created', {action: 'VELC_REQUEST', result: Result.SUCCESS})

        return {
            success: true
        };
    } catch (e) {
        logger.error('Error creating VELC request', {action: 'VELC_REQUEST', error: e, params})
        await takeScreenshot(page);
        return {
            success: false,
            message: e.message
        }
    } finally {
        await page?.close();
        await context?.close();
        await browser?.close();
    }
};

