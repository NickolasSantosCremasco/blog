export const slugify = (str = "") =>
  str
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");

// Converte "Next.js, #Arquitetura, Prisma" -> ["nextjs", "arquitetura", "prisma"]
export const parseTags = (raw = "") => [
  ...new Set(
    raw
      .split(",")
      .map((tag) =>
        tag
          .trim()
          .replace(/^#+/, "")
          .toLowerCase()
          .normalize("NFD")
          .replace(/[\u0300-\u036f]/g, "")
          .replace(/[^\w-]/g, "")
      )
      .filter(Boolean)
  ),
];

export const extractYouTubeId = (url = "") => {
  const match = url.match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/
  );
  return match ? match[1] : null;
};

// Estima o tempo de leitura (~200 palavras/minuto)
export const calculateReadingTime = (html = "") => {
  const text = html.replace(/<[^>]*>?/gm, " ").replace(/\s+/g, " ").trim();
  if (!text) return 1;
  const words = text.split(" ").length;
  return Math.max(1, Math.ceil(words / 200));
};

// Extrai subtítulos (h2 e h3) para o índice clicável e injeta ids no HTML
export const extractHeadingsAndAddIds = (html = "") => {
  const headings = [];

  const contentWithIds = html.replace(
    /<(h[23])([^>]*)>(.*?)<\/\1>/gi,
    (match, tag, attrs, innerHtml) => {
      const text = innerHtml.replace(/<[^>]*>?/gm, "").trim();
      if (!text) return match;

      const id = slugify(text);
      headings.push({
        id,
        text,
        level: tag.toLowerCase(),
      });

      if (/id=/i.test(attrs)) return match;
      return `<${tag}${attrs} id="${id}">${innerHtml}</${tag}>`;
    }
  );

  return { contentWithIds, headings };
};