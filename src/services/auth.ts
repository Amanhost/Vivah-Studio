export interface GuestSession {
  id: 'guest';
  mode: 'guest';
}

export interface AccountCredentials {
  email: string;
  password: string;
}

export interface AuthService {
  current(): GuestSession;
  /** Prepared for a later release. Accounts are not enabled. */
  signUp(_credentials: AccountCredentials): Promise<never>;
  signIn(_credentials: AccountCredentials): Promise<never>;
  requestPasswordReset(_email: string): Promise<never>;
  signInWithGoogle(): Promise<never>;
  signOut(): Promise<void>;
}

const notEnabled = () => Promise.reject(new Error('Accounts are not enabled.'));

export const authService: AuthService = {
  current: () => ({ id: 'guest', mode: 'guest' }),
  signUp: notEnabled,
  signIn: notEnabled,
  requestPasswordReset: notEnabled,
  signInWithGoogle: notEnabled,
  signOut: async () => undefined,
};
