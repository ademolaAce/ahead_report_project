export interface AuthInterface {
  data: UserData
  message: string
  success: boolean
}

export interface UserData {
  isTwoFactorAuthenticationRequired: boolean
  officeId: number
  officeName: string
  permissions: string[]
  session_id: string
  staffId: number
  userId: number
  username: string
}
