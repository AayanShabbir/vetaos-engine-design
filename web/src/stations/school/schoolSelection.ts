import { createPlanetSelection } from '../../shell/planetSelection';
import { schoolAnchorForId } from './schoolAnchor';

const school = createPlanetSelection('school-tab-board', schoolAnchorForId);

export const useSchoolSelection = school.useSelection;
export const selectSchool = school.select;
export const focusSchoolAnchor = school.focusAnchor;
export const clearSchoolAnchor = school.clearAnchor;
