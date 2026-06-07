/** Canonical meeting types */
export const MEETING_TYPE = {
  SENATE: 'senate',
  SEC: 'sec',
};

const LEGACY_TO_CANONICAL = {
  vp_gs_senate: MEETING_TYPE.SENATE,
  vp_gs: MEETING_TYPE.SEC,
};

const ALL_INPUT_TYPES = [
  MEETING_TYPE.SENATE,
  MEETING_TYPE.SEC,
  'vp_gs_senate',
  'vp_gs',
];

export const normalizeMeetingType = (type) => {
  if (!type) return MEETING_TYPE.SENATE;
  if (LEGACY_TO_CANONICAL[type]) return LEGACY_TO_CANONICAL[type];
  if (Object.values(MEETING_TYPE).includes(type)) return type;
  return null;
};

export const isValidMeetingTypeInput = (type) =>
  !type || ALL_INPUT_TYPES.includes(type);

export const isSecMeeting = (type) => normalizeMeetingType(type) === MEETING_TYPE.SEC;

export const isSenateMeeting = (type) => normalizeMeetingType(type) === MEETING_TYPE.SENATE;

export const getMeetingTypeLabel = (type) =>
  isSecMeeting(type) ? 'SEC' : 'Senate';

export const getMeetingTypeDescription = (type) =>
  isSecMeeting(type)
    ? 'GS and VP may submit; Senators are notified but cannot submit'
    : 'Senate (Senators), VP, and GS may submit';

export const getAllowedSubmitterRoles = (type) =>
  isSecMeeting(type) ? ['vp', 'gs'] : ['vp', 'gs', 'senator'];

export const getMeetingRecipientRoles = (type) =>
  isSecMeeting(type) ? ['vp', 'gs'] : ['senator', 'vp', 'gs'];

export const getMeetingRecipientRolesLabel = (type) => {
  if (isSecMeeting(type)) return 'VP, GS';
  return 'Senate, VP, GS';
};

export const getSecMeetingSuffix = (type) =>
  isSecMeeting(type)
    ? ' [SEC — GS and VP may submit; Senators notified only]'
    : '';

export const getSecMeetingClosedNote = (type) =>
  isSecMeeting(type) ? ' This was an SEC meeting (GS and VP only).' : '';

export const getSenatorSubmitBlockedMessage = (type) =>
  isSecMeeting(type)
    ? 'Senators cannot submit agendas for SEC meetings. Only GS and VP may submit.'
    : null;
