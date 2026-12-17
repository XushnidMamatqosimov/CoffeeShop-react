import { useId } from 'react';
import MenuItem from '@mui/material/MenuItem';
import Select from '@mui/material/Select';
import '../../../css/dropdown.css';

type DropdownOption = { label: string; value: string; disabled?: boolean };

interface CoffeeDropdownProps {
  label: string;
  value: string;
  options: DropdownOption[];
  onChange: (value: string) => void;
  className?: string;
}

export default function CoffeeDropdown({ label, value, options, onChange, className }: CoffeeDropdownProps) {
  const labelId = useId();

  return (
    <div className={className}>
      <span id={labelId}>{label}</span>
      <Select
        className="coffee-dropdown-mui"
        labelId={labelId}
        value={value}
        onChange={event => onChange(event.target.value)}
        variant="standard"
        disableUnderline
        SelectDisplayProps={{ className: 'coffee-dropdown-trigger' }}
        MenuProps={{
          PaperProps: { className: 'coffee-dropdown-panel', sx: { maxHeight: 'min(280px, 75dvh)' } },
          transitionDuration: 160,
        }}
      >
        {options.map(option => (
          <MenuItem className="coffee-dropdown-option" key={option.value} value={option.value} disabled={option.disabled}>
            {option.label}
          </MenuItem>
        ))}
      </Select>
    </div>
  );
}
