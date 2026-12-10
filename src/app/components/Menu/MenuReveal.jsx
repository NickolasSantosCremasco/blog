"use client";

import React, { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const STAGGER = 0.12; // intervalo entre itens que entram juntos (de cima para baixo)

/*
  Envolve o Menu inteiro. Todo elemento com o atributo  data-reveal  dentro dele
  aparece com blur + varredura da esquerda para a direita conforme você rola,
  e volta a aparecer toda vez que reentra na tela.
  Os filhos (MenuPosts, MenuCategories) continuam sendo Server Components.
*/
const MenuReveal = ({ className, children }) => {
  const root = useRef(null);

  useGSAP(
    () => {
      const els = gsap.utils.toArray(root.current.querySelectorAll("[data-reveal]"));
      if (!els.length) return;

      const mm = gsap.matchMedia();

      // Sem animação para quem pediu "reduzir movimento"
      mm.add("(prefers-reduced-motion: reduce)", () => {
        gsap.set(els, { opacity: 1, filter: "none" });
      });

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const tweens = new Map();

        els.forEach((el) => {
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
          tweens.set(el, tween);

          // volta ao estado escondido só quando o item saiu TOTALMENTE da tela
          // (sem "pop" visível); assim, ao rolar de volta, ele reaparece
          const reset = () => tween.pause(0);
          ScrollTrigger.create({
            trigger: el,
            start: "top bottom",
            end: "bottom top",
            onLeave: reset,
            onLeaveBack: reset,
          });
        });

        // itens que entram na tela juntos aparecem em escadinha
        const play = (batch) => {
          let i = 0;
          batch.forEach((el) => {
            const tween = tweens.get(el);
            if (tween && tween.progress() === 0) {
              tween.delay(i * STAGGER).play();
              i += 1;
            }
          });
        };

        ScrollTrigger.batch(els, {
          start: "top 92%",
          end: "bottom top",
          onEnter: (batch) => play(batch), // rolando para baixo: de cima para baixo
          onEnterBack: (batch) => play([...batch].reverse()), // rolando para cima
        });
      });

      return () => mm.revert();
    },
    { scope: root }
  );

  return (
    <div className={className} ref={root}>
      {children}
    </div>
  );
};

export default MenuReveal;