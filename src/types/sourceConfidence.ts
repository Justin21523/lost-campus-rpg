// Source-confidence tag carried by authored content (incidents, and later characters / landmarks). Records how
// well-sourced a piece of authored canon is; GameAdaptation content must never be presented as official canon.
export type SourceConfidence =
  | 'OfficialConfirmed'
  | 'EpisodeObserved'
  | 'CrossSourceConfirmed'
  | 'SecondarySource'
  | 'FanCompiled'
  | 'Unverified'
  | 'GameAdaptation';
export const SOURCE_CONFIDENCES: SourceConfidence[] = [
  'OfficialConfirmed', 'EpisodeObserved', 'CrossSourceConfirmed', 'SecondarySource', 'FanCompiled', 'Unverified', 'GameAdaptation',
];
