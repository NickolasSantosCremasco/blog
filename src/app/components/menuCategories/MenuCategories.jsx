import React from "react";
import Link from "next/link";
import styles from "./menuCategories.module.css";

const CATEGORIES = [
  { slug: "tecnologia", label: "Tecnologia" },
  { slug: "codigo", label: "Código" },
  { slug: "empreendedorismo", label: "Empreendedorismo" },
  { slug: "cultura", label: "Cultura" },
  { slug: "ia", label: "IA" },
  { slug: "financas", label: "Finanças" },
];

const MenuCategories = () => {
  return (
    <div className={styles.categoryList}>
      {CATEGORIES.map((c) => (
        <Link
          key={c.slug}
          href={`/blog?cat=${c.slug}`}
          className={`${styles.categoryItem} ${styles[c.slug]}`}
          data-reveal
        >
          {c.label}
        </Link>
      ))}
    </div>
  );
};

export default MenuCategories;