import React from 'react';
import { colorHex } from '../../lib/colors';
import ui from './ui.module.css';

export default function ColorDot({ color, size = 8, className = '' }) {
  return (
    <span
      className={`${ui.dot} ${className}`}
      style={{ '--dot': colorHex(color), width: size, height: size }}
      aria-hidden="true"
    />
  );
}
