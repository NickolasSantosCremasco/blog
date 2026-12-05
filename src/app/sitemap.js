import prisma from "./utils/connect";

export const dynamic = "force-dynamic";

export default async function sitemap() {
  const baseUrl =
    process.env.NEXT_PUBLIC_BASE_URL || "https://nickolascremascoblog.vercel.app";

  try {
    const [posts, categories, stories] = await Promise.all([
      prisma.post.findMany({
        select: {
          slug: true,
          createdAt: true,
        },
        orderBy: {
          createdAt: "desc",
        },
      }),
      prisma.category.findMany({
        select: {
          slug: true,
        },
      }),
      prisma.webStory.findMany({
        select: {
          slug: true,
          updatedAt: true,
        },
        orderBy: {
          createdAt: "desc",
        },
      }),
    ]);

    const postUrls = posts.map((post) => ({
      url: `${baseUrl}/posts/${post.slug}`,
      lastModified: post.createdAt,
      changeFrequency: "weekly",
      priority: 0.8,
    }));

    const categoryUrls = categories.map((cat) => ({
      url: `${baseUrl}/blog?cat=${cat.slug}`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.6,
    }));

    const storyUrls = stories.map((story) => ({
      url: `${baseUrl}/web-stories/${story.slug}`,
      lastModified: story.updatedAt,
      changeFrequency: "weekly",
      priority: 0.85,
    }));

    return [
      {
        url: baseUrl,
        lastModified: new Date(),
        changeFrequency: "daily",
        priority: 1.0,
      },
      ...categoryUrls,
      ...postUrls,
      ...storyUrls,
    ];
  } catch (error) {
    console.error("Erro ao gerar sitemap:", error);
    return [
      {
        url: baseUrl,
        lastModified: new Date(),
        changeFrequency: "daily",
        priority: 1.0,
      },
    ];
  }
}