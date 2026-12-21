import { useTranslation } from 'react-i18next';
import { SyntheticEvent, useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { Accordion, AccordionDetails, AccordionSummary, Box, Button, Container, Stack, Tab, Tabs, Typography } from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import TabContext from '@mui/lab/TabContext';
import TabPanel from '@mui/lab/TabPanel';
import '../../../css/help.css';

export default function HelpPage() {
  const { t } = useTranslation();
  const terms = t('help.terms_items', { returnObjects: true }) as string[];
  const faq = t('help.faq_items', { returnObjects: true }) as { question: string; answer: string }[];
  const { hash } = useLocation();
  const [value, setValue] = useState('1');
  useEffect(() => { setValue(hash === '#faq' ? '2' : hash === '#contact' ? '3' : '1'); }, [hash]);
  const handleChange = (_event: SyntheticEvent, newValue: string) => setValue(newValue);

  return <main className="help-page"><Container className="help-container">
    <div className="help-heading"><p>COFFEESHOP</p><h1>{t('help.help')}</h1><span>{t('help.find_answers_and_learn_more_about_this_demonstration')}</span></div>
    <TabContext value={value}>
      <Box className="help-menu"><Tabs value={value} onChange={handleChange} aria-label={t('help.help_page_sections')} className="table_list" variant="fullWidth"><Tab label={t('help.terms')} value="1" /><Tab label={t('help.faq')} value="2" /><Tab label={t('help.contact')} value="3" /></Tabs></Box>
      <Stack className="help-main-content">
        <TabPanel value="1"><Stack className="rules-box"><Box className="rules-frame"><h2>{t('help.terms_of_use')}</h2><p className="help-notice">{t('help.these_are_demonstration_terms_and_have_not_been_reviewe')}</p>{terms.map((item, number) => <p key={number} className="term-item">{item}</p>)}</Box></Stack></TabPanel>
        <TabPanel value="2"><Stack className="accordion-menu"><h2>{t('help.frequently_asked_questions')}</h2>{faq.map((item, number) => <Accordion key={number} disableGutters elevation={0}><AccordionSummary expandIcon={<ExpandMoreIcon />} aria-controls={`faq-${number}-content`} id={`faq-${number}-header`}><Typography component="span">{item.question}</Typography></AccordionSummary><AccordionDetails><Typography>{item.answer}</Typography></AccordionDetails></Accordion>)}</Stack></TabPanel>
        <TabPanel value="3"><Stack className="admin-letter-box"><Stack className="admin-letter-container"><Box className="admin-letter-frame"><h2>{t('help.contact_us')}</h2><p id="contact-notice">{t('help.this_contact_form_is_a_demonstration_message_delivery_i')}</p></Box><form className="admin-letter-frame" autoComplete="off" onSubmit={(event) => event.preventDefault()} aria-describedby="contact-notice">
          <div className="admin-input-box"><label htmlFor="contact-name">{t('help.your_name')}</label><input id="contact-name" type="text" name="memberNick" placeholder={t('help.type_your_name_here')} /></div>
          <div className="admin-input-box"><label htmlFor="contact-email">{t('help.your_email')}</label><input id="contact-email" type="email" name="memberEmail" placeholder={t('help.type_your_email_here')} /></div>
          <div className="admin-input-box"><label htmlFor="contact-message">{t('help.message')}</label><textarea id="contact-message" name="memberMsg" placeholder={t('help.your_message')} /></div>
          <Box className="help-send"><Button type="submit" variant="contained" disabled>{t('help.send')}</Button></Box>
        </form></Stack></Stack></TabPanel>
      </Stack>
    </TabContext>
  </Container></main>;
}
