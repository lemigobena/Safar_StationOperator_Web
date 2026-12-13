import { MOCK_OPERATOR } from './client';

export function loginOperator(email: string) {
  return { ...MOCK_OPERATOR, email: email || MOCK_OPERATOR.email };
}
