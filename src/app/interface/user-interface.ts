export interface UserInterface {
  authenticated: boolean;
  isTwoFactorAuthenticationRequired: boolean;
  base64EncodedAuthenticationKey: string;
  username: string;
  userId: number;
  officeId?: number;
  officeName?: string;
  shouldRenewPassword?: boolean;
}