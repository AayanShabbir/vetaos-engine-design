import { createPlanetSelection } from '../../shell/planetSelection';
import { moneyAnchorForId, moneyTabId } from './moneyAnchor';

const money = createPlanetSelection(moneyTabId('stocks'), moneyAnchorForId);

export const useMoneySelection = money.useSelection;
export const selectMoney = money.select;
export const focusMoneyAnchor = money.focusAnchor;
export const clearMoneyAnchor = money.clearAnchor;
