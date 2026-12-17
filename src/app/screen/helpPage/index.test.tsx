import { createEvent, fireEvent, render, screen, within } from '@testing-library/react';
import axios from 'axios';
import { MemoryRouter } from 'react-router-dom';
import HelpPage from './index';
import { faq } from '../../../lib/data/faq';
import { terms } from '../../../lib/data/terms';

jest.mock('axios');

test('terms are public and the default tab displays the four demonstration terms', () => {
  render(<MemoryRouter><HelpPage /></MemoryRouter>);
  expect(screen.getByRole('heading', { name: 'Help' })).toBeInTheDocument();
  expect(screen.getByRole('tab', { name: 'TERMS' })).toHaveAttribute('aria-selected', 'true');
  expect(screen.getByText(/demonstration terms/i)).toBeInTheDocument();
  expect(terms).toHaveLength(4);
  terms.forEach((term) => expect(screen.getByText(term)).toBeInTheDocument());
});

test('FAQ has six independently expandable accordions with unique accessible IDs', () => {
  const { container } = render(<MemoryRouter><HelpPage /></MemoryRouter>);
  fireEvent.click(screen.getByRole('tab', { name: 'FAQ' }));
  expect(faq).toHaveLength(6);
  const ids = faq.map((item, index) => {
    const button = screen.getByRole('button', { name: item.question });
    expect(button).toHaveAttribute('id', `faq-${index}-header`);
    expect(button).toHaveAttribute('aria-controls', `faq-${index}-content`);
    expect(button).toHaveAttribute('aria-expanded', 'false');
    return button.id;
  });
  expect(new Set(ids).size).toBe(6);
  const button = screen.getByRole('button', { name: faq[0].question });
  fireEvent.click(button);
  expect(button).toHaveAttribute('aria-expanded', 'true');
  const region = container.querySelector('#faq-0-content')!;
  expect(within(region as HTMLElement).getByText(faq[0].answer)).toBeInTheDocument();
  fireEvent.click(button);
  expect(button).toHaveAttribute('aria-expanded', 'false');
});

test('contact fields are labelled and no message is submitted or sent', () => {
  const { container } = render(<MemoryRouter><HelpPage /></MemoryRouter>);
  fireEvent.click(screen.getByRole('tab', { name: 'CONTACT' }));
  expect(screen.getByText(/Message delivery is not currently connected/)).toBeInTheDocument();
  expect(screen.getByLabelText('Your name')).toHaveAttribute('name', 'memberNick');
  expect(screen.getByLabelText('Your email')).toHaveAttribute('type', 'email');
  expect(screen.getByLabelText('Your email')).toHaveAttribute('name', 'memberEmail');
  expect(screen.getByLabelText('Message')).toHaveAttribute('name', 'memberMsg');
  expect(screen.getByRole('button', { name: 'Send' })).toBeDisabled();
  const form = container.querySelector('form')!;
  const event = createEvent.submit(form, { cancelable: true });
  fireEvent(form, event);
  expect(event.defaultPrevented).toBe(true);
  expect(axios).not.toHaveBeenCalled();
  expect((axios as jest.Mocked<typeof axios>).post).not.toHaveBeenCalled();
  expect(screen.queryByText(/successfully sent/i)).not.toBeInTheDocument();
});
