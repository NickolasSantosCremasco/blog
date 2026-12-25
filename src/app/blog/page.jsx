import styles from "./blogPage.module.css";
import CardList from "../components/CardList/CardList";
import Menu from "../components/Menu/Menu";

const BlogPage = ({ searchParams }) => {
  const page = parseInt(searchParams.page) || 1;
  const { cat, tag } = searchParams;

  const title = cat
    ? `${cat} Blog`
    : tag
    ? `#${tag}`
    : "Blog";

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