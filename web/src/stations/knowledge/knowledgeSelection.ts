import { createPlanetSelection } from '../../shell/planetSelection';
import { knowledgeAnchorForId, knowledgeDocAnchorId } from './knowledgeAnchor';

const knowledge = createPlanetSelection(
  knowledgeDocAnchorId('vetaos-design-system'),
  knowledgeAnchorForId,
);

export const useKnowledgeSelection = knowledge.useSelection;
export const selectKnowledge = knowledge.select;
export const focusKnowledgeAnchor = knowledge.focusAnchor;
export const clearKnowledgeAnchor = knowledge.clearAnchor;
