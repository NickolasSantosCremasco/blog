import Menu from "../../components/Menu/Menu";
import styles from "./singlePage.module.css";
import Image from "next/image";
import Link from "next/link";
import Comments from "../../components/comments/Comments";
import sanitizeHtml from "sanitize-html";
import prisma from "../../utils/connect";
import {
  calculateReadingTime,
  extractHeadingsAndAddIds,
} from "../../utils/postHelpers";

const BASE_URL =
  process.env.NEXT_PUBLIC_BASE_URL || "https://nickolascremascoblog.vercel.app";

const getData = async (slug) => {
  const res = await fetch(`${BASE_URL}/api/posts/${slug}`, {
    cache: "no-store",
  });

  if (!res.ok) {
    throw new Error("Failed");
  }

  return res.json();
};

const getRelatedPosts = async (currentSlug, catSlug, tags = []) => {
  try {
    return await prisma.post.findMany({
      where: {
        slug: { not: currentSlug },
        OR: [
          ...(catSlug ? [{ catSlug }] : []),
          ...(tags.length > 0 ? [{ tags: { hasSome: tags } }] : []),
        ],
      },
      take: 3,
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        slug: true,
        title: true,
        img: true,
        createdAt: true,
        catSlug: true,
      },
    });
  } catch (err) {
    console.error("Erro ao buscar posts relacionados:", err);
    return [];
  }
};

const sanitizePostContent = (html = "") =>
  sanitizeHtml(html, {
    allowedTags: sanitizeHtml.defaults.allowedTags.concat([
      "img",
      "h1",
      "h2",
      "h3",
      "iframe",
      "u",
      "s",
      "span",
    ]),
    allowedAttributes: {
      ...sanitizeHtml.defaults.allowedAttributes,
      a: ["href", "name", "target", "rel"],
      h2: ["id", "class"],
      h3: ["id", "class"],
      img: ["src", "alt", "title", "width", "height", "class"],
      iframe: [
        "src",
        "class",
        "frameborder",
        "allowfullscreen",
        "allow",
        "loading",
        "title",
      ],
      "*": ["class"],
    },
    allowedIframeHostnames: ["www.youtube.com", "youtube.com"],
    transformTags: {
      a: sanitizeHtml.simpleTransform("a", { rel: "noopener noreferrer" }),
    },
  });

export async function generateMetadata({ params }) {
  const { slug } = params;

  try {
    const post = await getData(slug);

    if (!post) {
      return {
        title: "Post não encontrado",
      };
    }

    const cleanDescription = post.desc
      ? post.desc.replace(/<[^>]*>?/gm, "").slice(0, 155) + "..."
      : "Leia este artigo completo no Nickolas Blog.";

    const tags = Array.isArray(post.tags) ? post.tags : [];

    return {
      title: post.title,
      description: cleanDescription,
      ...(tags.length > 0 && { keywords: tags }),
      openGraph: {
        title: post.title,
        description: cleanDescription,
        type: "article",
        publishedTime: post.createdAt,
        authors: [post.user?.name || "Nickolas Cremasco"],
        ...(tags.length > 0 && { tags }),
        images: post.img ? [{ url: post.img }] : [],
      },
      twitter: {
        card: "summary_large_image",
        title: post.title,
        description: cleanDescription,
        images: post.img ? [post.img] : [],
      },
    };
  } catch (error) {
    return {
      title: "Nickolas Blog",
    };
  }
}

const SinglePage = async ({ params }) => {
  const { slug } = params;
  const data = await getData(slug);

  const tags = Array.isArray(data?.tags) ? data.tags : [];
  const readingTime = calculateReadingTime(data?.desc || "");
  const sanitized = sanitizePostContent(data?.desc || "");
  const { contentWithIds, headings } = extractHeadingsAndAddIds(sanitized);

  const relatedPosts = await getRelatedPosts(slug, data?.catSlug, tags);

  const cleanDescription = data?.desc
    ? data.desc
        .replace(/<[^>]*>?/gm, " ")
        .replace(/\s+/g, " ")
        .trim()
        .slice(0, 155)
    : "Leia este artigo completo no Nickolas Blog.";

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: data?.title,
    description: cleanDescription,
    image: data?.img ? [data.img] : [],
    datePublished: data?.createdAt,
    dateModified: data?.updatedAt || data?.createdAt,
    articleSection: data?.catSlug || "tecnologia",
    author: {
      "@type": "Person",
      name: data?.user?.name || "Nickolas Cremasco",
      url: `${BASE_URL}/about`,
    },
    publisher: {
      "@type": "Organization",
      name: "Nickolas Blog",
      url: BASE_URL,
    },
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": `${BASE_URL}/posts/${slug}`,
    },
    ...(tags.length > 0 && { keywords: tags.join(", ") }),
  };

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Início",
        item: BASE_URL,
      },
      ...(data?.catSlug
        ? [
            {
              "@type": "ListItem",
              position: 2,
              name: data.catSlug,
              item: `${BASE_URL}/blog?cat=${encodeURIComponent(data.catSlug)}`,
            },
          ]
        : []),
      {
        "@type": "ListItem",
        position: data?.catSlug ? 3 : 2,
        name: data?.title,
        item: `${BASE_URL}/posts/${slug}`,
      },
    ],
  };

  return (
    <div className={styles.container}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />

      <div className={styles.infoContainer}>
        <div className={styles.textContainer}>
          <nav className={styles.breadcrumb} aria-label="Navegação">
            <Link href="/">Início</Link>
            <span>/</span>
            {data?.catSlug && (
              <>
                <Link href={`/blog?cat=${encodeURIComponent(data.catSlug)}`}>
                  {data.catSlug}
                </Link>
                <span>/</span>
              </>
            )}
            <span className={styles.breadcrumbCurrent}>{data?.title}</span>
          </nav>

          <h1 className={styles.title}>{data?.title}</h1>
          <div className={styles.user}>
            {data?.user?.image && (
              <div className={styles.userImageContainer}>
                <Image
                  src={data.user.image}
                  alt={data?.user?.name || "Autor"}
                  fill
                  className={styles.avatar}
                />
              </div>
            )}
            <div className={styles.userTextContainer}>
              <span className={styles.username}>{data?.user?.name}</span>
              <span className={styles.date}>
                {data?.createdAt
                  ? new Date(data.createdAt).toLocaleDateString("pt-BR")
                  : ""}{" "}
                · {readingTime} min de leitura
              </span>
            </div>
          </div>
        </div>

        {data?.img && (
          <div className={styles.imageContainer}>
            <Image
              src={data.img}
              alt={data?.title || "Capa do artigo"}
              fill
              className={styles.image}
            />
          </div>
        )}
      </div>

      <div className={styles.content}>
        <div className={styles.post}>
          {headings.length > 0 && (
            <nav className={styles.toc} aria-label="Índice do artigo">
              <strong>Neste artigo</strong>
              <ul>
                {headings.map((item) => (
                  <li
                    key={item.id}
                    className={
                      item.level === "h3" ? styles.tocSubItem : styles.tocItem
                    }
                  >
                    <a href={`#${item.id}`}>{item.text}</a>
                  </li>
                ))}
              </ul>
            </nav>
          )}

          <div
            className={styles.description}
            dangerouslySetInnerHTML={{ __html: contentWithIds }}
          />

          {tags.length > 0 && (
            <div className={styles.tagsContainer} aria-label="Tags do artigo">
              {tags.map((tag) => (
                <Link
                  key={tag}
                  href={`/blog?tag=${encodeURIComponent(tag)}`}
                  className={styles.tag}
                >
                  #{tag}
                </Link>
              ))}
            </div>
          )}

          {relatedPosts.length > 0 && (
            <section className={styles.related} aria-label="Artigos relacionados">
              <h2>Artigos relacionados</h2>
              <div className={styles.relatedGrid}>
                {relatedPosts.map((post) => (
                  <Link
                    key={post.id}
                    href={`/posts/${post.slug}`}
                    className={styles.relatedCard}
                  >
                    {post.img && (
                      <div className={styles.relatedImgWrapper}>
                        <Image
                          src={post.img}
                          alt={post.title}
                          fill
                          className={styles.relatedImg}
                        />
                      </div>
                    )}
                    <div className={styles.relatedInfo}>
                      <span className={styles.relatedCat}>{post.catSlug}</span>
                      <h3>{post.title}</h3>
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          )}

          <div className={styles.comment}>
            <Comments postSlug={slug} />
          </div>
        </div>
        <Menu />
      </div>
    </div>
  );
};

export default SinglePage;