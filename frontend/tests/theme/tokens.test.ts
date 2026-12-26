import { tokens } from '../../src/theme/tokens';

describe('theme tokens', () => {
  it('defines tabular rupee numerals and labeled states', () => {
    expect(tokens.rupeeText.fontVariant).toEqual(['tabular-nums']);
    expect(tokens.state.red.label).toBe('Alert');
    expect(tokens.state.amber.icon).toBe('!');
    expect(tokens.state.green.icon).toBe('✓');
  });
});
