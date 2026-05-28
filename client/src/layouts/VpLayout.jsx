import React from 'react';
import { Outlet } from 'react-router-dom';

const VpLayout = () => {
  return (
    <div className="vp-layout-container">
      <Outlet />
    </div>
  );
};

export default VpLayout;
