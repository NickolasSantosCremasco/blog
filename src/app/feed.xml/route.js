import prisma from "../utils/connect";

const BASE_URL =
  process.env.NEXT_PUBLIC_BASE_URL || "https://nickolascremascoblog.vercel.app";

const escapeXml = (str = "") =>
  str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");

export async function GET() {
  const posts = await prisma.post.findMany({
    take: 30,
    orderBy: { createdAt: "desc" },
    select: {
      title: true,
      slug: true,
      desc: true,
      createdAt: true,
      catSlug: true,
    },
  });

  const itemsXml = posts
    .map((post) => {
      const url = `${BASE_URL}/posts/${post.slug}`;
      const cleanDesc = post.desc
        ? post.desc
            .replace(/<[^>]*>?/gm, " ")
            .replace(/\s+/g, " ")
            .trim()
            .slice(0, 220)
        : "Leia este artigo completo no Nickolas Blog.";

      return `
    <item>
      <title>${escapeXml(post.title)}</title>
      <link>${escapeXml(url)}</link>
      <guid isPermaLink="true">${escapeXml(url)}</guid>
      <description>${escapeXml(cleanDesc)}...</description>
      <category>${escapeXml(post.catSlug || "tecnologia")}</category>
      <pubDate>${new Date(post.createdAt).toUTCString()}</pubDate>
    </item>`;
    })
    .join("");

  const rssXml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>Nickolas Blog</title>
    <link>${escapeXml(BASE_URL)}</link>
    <description>Artigos sobre tecnologia, programação, cibersegurança, IA, empreendedorismo e finanças.</description>
    <language>pt-br</language>
    <atom:link href="${escapeXml(BASE_URL)}/feed.xml" rel="self" type="application/rss+xml"/>
    ${itemsXml}
  </channel>
</rss>`;

  return new Response(rssXml, {
    status: 200,
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=600",
    },
  });
}