import styles from "./blogPage.module.css";
import CardList from "../components/CardList/CardList";
import Menu from "../components/Menu/Menu";

const BASE_URL =
  process.env.NEXT_PUBLIC_BASE_URL || "https://nickolascremascoblog.vercel.app";

export async function generateMetadata({ searchParams }) {
  const page = parseInt(searchParams.page) || 1;
  const cat = searchParams.cat?.trim();
  const tag = searchParams.tag?.trim().toLowerCase();

  let title = "Blog";
  let description =
    "Artigos sobre tecnologia, programação, cibersegurança, IA, empreendedorismo e finanças no Nickolas Blog.";

  const params = new URLSearchParams();
  if (cat) {
    params.set("cat", cat);
    title = `${cat.charAt(0).toUpperCase() + cat.slice(1)} | Blog`;
    description = `Confira todos os artigos da categoria ${cat} no Nickolas Blog.`;
  } else if (tag) {
    params.set("tag", tag);
    title = `#${tag} | Blog`;
    description = `Artigos marcados com a tag #${tag} no Nickolas Blog.`;
  }

  if (page > 1) {
    params.set("page", String(page));
    title = `${title} - Página ${page}`;
  }

  const queryString = params.toString();
  const canonicalUrl = `${BASE_URL}/blog${queryString ? `?${queryString}` : ""}`;

  return {
    title,
    description,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title,
      description,
      url: canonicalUrl,
      type: "website",
    },
  };
}

const BlogPage = ({ searchParams }) => {
  const page = parseInt(searchParams.page) || 1;
  const { cat, tag } = searchParams;

  const title = cat ? `${cat} Blog` : tag ? `#${tag}` : "Blog";

  return (
    <div className={styles.container}>
      <h1 className={styles.title}>{title}</h1>
      <div className={styles.content}>
        <CardList page={page} cat={cat} tag={tag} />
        <Menu />
      </div>
    </div>
  );
};

export default BlogPage;