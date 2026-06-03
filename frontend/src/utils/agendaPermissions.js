/** Agendas the submitter may still edit or delete (pending VP review). */
export const canSubmitterEditAgenda = (status) =>
  ['submitted', 'under_review'].includes(String(status || '').toLowerCase());
