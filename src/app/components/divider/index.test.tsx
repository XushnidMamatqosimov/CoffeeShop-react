import { render } from '@testing-library/react';
import Divider from './index';

test('divider accepts numeric strings and CSS units', () => {
  const { container, rerender } = render(<Divider width="24" height="1.5" bg="#e8ddd0" />);
  expect(container.firstChild).toHaveStyle({ width: '24px', height: '1.5px', backgroundColor: '#e8ddd0' });
  rerender(<Divider width="50%" height={2} />);
  expect(container.firstChild).toHaveStyle({ width: '50%', height: '2px' });
});
