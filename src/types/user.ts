export type AuthData = {
  email: string;
  password: string;
};

export type AuthInfo = {
  email: string;
  token: string;
  name: string;
  avatarUrl: string;
  isPro: boolean;
};

export type User = Omit<AuthInfo, 'token'>;
