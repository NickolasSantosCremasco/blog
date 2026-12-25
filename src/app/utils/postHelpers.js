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