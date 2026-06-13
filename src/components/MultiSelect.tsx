import React, { useState, useRef, useEffect } from 'react';

interface Option {
  id: string;
  name: string;
}

interface MultiSelectProps {
  options: Option[];
  value: string[];
  onChange: (vals: string[]) => void;
  placeholder?: string;
  disabled?: boolean;
}

const MultiSelect: React.FC<MultiSelectProps> = ({ options, value, onChange, placeholder = 'Choose from Drop-down', disabled }) => {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const toggle = (id: string) => {
    onChange(value.includes(id) ? value.filter((v) => v !== id) : [...value, id]);
  };

  const selectedLabels = options.filter((o) => value.includes(o.id));

  return (
    <div className="multi-select-container" ref={ref}>
      <button
        type="button"
        className={`multi-select-trigger${open ? ' open' : ''}`}
        onClick={() => !disabled && setOpen(!open)}
        disabled={disabled}
        style={{ opacity: disabled ? 0.6 : 1 }}
      >
        {selectedLabels.length === 0 ? (
          <span style={{ color: 'var(--gray-400)' }}>{placeholder}</span>
        ) : (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
            {selectedLabels.map((o) => (
              <span key={o.id} className="tag">
                {o.name}
                <button
                  type="button"
                  onClick={(e) => { e.stopPropagation(); toggle(o.id); }}
                >×</button>
              </span>
            ))}
          </div>
        )}
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ flexShrink: 0 }}>
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>
      {open && (
        <div className="multi-select-dropdown">
          {options.length === 0 ? (
            <div style={{ padding: '12px 14px', color: 'var(--gray-400)', fontSize: 13 }}>No options available</div>
          ) : (
            options.map((o) => (
              <div
                key={o.id}
                className={`multi-select-option${value.includes(o.id) ? ' selected' : ''}`}
                onClick={() => toggle(o.id)}
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill={value.includes(o.id) ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2">
                  <rect x="3" y="3" width="18" height="18" rx="3" />
                  {value.includes(o.id) && <path d="m9 12 2 2 4-4" stroke="white" strokeWidth="2.5" />}
                </svg>
                {o.name}
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};

export default MultiSelect;
