import { fireEvent, render } from '@testing-library/react-native';

import { RedAlert } from '../src/components/RedAlert';

describe('RedAlert', () => {
  it('offers both actions without a timer', async () => {
    const onCancel = jest.fn();
    const onProceed = jest.fn();

    const { getByText, queryByText } = await render(
      <RedAlert
        savedAmount={75}
        onCancel={onCancel}
        onProceed={onProceed}
      />,
    );

    expect(queryByText(/timer/i)).toBeNull();
    fireEvent.press(getByText('Cancel & Save ₹75'));
    fireEvent.press(getByText('Proceed to Pay'));
    expect(onCancel).toHaveBeenCalledTimes(1);
    expect(onProceed).toHaveBeenCalledTimes(1);
  });
});
