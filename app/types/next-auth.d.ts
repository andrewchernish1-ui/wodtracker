import { DefaultSession } from "next-auth"
import { Role } from "@prisma/client"

declare module "next-auth" {
  interface Session {
    user: {
      id: string
      role: Role
      gymId: string
    } & DefaultSession["user"]
  }

  interface User {
    role: Role
    gymId: string
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    role: Role
    gymId: string
  }
}
