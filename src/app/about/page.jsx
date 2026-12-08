"use client";

import React, { useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import styles from "./about.module.css";

gsap.registerPlugin(useGSAP, ScrollTrigger);

/* ====== AJUSTE AQUI ====== */
const YOUTUBE_URL = "https://www.youtube.com/@seucanal"; // troque pelo link do seu canal
const PORTFOLIO_URL = "https://gsap-portifolio.vercel.app/";
const PORTFOLIO_IMG = "/portfolio.png"; // salve o print do portfólio em /public/portfolio.png
const CONTACT_HREF = "/contato";
const BLOG_HREF = "/blog";
const HERO_DELAY = 0.45; // espera o loader terminar de sumir

/* ====== TEXTOS ====== */
const TAGLINE = "Desenvolvedor fullstack, investidor e empreendedor.";

const ABOUT =
    "Me chamo Nickolas e tenho um sonho que vai além do dinheiro: criar algo que ajude as pessoas e que seja maior do que qualquer número na conta. Programar, investir e empreender são os caminhos que escolhi para chegar lá, e este blog é o lugar onde eu mostro essa caminhada de perto.";

const ROLES = [
    {
        n: "01",
        t: "Desenvolvedor fullstack",
        d: "Transformo ideias em produtos de verdade, do banco de dados até a interface.",
    },
    {
        n: "02",
        t: "Investidor",
        d: "Gosto de entender como o dinheiro funciona e de fazê-lo trabalhar a longo prazo.",
    },
    {
        n: "03",
        t: "Empreendedor",
        d: "Construo projetos próprios, aprendo com os erros e sigo ajustando a rota.",
    },
];

const REASONS = [
    {
        n: "01",
        t: "Compartilhar meus pensamentos",
        d: "Ideias que nascem entre uma linha de código e uma boa leitura, ditas em voz alta.",
    },
    {
        n: "02",
        t: "Registrar minhas descobertas",
        d: "Sobre os temas que mais gosto: engenharia de software, empreendedorismo, economia e cultura.",
    },
    {
        n: "03",
        t: "Deixar minha história registrada",
        d: "Erros, acertos e projetos em evolução, do jeito que realmente aconteceram.",
    },
];

const WHY =
    "Tudo o que eu publico aqui está aberto para você comentar e interagir. Fique à vontade para dar a sua opinião: eu leio todas. Me siga também no YouTube e dê uma olhada nas postagens mais recentes, garanto que você vai gostar.";

const SPONSOR =
    "Aqui o conteúdo gira em torno de engenharia de software, empreendedorismo, economia e cultura. Se a sua marca combina com esses temas e você quer vê-la sendo exibida por aqui, entre em contato. Me conte quem é a empresa, qual formato de divulgação você imagina e qual é o objetivo da campanha, e eu respondo com uma proposta alinhada ao conteúdo.";

const SPONSOR_STEPS = [
    { t: "Marca e site", d: "Quem é a empresa e onde posso conhecer mais." },
    { t: "Formato desejado", d: "Banner, menção em artigo ou outro formato que você imagine." },
    { t: "Objetivo e período", d: "O que você quer alcançar e por quanto tempo." },
];

const PORTFOLIO =
    "Quer ver o que eu construo? No meu portfólio ficam reunidos os meus trabalhos mais recentes.";

/* ====== PEÇAS ====== */

/* Palavras dentro de máscara (efeito de revelar) */
const Words = ({ text, attr }) =>
    text.split(" ").map((w, i, arr) => (
        <React.Fragment key={i}>
            <span className={styles.mask} aria-hidden="true">
                <span {...{ [attr]: true }} className={styles.word}>
                    {w}
                </span>
            </span>
            {i < arr.length - 1 && " "}
        </React.Fragment>
    ));

/* Texto cinza que será "digitado" (leitores de tela leem o texto completo) */
const Typed = ({ text, className, ...props }) => (
    <p className={`${styles.text} ${className || ""}`} data-typed {...props}>
        <span className={styles.sr}>{text}</span>
        <span aria-hidden="true">
            {text.split(" ").map((w, wi, arr) => (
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
);

/* Sublinhado desenhado à mão (mesmo do Featured) */
const Scribble = ({ attr }) => (
    <svg className={styles.underline} viewBox="0 0 200 14" preserveAspectRatio="none" aria-hidden="true">
        <path {...{ [attr]: true }} pathLength="1" d="M3 9 C 38 3, 68 13, 106 7 S 168 3, 197 8" />
    </svg>
);

const Arrow = ({ className }) => (
    <svg
        className={className}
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
);

const Section = ({ id, label, title, children }) => (
    <section className={styles.section} aria-labelledby={id}>
        <header className={styles.sectionHead}>
            <span className={`${styles.smallLabel} ${styles.reveal}`} data-block>
                {label}
            </span>
            <h2 id={id} data-h2 className={styles.h2} aria-label={title}>
                <Words text={title} attr="data-h2-word" />
            </h2>
        </header>
        <div className={styles.sectionBody}>{children}</div>
    </section>
);

const ItemList = ({ items }) => (
    <ul className={styles.list}>
        {items.map((r) => (
            <li key={r.t} className={`${styles.item} ${styles.reveal}`} data-block>
                {r.n && <span className={styles.itemNum}>{r.n}</span>}
                <div>
                    <h3 className={styles.itemTitle}>{r.t}</h3>
                    <p className={styles.itemDesc}>{r.d}</p>
                </div>
            </li>
        ))}
    </ul>
);

const Sobre = () => {
    const root = useRef(null);

    useGSAP(
        () => {
            const q = (sel) => gsap.utils.toArray(root.current.querySelectorAll(sel));
            const cursors = [];
            const mm = gsap.matchMedia();

            /* ---------- Sem animação ---------- */
            mm.add("(prefers-reduced-motion: reduce)", () => {
                gsap.set(
                    [...q("[data-title-word]"), ...q("[data-h2-word]"), ...q("[data-ch]"), ...q("[data-block]")],
                    { opacity: 1, filter: "none" }
                );
                gsap.set([...q("[data-underline-hero]"), ...q("[data-underline]")], { strokeDashoffset: 0 });
                gsap.set(q("[data-pf]"), { clipPath: "inset(0% 0% 0% 0%)" });
            });

            /* ---------- Experiência completa ---------- */
            mm.add("(prefers-reduced-motion: no-preference)", () => {
                /* Bloco que re-aparece (blur + varredura) toda vez que reentra na tela */
                const repeatReveal = (el) => {
                    const tween = gsap.fromTo(
                        el,
                        { opacity: 0, filter: "blur(14px)", "--p": -40 },
                        {
                            opacity: 1,
                            filter: "blur(0px)",
                            "--p": 100,
                            duration: 1.1,
                            ease: "power2.out",
                            paused: true,
                            onComplete: () => gsap.set(el, { filter: "none" }),
                        }
                    );
                    const play = () => {
                        if (tween.progress() === 0) tween.play();
                    };
                    const reset = () => tween.pause(0); // só zera com o bloco totalmente fora da tela

                    ScrollTrigger.create({
                        trigger: el,
                        start: "top 88%",
                        end: "bottom top",
                        onEnter: play,
                        onEnterBack: play,
                    });
                    ScrollTrigger.create({
                        trigger: el,
                        start: "top bottom",
                        end: "bottom top",
                        onLeave: reset,
                        onLeaveBack: reset,
                    });
                };

                /* Máquina de escrever: roda UMA vez, o texto fica */
                const typeOnce = (p, extraDelay = 0) => {
                    if (!p) return;
                    const chars = gsap.utils.toArray(p.querySelectorAll("[data-ch]"));
                    if (!chars.length) return;

                    const cursor = document.createElement("span");
                    cursor.className = styles.cursor;
                    cursor.setAttribute("aria-hidden", "true");
                    cursors.push(cursor);
                    chars[0].before(cursor);

                    const tl = gsap.timeline({ paused: true });
                    let t = 0.3 + extraDelay;
                    tl.call(() => cursor.classList.add(styles.typing), null, t);
                    chars.forEach((c) => {
                        tl.set(c, { opacity: 1 }, t);
                        tl.call(() => c.after(cursor), null, t);
                        t += /[.,;:!?]/.test(c.textContent)
                            ? 0.15 + Math.random() * 0.12
                            : 0.01 + Math.random() * 0.025;
                    });
                    tl.call(
                        () => {
                            cursor.classList.remove(styles.typing);
                            gsap.to(cursor, {
                                opacity: 0,
                                delay: 2.2,
                                duration: 0.5,
                                onComplete: () => cursor.remove(),
                            });
                        },
                        null,
                        t
                    );

                    ScrollTrigger.create({
                        trigger: p,
                        start: "top 88%",
                        once: true,
                        onEnter: () => tl.play(0),
                    });
                };

                /* 1) Hero */
                const heroWords = q("[data-title-word]");
                gsap.fromTo(
                    heroWords,
                    { yPercent: 115, opacity: 1 },
                    { yPercent: 0, duration: 1.15, ease: "power4.out", stagger: 0.07, delay: HERO_DELAY }
                );
                gsap.to(q("[data-underline-hero]"), {
                    strokeDashoffset: 0,
                    duration: 0.9,
                    ease: "power2.inOut",
                    delay: HERO_DELAY + 0.8,
                });
                typeOnce(root.current.querySelector("[data-tagline]"), HERO_DELAY + 0.9);

                /* 2) Títulos das seções: palavras sobem da máscara (uma vez) */
                q("[data-h2]").forEach((h) => {
                    gsap.fromTo(
                        h.querySelectorAll("[data-h2-word]"),
                        { yPercent: 115, opacity: 1 },
                        {
                            yPercent: 0,
                            duration: 1,
                            ease: "power4.out",
                            stagger: 0.06,
                            scrollTrigger: { trigger: h, start: "top 88%", once: true },
                        }
                    );
                });

                /* 3) Blocos que repetem + textos digitados + sublinhados */
                q("[data-block]").forEach(repeatReveal);
                q("[data-typed]:not([data-tagline])").forEach((p) => typeOnce(p));
                q("[data-underline]").forEach((path) => {
                    gsap.to(path, {
                        strokeDashoffset: 0,
                        duration: 0.9,
                        ease: "power2.inOut",
                        scrollTrigger: { trigger: path.closest("svg"), start: "top 90%", once: true },
                    });
                });

                /* 4) Portfólio: cortina + zoom-out (uma vez) */
                const pf = root.current.querySelector("[data-pf]");
                const pfImg = root.current.querySelector("[data-pf-img]");
                if (pf && pfImg) {
                    gsap.set(pfImg, { scale: 1.3 });
                    ScrollTrigger.create({
                        trigger: pf,
                        start: "top 85%",
                        once: true,
                        onEnter: () => {
                            gsap.fromTo(
                                pf,
                                { clipPath: "inset(100% 0% 0% 0%)" },
                                { clipPath: "inset(0% 0% 0% 0%)", duration: 1.4, ease: "expo.inOut" }
                            );
                            gsap.to(pfImg, { scale: 1, duration: 2.2, ease: "power3.out" });
                        },
                    });
                }
            });

            /* ---------- Interações de mouse (não roda em tela de toque) ---------- */
            mm.add("(hover: hover) and (pointer: fine)", () => {
                const cleanups = [];

                // botões magnéticos
                q("[data-magnet]").forEach((btn) => {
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
                    cleanups.push(() => {
                        btn.removeEventListener("mousemove", move);
                        btn.removeEventListener("mouseleave", leave);
                    });
                });

                // portfólio: imagem acompanha o mouse + etiqueta "Visitar" segue o cursor
                const pf = root.current.querySelector("[data-pf]");
                const mover = root.current.querySelector("[data-pf-move]");
                const tag = root.current.querySelector("[data-pf-tag]");

                if (pf && mover && tag) {
                    gsap.set(tag, { xPercent: -50, yPercent: -50, scale: 0.6, opacity: 0 });

                    const tx = gsap.quickTo(tag, "x", { duration: 0.35, ease: "power3" });
                    const ty = gsap.quickTo(tag, "y", { duration: 0.35, ease: "power3" });
                    const mx = gsap.quickTo(mover, "x", { duration: 0.9, ease: "power3" });
                    const my = gsap.quickTo(mover, "y", { duration: 0.9, ease: "power3" });

                    const onEnter = () => {
                        gsap.to(tag, { opacity: 1, scale: 1, duration: 0.35, ease: "power3.out" });
                        gsap.to(mover, { scale: 1.05, duration: 0.9, ease: "power3.out" });
                    };
                    const onMove = (e) => {
                        const r = pf.getBoundingClientRect();
                        tx(e.clientX - r.left);
                        ty(e.clientY - r.top);
                        mx(-((e.clientX - r.left) / r.width - 0.5) * 28);
                        my(-((e.clientY - r.top) / r.height - 0.5) * 18);
                    };
                    const onLeave = () => {
                        gsap.to(tag, { opacity: 0, scale: 0.6, duration: 0.3, ease: "power3.in" });
                        gsap.to(mover, { scale: 1, duration: 0.9, ease: "power3.out" });
                        mx(0);
                        my(0);
                    };

                    pf.addEventListener("mouseenter", onEnter);
                    pf.addEventListener("mousemove", onMove);
                    pf.addEventListener("mouseleave", onLeave);
                    cleanups.push(() => {
                        pf.removeEventListener("mouseenter", onEnter);
                        pf.removeEventListener("mousemove", onMove);
                        pf.removeEventListener("mouseleave", onLeave);
                    });
                }

                return () => cleanups.forEach((fn) => fn());
            });

            return () => {
                mm.revert();
                cursors.forEach((c) => c.remove());
            };
        },
        { scope: root }
    );

    return (
        <div className={styles.container} ref={root}>
            {/* ---------- Hero ---------- */}
            <h1 className={styles.title} aria-label="Prazer, Nickolas.">
                <span className={styles.mask} aria-hidden="true">
                    <span data-title-word className={styles.word}>
                        Prazer,
                    </span>
                </span>{" "}
                <span className={styles.hl} aria-hidden="true">
                    <span className={styles.mask}>
                        <span data-title-word className={styles.word}>
                            Nickolas.
                        </span>
                    </span>
                    <Scribble attr="data-underline-hero" />
                </span>
            </h1>
            <div className={styles.tagline}>
                <Typed text={TAGLINE} className={styles.taglineText} data-tagline />
            </div>

            {/* ---------- 01 Quem sou ---------- */}
            <Section id="quem-sou" label="01 — Quem sou" title="Quem sou eu">
                <Typed text={ABOUT} />

                <ItemList items={ROLES} />

                <p className={`${styles.statement} ${styles.reveal}`} data-block>
                    Criar algo que vá{" "}
                    <span className={styles.hl}>
                        <span className={styles.nowrap}>além do dinheiro.</span>
                        <Scribble attr="data-underline" />
                    </span>
                </p>
            </Section>

            {/* ---------- 02 Por que criei este blog ---------- */}
            <Section id="por-que" label="02 — O blog" title="Por que criei este blog">
                <ItemList items={REASONS} />

                <Typed text={WHY} />

                <div className={`${styles.actions} ${styles.reveal}`} data-block>
                    <a
                        href={YOUTUBE_URL}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={styles.button}
                        data-magnet
                    >
                        <span>Assistir no YouTube</span>
                        <Arrow className={styles.arrowIcon} />
                    </a>
                    <Link href={BLOG_HREF} className={styles.linkU}>
                        Ver postagens recentes
                    </Link>
                </div>
            </Section>

            {/* ---------- 03 Patrocínio ---------- */}
            <Section id="patrocinio" label="03 — Patrocínio" title="Quer sua marca sendo exibida por aqui?">
                <Typed text={SPONSOR} />

                <div>
                    <span className={`${styles.smallLabel} ${styles.reveal}`} data-block>
                        O que enviar no contato
                    </span>
                    <ItemList items={SPONSOR_STEPS} />
                </div>

                <div className={`${styles.actions} ${styles.reveal}`} data-block>
                    <Link href={CONTACT_HREF} className={styles.button} data-magnet>
                        <span>Falar sobre patrocínio</span>
                        <Arrow className={styles.arrowIcon} />
                    </Link>
                </div>
            </Section>

            {/* ---------- 04 Portfólio ---------- */}
            <section className={styles.portfolio} aria-labelledby="portfolio">
                <div className={styles.pfHead}>
                    <span className={`${styles.smallLabel} ${styles.reveal}`} data-block>
                        04 — Portfólio
                    </span>
                    <h2 id="portfolio" data-h2 className={`${styles.h2} ${styles.h2Big}`} aria-label="Meus trabalhos mais recentes">
                        <Words text="Meus trabalhos mais recentes" attr="data-h2-word" />
                    </h2>
                    <Typed text={PORTFOLIO} />
                </div>

                <a
                    href={PORTFOLIO_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={styles.pf}
                    data-pf
                    aria-label="Visitar meu portfólio (abre em uma nova aba)"
                >
                    <span className={styles.pfMove} data-pf-move>
                        <span className={styles.pfImg} data-pf-img>
                            <Image
                                src={PORTFOLIO_IMG}
                                alt="Prévia do portfólio de Nickolas Cremasco, desenvolvedor full stack"
                                fill
                                sizes="(max-width: 900px) 100vw, 1200px"
                                className={styles.pfImage}
                            />
                        </span>
                    </span>
                    <span className={styles.pfTag} data-pf-tag aria-hidden="true">
                        Visitar ↗
                    </span>
                </a>

                <div className={`${styles.actions} ${styles.reveal}`} data-block>
                    <a
                        href={PORTFOLIO_URL}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={styles.button}
                        data-magnet
                    >
                        <span>Visitar portfólio</span>
                        <Arrow className={styles.arrowIcon} />
                    </a>
                </div>
            </section>
        </div>
    );
};

export default Sobre;