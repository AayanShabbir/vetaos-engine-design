import { anchorForId } from '../../shell/planetAnchor';
import { createPlanetSelection } from '../../shell/planetSelection';

const life = createPlanetSelection('life-tab-today', anchorForId);

export const getLifeSelection = life.getSelection;
export const setLifeSelection = life.setSelection;
export const resetLifeSelection = life.resetSelection;
export const useLifeSelection = life.useSelection;
export const selectLife = life.select;
export const focusLifeAnchor = life.focusAnchor;
export const clearLifeAnchor = life.clearAnchor;
