import React from "react";
import styles from "./card.module.css";
import Image from "next/image";
import Link from "next/link";

const stripHtml = (html) => {
  if (!html) return "";
  return html
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim();
};

const Card = ({ item }) => {
  const cleanDesc = stripHtml(item.desc);

  return (
    <article className={styles.container}>
      {item.img && (
        <Link href={`/posts/${item.slug}`} className={styles.imgContainer}>
          <Image
            src={item.img}
            alt={item.title || ""}
            fill
            className={styles.image}
          />
        </Link>
      )}

      <div className={styles.textContainer}>
        <div className={styles.detail}>
          <span className={styles.date}>
            {new Date(item.createdAt).toLocaleDateString("pt-BR")}
          </span>
          <span className={styles.separator}>•</span>
          <Link href={`/blog?cat=${item.catSlug}`} className={styles.category}>
            {item.catSlug}
          </Link>
        </div>

        <Link href={`/posts/${item.slug}`} className={styles.titleLink}>
          <h2 className={styles.title}>{item.title}</h2>
        </Link>

        <p className={styles.desc}>
          {cleanDesc.length > 155
            ? `${cleanDesc.substring(0, 155)}...`
            : cleanDesc}
        </p>

        <Link href={`/posts/${item.slug}`} className={styles.link}>
          Ler artigo completo →
        </Link>
      </div>
    </article>
  );
};

export default Card;