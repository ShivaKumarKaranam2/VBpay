import { buildUpiUri, parseUpiUri } from '../src/services/upiUri';

describe('parseUpiUri', () => {
  it('parses a standard UPI payment URI', () => {
    expect(
      parseUpiUri('upi://pay?pa=merchant@upi&pn=Coffee%20Shop&am=75&cu=INR'),
    ).toEqual({
      payeeAddress: 'merchant@upi',
      payeeName: 'Coffee Shop',
      amount: 75,
      currency: 'INR',
    });
  });

  it('rejects non-UPI and non-INR URIs', () => {
    expect(parseUpiUri('https://example.com')).toBeNull();
    expect(parseUpiUri('upi://pay?pa=merchant@upi&pn=Shop&cu=USD')).toBeNull();
  });

  it('builds a prefilled INR payment URI', () => {
    expect(
      buildUpiUri({
        payeeAddress: 'merchant@upi',
        payeeName: 'Coffee Shop',
        amount: 75,
      }),
    ).toBe(
      'upi://pay?pa=merchant%40upi&pn=Coffee+Shop&am=75.00&cu=INR',
    );
  });
});
