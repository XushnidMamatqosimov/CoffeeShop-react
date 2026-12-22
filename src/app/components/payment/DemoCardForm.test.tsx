import { fireEvent, render, screen } from '@testing-library/react';
import DemoCardForm from './DemoCardForm';

test('accepts the demo fixture and submits only masked card metadata', () => {
  const onSubmit = jest.fn();
  render(<DemoCardForm pending={false} onCancel={jest.fn()} onSubmit={onSubmit} />);
  fireEvent.change(screen.getByLabelText('Cardholder name'), { target: { value: 'Demo User' } });
  fireEvent.change(screen.getByLabelText('Demo card number'), { target: { value: '4242424242424242' } });
  fireEvent.change(screen.getByLabelText('Expiry date (MM/YY)'), { target: { value: '1299' } });
  fireEvent.change(screen.getByLabelText('Demo CVV / CVC'), { target: { value: '123' } });
  fireEvent.click(screen.getByRole('button', { name: 'Save demo card' }));
  expect(onSubmit).toHaveBeenCalledWith({ cardholderName: 'Demo User', cardBrand: 'VISA', cardLast4: '4242', expiryMonth: 12, expiryYear: 2099 });
  expect(screen.getByLabelText('Demo card number')).toHaveValue('');
  expect(screen.getByLabelText('Demo CVV / CVC')).toHaveValue('');
});
