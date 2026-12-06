"use client";

import React, { useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import styles from "./featured.module.css";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const TITLE = [
  { t: "Olá," },
  { t: "Nickolas", hl: true },
  { t: "aqui!" },
  { t: "Descubra", dim: true },
  { t: "minha", dim: true },
  { t: "história", dim: true },
  { t: "e", dim: true },
  { t: "minhas", dim: true },
  { t: "ideias", dim: true },
  { t: "nesse", dim: true },
  { t: "blog", dim: true },
];

const SUBTITLE =
  "Entre linhas de código, ideias de negócios e boas leituras: um espaço para pensar em voz alta.";

const DESC =
  "Mais do que tutoriais técnicos, este blog reúne anotações reais sobre engenharia de software, empreendedorismo, economia e cultura. Um arquivo vivo das minhas experiências, erros, descobertas e projetos em evolução.";

const Featured = () => {
  const root = useRef(null);

  useGSAP(
    () => {
      const q = (sel) => gsap.utils.toArray(root.current.querySelectorAll(sel));

      const titleWords = q("[data-title-word]");
      const subWords = q("[data-sub-word]");
      const chars = q("[data-ch]");
      const underline = root.current.querySelector("[data-underline]");
      const img = root.current.querySelector("[data-img]");
      const imgInner = root.current.querySelector("[data-img-inner]");
      const btnWrap = root.current.querySelector("[data-btn-wrap]");
      const btn = root.current.querySelector("[data-btn]");

      const cursor = document.createElement("span");
      cursor.className = styles.cursor;
      cursor.setAttribute("aria-hidden", "true");

      const mm = gsap.matchMedia();

      // ---------- Acessibilidade: sem animação ----------
      mm.add("(prefers-reduced-motion: reduce)", () => {
        gsap.set([...titleWords, ...subWords, ...chars, btnWrap], { opacity: 1 });
        gsap.set(img, { clipPath: "inset(0% 0% 0% 0%)" });
        if (underline) {
          gsap.set(underline, { clipPath: "inset(0 0% 0 0)" });
        }
        if (chars.length > 0) {
          chars[chars.length - 1].after(cursor);
        }
      });

      // ---------- Experiência completa ----------
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        if (chars.length > 0) {
          chars[0].before(cursor);
        }

        const tl = gsap.timeline({ defaults: { ease: "power4.out" } });

        // 1) Título: palavras sobem de dentro de uma máscara
        tl.fromTo(
          titleWords,
          { yPercent: 115, opacity: 1 },
          { yPercent: 0, duration: 1.15, stagger: 0.06 },
          0
        );

        // 2) Imagem: cortina sobe + zoom out suave
        tl.fromTo(
          img,
          { clipPath: "inset(100% 0% 0% 0%)" },
          { clipPath: "inset(0% 0% 0% 0%)", duration: 1.5, ease: "expo.inOut" },
          0.15
        );
        tl.fromTo(
          imgInner,
          { scale: 1.3 },
          { scale: 1, duration: 2.2, ease: "power3.out" },
          0.15
        );

        // 3) Pincelada amarela sob "Nickolas" da esquerda para a direita
        if (underline) {
          tl.fromTo(
            underline,
            { clipPath: "inset(0 100% 0 0)" },
            {
              clipPath: "inset(0 0% 0 0)",
              duration: 0.75,
              ease: "power3.out",
            },
            0.85
          );
        }

        // 4) Subtítulo
        tl.fromTo(
          subWords,
          { yPercent: 115, opacity: 1 },
          { yPercent: 0, duration: 0.9, stagger: 0.045 },
          0.9
        );

        // 5) Máquina de escrever com ritmo humano
        const type = gsap.timeline();
        let t = 0;
        type.call(() => cursor.classList.add(styles.typing), null, 0);
        chars.forEach((c) => {
          type.set(c, { opacity: 1 }, t);
          type.call(() => c.after(cursor), null, t);
          const ch = c.textContent;
          t += /[.,;:!?]/.test(ch)
            ? 0.2 + Math.random() * 0.18
            : 0.012 + Math.random() * 0.03;
        });
        type.call(() => cursor.classList.remove(styles.typing), null, t);
        tl.add(type, 1.7);

        // 6) Botão aparece ao final
        tl.fromTo(
          btnWrap,
          { opacity: 0, y: 18 },
          { opacity: 1, y: 0, duration: 0.9 },
          ">-0.1"
        );

        // 7) Parallax suave da foto no scroll
        gsap.fromTo(
          imgInner,
          { yPercent: -6 },
          {
            yPercent: 6,
            ease: "none",
            scrollTrigger: {
              trigger: img,
              start: "top bottom",
              end: "bottom top",
              scrub: true,
            },
          }
        );
      });

      // ---------- Botão magnético (apenas desktop com mouse) ----------
      mm.add("(hover: hover) and (pointer: fine)", () => {
        if (!btn) return;
        const xTo = gsap.quickTo(btn, "x", { duration: 0.6, ease: "power3" });
        const yTo = gsap.quickTo(btn, "y", { duration: 0.6, ease: "power3" });

        const move = (e) => {
          const r = btn.getBoundingClientRect();
          xTo((e.clientX - (r.left + r.width / 2)) * 0.3);
          yTo((e.clientY - (r.top + r.height / 2)) * 0.3);
        };
        const leave = () => {
          xTo(0);
          yTo(0);
        };

        btn.addEventListener("mousemove", move);
        btn.addEventListener("mouseleave", leave);
        return () => {
          btn.removeEventListener("mousemove", move);
          btn.removeEventListener("mouseleave", leave);
        };
      });

      return () => {
        mm.revert();
        if (cursor.parentNode) {
          cursor.parentNode.removeChild(cursor);
        }
      };
    },
    { scope: root }
  );

  return (
    <div className={styles.container} ref={root}>
      <h1 className={styles.title}>
        {TITLE.map((w, i) => {
          const word = (
            <span className={styles.mask}>
              <span
                data-title-word
                className={`${styles.word} ${w.dim ? styles.dim : ""}`}
              >
                {w.t}
              </span>
            </span>
          );

          return (
            <React.Fragment key={i}>
              {w.hl ? (
                <span className={styles.hl}>
                  {word}
                  <svg
                    className={styles.underline}
                    viewBox="0 0 300 22"
                    preserveAspectRatio="none"
                    aria-hidden="true"
                  >
                    <path
                      data-underline
                      d="M2 14 C 65 7, 145 5, 298 11 C 299 12, 299 15, 296 16 C 175 12, 85 15, 4 19 C 1 19, 0 15, 2 14 Z"
                    />
                  </svg>
                </span>
              ) : (
                word
              )}
              {i < TITLE.length - 1 && " "}
            </React.Fragment>
          );
        })}
      </h1>

      <div className={styles.post}>
        <div className={styles.imgContainer} data-img>
          <div className={styles.imgInner} data-img-inner>
            <Image
              src="/p1.jpeg"
              alt="Vila costeira sobre as rochas, com flores amarelas em primeiro plano"
              fill
              priority
              sizes="(max-width: 900px) 100vw, 60vw"
              className={styles.image}
            />
          </div>
        </div>

        <div className={styles.textContainer}>
          <h2 className={styles.postTitle} aria-label={SUBTITLE}>
            {SUBTITLE.split(" ").map((w, i, arr) => (
              <React.Fragment key={i}>
                <span className={styles.mask} aria-hidden="true">
                  <span data-sub-word className={styles.word}>
                    {w}
                  </span>
                </span>
                {i < arr.length - 1 && " "}
              </React.Fragment>
            ))}
          </h2>

          <p className={styles.postDesc} aria-label={DESC}>
            <span aria-hidden="true">
              {DESC.split(" ").map((w, wi, arr) => (
                <React.Fragment key={wi}>
                  <span className={styles.typeWord}>
                    {[...w].map((c, ci) => (
                      <span key={ci} data-ch className={styles.ch}>
                        {c}
                      </span>
                    ))}
                  </span>
                  {wi < arr.length - 1 && " "}
                </React.Fragment>
              ))}
            </span>
          </p>

          <div className={styles.btnWrap} data-btn-wrap>
            <Link href="/about" className={styles.button} data-btn>
              <span>Leia Mais!</span>
              <svg
                className={styles.arrow}
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M5 12h14M13 6l6 6-6 6" />
              </svg>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Featured;