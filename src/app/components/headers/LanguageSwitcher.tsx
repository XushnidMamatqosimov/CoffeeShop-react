import { useState } from 'react';
import LanguageIcon from '@mui/icons-material/Language';
import { Button, Menu, MenuItem } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { isLanguage } from '../../../lib/i18n';

const choices = [
  { value: 'en', short: 'ENG', label: 'English' },
  { value: 'ko', short: 'KOR', label: '한국어' },
  { value: 'uz', short: 'UZB', label: 'O‘zbekcha' },
] as const;

export default function LanguageSwitcher() {
  const { t, i18n } = useTranslation();
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const current = choices.find(choice => choice.value === i18n.resolvedLanguage) || choices[0];
  return <>
    <Button className="language-switcher" aria-label={t('common.language')} aria-haspopup="menu" aria-expanded={!!anchor} onClick={event => setAnchor(event.currentTarget)} startIcon={<LanguageIcon aria-hidden="true" />}>{current.short}</Button>
    <Menu anchorEl={anchor} open={!!anchor} onClose={() => setAnchor(null)}>
      {choices.map(choice => <MenuItem key={choice.value} selected={current.value === choice.value} onClick={() => { if (isLanguage(choice.value)) void i18n.changeLanguage(choice.value); setAnchor(null); }}>{choice.label} — {choice.short}</MenuItem>)}
    </Menu>
  </>;
}
