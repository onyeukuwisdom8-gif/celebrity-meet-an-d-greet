import { describe, expect, it } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

type AuthenticatedUser = NonNullable<TrpcContext["user"]>;

function createContext(user?: AuthenticatedUser): TrpcContext {
  return {
    user,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {} as TrpcContext["res"],
  };
}

const visitor: AuthenticatedUser = {
  id: 2,
  openId: "visitor-user",
  email: "visitor@example.com",
  name: "Visitor User",
  loginMethod: "manus",
  role: "user",
  createdAt: new Date(),
  updatedAt: new Date(),
  lastSignedIn: new Date(),
};

describe("private-by-URL Admin Panel access", () => {
  it("allows an authenticated non-admin to load the unlinked Admin Panel APIs", async () => {
    const caller = appRouter.createCaller(createContext(visitor));

    await expect(caller.admin.getApplications()).resolves.toBeInstanceOf(Array);
  });

  it("allows an unauthenticated visitor to load the unlinked Admin Panel APIs", async () => {
    const caller = appRouter.createCaller(createContext());

    await expect(caller.admin.getApplications()).resolves.toBeInstanceOf(Array);
  });
});
