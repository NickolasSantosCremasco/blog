import React from "react";
import CategoryGrid from "./CategoryGrid";

const getData = async () => {
  const res = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL}/api/categories`, {
    cache: "no-store",
  });

  if (!res.ok) {
    throw new Error("Failed");
  }

  return res.json();
};

// Continua sendo Server Component: só busca os dados.
// A animação (GSAP) vive no CategoryGrid, que é Client Component.
const CategoryList = async () => {
  const data = await getData();

  return <CategoryGrid data={data} />;
};

export default CategoryList; 