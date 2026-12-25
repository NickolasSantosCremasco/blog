import React from "react";
import styles from "./cardList.module.css";
import Pagination from "../pagination/Pagination";
import Card from "../card/Card";

const getData = async (page, cat, tag) => {
  const params = new URLSearchParams();
  params.set("page", String(page));
  if (cat) params.set("cat", cat);
  if (tag) params.set("tag", tag);

  const res = await fetch(
    `${process.env.NEXT_PUBLIC_BASE_URL}/api/posts?${params.toString()}`,
    {
      cache: "no-store",
    }
  );

  if (!res.ok) {
    throw new Error("Failed");
  }

  return res.json();
};

const CardList = async ({ page, cat, tag }) => {
  const { posts, count } = await getData(page, cat, tag);

  const POST_PER_PAGE = 5;
  const hasPrev = POST_PER_PAGE * (page - 1) > 0;
  const hasNext = POST_PER_PAGE * (page - 1) + POST_PER_PAGE < count;

  return (
    <div className={styles.container}>
      <h1 className={styles.title}>Postagens Recentes</h1>
      <div className={styles.posts}>
        {posts?.map((item) => (
          <Card item={item} key={item.id} />
        ))}
      </div>
      <Pagination page={page} hasPrev={hasPrev} hasNext={hasNext} />
    </div>
  );
};

export default CardList;