"use client";

import React, { useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import styles from "./categoryList.module.css";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const TITLE = "Categorias Populares";

const CategoryGrid = ({ data }) => {
  const root = useRef(null);

  useGSAP(
    () => {
      const words = gsap.utils.toArray(root.current.querySelectorAll("[data-title-word]"));
      const cards = gsap.utils.toArray(root.current.querySelectorAll("[data-card]"));
      const grid = root.current.querySelector("[data-grid]");

      const mm = gsap.matchMedia();

      // Sem animação para quem pediu "reduzir movimento"
      mm.add("(prefers-reduced-motion: reduce)", () => {
        gsap.set([...words, ...cards], { opacity: 1, filter: "none" });
        gsap.set(cards, { maskImage: "none", webkitMaskImage: "none" });
      });

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        // Título: mesma revelação em máscara do Featured
        gsap.fromTo(
          words,
          { yPercent: 115, opacity: 1 },
          {
            yPercent: 0,
            duration: 1,
            ease: "power4.out",
            stagger: 0.06,
            scrollTrigger: { trigger: root.current, start: "top 85%", once: true },
          }
        );

        // Cards: SEM deslocamento. Só blur + uma "varredura" de máscara
        // que nasce na esquerda de cada card, dando sensação de movimento.
        gsap.fromTo(
          cards,
          { opacity: 0, filter: "blur(16px)", "--p": -40 },
          {
            opacity: 1,
            filter: "blur(0px)",
            "--p": 100,
            duration: 1.25,
            ease: "power2.out",
            stagger: 0.09, // escadinha da esquerda para a direita
            scrollTrigger: { trigger: grid, start: "top 88%", once: true },
            onComplete: () => {
              // limpa filtro e máscara: o hover fica leve depois da entrada
              gsap.set(cards, { filter: "none", maskImage: "none", webkitMaskImage: "none" });
            },
          }
        );
      });

      return () => mm.revert();
    },
    { scope: root, dependencies: [data] }
  );

  return (
    <div className={styles.container} ref={root}>
      <h1 className={styles.title} aria-label={TITLE}>
        {TITLE.split(" ").map((w, i, arr) => (
          <React.Fragment key={i}>
            <span className={styles.mask} aria-hidden="true">
              <span data-title-word className={styles.word}>
                {w}
              </span>
            </span>
            {i < arr.length - 1 && " "}
          </React.Fragment>
        ))}
      </h1>

      <div className={styles.categories} data-grid>
        {data?.map((item) => (
          <Link
            href={`/blog?cat=${item.slug}`}
            key={item.id}
            data-card
            className={`${styles.category} ${styles[item.slug]}`}
          >
            {/* Chip da seta: invisível em repouso, varre da esquerda no hover */}
            <span className={styles.chip} aria-hidden="true">
              <svg
                className={styles.arrow}
                viewBox="0 0 1024 1024"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M224 480h640a32 32 0 1 1 0 64H224a32 32 0 0 1 0-64z"
                  fill="currentColor"
                />
                <path
                  d="m237.248 512 265.408 265.344a32 32 0 0 1-45.312 45.312l-288-288a32 32 0 0 1 0-45.312l288-288a32 32 0 1 1 45.312 45.312L237.248 512z"
                  fill="currentColor"
                />
              </svg>
            </span>

            <span className={styles.content}>
              {item.img && (
                <Image
                  src={item.img}
                  alt={item.title}
                  width={32}
                  height={32}
                  className={styles.image}
                />
              )}
              {item.title}
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
};

export default CategoryGrid;