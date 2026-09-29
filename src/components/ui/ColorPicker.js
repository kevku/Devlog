import React from 'react';
import { PROJECT_COLORS } from '../../lib/colors';
import ui from './ui.module.css';

export default function ColorPicker({ value, onChange }) {
  return (
    <div className={ui.swatchRow} role="radiogroup" aria-label="Project colour">
      {PROJECT_COLORS.map((c) => (
        <button
          key={c.key}
          type="button"
          role="radio"
          aria-checked={value === c.key}
          title={c.label}
          className={`${ui.swatch} ${value === c.key ? ui.swatchActive : ''}`}
          style={{ '--dot': c.hex }}
          onClick={() => onChange(c.key)}
        />
      ))}
    </div>
  );
}
