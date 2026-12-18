import type { CertCode, CertificationTrack } from '../types/lms';
import { FUNDAMENTALS_TRACKS } from './tracksFundamentals';
import { AI_CLOUD_TRACKS } from './tracksAiCloud';
import { DATA_MLOPS_TRACKS } from './tracksDataMlops';

export const CERTIFICATIONS: CertificationTrack[] = [
  ...FUNDAMENTALS_TRACKS,
  ...AI_CLOUD_TRACKS,
  ...DATA_MLOPS_TRACKS,
];

export const CERTIFICATIONS_BY_CODE: Record<CertCode, CertificationTrack> = CERTIFICATIONS.reduce(
  (acc, track) => {
    acc[track.code] = track;
    return acc;
  },
  {} as Record<CertCode, CertificationTrack>
);
