import { describe, it, expect } from "vitest";
import {
  slugify,
  parseTags,
  extractYouTubeId,
  calculateReadingTime,
  extractHeadingsAndAddIds,
} from "./postHelpers";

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

describe("calculateReadingTime", () => {
  it("retorna no mínimo 1 minuto para textos curtos ou vazios", () => {
    expect(calculateReadingTime("")).toBe(1);
    expect(calculateReadingTime("<p>Texto bem curto</p>")).toBe(1);
  });

  it("calcula corretamente com base em ~200 palavras por minuto", () => {
    const words = Array(401).fill("palavra").join(" ");
    expect(calculateReadingTime(`<p>${words}</p>`)).toBe(3);
  });
});

describe("extractHeadingsAndAddIds", () => {
  it("extrai h2 e h3 para o índice e injeta ids no HTML", () => {
    const html = "<h2>Introdução ao Código</h2><h3>Subtítulo aqui</h3>";
    const { contentWithIds, headings } = extractHeadingsAndAddIds(html);

    expect(headings).toEqual([
      { id: "introducao-ao-codigo", text: "Introdução ao Código", level: "h2" },
      { id: "subtitulo-aqui", text: "Subtítulo aqui", level: "h3" },
    ]);
    expect(contentWithIds).toContain('id="introducao-ao-codigo"');
    expect(contentWithIds).toContain('id="subtitulo-aqui"');
  });

  it("não duplica id se o subtítulo já tiver um", () => {
    const html = '<h2 id="custom">Título</h2>';
    const { contentWithIds } = extractHeadingsAndAddIds(html);
    expect(contentWithIds).toBe('<h2 id="custom">Título</h2>');
  });
});