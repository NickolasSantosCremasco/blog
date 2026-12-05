import React from 'react'
import styles from "./card.module.css"
import Image from 'next/image'
import Link from 'next/link'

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
    <div className={styles.container}>
      {item.img && (
        <div className={styles.imgContainer}>
          <Image src={item.img} alt={item.title || ""} fill className={styles.image} />
        </div>
      )}

      <div className={styles.textContainer}>
        <div className={styles.detail}>
          <span className={styles.date}>{item.createdAt.substring(0, 10)} -- </span>
          <span className={styles.category}>{item.catSlug}</span>
        </div>
        <Link href={`/posts/${item.slug}`}>
          <h1>{item.title}</h1>
        </Link>

        <p className={styles.desc}>
          {cleanDesc.length > 60 ? `${cleanDesc.substring(0, 60)}...` : cleanDesc}
        </p>
      </div>

      <Link href={`/posts/${item.slug}`} className={styles.link}>Read More</Link>
    </div>
  )
}

export default Card