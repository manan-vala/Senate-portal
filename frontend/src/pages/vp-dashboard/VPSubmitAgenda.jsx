import React from 'react';
import { useOutletContext } from 'react-router-dom';
import Submitagenda from '../Submitagenda/Submitagenda';

export default function VPSubmitAgenda() {
  const { upcomingMeeting } = useOutletContext();

  return (
    <Submitagenda
      embedded
      lockedMeetingId={upcomingMeeting?._id || ''}
    />
  );
}
