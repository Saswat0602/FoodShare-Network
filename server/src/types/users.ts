import { UserRole, UserType, Prisma, VerificationStatus } from '@prisma/client';

export interface CreateUserData {
  email: string;
  phone?: string;
  password: string;
  role: UserRole;
  userType: UserType;
  isVerified?: boolean;
  verificationStatus?: VerificationStatus;
  profile?: Prisma.UserProfileCreateNestedOneWithoutUserInput;
}

export interface UpdateUserData {
  email?: string;
  phone?: string;
  role?: UserRole;
  userType?: UserType;
  isVerified?: boolean;
  verificationStatus?: VerificationStatus;
  profile?: Prisma.UserProfileUpdateOneWithoutUserNestedInput;
}
