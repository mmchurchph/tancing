import { render } from '@testing-library/react';
import { Footer } from '../../components/Footer';

describe('Footer Component', () => {
  it('matches the snapshot', () => {
    const { container } = render(<Footer />);
    expect(container).toMatchSnapshot();
  });
});
