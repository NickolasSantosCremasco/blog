import React from "react";
import Link from "next/link";

export const metadata = {
  title: "Termos de Uso",
  description:
    "Termos e condições de uso do Nickolas Blog.",
};

export default function TermosDeUso() {
  return (
    <main style={{ maxWidth: "800px", margin: "40px auto", lineHeight: "1.8", padding: "0 16px" }}>
      <h1 style={{ fontSize: "32px", marginBottom: "16px" }}>Termos de Uso</h1>
      <p style={{ color: "gray", marginBottom: "32px" }}>
        Última atualização: {new Date().toLocaleDateString("pt-BR")}
      </p>

      <h2 style={{ fontSize: "22px", marginTop: "28px", marginBottom: "12px" }}>
        1. Aceitação dos termos
      </h2>
      <p>
        Ao acessar o <strong>Nickolas Blog</strong>, você concorda em cumprir estes termos de uso,
        todas as leis e regulamentos aplicáveis. Caso não concorde com algum destes termos, está
        proibido de usar ou acessar este site.
      </p>

      <h2 style={{ fontSize: "22px", marginTop: "28px", marginBottom: "12px" }}>
        2. Propriedade intelectual
      </h2>
      <p>
        Todo o conteúdo publicado neste blog — incluindo textos, artigos, códigos de exemplo e
        imagens originais — é de propriedade de Nickolas Cremasco, salvo quando indicado o crédito
        de terceiros. É permitida a citação parcial de trechos desde que haja atribuição clara e
        link para o artigo original. A reprodução integral sem autorização é proibida.
      </p>

      <h2 style={{ fontSize: "22px", marginTop: "28px", marginBottom: "12px" }}>
        3. Isenção de responsabilidade
      </h2>
      <p>
        Os conteúdos sobre tecnologia, programação, empreendedorismo, economia e finanças pessoais
        têm caráter exclusivamente informativo e educacional. Nenhuma publicação deste blog deve ser
        interpretada como recomendação financeira, jurídica ou de investimento.
      </p>

      <h2 style={{ fontSize: "22px", marginTop: "28px", marginBottom: "12px" }}>
        4. Modificações
      </h2>
      <p>
        O Nickolas Blog pode revisar estes termos de uso a qualquer momento, sem aviso prévio. Ao
        continuar usando o site, você concorda em ficar vinculado à versão atual destes termos.
      </p>

      <p style={{ marginTop: "32px" }}>
        Dúvidas? Fale conosco pela página de{" "}
        <Link href="/contact" style={{ textDecoration: "underline" }}>
          Contato
        </Link>
        .
      </p>
    </main>
  );
}