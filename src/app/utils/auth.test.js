import { describe, it, expect, vi, beforeEach } from "vitest";

// 1. Mock das dependências externas (banco e next-auth)
vi.mock("./connect", () => ({
  default: {},
}));

vi.mock("@auth/prisma-adapter", () => ({
  PrismaAdapter: vi.fn(() => "mocked-adapter"),
}));

const mockGetServerSession = vi.fn();
vi.mock("next-auth", () => ({
  getServerSession: (...args) => mockGetServerSession(...args),
}));

import { authOptions, getAuthSession } from "./auth";

describe("authOptions.callbacks.session", () => {
  it("adiciona id e role ao session.user quando session e user existem", async () => {
    const session = { user: { name: "Nickolas", email: "n@test.com" } };
    const user = { id: "user-123", role: "ADMIN" };

    const result = await authOptions.callbacks.session({ session, user });

    expect(result.user.id).toBe("user-123");
    expect(result.user.role).toBe("ADMIN");
    expect(result.user.name).toBe("Nickolas");
  });

  it("retorna a sessão sem erros se user não for informado", async () => {
    const session = { user: { name: "Visitante" } };

    const result = await authOptions.callbacks.session({
      session,
      user: undefined,
    });

    expect(result.user.id).toBeUndefined();
    expect(result.user.role).toBeUndefined();
  });

  it("retorna session inalterada se session.user não existir", async () => {
    const session = {};
    const user = { id: "user-123", role: "USER" };

    const result = await authOptions.callbacks.session({ session, user });

    expect(result).toEqual({});
  });
});

describe("getAuthSession", () => {
  beforeEach(() => {
    mockGetServerSession.mockClear();
  });

  it("chama getServerSession passando authOptions", async () => {
    mockGetServerSession.mockResolvedValueOnce({
      user: { id: "1", role: "ADMIN" },
    });

    const result = await getAuthSession();

    expect(mockGetServerSession).toHaveBeenCalledWith(authOptions);
    expect(result.user.role).toBe("ADMIN");
  });
});