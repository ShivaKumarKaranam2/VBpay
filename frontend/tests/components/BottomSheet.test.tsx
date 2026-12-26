import { fireEvent, render } from '@testing-library/react-native';
import { Text } from 'react-native';

import { BottomSheet } from '../../src/components/BottomSheet';

describe('BottomSheet', () => {
  it('renders children and closes on backdrop press', async () => {
    const onClose = jest.fn();
    const { getByText, getByTestId } = await render(
      <BottomSheet visible onClose={onClose}>
        <Text>UPI Apps</Text>
      </BottomSheet>,
    );
    expect(getByText('UPI Apps')).toBeTruthy();
    fireEvent.press(getByTestId('bottom-sheet-backdrop'));
    expect(onClose).toHaveBeenCalled();
  });
});
