import React, { useEffect, useRef, useState } from 'react';
import { LuCheck } from 'react-icons/lu';
import ui from './ui.module.css';

/**
 * Trigger + floating menu. `items` is a list of
 *   { key, label, icon, active, danger, onSelect }
 *   { divider: true }
 *   { heading: 'text' }
 * or pass a render function as children for custom content.
 */
export default function Dropdown({ trigger, items = [], align = 'right', children, className = '' }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const onDown = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    const onKey = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const close = () => setOpen(false);

  return (
    <div className={`${ui.dropdown} ${className}`} ref={ref}>
      {trigger({ open, toggle: () => setOpen((o) => !o) })}
      {open && (
        <div className={`${ui.menu} ${align === 'left' ? ui.menuLeft : ''}`} role="menu">
          {children
            ? children({ close })
            : items.map((item, i) => {
                if (item.divider) return <div key={`d${i}`} className={ui.menuDivider} />;
                if (item.heading) return <div key={`h${i}`} className={ui.menuLabel}>{item.heading}</div>;
                return (
                  <button
                    key={item.key || item.label}
                    type="button"
                    role="menuitem"
                    className={`${ui.menuItem} ${item.active ? ui.menuItemActive : ''} ${item.danger ? ui.menuItemDanger : ''}`}
                    onClick={() => {
                      item.onSelect?.();
                      close();
                    }}
                  >
                    {item.icon}
                    <span>{item.label}</span>
                    {item.active && <LuCheck className={ui.menuCheck} />}
                  </button>
                );
              })}
        </div>
      )}
    </div>
  );
}
