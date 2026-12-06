import { describe, expect, it } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";
import { issueAdminToken } from "./adminAuth";

// The admin token is signed with JWT_SECRET; set a test-only secret here.
// adminAuth reads process.env at call time, so this assignment (which runs
// before the tests, after the hoisted imports) takes effect.
process.env.JWT_SECRET = "test-admin-secret-for-vitest-only";

function createContext(token?: string): TrpcContext {
  return {
    user: null,
    req: {
      protocol: "https",
      headers: token ? { "x-cm-admin-token": token } : {},
    } as TrpcContext["req"],
    res: {} as TrpcContext["res"],
  };
}

describe("password-protected Admin Panel access", () => {
  it("rejects an unauthenticated visitor from the Admin Panel APIs", async () => {
    const caller = appRouter.createCaller(createContext());
    await expect(caller.admin.getApplications()).rejects.toMatchObject({
      code: "UNAUTHORIZED",
    });
  });

  it("rejects a caller with a forged admin token", async () => {
    const caller = appRouter.createCaller(createContext("not-a-real-token"));
    await expect(caller.admin.getApplications()).rejects.toMatchObject({
      code: "UNAUTHORIZED",
    });
  });

  it("allows a caller with a valid admin session token", async () => {
    const token = await issueAdminToken();
    const caller = appRouter.createCaller(createContext(token));
    // No database in the test env, so getApplications resolves to [].
    await expect(caller.admin.getApplications()).resolves.toBeInstanceOf(Array);
  });

  it("reports that no admin password is set when the database is absent", async () => {
    const caller = appRouter.createCaller(createContext());
    await expect(caller.adminAuth.getStatus()).resolves.toEqual({ passwordSet: false });
  });

  it("refuses login while no admin password has been set", async () => {
    const caller = appRouter.createCaller(createContext());
    await expect(caller.adminAuth.login({ password: "whatever123" })).rejects.toMatchObject({
      code: "NOT_FOUND",
    });
  });
});
