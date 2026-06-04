export type VerificationStatus = 'Confirmed' | 'Likely' | 'Speculative' | 'Needs Verification';

export interface SourceReference {
  sourceId: string;
  url: string;
  sourceType: 'Official' | 'Media' | 'Wiki' | 'PlayerBlog' | 'Internal';
  reliabilityLevel: 'A' | 'B' | 'C' | 'D' | 'E';
}