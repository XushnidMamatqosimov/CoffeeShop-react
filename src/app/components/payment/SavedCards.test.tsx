import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { GlobalContext } from '../../hooks/useGlobal';
import { Member } from '../../../lib/types/member';
import PaymentService from '../../service/PaymentService';
import SavedCards from './SavedCards';

const card = { _id: 'card-1', cardholderName: 'Demo User', cardBrand: 'VISA' as const, cardLast4: '4242', expiryMonth: 12, expiryYear: 2035, isDefault: false };
const context = { authMember: { _id: 'member-1' } as Member, setAuthMember: jest.fn(), orderBuilder: new Date(0), setOrderBuilder: jest.fn() };
afterEach(() => jest.restoreAllMocks());
test('loads saved cards and supports setting default and removal', async () => {
  const list = jest.spyOn(PaymentService.prototype, 'listCards').mockResolvedValue([card]);
  const makeDefault = jest.spyOn(PaymentService.prototype, 'setDefault').mockResolvedValue([{ ...card, isDefault: true }]);
  const remove = jest.spyOn(PaymentService.prototype, 'remove').mockResolvedValue();
  render(<GlobalContext.Provider value={context}><SavedCards /></GlobalContext.Provider>);
  expect(await screen.findByText(/VISA.*4242/)).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: 'Set as default' }));
  await waitFor(() => expect(makeDefault).toHaveBeenCalledWith('card-1'));
  await waitFor(() => expect(list).toHaveBeenCalledTimes(2));
  fireEvent.click(await screen.findByRole('button', { name: 'Remove' }));
  await waitFor(() => expect(remove).toHaveBeenCalledWith('card-1'));
});
