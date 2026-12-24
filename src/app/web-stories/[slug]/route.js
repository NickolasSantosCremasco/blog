import prisma from "../../utils/connect";

const escapeHtml = (str = "") =>
  String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");

export async function GET(req, { params }) {
  const { slug } = params;
  const baseUrl =
    process.env.NEXT_PUBLIC_BASE_URL || "https://nickolascremascoblog.vercel.app";

  const story = await prisma.webStory.findUnique({
    where: { slug },
  });

  if (!story) {
    return new Response("Web Story não encontrado.", { status: 404 });
  }

  const slides = Array.isArray(story.slides) ? story.slides : [];
  const storyUrl = `${baseUrl}/web-stories/${story.slug}`;
  // Logo quadrado mínimo 96x96px em PNG/JPG (evita .ico no AMP)
  const publisherLogo = `${baseUrl}/logo.png`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": storyUrl,
    },
    headline: story.title,
    image: [story.posterImg],
    datePublished: story.createdAt.toISOString(),
    dateModified: (story.updatedAt || story.createdAt).toISOString(),
    author: {
      "@type": "Person",
      name: "Nickolas Cremasco",
      url: baseUrl,
    },
    publisher: {
      "@type": "Organization",
      name: "Nickolas Blog",
      logo: {
        "@type": "ImageObject",
        url: publisherLogo,
      },
    },
  };

  const slidesHtml = slides
    .map((slide, index) => {
      const pageId = index === 0 ? "cover" : `page-${index}`;
      const hasCta = slide.ctaUrl && slide.ctaText;
      const headingTag = index === 0 ? "h1" : "h2";

      return `
      <amp-story-page id="${pageId}" auto-advance-after="7s">
        <amp-story-grid-layer template="fill">
          <amp-img
            src="${escapeHtml(slide.image || story.posterImg)}"
            width="720"
            height="1280"
            layout="responsive"
            alt="${escapeHtml(slide.title || story.title)}"
          ></amp-img>
        </amp-story-grid-layer>

        <amp-story-grid-layer template="vertical" class="bottom-gradient">
          <div class="content-box" animate-in="fly-in-bottom" animate-in-duration="0.5s">
            ${index === 0 ? `<span class="badge">NICKOLAS BLOG</span>` : ""}
            <${headingTag}>${escapeHtml(slide.title || "")}</${headingTag}>
            ${slide.text ? `<p>${escapeHtml(slide.text)}</p>` : ""}
          </div>
        </amp-story-grid-layer>

        ${
          hasCta
            ? `<amp-story-page-outlink layout="nodisplay">
                <a href="${escapeHtml(slide.ctaUrl)}">${escapeHtml(slide.ctaText)}</a>
              </amp-story-page-outlink>`
            : ""
        }
      </amp-story-page>`;
    })
    .join("\n");

  const html = `<!doctype html>
<html amp lang="pt-BR">
<head>
  <meta charset="utf-8" />
  <title>${escapeHtml(story.title)} | Nickolas Blog</title>
  <link rel="canonical" href="${storyUrl}" />
  <meta name="viewport" content="width=device-width,minimum-scale=1,initial-scale=1" />
  <meta name="robots" content="index,follow,max-image-preview:large" />
  <meta name="description" content="${escapeHtml(slides[0]?.text || story.title)}" />
  <script async src="https://cdn.ampproject.org/v0.js"></script>
  <script async custom-element="amp-story" src="https://cdn.ampproject.org/v0/amp-story-1.0.js"></script>
  <script type="application/ld+json">${JSON.stringify(jsonLd)}</script>
  <style amp-boilerplate>body{-webkit-animation:-amp-start 8s steps(1,end) 0s 1 normal both;-moz-animation:-amp-start 8s steps(1,end) 0s 1 normal both;-ms-animation:-amp-start 8s steps(1,end) 0s 1 normal both;animation:-amp-start 8s steps(1,end) 0s 1 normal both}@-webkit-keyframes -amp-start{from{visibility:hidden}to{visibility:visible}}@-moz-keyframes -amp-start{from{visibility:hidden}to{visibility:visible}}@-ms-keyframes -amp-start{from{visibility:hidden}to{visibility:visible}}@-o-keyframes -amp-start{from{visibility:hidden}to{visibility:visible}}@keyframes -amp-start{from{visibility:hidden}to{visibility:visible}}</style>
  <noscript><style amp-boilerplate>body{-webkit-animation:none;-moz-animation:none;-ms-animation:none;animation:none}</style></noscript>
  <style amp-custom>
    amp-story {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      color: #ffffff;
    }
    .bottom-gradient {
      align-content: end;
      background: linear-gradient(to top, rgba(0, 0, 0, 0.92) 0%, rgba(0, 0, 0, 0.45) 55%, transparent 100%);
      padding: 32px 24px 48px 24px;
    }
    .content-box {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }
    .badge {
      background: #1a8917;
      color: #fff;
      font-size: 11px;
      font-weight: 700;
      letter-spacing: 1.2px;
      padding: 4px 10px;
      border-radius: 4px;
      width: fit-content;
    }
    h1, h2 {
      font-size: 28px;
      line-height: 1.2;
      font-weight: 800;
      margin: 0;
    }
    p {
      font-size: 17px;
      line-height: 1.45;
      color: #e5e7eb;
      margin: 0;
    }
  </style>
</head>
<body>
  <amp-story
    standalone
    title="${escapeHtml(story.title)}"
    publisher="Nickolas Blog"
    publisher-logo-src="${publisherLogo}"
    poster-portrait-src="${escapeHtml(story.posterImg)}"
  >
    ${slidesHtml}
  </amp-story>
</body>
</html>`;

  return new Response(html, {
    status: 200,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "s-maxage=3600, stale-while-revalidate",
    },
  });
}