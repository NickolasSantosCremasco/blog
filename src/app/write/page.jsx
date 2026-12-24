"use client";

export const dynamic = "force-dynamic";

import Image from "next/image";
import styles from "./writePage.module.css";
import { useEffect, useState } from "react";
import nextDynamic from "next/dynamic";
import "react-quill/dist/quill.bubble.css";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useUploadThing } from "../utils/uploadthing";

const ReactQuill = nextDynamic(() => import("react-quill"), {
  ssr: false,
  loading: () => <p>Carregando editor...</p>,
});

const WritePage = () => {
  const { data: session, status } = useSession();
  const router = useRouter();

  const [open, setOpen] = useState(false);
  const [value, setValue] = useState("");
  const [file, setFile] = useState(null);
  const [media, setMedia] = useState("");
  const [title, setTitle] = useState("");
  const [catSlug, setCatSlug] = useState("tecnologia");
  const [tagsInput, setTagsInput] = useState("");
  const [isPublishing, setIsPublishing] = useState(false);

  // Hook do UploadThing conectado ao endpoint "imageUploader" do core.js
  const { startUpload, isUploading } = useUploadThing("imageUploader", {
    onClientUploadComplete: (res) => {
      if (res && res[0]) {
        const uploadedUrl = res[0].ufsUrl || res[0].url;
        setMedia(uploadedUrl);
        alert("Imagem enviada com sucesso!");
      }
    },
    onUploadError: (error) => {
      console.error("Erro no upload:", error);
      alert(`Erro ao enviar imagem: ${error.message}`);
    },
  });

  // Dispara o upload automaticamente assim que você escolhe um arquivo
  useEffect(() => {
    if (file) {
      startUpload([file]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [file]);

  // Redireciona para a home se não estiver logado OU se não for ADMIN
  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/");
    } else if (status === "authenticated" && session?.user?.role !== "ADMIN") {
      router.push("/");
    }
  }, [status, session, router]);

  // Bloqueia a renderização do editor enquanto valida ou se não tiver permissão
  if (status === "loading" || session?.user?.role !== "ADMIN") {
    return <div className={styles.loading}>Verificando permissões...</div>;
  }

  const slugify = (str) =>
    str
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .trim()
      .replace(/[^\w\s-]/g, "")
      .replace(/[\s_-]+/g, "-")
      .replace(/^-+|-+$/g, "");

  // Converte "Next.js, #Arquitetura, Prisma" -> ["nextjs", "arquitetura", "prisma"]
  const parseTags = (raw) => [
    ...new Set(
      raw
        .split(",")
        .map((tag) =>
          tag
            .trim()
            .replace(/^#+/, "")
            .toLowerCase()
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .replace(/[^\w-]/g, "")
        )
        .filter(Boolean)
    ),
  ];

  const extractYouTubeId = (url = "") => {
    const match = url.match(
      /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/
    );
    return match ? match[1] : null;
  };

  const handleAddVideo = () => {
    const url = window.prompt("Cole o link do vídeo do YouTube:");
    if (!url) return;

    const videoId = extractYouTubeId(url.trim());
    if (!videoId) {
      alert(
        "Link inválido. Cole uma URL válida do YouTube (ex: https://youtu.be/... ou https://www.youtube.com/watch?v=...)."
      );
      return;
    }

    const embedHtml = `<iframe class="ql-video" frameborder="0" allowfullscreen="true" src="https://www.youtube.com/embed/${videoId}"></iframe><p><br></p>`;

    setValue((prev) => `${prev}${embedHtml}`);
    setOpen(false);
  };

  const previewTags = parseTags(tagsInput);

  const handleSubmit = async () => {
    if (!title.trim() || !value.trim()) {
      alert("Preencha o título e o conteúdo antes de publicar.");
      return;
    }

    setIsPublishing(true);

    try {
      const res = await fetch("/api/posts", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title,
          desc: value,
          img: media,
          slug: slugify(title),
          catSlug: catSlug || "tecnologia",
          tags: previewTags,
        }),
      });

      const data = await res.json();

      if (res.ok) {
        router.push(`/posts/${data.slug}`);
      } else {
        alert(data.message || "Erro ao publicar o artigo.");
      }
    } catch (error) {
      console.error("Erro na requisição:", error);
      alert("Erro de conexão ao tentar publicar.");
    } finally {
      setIsPublishing(false);
    }
  };

  return (
    <div className={styles.container}>
      <input
        type="text"
        placeholder="Título"
        className={styles.input}
        value={title}
        onChange={(e) => setTitle(e.target.value)}
      />

      <select
        className={styles.select}
        value={catSlug}
        onChange={(e) => setCatSlug(e.target.value)}
      >
        <option value="tecnologia">Tecnologia</option>
        <option value="codigo">Código</option>
        <option value="empreendedorismo">Empreendedorismo</option>
        <option value="cultura">Cultura</option>
        <option value="ia">Inteligência Artificial</option>
        <option value="financas">Finanças</option>
      </select>

      <div className={styles.tagsWrapper}>
        <input
          type="text"
          placeholder="Tags / palavras-chave separadas por vírgula (ex: nextjs, prisma, arquitetura)"
          className={styles.tagsInput}
          value={tagsInput}
          onChange={(e) => setTagsInput(e.target.value)}
        />
        {previewTags.length > 0 && (
          <div className={styles.tagsPreview}>
            {previewTags.map((tag) => (
              <span key={tag} className={styles.tagBadge}>
                #{tag}
              </span>
            ))}
          </div>
        )}
      </div>

      <div className={styles.editor}>
        <button
          className={styles.button}
          type="button"
          onClick={() => setOpen(!open)}
        >
          <Image src="/plus.png" alt="" width={16} height={16} />
        </button>
        {open && (
          <div className={styles.add}>
            <input
              type="file"
              id="image"
              accept="image/*"
              onChange={(e) => setFile(e.target.files[0])}
              style={{ display: "none" }}
            />

            <button className={styles.addButton} type="button">
              <label htmlFor="image" style={{ cursor: "pointer" }}>
                <Image src="/image.png" alt="" width={16} height={16} />
              </label>
            </button>

            <button className={styles.addButton} type="button">
              <Image src="/external.png" alt="" width={16} height={16} />
            </button>

            <button
              className={styles.addButton}
              type="button"
              onClick={handleAddVideo}
              title="Inserir vídeo do YouTube"
            >
              <Image
                src="/video.png"
                alt="Inserir vídeo"
                width={16}
                height={16}
              />
            </button>
          </div>
        )}
        <ReactQuill
          theme="bubble"
          value={value}
          onChange={setValue}
          className={styles.textArea}
          placeholder="Conte sua história..."
        />
      </div>

      <button
        className={styles.publish}
        onClick={handleSubmit}
        disabled={isUploading || isPublishing}
      >
        {isUploading
          ? "Enviando imagem..."
          : isPublishing
          ? "Publicando..."
          : "Publicar"}
      </button>
    </div>
  );
};

export default WritePage;