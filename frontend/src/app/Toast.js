'use client';

import React from 'react';
import { Ico } from './Ico';

export default function Toast({ msg, type, visible }) {
  const icons = { success: 'checkCircle', error: 'alertTri', info: 'info' };
  return (
    <div className={`toast ${type} ${visible ? 'show' : ''}`}>
      <Ico name={icons[type] || 'info'} />
      <span>{msg}</span>
    </div>
  );
}
