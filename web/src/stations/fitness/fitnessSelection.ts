import { createPlanetSelection } from '../../shell/planetSelection';
import { fitnessAnchorForId, fitnessMetricId } from './fitnessAnchor';

const fitness = createPlanetSelection(fitnessMetricId('Move'), fitnessAnchorForId);

export const useFitnessSelection = fitness.useSelection;
export const selectFitness = fitness.select;
export const focusFitnessAnchor = fitness.focusAnchor;
export const clearFitnessAnchor = fitness.clearAnchor;
