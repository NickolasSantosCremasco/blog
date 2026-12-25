import { describe, it, expect } from "vitest";
import { slugify, parseTags, extractYouTubeId } from "./postHelpers";

describe("slugify", () => {
  it("remove acentos e substitui espaços por hífen", () => {
    expect(slugify("Minha primeira ligação de prospecção")).toBe(
      "minha-primeira-ligacao-de-prospeccao"
    );
  });

  it("remove hífens extras nas pontas e caracteres especiais", () => {
    expect(slugify("  Next.js & Prisma!!  ")).toBe("nextjs-prisma");
  });
});

describe("parseTags", () => {
  it("normaliza, remove # e elimina duplicatas", () => {
    expect(parseTags("Next.js, #Arquitetura, prisma, Prisma")).toEqual([
      "nextjs",
      "arquitetura",
      "prisma",
    ]);
  });

  it("ignora entradas vazias", () => {
    expect(parseTags("ia, , , codigo")).toEqual(["ia", "codigo"]);
  });
});

describe("extractYouTubeId", () => {
  it("extrai o ID de diferentes formatos de URL do YouTube", () => {
    expect(
      extractYouTubeId("https://www.youtube.com/watch?v=dQw4w9WgXcQ")
    ).toBe("dQw4w9WgXcQ");
    expect(extractYouTubeId("https://youtu.be/dQw4w9WgXcQ")).toBe(
      "dQw4w9WgXcQ"
    );
    expect(
      extractYouTubeId("https://www.youtube.com/shorts/dQw4w9WgXcQ")
    ).toBe("dQw4w9WgXcQ");
  });

  it("retorna null para links inválidos", () => {
    expect(extractYouTubeId("https://google.com")).toBeNull();
    expect(extractYouTubeId("")).toBeNull();
  });
});