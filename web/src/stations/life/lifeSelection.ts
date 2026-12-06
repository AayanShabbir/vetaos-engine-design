import { anchorForId } from '../../shell/planetAnchor';
import { createPlanetSelection } from '../../shell/planetSelection';

const life = createPlanetSelection('life-tab-today', anchorForId);

export const getLifeSelection = life.getSelection;
export const setLifeSelection = life.setSelection;
export const resetLifeSelection = life.resetSelection;
export const useLifeSelection = life.useSelection;
// Life shows the whole system: selecting never pins or yaws a planet, so it is a plain selection change.
export const selectLife = life.setSelection;
