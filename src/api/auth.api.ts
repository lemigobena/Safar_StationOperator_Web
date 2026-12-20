import {
  apiFetch,
  clearAuthSession,
  MOCK_OPERATOR,
  setAuthSession,
  type StoredOperatorUser,
} from './client';

export function loginOperator(email: string): StoredOperatorUser {
  return { ...MOCK_OPERATOR, email: email || MOCK_OPERATOR.email };
}

interface LoginApiResponse {
  token: string;
  user: {
    id: string;
    name: string;
    email: string;
    phone: string;
    role: string;
    stationId: string;
    stationName: string;
  };
}

export async function loginOperatorApi(
  identifier: string,
  password: string
): Promise<StoredOperatorUser> {
  const result = await apiFetch<LoginApiResponse>('/api/auth/login', {
    method: 'POST',
    skipAuth: true,
    body: JSON.stringify({ identifier, password }),
  });

  const user: StoredOperatorUser = {
    id: result.user.id,
    name: result.user.name,
    email: result.user.email,
    phone: result.user.phone,
    role: result.user.role,
    stationId: result.user.stationId,
    station: result.user.stationName,
  };

  setAuthSession(result.token, user);
  return user;
}

export function logoutOperator(): void {
  clearAuthSession();
}
