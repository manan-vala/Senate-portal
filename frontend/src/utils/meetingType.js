export const MEETING_TYPE = {
  SENATE: 'senate',
  SEC: 'sec',
};

const LEGACY_TO_CANONICAL = {
  vp_gs_senate: MEETING_TYPE.SENATE,
  vp_gs: MEETING_TYPE.SEC,
};

export const normalizeMeetingType = (type) => {
  if (!type) return MEETING_TYPE.SENATE;
  if (LEGACY_TO_CANONICAL[type]) return LEGACY_TO_CANONICAL[type];
  if (Object.values(MEETING_TYPE).includes(type)) return type;
  return MEETING_TYPE.SENATE;
};

export const isSecMeeting = (type) => normalizeMeetingType(type) === MEETING_TYPE.SEC;

export const isSenateMeeting = (type) => normalizeMeetingType(type) === MEETING_TYPE.SENATE;

export const getMeetingTypeLabel = (type) =>
  isSecMeeting(type) ? 'SEC' : 'Senate';

export const getMeetingTypeDescription = (type) =>
  isSecMeeting(type)
    ? 'GS and VP may submit; Senators notified but cannot submit'
    : 'Senate (Senators), VP, and GS may submit';

export const meetingTypeSelectOptions = [
  {
    value: MEETING_TYPE.SENATE,
    label: 'Senate',
    description: 'Senators, VP, and GS may submit agendas',
  },
  {
    value: MEETING_TYPE.SEC,
    label: 'SEC',
    description: 'GS and VP submit; Senators notified (no submission)',
  },
];

export const canRoleSubmitToMeeting = (role, meetingType) => {
  if (!role) return false;
  if (isSecMeeting(meetingType)) return role === 'vp' || role === 'gs';
  return role === 'vp' || role === 'gs' || role === 'senator';
};

/** Senators see all meetings; submission eligibility is enforced separately. */
export const filterMeetingsForRole = (meetings) =>
  Array.isArray(meetings) ? meetings : [];
