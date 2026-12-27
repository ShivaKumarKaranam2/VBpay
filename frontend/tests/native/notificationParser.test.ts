import { parsePaymentNotification } from '../../src/services/notificationParser';

describe('parsePaymentNotification', () => {
  it('parses approved payment-app debit messages', () => {
    expect(
      parsePaymentNotification(
        'com.phonepe.app',
        '₹250 debited from your account at Coffee Shop',
        123,
      ),
    ).toEqual({
      amount: 250,
      merchant: 'Coffee Shop',
      direction: 'debit',
      timestamp: 123,
    });
  });

  it('ignores OTPs and non-payment apps', () => {
    expect(
      parsePaymentNotification(
        'com.phonepe.app',
        'Your OTP is 123456 and ₹250 debited',
        123,
      ),
    ).toBeNull();
    expect(
      parsePaymentNotification(
        'com.whatsapp',
        '₹250 debited at Coffee Shop',
        123,
      ),
    ).toBeNull();
  });
});
