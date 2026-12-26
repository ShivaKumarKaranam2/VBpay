import { render } from '@testing-library/react-native';

import { RupeeNotePurse } from '../src/components/RupeeNotePurse';

describe('RupeeNotePurse', () => {
  it('uses the greedy denomination breakdown', async () => {
    const { getByText } = await render(<RupeeNotePurse amount={880} />);

    expect(getByText('₹500 × 1')).toBeTruthy();
    expect(getByText('₹200 × 1')).toBeTruthy();
    expect(getByText('₹100 × 1')).toBeTruthy();
    expect(getByText('₹50 × 1')).toBeTruthy();
    expect(getByText('₹20 × 1')).toBeTruthy();
    expect(getByText('₹10 × 1')).toBeTruthy();
  });
});
