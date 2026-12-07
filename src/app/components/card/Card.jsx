"use client";

import React, { useRef } from "react";
import styles from "./card.module.css";
import Image from "next/image";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP, ScrollTrigger);

/* true  = o cursor continua piscando para sempre no fim do texto
   false = pisca por uns segundos e some (menos ruído com vários cards) */
const KEEP_CURSOR = false;

const stripHtml = (html) => {
  if (!html) return "";
  return html
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim();
};

/* Quebra o texto em palavras (não quebram no meio) e letras (para digitar) */
const TypeText = ({ text, kind }) =>
  text.split(" ").map((w, wi, arr) => (
    <React.Fragment key={wi}>
      <span className={styles.typeWord}>
        {[...w].map((c, ci) => (
          <span key={ci} data-ch={kind} className={styles.ch}>
            {c}
          </span>
        ))}
      </span>
      {wi < arr.length - 1 && " "}
    </React.Fragment>
  ));

const Card = ({ item }) => {
  const root = useRef(null);

  const cleanDesc = stripHtml(item.desc);
  const desc =
    cleanDesc.length > 155 ? `${cleanDesc.substring(0, 155)}...` : cleanDesc;

  // fuso fixo: servidor e navegador mostram a mesma data (evita erro de hidratação)
  const date = new Date(item.createdAt).toLocaleDateString("pt-BR", {
    timeZone: "America/Sao_Paulo",
  });

  useGSAP(
    () => {
      const card = root.current;
      const chars = gsap.utils.toArray(card.querySelectorAll("[data-ch]"));

      const cursor = document.createElement("span");
      cursor.className = styles.cursor;
      cursor.setAttribute("aria-hidden", "true");

      const mm = gsap.matchMedia();

      // Sem animação para quem pediu "reduzir movimento"
      mm.add("(prefers-reduced-motion: reduce)", () => {
        gsap.set(card, { opacity: 1, filter: "none" });
        gsap.set(chars, { opacity: 1 });
      });

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        /* ---------- 1) Entrada do card: blur + varredura (REPETE) ---------- */
        const reveal = gsap.fromTo(
          card,
          { opacity: 0, filter: "blur(14px)", "--p": -40 },
          {
            opacity: 1,
            filter: "blur(0px)",
            "--p": 100,
            duration: 1.2,
            ease: "power2.out",
            paused: true,
            onComplete: () => gsap.set(card, { filter: "none" }),
          }
        );

        /* ---------- 2) Digitação (roda UMA vez e fica) ---------- */
        chars[0]?.before(cursor);
        const type = gsap.timeline({ paused: true });
        let t = 0.5; // começa um instante depois do card aparecer
        type.call(() => cursor.classList.add(styles.typing), null, t);
        chars.forEach((c, i) => {
          type.set(c, { opacity: 1 }, t);
          type.call(() => c.after(cursor), null, t);

          const isDate = c.dataset.ch === "date";
          const next = chars[i + 1];

          if (isDate) {
            t += 0.04; // data: ritmo constante e rápido
            if (next && next.dataset.ch === "desc") t += 0.25; // respira antes do texto
          } else {
            t += /[.,;:!?]/.test(c.textContent)
              ? 0.15 + Math.random() * 0.12
              : 0.01 + Math.random() * 0.025;
          }
        });
        type.call(
          () => {
            cursor.classList.remove(styles.typing);
            if (!KEEP_CURSOR) {
              gsap.to(cursor, {
                opacity: 0,
                delay: 2.2,
                duration: 0.5,
                onComplete: () => cursor.remove(),
              });
            }
          },
          null,
          t
        );

        /* ---------- 3) Gatilhos de scroll ---------- */
        let typed = false;

        const play = () => {
          // card volta a aparecer se estiver "zerado" (não reinicia no meio)
          if (reveal.progress() === 0) reveal.play();
          // digitação só na primeira vez
          if (!typed) {
            typed = true;
            type.play(0);
          }
        };

        // reseta só quando o card saiu TOTALMENTE da tela (sem "pop" visível)
        const reset = () => reveal.pause(0);

        ScrollTrigger.create({
          trigger: card,
          start: "top 88%",
          end: "bottom top",
          onEnter: play,
          onEnterBack: play,
        });

        ScrollTrigger.create({
          trigger: card,
          start: "top bottom",
          end: "bottom top",
          onLeave: reset,
          onLeaveBack: reset,
        });
      });

      return () => {
        mm.revert();
        cursor.remove();
      };
    },
    { scope: root }
  );

  return (
    <article className={styles.container} ref={root}>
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
            <span className={styles.sr}>{date}</span>
            <span aria-hidden="true">
              <TypeText text={date} kind="date" />
            </span>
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
          <span className={styles.sr}>{desc}</span>
          <span aria-hidden="true">
            <TypeText text={desc} kind="desc" />
          </span>
        </p>

        <Link href={`/posts/${item.slug}`} className={styles.link}>
          Ler artigo completo <span className={styles.arrow}>→</span>
        </Link>
      </div>
    </article>
  );
};

export default Card;