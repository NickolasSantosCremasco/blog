"use client";

/*
  Loader: From Uiverse.io by Nawsome - https://uiverse.io/Nawsome/blue-dragon-70
  MIT License, Copyright (c) Nawsome
*/

import React, { useCallback, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import styles from "./loader.module.css";

gsap.registerPlugin(useGSAP);

/* ====== AJUSTE AQUI ======
   Rotas exatas e prefixos que mostram o loader ao clicar */
const EXACT_ROUTES = ["/", "/sobre", "/about", "/blog", "/contact", "/contato", "/write", "/dashboard"];
const PREFIX_ROUTES = ["/posts/", "/blog/"]; // qualquer artigo (/posts/slug) dispara o loader

const MIN_VISIBLE_MS = 700; // evita um "piscar" quando a página carrega rápido
const MAX_VISIBLE_MS = 15000; // segurança: nunca fica preso na tela

const shouldShowLoader = (pathname) => {
  if (EXACT_ROUTES.includes(pathname)) return true;
  return PREFIX_ROUTES.some((prefix) => pathname.startsWith(prefix) && pathname !== prefix);
};

const Loader = () => (
  <div className={styles.banter} aria-hidden="true">
    {Array.from({ length: 9 }).map((_, i) => (
      <div key={i} className={styles.box} />
    ))}
  </div>
);

const PageLoader = () => {
  const pathname = usePathname();
  const [active, setActive] = useState(false);

  const overlay = useRef(null);
  const target = useRef(null);
  const shownAt = useRef(0);
  const hideTimer = useRef(null);
  const safetyTimer = useRef(null);
  const pathRef = useRef(pathname);
  pathRef.current = pathname;

  const hide = useCallback(() => {
    clearTimeout(safetyTimer.current);
    const el = overlay.current;
    const done = () => {
      target.current = null;
      setActive(false);
    };
    if (!el) return done();
    gsap.to(el, { opacity: 0, duration: 0.5, ease: "power2.out", onComplete: done });
  }, []);

  /* Clique em um link de uma rota do loader → mostra na hora */
  useEffect(() => {
    const onClick = (e) => {
      if (e.defaultPrevented || e.button !== 0) return;
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;

      const a = e.target instanceof Element ? e.target.closest("a[href]") : null;
      if (!a || a.target === "_blank" || a.hasAttribute("download")) return;

      const url = new URL(a.href, window.location.href);
      if (url.origin !== window.location.origin) return;
      if (!shouldShowLoader(url.pathname)) return;
      if (url.pathname === pathRef.current) return; // já está nela

      target.current = url.pathname;
      shownAt.current = performance.now();
      setActive(true);

      clearTimeout(safetyTimer.current);
      safetyTimer.current = setTimeout(hide, MAX_VISIBLE_MS);
    };

    // capture: roda ANTES do Link do Next (que dá preventDefault)
    document.addEventListener("click", onClick, true);
    return () => {
      document.removeEventListener("click", onClick, true);
      clearTimeout(safetyTimer.current);
    };
  }, [hide]);

  /* A rota mudou para a que estava carregando → some (respeitando o mínimo) */
  useEffect(() => {
    if (!target.current || pathname !== target.current) return;
    const wait = Math.max(0, MIN_VISIBLE_MS - (performance.now() - shownAt.current));
    hideTimer.current = setTimeout(hide, wait);
    return () => clearTimeout(hideTimer.current);
  }, [pathname, hide]);

  /* Entrada suave do overlay */
  useGSAP(
    () => {
      if (!active || !overlay.current) return;
      gsap.fromTo(overlay.current, { opacity: 0 }, { opacity: 1, duration: 0.25, ease: "power2.out" });
    },
    { dependencies: [active] }
  );

  if (!active) return null;

  return (
    <div ref={overlay} className={styles.overlay} role="status" aria-live="polite">
      <span className={styles.sr}>Carregando página…</span>
      <Loader />
    </div>
  );
};

export default PageLoader;