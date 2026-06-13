import React from 'react';

interface NumberInputProps {
  value: number;
  onChange: (val: number) => void;
  min?: number;
  max?: number;
  prefix?: string;
}

const NumberInput: React.FC<NumberInputProps> = ({ value, onChange, min = -10, max = 100, prefix }) => {
  return (
    <div className="number-input-wrapper">
      <input
        type="text"
        value={prefix !== undefined ? `${prefix}${value}` : value}
        onChange={(e) => {
          const raw = e.target.value.replace(/[^-\d]/g, '');
          const n = parseInt(raw, 10);
          if (!isNaN(n)) onChange(Math.min(max, Math.max(min, n)));
        }}
      />
      <div className="number-arrows">
        <button type="button" onClick={() => onChange(Math.min(max, value + 1))}>▲</button>
        <button type="button" onClick={() => onChange(Math.max(min, value - 1))}>▼</button>
      </div>
    </div>
  );
};

export default NumberInput;
