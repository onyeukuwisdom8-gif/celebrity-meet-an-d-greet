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
    user: undefined,
    req: {
      protocol: "https",
      headers: token ? { "x-cm-admin-token": token } : {},
    } as TrpcContext["req"],
    res: {} as TrpcContext["res"],
  };
}

describe("visitor and Admin message flow", () => {
  it("keeps visitor-side read acknowledgement bound to an application reference", async () => {
    const caller = appRouter.createCaller(createContext());

    await expect(
      caller.application.markMessagesRead({ referenceId: "CM-UNKNOWN-MESSAGE-REF" }),
    ).rejects.toMatchObject({ code: "NOT_FOUND" });
  });

  it("rejects an unsigned Admin-side read acknowledgement", async () => {
    const caller = appRouter.createCaller(createContext());

    await expect(
      caller.admin.markMessagesRead({ applicationId: 2147483647 }),
    ).rejects.toMatchObject({ code: "UNAUTHORIZED" });
  });

  it("keeps Admin-side read acknowledgement bound to an application record", async () => {
    const token = await issueAdminToken();
    const caller = appRouter.createCaller(createContext(token));

    await expect(
      caller.admin.markMessagesRead({ applicationId: 2147483647 }),
    ).rejects.toMatchObject({ code: "NOT_FOUND" });
  });
});
