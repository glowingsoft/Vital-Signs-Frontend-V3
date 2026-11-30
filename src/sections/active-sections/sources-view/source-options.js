export const SOURCE_STATUS_OPTIONS = [
  { value: 'active', label: 'Active' },
  { value: 'draft', label: 'Draft' },
  { value: 'proposed_addition', label: 'Proposed addition' },
  { value: 'inactive', label: 'Inactive' },
  { value: 'broken', label: 'Broken' },
];

export const SOURCE_COUNTRY_OPTIONS = [
  { value: 'MX', label: 'Mexico' },
  { value: 'US', label: 'United States' },
];

export const SOURCE_MOTOR_OPTIONS = [
  { value: 'vitals', label: 'Vitals' },
  { value: 'triage', label: 'Triage' },
  { value: 'visual', label: 'Visual' },
];

export const SOURCE_LANGUAGE_OPTIONS = [
  { value: 'en', label: 'English' },
  { value: 'es', label: 'Spanish' },
];

export const SOURCE_EVIDENCE_OPTIONS = [
  { value: 'peer_reviewed_study', label: 'Peer reviewed study' },
  { value: 'clinical_guideline', label: 'Clinical guideline' },
  { value: 'expert_consensus', label: 'Expert consensus' },
  { value: 'public_health_guidance', label: 'Public health guidance' },
];

export const SOURCE_STATUS_COLORS = {
  active: 'success',
  draft: 'warning',
  proposed_addition: 'info',
  inactive: 'default',
  broken: 'error',
};

export function formatSourceToken(value) {
  if (value === null || value === undefined || value === '') return 'N/A';

  return String(value)
    .split('_')
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}

export function formatSourceList(values) {
  if (!Array.isArray(values) || values.length === 0) return 'N/A';

  return values.map((value) => formatSourceToken(value)).join(', ');
}

export function withAllOption(options) {
  return [{ value: 'all', label: 'All' }, ...options];
}
