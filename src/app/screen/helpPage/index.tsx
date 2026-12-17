import { SyntheticEvent, useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { Accordion, AccordionDetails, AccordionSummary, Box, Button, Container, Stack, Tab, Tabs, Typography } from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import TabContext from '@mui/lab/TabContext';
import TabPanel from '@mui/lab/TabPanel';
import { faq } from '../../../lib/data/faq';
import { terms } from '../../../lib/data/terms';
import '../../../css/help.css';

export default function HelpPage() {
  const { hash } = useLocation();
  const [value, setValue] = useState('1');
  useEffect(() => { setValue(hash === '#faq' ? '2' : hash === '#contact' ? '3' : '1'); }, [hash]);
  const handleChange = (_event: SyntheticEvent, newValue: string) => setValue(newValue);

  return <main className="help-page"><Container className="help-container">
    <div className="help-heading"><p>COFFEESHOP</p><h1>Help</h1><span>Find answers and learn more about this demonstration.</span></div>
    <TabContext value={value}>
      <Box className="help-menu"><Tabs value={value} onChange={handleChange} aria-label="Help page sections" className="table_list" variant="fullWidth"><Tab label="TERMS" value="1" /><Tab label="FAQ" value="2" /><Tab label="CONTACT" value="3" /></Tabs></Box>
      <Stack className="help-main-content">
        <TabPanel value="1"><Stack className="rules-box"><Box className="rules-frame"><h2>Terms of use</h2><p className="help-notice">These are demonstration terms and have not been reviewed for commercial use.</p>{terms.map((item, number) => <p key={number} className="term-item">{item}</p>)}</Box></Stack></TabPanel>
        <TabPanel value="2"><Stack className="accordion-menu"><h2>Frequently asked questions</h2>{faq.map((item, number) => <Accordion key={number} disableGutters elevation={0}><AccordionSummary expandIcon={<ExpandMoreIcon />} aria-controls={`faq-${number}-content`} id={`faq-${number}-header`}><Typography component="span">{item.question}</Typography></AccordionSummary><AccordionDetails><Typography>{item.answer}</Typography></AccordionDetails></Accordion>)}</Stack></TabPanel>
        <TabPanel value="3"><Stack className="admin-letter-box"><Stack className="admin-letter-container"><Box className="admin-letter-frame"><h2>Contact us</h2><p id="contact-notice">This contact form is a demonstration. Message delivery is not currently connected.</p></Box><form className="admin-letter-frame" autoComplete="off" onSubmit={(event) => event.preventDefault()} aria-describedby="contact-notice">
          <div className="admin-input-box"><label htmlFor="contact-name">Your name</label><input id="contact-name" type="text" name="memberNick" placeholder="Type your name here" /></div>
          <div className="admin-input-box"><label htmlFor="contact-email">Your email</label><input id="contact-email" type="email" name="memberEmail" placeholder="Type your email here" /></div>
          <div className="admin-input-box"><label htmlFor="contact-message">Message</label><textarea id="contact-message" name="memberMsg" placeholder="Your message" /></div>
          <Box className="help-send"><Button type="submit" variant="contained" disabled>Send</Button></Box>
        </form></Stack></Stack></TabPanel>
      </Stack>
    </TabContext>
  </Container></main>;
}
