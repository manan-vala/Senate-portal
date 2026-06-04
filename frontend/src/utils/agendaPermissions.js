/** Agendas the submitter may still edit (pending VP review). */
export const canSubmitterEditAgenda = (status) =>
  ['submitted', 'under_review'].includes(String(status || '').toLowerCase());

/** VP may remove their own agenda until it is finalised. */
export const canVpDeleteOwnAgenda = (status) =>
  String(status || '').toLowerCase() !== 'finalised';
