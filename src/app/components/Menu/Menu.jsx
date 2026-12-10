import React from "react";
import styles from "./menu.module.css";
import MenuReveal from "./MenuReveal";
import MenuCategories from "../menuCategories/MenuCategories";
import MenuPosts from "../menuPosts/MenuPosts";

/* Continua sendo Server Component. O MenuReveal (client) só cuida do GSAP;
   todo elemento com data-reveal aparece com blur conforme o scroll. */
const Menu = () => {
  return (
    <MenuReveal className={styles.container}>
      <h2 className={styles.subtitle} data-reveal>
        {"Só o mais importante"}
      </h2>
      <h1 className={styles.title} data-reveal>
        Mais Popular
      </h1>
      <MenuPosts withImage={false} />

      <h2 className={styles.subtitle} data-reveal>
        Descoberta Por Tópico
      </h2>
      <h1 className={styles.title} data-reveal>
        Categorias
      </h1>

      <MenuCategories />

      <h2 className={styles.subtitle} data-reveal>
        {"Melhores do Editor"}
      </h2>
      <h1 className={styles.title} data-reveal>
        Escolhas do Editor
      </h1>
      <MenuPosts withImage={true} />
    </MenuReveal>
  );
};

export default Menu;