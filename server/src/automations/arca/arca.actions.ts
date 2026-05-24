import { createPlaywrightHelper } from "../../core/playwright.helpers";
import { ArcaUser, CreateArcaBillingParams, CreateArcaBillingResponseParams } from "./arca.interfaces";
import {logger} from '../../core/logger';

const info = (message: string, params: any = {}) => {
    logger.info(message, {action: 'ARCA_BILLING', result: 'IN_PROGRESS', ...params})
}

const continueAction = async (page: any) => {
    await page.getByRole('button', { name: /Continuar/ }).click();
}

export const createArcaBilling = async (
    params: CreateArcaBillingParams,
    user: ArcaUser
): Promise<CreateArcaBillingResponseParams> => {
    const logParams = {...params};
    info('Creating ARCA billing', logParams)
    const {
        browser,
        activePage,
        context,
        goTo,
        fillById,
        clickById,
        wait,
        setActivePage,
        selectOptionInBrowser,
    } = await createPlaywrightHelper();

    try {
        await goTo('https://auth.afip.gob.ar/contribuyente_/login.xhtml');
        await fillById('F1:username', user.cuil);
        await clickById('F1:btnSiguiente');
        await fillById('F1:password', user.password);
        await clickById('F1:btnIngresar');

        const pagePromise = context.waitForEvent('page');
        await activePage.locator('h3').getByText('Comprobantes en línea').click();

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
