"use client";

export const dynamic = "force-dynamic";

import Image from "next/image";
import styles from "../../../write/writePage.module.css";
import { useEffect, useState } from "react";
import nextDynamic from "next/dynamic";
import "react-quill/dist/quill.bubble.css";
import { useSession } from "next-auth/react";
import { useRouter, useParams } from "next/navigation";
import { useUploadThing } from "../../../utils/uploadthing";

const ReactQuill = nextDynamic(() => import("react-quill"), {
  ssr: false,
  loading: () => <p>Carregando editor...</p>,
});

export default function EditPostPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const { slug } = useParams();

  const [open, setOpen] = useState(false);
  const [value, setValue] = useState("");
  const [file, setFile] = useState(null);
  const [media, setMedia] = useState("");
  const [title, setTitle] = useState("");
  const [catSlug, setCatSlug] = useState("tecnologia");
  const [loadingPost, setLoadingPost] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  const { startUpload, isUploading } = useUploadThing("imageUploader", {
    onClientUploadComplete: (res) => {
      if (res && res[0]) {
        const uploadedUrl = res[0].ufsUrl || res[0].url;
        setMedia(uploadedUrl);
        alert("Nova imagem enviada com sucesso!");
      }
    },
    onUploadError: (error) => {
      console.error("Erro no upload:", error);
      alert(`Erro ao enviar imagem: ${error.message}`);
    },
  });

  useEffect(() => {
    if (file) {
      startUpload([file]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [file]);

  // Proteção de rota no cliente: expulsa se não estiver logado ou não for ADMIN
  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/");
    } else if (status === "authenticated" && session?.user?.role !== "ADMIN") {
      router.push("/");
    }
  }, [status, session, router]);

  // Carrega os dados atuais do artigo pelo slug
  useEffect(() => {
    if (!slug) return;

    const fetchPost = async () => {
      try {
        const res = await fetch(`/api/posts/${slug}`);
        if (res.ok) {
          const data = await res.json();
          setTitle(data.title || "");
          setValue(data.desc || "");
          setMedia(data.img || "");
          setCatSlug(data.catSlug || "tecnologia");
        } else {
          alert("Artigo não encontrado.");
          router.push("/admin");
        }
      } catch (err) {
        console.error("Erro ao carregar artigo:", err);
      } finally {
        setLoadingPost(false);
      }
    };

    fetchPost();
  }, [slug, router]);

  if (status === "loading" || loadingPost || session?.user?.role !== "ADMIN") {
    return <div className={styles.loading}>Carregando artigo...</div>;
  }

  const handleUpdate = async () => {
    if (!title.trim() || !value.trim()) {
      alert("Título e conteúdo são obrigatórios.");
      return;
    }

    setIsSaving(true);
    try {
      const res = await fetch(`/api/posts/${slug}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          desc: value,
          img: media,
          catSlug,
        }),
      });

      const data = await res.json();
      if (res.ok) {
        router.push(`/posts/${slug}`);
        router.refresh();
      } else {
        alert(data.message || "Erro ao salvar alterações.");
      }
    } catch (error) {
      console.error("Erro ao atualizar:", error);
      alert("Erro de conexão ao salvar.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className={styles.container}>
      <input
        type="text"
        value={title}
        placeholder="Título"
        className={styles.input}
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
          </div>
        )}
        <ReactQuill
          theme="bubble"
          value={value}
          onChange={setValue}
          className={styles.textArea}
          placeholder="Edite sua história..."
        />
      </div>
      <button
        className={styles.publish}
        onClick={handleUpdate}
        disabled={isUploading || isSaving}
      >
        {isUploading
          ? "Enviando imagem..."
          : isSaving
          ? "Salvando..."
          : "Salvar Alterações"}
      </button>
    </div>
  );
}