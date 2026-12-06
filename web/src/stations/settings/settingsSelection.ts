import { createPlanetSelection } from '../../shell/planetSelection';
import { settingsAnchorForId, settingsPageAnchorId } from './settingsAnchor';

const settings = createPlanetSelection(
  settingsPageAnchorId('harnesses'),
  settingsAnchorForId,
);

export const useSettingsSelection = settings.useSelection;
export const selectSettings = settings.select;
export const focusSettingsAnchor = settings.focusAnchor;
export const clearSettingsAnchor = settings.clearAnchor;
