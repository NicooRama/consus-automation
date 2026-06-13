import { createPlaywrightHelper, PlaywrightHelper } from "../../core/playwright.helpers";
import {
    ArcaUser,
    CreateArcaBillingParams,
    CreateArcaBillingResponseParams,
    QueryArcaBillingResponseParams
} from "./arca.interfaces";
import {logger} from '../../core/logger';

const info = (message: string, params: any = {}) => {
    logger.info(message, {action: 'ARCA_BILLING', result: 'IN_PROGRESS', ...params})
}

const continueAction = async (page: any) => {
    await page.getByRole('button', { name: /Continuar/ }).click();
}

/**
 * Returns the amount of the year billing
 * @param user
 */
export const queryArcaBilling = async (user: ArcaUser): Promise<QueryArcaBillingResponseParams> => {
    info('Querying ARCA billing')
    const helper = await createPlaywrightHelper();

    const {
        browser,
        activePage,
        context,
        fillById,
        wait,
        setActivePage,
    } = helper;

    try {
        const pagePromise = await navigateToSection(helper, 'Comprobantes en línea', user);
        const newPage = await pagePromise;
        await newPage.waitForLoadState('domcontentloaded');

        setActivePage(newPage);

        await newPage.locator('input.btn_empresa').click();
        await newPage.locator('.ui-button-text', { hasText: 'Consultas' }).click();

        await newPage.waitForURL('https://fe.afip.gob.ar/rcel/jsp/filtrarComprobantesGenerados.do');

        await fillById('fed', `01/01/${new Date().getFullYear()}`);
        await wait(500);

        await newPage.locator('input[value="Buscar"]').click();

        const cells = await newPage
            .locator('td[title="Importe Total: Pesos Argentinos"]')
            .allTextContents();

        const amount = cells.reduce((sum, text) => {
            const parsed = parseFloat(
                text.replace(/[^\d,.-]/g, '').replace(/\./g, '').replace(',', '.')
            );
            return sum + (isNaN(parsed) ? 0 : parsed);
        }, 0);

        info('ARCA billing queried successfully', { amount })
        return {
            amount
        };
    } catch (error) {
        logger.error('Error queryng ARCA billing', {action: 'ARCA_BILLING_QUERY', error})
        return {
            amount: 0
        };
    } finally {
        await activePage?.close();
        await context?.close();
        await browser?.close();
    }
}

export const createArcaBilling = async (
    params: CreateArcaBillingParams,
    user: ArcaUser
): Promise<CreateArcaBillingResponseParams> => {
    const logParams = {...params};
    info('Creating ARCA billing', logParams)
    const helper = await createPlaywrightHelper();

    const {
        browser,
        activePage,
        context,
        fillById,
        wait,
        setActivePage,
        selectOptionInBrowser,
    } = helper;

    try {
        const pagePromise = await navigateToSection(helper, 'Comprobantes en línea', user);
        const newPage = await pagePromise;
        await newPage.waitForLoadState('domcontentloaded');

        setActivePage(newPage);

        await newPage.locator('input.btn_empresa').click();
        await newPage.locator('.ui-button-text', { hasText: 'Generar Comprobantes' }).click();

        await newPage.waitForURL('https://fe.afip.gob.ar/rcel/jsp/buscarPtosVtas.do');
        await newPage.selectOption('#puntodeventa', '1');
        await selectOptionInBrowser('universocomprobante', '1');
        await wait(500);
        await continueAction(newPage);

        await newPage.selectOption('#idconcepto', '2');
        await selectOptionInBrowser('actiAsociadaId', '620100');

        await continueAction(newPage);

        await newPage.selectOption('#idivareceptor', '5');

        await newPage.locator('#formadepago1').check();

        await continueAction(newPage);

        await fillById('detalle_descripcion1', 'Honorarios profesionales');

        await newPage.selectOption('#detalle_medida1', '7');

        await fillById('detalle_precio1', params.amount);

        await continueAction(newPage);

        await newPage.getByRole('button', { name: /Confirmar Datos/ }).click();

        if (params.submit) {
            await newPage.locator('.ui-dialog-buttonset button').filter({ hasText: 'Confirmar' }).first().click();
        }
        info('ARCA billing created successfully', {params})
        return {
            success: true
        };
    } catch (error) {
        logger.error('Error creating ARCA billing', {action: 'ARCA_BILLING', error, params})
        return {
            success: false
        };
    } finally {
        await activePage?.close();
        await context?.close();
        await browser?.close();
    }
};

async function navigateToSection(helper: PlaywrightHelper, section: string, user: ArcaUser) {
    await helper.goTo('https://auth.afip.gob.ar/contribuyente_/login.xhtml');
    await helper.fillById('F1:username', user.cuil);
    await helper.clickById('F1:btnSiguiente');
    await helper.fillById('F1:password', user.password);
    await helper.clickById('F1:btnIngresar');

    const pagePromise = helper.context.waitForEvent('page');
    await helper.activePage.locator('h3').getByText(section).click();
    return pagePromise;
}

