"use client";

import React, { useRef, useState } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import styles from "./contact.module.css";

gsap.registerPlugin(useGSAP);

/* ====== AJUSTE AQUI (backend é com você) ======
- CONTACT_EMAIL: e-mail exibido na página
- ENDPOINT: rota que receberá o POST do formulário
   Payload enviado (JSON):
   { name, email, message, reason, website }
   `website` é um campo isca (honeypot): se chegar preenchido, é bot.
   Resposta esperada: status 2xx = sucesso, qualquer outro = erro. */
const CONTACT_EMAIL = "nck.tec.suporte@gmail.com";
const ENDPOINT = "/api/contact";

const INTRO =
    "Tem um projeto, uma dúvida ou só quer trocar uma ideia sobre código, negócios ou boas leituras? Escreva aqui do lado. Eu leio tudo e respondo pessoalmente.";

const REASONS = [
    { id: "projeto", label: "Projeto" },
    { id: "parceria", label: "Parceria" },
    { id: "duvida", label: "Dúvida" },
    { id: "oi", label: "Só um oi" },
];

const validate = (d) => {
    const e = {};
    if (d.name.trim().length < 2) e.name = "Como posso te chamar?";
    if (!/^\S+@\S+\.\S+$/.test(d.email.trim())) e.email = "Esse e-mail parece incompleto.";
    if (d.message.trim().length < 10) e.message = "Conte um pouco mais (mínimo de 10 caracteres).";
    return e;
};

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

const revealIn = (targets, { delay = 0, stagger = 0.1 } = {}) =>
    gsap.fromTo(
        targets,
        { opacity: 0, filter: "blur(14px)", "--p": -40 },
        {
            opacity: 1,
            filter: "blur(0px)",
            "--p": 100,
            duration: 1.1,
            ease: "power2.out",
            stagger,
            delay,
            onComplete: () => {
                gsap.set(targets, { filter: "none", maskImage: "none", webkitMaskImage: "none" });
            },
        }
    );

const Contact = () => {
    const root = useRef(null);
    const formRef = useRef(null);
    const firstRun = useRef(true);

    const [reason, setReason] = useState("projeto");
    const [errors, setErrors] = useState({});
    const [status, setStatus] = useState("idle"); // idle | sending | error
    const [sent, setSent] = useState(false);
    const [sentName, setSentName] = useState("");

    /* ---------- Efeito A: título + máquina de escrever (roda uma vez) ---------- */
    useGSAP(
        () => {
            const q = (sel) => gsap.utils.toArray(root.current.querySelectorAll(sel));
            const words = q("[data-title-word]");
            const chars = q("[data-ch]");
            const underline = root.current.querySelector("[data-underline]");
            const mail = root.current.querySelector("[data-mail]");

            const cursor = document.createElement("span");
            cursor.className = styles.cursor;
            cursor.setAttribute("aria-hidden", "true");

            const mm = gsap.matchMedia();

            mm.add("(prefers-reduced-motion: reduce)", () => {
                gsap.set([...words, ...chars, mail], { opacity: 1, filter: "none" });
                gsap.set(mail, { maskImage: "none", webkitMaskImage: "none" });
                if (underline) {
                    gsap.set(underline, { clipPath: "inset(0 0% 0 0)" });
                }
                if (chars.length > 0) {
                    chars[chars.length - 1].after(cursor);
                }
            });

            mm.add("(prefers-reduced-motion: no-preference)", () => {
                if (chars.length > 0) {
                    chars[0].before(cursor);
                }
                const tl = gsap.timeline({ defaults: { ease: "power4.out" } });

                tl.fromTo(
                    words,
                    { yPercent: 115, opacity: 1 },
                    { yPercent: 0, duration: 1.15, stagger: 0.07 },
                    0
                );

                if (underline) {
                    tl.fromTo(
                        underline,
                        { clipPath: "inset(0 100% 0 0)" },
                        {
                            clipPath: "inset(0 0% 0 0)",
                            duration: 0.75,
                            ease: "power3.out",
                        },
                        0.8
                    );
                }

                // máquina de escrever com ritmo humano
                const type = gsap.timeline();
                let t = 0;
                type.call(() => cursor.classList.add(styles.typing), null, 0);
                chars.forEach((c) => {
                    type.set(c, { opacity: 1 }, t);
                    type.call(() => c.after(cursor), null, t);
                    t += /[.,;:!?]/.test(c.textContent)
                        ? 0.2 + Math.random() * 0.18
                        : 0.012 + Math.random() * 0.03;
                });
                type.call(() => cursor.classList.remove(styles.typing), null, t);
                tl.add(type, 1.2);

                // e-mail direto aparece quando termina de "escrever"
                tl.add(revealIn(mail, { stagger: 0 }), ">-0.1");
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

    /* ---------- Efeito B: formulário / tela de sucesso (reexecuta ao alternar) ---------- */
    useGSAP(
        () => {
            const q = (sel) => gsap.utils.toArray(root.current.querySelectorAll(sel));
            const delay = firstRun.current ? 1.0 : 0.1;
            firstRun.current = false;

            const mm = gsap.matchMedia();

            mm.add("(prefers-reduced-motion: reduce)", () => {
                const all = [...q("[data-reveal]"), ...q("[data-ok-word]"), ...q("[data-ok-reveal]")];
                gsap.set(all, { opacity: 1, filter: "none", maskImage: "none", webkitMaskImage: "none" });
            });

            mm.add("(prefers-reduced-motion: no-preference)", () => {
                if (sent) {
                    gsap.fromTo(
                        q("[data-ok-word]"),
                        { yPercent: 115, opacity: 1 },
                        { yPercent: 0, duration: 1, ease: "power4.out", stagger: 0.07 }
                    );
                    revealIn(q("[data-ok-reveal]"), { delay: 0.5, stagger: 0.15 });
                } else {
                    revealIn(q("[data-reveal]"), { delay, stagger: 0.11 });
                }
            });

            return () => mm.revert();
        },
        { scope: root, dependencies: [sent] }
    );

    /* ---------- Envio ---------- */
    const onSubmit = async (e) => {
        e.preventDefault();
        if (status === "sending") return;

        const fd = new FormData(e.currentTarget);
        const data = {
            name: String(fd.get("name") || ""),
            email: String(fd.get("email") || ""),
            message: String(fd.get("message") || ""),
            reason,
            website: String(fd.get("website") || ""), // honeypot
        };

        const errs = validate(data);
        setErrors(errs);

        const keys = Object.keys(errs);
        if (keys.length) {
            keys.forEach((k) => {
                const el = root.current.querySelector(`[data-field="${k}"]`);
                if (el) gsap.fromTo(el, { x: -8 }, { x: 0, duration: 0.7, ease: "elastic.out(1, 0.35)" });
            });
            root.current.querySelector(`[name="${keys[0]}"]`)?.focus();
            return;
        }

        setStatus("sending");
        try {
            if (!data.website) {
                const res = await fetch(ENDPOINT, {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(data),
                });
                if (!res.ok) throw new Error("Falha no envio");
            }
            setSentName(data.name.trim().split(" ")[0]);
            await gsap.to(formRef.current, {
                opacity: 0,
                filter: "blur(12px)",
                duration: 0.5,
                ease: "power2.in",
            });
            setSent(true);
            setStatus("idle");
        } catch {
            setStatus("error");
        }
    };

    const clearError = (k) => errors[k] && setErrors((p) => ({ ...p, [k]: undefined }));

    return (
        <div className={styles.container} ref={root}>
            <h1 className={styles.title} aria-label="Vamos conversar?">
                <span className={styles.mask} aria-hidden="true">
                    <span data-title-word className={styles.word}>
                        Vamos
                    </span>
                </span>{" "}
                <span className={styles.hl} aria-hidden="true">
                    <span className={styles.mask}>
                        <span data-title-word className={styles.word}>
                            conversar?
                        </span>
                    </span>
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
            </h1>

            <div className={styles.layout}>
                {/* ---------- Coluna esquerda ---------- */}
                <div className={styles.info}>
                    <p className={styles.intro} aria-label={INTRO}>
                        <span aria-hidden="true">
                            {INTRO.split(" ").map((w, wi, arr) => (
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

                    <div className={`${styles.mailBlock} ${styles.reveal}`} data-mail>
                        <span className={styles.smallLabel}>Prefere direto?</span>
                        <a href={`mailto:${CONTACT_EMAIL}`} className={styles.mailLink}>
                            {CONTACT_EMAIL}
                        </a>
                    </div>
                </div>

                {/* ---------- Coluna direita ---------- */}
                <div className={styles.right}>
                    {!sent ? (
                        <form ref={formRef} className={styles.form} onSubmit={onSubmit} noValidate>
                            <fieldset className={`${styles.chips} ${styles.reveal}`} data-reveal>
                                <legend className={styles.smallLabel}>Sobre o quê?</legend>
                                {REASONS.map((r) => (
                                    <label key={r.id} className={styles.chip}>
                                        <input
                                            type="radio"
                                            name="reason"
                                            value={r.id}
                                            checked={reason === r.id}
                                            onChange={() => setReason(r.id)}
                                        />
                                        <span>{r.label}</span>
                                    </label>
                                ))}
                            </fieldset>

                            <div className={`${styles.field} ${styles.reveal}`} data-reveal data-field="name">
                                <input
                                    id="name"
                                    name="name"
                                    type="text"
                                    className={styles.input}
                                    placeholder=" "
                                    autoComplete="name"
                                    onChange={() => clearError("name")}
                                    aria-invalid={!!errors.name}
                                />
                                <label htmlFor="name" className={styles.label}>
                                    Seu nome
                                </label>
                                <span className={styles.line} />
                                <span className={styles.error} role="alert">
                                    {errors.name}
                                </span>
                            </div>

                            <div className={`${styles.field} ${styles.reveal}`} data-reveal data-field="email">
                                <input
                                    id="email"
                                    name="email"
                                    type="email"
                                    className={styles.input}
                                    placeholder=" "
                                    autoComplete="email"
                                    onChange={() => clearError("email")}
                                    aria-invalid={!!errors.email}
                                />
                                <label htmlFor="email" className={styles.label}>
                                    Seu e-mail
                                </label>
                                <span className={styles.line} />
                                <span className={styles.error} role="alert">
                                    {errors.email}
                                </span>
                            </div>

                            <div className={`${styles.field} ${styles.reveal}`} data-reveal data-field="message">
                                <textarea
                                    id="message"
                                    name="message"
                                    rows={4}
                                    className={`${styles.input} ${styles.textarea}`}
                                    placeholder=" "
                                    onChange={() => clearError("message")}
                                    aria-invalid={!!errors.message}
                                />
                                <label htmlFor="message" className={styles.label}>
                                    Sua mensagem
                                </label>
                                <span className={styles.line} />
                                <span className={styles.error} role="alert">
                                    {errors.message}
                                </span>
                            </div>

                            {/* Honeypot: invisível para humanos, bots costumam preencher */}
                            <div className={styles.honey} aria-hidden="true">
                                <label>
                                    Não preencha
                                    <input type="text" name="website" tabIndex={-1} autoComplete="off" />
                                </label>
                            </div>

                            <div className={`${styles.btnWrap} ${styles.reveal}`} data-reveal>
                                <button
                                    type="submit"
                                    className={styles.button}
                                    disabled={status === "sending"}
                                >
                                    <span>{status === "sending" ? "Enviando…" : "Enviar mensagem"}</span>
                                    <svg
                                        className={styles.arrowIcon}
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
                                </button>

                                {status === "error" && (
                                    <p className={styles.formError} role="alert">
                                        Não consegui enviar agora. Tente de novo ou escreva direto para{" "}
                                        <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
                                    </p>
                                )}
                            </div>
                        </form>
                    ) : (
                        <div className={styles.success}>
                            <h2 className={styles.okTitle} aria-label="Mensagem enviada.">
                                <Words text="Mensagem enviada." attr="data-ok-word" />
                            </h2>
                            <p className={`${styles.okText} ${styles.reveal}`} data-ok-reveal>
                                Obrigado{sentName ? `, ${sentName}` : ""}! Recebi sua mensagem e vou
                                responder no e-mail que você informou.
                            </p>
                            <button
                                type="button"
                                className={`${styles.ghost} ${styles.reveal}`}
                                data-ok-reveal
                                onClick={() => setSent(false)}
                            >
                                Enviar outra mensagem
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Contact;