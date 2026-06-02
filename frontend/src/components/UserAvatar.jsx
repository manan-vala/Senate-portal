import React from 'react';
import { getUserInitials } from '../utils/auth';

export default function UserAvatar({ name, className = '', style = {} }) {
  const initials = getUserInitials(name);

  return (
    <div
      className={`user-avatar-initials ${className}`.trim()}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: '50%',
        background: 'linear-gradient(135deg, #1d4ed8 0%, #3b82f6 100%)',
        color: '#fff',
        fontWeight: 700,
        flexShrink: 0,
        ...style,
      }}
      aria-hidden
    >
      {initials}
    </div>
  );
}
