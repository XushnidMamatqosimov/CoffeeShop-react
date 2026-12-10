import { fireEvent, render, screen } from '@testing-library/react';
import axios from 'axios';
import App from './App';

jest.mock('axios');
const mockedAxios = axios as jest.Mocked<typeof axios>;

const product = {
  _id: 'coffee-1',
  productName: 'Cappuccino',
  productCollection: 'COFFEE',
  productPrice: 12,
  productImages: [],
};

test('shows the CoffeeShop home page and products returned by the backend', async () => {
  mockedAxios.get.mockResolvedValueOnce({ data: { products: [product] } });
  render(<App />);

  expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Yaxshi kun');
  expect(screen.queryByText(/Edit src\/App.tsx/)).not.toBeInTheDocument();
  expect(await screen.findByRole('heading', { name: 'Cappuccino' })).toBeInTheDocument();
  expect(screen.getByText('Narx: 12')).toBeInTheDocument();
  expect(mockedAxios.get).toHaveBeenCalledWith(
    'http://localhost:5001/product/all',
    expect.objectContaining({ params: { order: 'createdAt', page: 1, limit: 4 } })
  );
});

test('offers a retry when the backend is unavailable', async () => {
  mockedAxios.get.mockRejectedValueOnce(new Error('Network error'));
  mockedAxios.get.mockResolvedValueOnce({ data: { products: [product] } });
  render(<App />);

  expect(await screen.findByRole('alert')).toHaveTextContent('menyuni yuklab bo‘lmadi');
  fireEvent.click(screen.getByRole('button', { name: 'Qayta urinish' }));
  expect(await screen.findByRole('heading', { name: 'Cappuccino' })).toBeInTheDocument();
});

test('shows an empty menu when the backend returns its no-products response', async () => {
  mockedAxios.isAxiosError.mockReturnValueOnce(true);
  mockedAxios.get.mockRejectedValueOnce({ response: { status: 404 } });
  render(<App />);

  expect(await screen.findByText('Hozircha menyuda mahsulotlar mavjud emas.')).toBeInTheDocument();
});
