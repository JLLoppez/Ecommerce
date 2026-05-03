import crypto from 'crypto';

const SANDBOX = process.env.NODE_ENV !== 'production';

export const PAYFAST_URL = SANDBOX
  ? 'https://sandbox.payfast.co.za/eng/process'
  : 'https://www.payfast.co.za/eng/process';

export interface PayFastParams {
  merchant_id:      string;
  merchant_key:     string;
  return_url:       string;
  cancel_url:       string;
  notify_url:       string;
  name_first:       string;
  name_last:        string;
  email_address:    string;
  m_payment_id:     string;
  amount:           string;
  item_name:        string;
  item_description?: string;
  payment_method?:   string;
}

/**
 * Build URL-encoded query string, append passphrase if set,
 * return MD5 hex signature (PayFast spec).
 */
export function generateSignature(data: Record<string, string>, passphrase?: string): string {
  const sortedKeys = Object.keys(data).sort();
  const queryString = sortedKeys
    .filter(k => k !== 'signature' && data[k] !== '')
    .map(k => `${k}=${encodeURIComponent(data[k]).replace(/%20/g, '+')}`)
    .join('&');

  const toHash = passphrase
    ? `${queryString}&passphrase=${encodeURIComponent(passphrase).replace(/%20/g, '+')}`
    : queryString;

  return crypto.createHash('md5').update(toHash).digest('hex');
}

/**
 * Verify PayFast ITN — check signature and that the amount matches
 * what we expect (within R0.01 tolerance).
 */
export function verifyITN(data: Record<string, string>, expectedAmount: number): boolean {
  const passphrase         = process.env.PAYFAST_PASSPHRASE || '';
  const receivedSignature  = data['signature'];
  const calculatedSignature = generateSignature(data, passphrase);

  if (receivedSignature !== calculatedSignature) return false;

  const receivedAmount = parseFloat(data['amount_gross'] || '0');
  return Math.abs(receivedAmount - expectedAmount) < 0.01;
}

/**
 * Build the full PayFast payload object including computed signature.
 */
export function buildPayFastPayload(params: PayFastParams): Record<string, string> {
  const passphrase = process.env.PAYFAST_PASSPHRASE || '';

  const data: Record<string, string> = {
    merchant_id:   params.merchant_id,
    merchant_key:  params.merchant_key,
    return_url:    params.return_url,
    cancel_url:    params.cancel_url,
    notify_url:    params.notify_url,
    name_first:    params.name_first,
    name_last:     params.name_last,
    email_address: params.email_address,
    m_payment_id:  params.m_payment_id,
    amount:        params.amount,
    item_name:     params.item_name,
  };

  if (params.item_description) data['item_description'] = params.item_description;
  if (params.payment_method)   data['payment_method']   = params.payment_method;

  data['signature'] = generateSignature(data, passphrase);
  return data;
}
