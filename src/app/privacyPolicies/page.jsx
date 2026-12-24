import React from "react";
import Link from "next/link";

export const metadata = {
  title: "Política de Privacidade",
  description:
    "Saiba como o Nickolas Blog coleta, utiliza e protege os dados dos visitantes, incluindo cookies e anúncios do Google AdSense.",
};

export default function PoliticaDePrivacidade() {
  return (
    <main style={{ maxWidth: "800px", margin: "40px auto", lineHeight: "1.8", padding: "0 16px" }}>
      <h1 style={{ fontSize: "32px", marginBottom: "16px" }}>Política de Privacidade</h1>
      <p style={{ color: "gray", marginBottom: "32px" }}>
        Última atualização: {new Date().toLocaleDateString("pt-BR")}
      </p>

      <p>
        A sua privacidade é importante para nós. É política do <strong>Nickolas Blog</strong> respeitar
        a sua privacidade em relação a qualquer informação sua que possamos coletar no site{" "}
        <Link href="/">nickolascremascoblog.vercel.app</Link>.
      </p>

      <h2 style={{ fontSize: "22px", marginTop: "28px", marginBottom: "12px" }}>
        1. Coleta e uso de informações
      </h2>
      <p>
        Coletamos informações pessoais apenas quando você as fornece voluntariamente — por exemplo,
        ao enviar uma mensagem pelo formulário de contato (nome, e-mail e mensagem) ou ao comentar em
        um artigo. Esses dados são usados exclusivamente para responder ao seu contato ou exibir o
        comentário no site.
      </p>

      <h2 style={{ fontSize: "22px", marginTop: "28px", marginBottom: "12px" }}>
        2. Cookies e Anúncios (Google AdSense)
      </h2>
      <p>
        Este site utiliza o <strong>Google AdSense</strong> para veicular anúncios. Fornecedores de
        terceiros, incluindo o Google, usam cookies para veicular anúncios com base em visitas
        anteriores do usuário ao nosso site ou a outros sites na Internet.
      </p>
      <p>
        Com o uso de cookies de publicidade, o Google e os seus parceiros podem veicular anúncios
        para os usuários com base nas visitas feitas ao Nickolas Blog e/ou a outros sites. Você pode
        desativar a publicidade personalizada acessando as{" "}
        <a
          href="https://www.google.com/settings/ads"
          target="_blank"
          rel="noopener noreferrer"
          style={{ textDecoration: "underline" }}
        >
          Configurações de anúncios do Google
        </a>
        .
      </p>

      <h2 style={{ fontSize: "22px", marginTop: "28px", marginBottom: "12px" }}>
        3. Análise de tráfego (Analytics)
      </h2>
      <p>
        Utilizamos ferramentas de análise de tráfego, como o <strong>Google Analytics</strong> e o{" "}
        <strong>Vercel Analytics</strong>, para entender de forma agregada quais artigos são mais
        lidos e melhorar a experiência de navegação. Esses dados não são vendidos a terceiros.
      </p>

      <h2 style={{ fontSize: "22px", marginTop: "28px", marginBottom: "12px" }}>
        4. Links para sites externos
      </h2>
      <p>
        Nosso blog pode conter links para sites externos que não são operados por nós. Não temos
        controle sobre o conteúdo e as práticas desses sites e não podemos aceitar responsabilidade
        por suas respectivas políticas de privacidade.
      </p>

      <h2 style={{ fontSize: "22px", marginTop: "28px", marginBottom: "12px" }}>
        5. Contato
      </h2>
      <p>
        Se você tiver dúvidas sobre como lidamos com dados do usuário e informações pessoais, entre
        em contato pela nossa página de{" "}
        <Link href="/contact" style={{ textDecoration: "underline" }}>
          Contato
        </Link>{" "}
        ou diretamente pelo e-mail <strong>nck.tec.suporte@gmail.com</strong>.
      </p>
    </main>
  );
}