"use client";

export const dynamic = "force-dynamic";

import { useEffect, useRef, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useUploadThing } from "../../../utils/uploadthing";
import styles from "./newStory.module.css";

const emptySlide = () => ({
  title: "",
  text: "",
  image: "",
  ctaText: "",
  ctaUrl: "",
});

export default function NewWebStoryPage() {
  const { data: session, status } = useSession();
  const router = useRouter();

  const [title, setTitle] = useState("");
  const [posterImg, setPosterImg] = useState("");
  const [postSlug, setPostSlug] = useState("");
  const [slides, setSlides] = useState([
    emptySlide(),
    emptySlide(),
    emptySlide(),
    emptySlide(),
  ]);
  const [uploadingTarget, setUploadingTarget] = useState(null);
  const uploadingTargetRef = useRef(null);
  const [isSaving, setIsSaving] = useState(false);

  const updateSlide = (index, field, value) => {
    setSlides((prev) =>
      prev.map((slide, i) => (i === index ? { ...slide, [field]: value } : slide))
    );
  };

  const { startUpload, isUploading } = useUploadThing("imageUploader", {
    onClientUploadComplete: (res) => {
      const target = uploadingTargetRef.current;
      if (res && res[0]) {
        const url = res[0].ufsUrl || res[0].url;
        if (target === "poster") {
          setPosterImg(url);
        } else if (typeof target === "number") {
          updateSlide(target, "image", url);
        }
      }
      uploadingTargetRef.current = null;
      setUploadingTarget(null);
    },
    onUploadError: (error) => {
      alert(`Erro no upload: ${error.message}`);
      uploadingTargetRef.current = null;
      setUploadingTarget(null);
    },
  });

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/");
    } else if (status === "authenticated" && session?.user?.role !== "ADMIN") {
      router.push("/");
    }
  }, [status, session, router]);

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

  const handleImagePick = (file, target) => {
    if (!file) return;
    uploadingTargetRef.current = target;
    setUploadingTarget(target);
    startUpload([file]);
  };

  const addSlide = () => {
    if (slides.length >= 20) return;
    setSlides((prev) => [...prev, emptySlide()]);
  };

  const removeSlide = (index) => {
    if (slides.length <= 4) {
      alert("O Google exige no mínimo 4 telas por Web Story.");
      return;
    }
    setSlides((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!title.trim() || !posterImg) {
      alert("Preencha o título e envie a imagem de capa vertical.");
      return;
    }

    const hasEmptySlideTitle = slides.some((s) => !s.title.trim());
    if (hasEmptySlideTitle) {
      alert("Todos os slides precisam ter pelo menos um título curto.");
      return;
    }

    setIsSaving(true);
    const generatedSlug = slugify(title);

    try {
      const res = await fetch("/api/web-stories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          slug: generatedSlug,
          posterImg,
          postSlug: postSlug.trim() || null,
          slides,
        }),
      });

      const data = await res.json();
      if (res.ok) {
        alert("Web Story publicado com sucesso!");
        window.open(`/web-stories/${data.slug}`, "_blank");
        router.push("/admin");
      } else {
        alert(data.message || "Erro ao publicar Web Story.");
      }
    } catch (err) {
      console.error(err);
      alert("Erro de conexão ao salvar.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <main className={styles.container}>
      <header className={styles.header}>
        <h1>Criar Novo Web Story (AMP)</h1>
        <p className={styles.subtitle}>
          Use imagens verticais (9:16 — ex: 720×1280px) e textos curtos de até 200 caracteres por tela.
        </p>
      </header>

      <form onSubmit={handleSubmit} className={styles.form}>
        <div className={styles.metaCard}>
          <label className={styles.label}>
            Título do Web Story *
            <input
              type="text"
              className={styles.input}
              placeholder="Ex: 5 Arquiteturas de Software que Todo Dev Precisa Conhecer"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </label>

          <label className={styles.label}>
            Slug do Artigo Relacionado (opcional)
            <input
              type="text"
              className={styles.input}
              placeholder="Ex: arquitetura-de-software-moderna"
              value={postSlug}
              onChange={(e) => setPostSlug(e.target.value)}
            />
          </label>

          <div className={styles.uploadBox}>
            <span>Imagem de Capa Vertical (720×1280px) *</span>
            <input
              type="file"
              accept="image/*"
              disabled={isUploading}
              onChange={(e) => handleImagePick(e.target.files[0], "poster")}
            />
            {uploadingTarget === "poster" && <small>Enviando capa...</small>}
            {posterImg && (
              <img src={posterImg} alt="Preview capa" className={styles.posterPreview} />
            )}
          </div>
        </div>

        <div className={styles.slidesSection}>
          <div className={styles.slidesHeader}>
            <h2>Telas do Story ({slides.length})</h2>
            <button type="button" onClick={addSlide} className={styles.addSlideBtn}>
              + Adicionar Tela
            </button>
          </div>

          <div className={styles.slidesGrid}>
            {slides.map((slide, idx) => (
              <div key={idx} className={styles.slideCard}>
                <div className={styles.slideTop}>
                  <strong>Tela #{idx + 1} {idx === 0 ? "(Capa)" : ""}</strong>
                  {slides.length > 4 && (
                    <button
                      type="button"
                      onClick={() => removeSlide(idx)}
                      className={styles.removeBtn}
                    >
                      Remover
                    </button>
                  )}
                </div>

                <input
                  type="text"
                  className={styles.input}
                  placeholder="Título curto da tela *"
                  maxLength={90}
                  value={slide.title}
                  onChange={(e) => updateSlide(idx, "title", e.target.value)}
                />

                <textarea
                  className={styles.textarea}
                  placeholder="Texto resumo (máx. 200 caracteres)"
                  maxLength={200}
                  rows={3}
                  value={slide.text}
                  onChange={(e) => updateSlide(idx, "text", e.target.value)}
                />

                <div className={styles.slideUpload}>
                  <small>Imagem de fundo (se vazio, usa a capa):</small>
                  <input
                    type="file"
                    accept="image/*"
                    disabled={isUploading}
                    onChange={(e) => handleImagePick(e.target.files[0], idx)}
                  />
                  {uploadingTarget === idx && <small>Enviando imagem...</small>}
                  {slide.image && (
                    <img src={slide.image} alt={`Slide ${idx + 1}`} className={styles.slideThumb} />
                  )}
                </div>

                <div className={styles.ctaRow}>
                  <input
                    type="text"
                    className={styles.input}
                    placeholder="Texto do botão (ex: Ler artigo completo)"
                    value={slide.ctaText}
                    onChange={(e) => updateSlide(idx, "ctaText", e.target.value)}
                  />
                  <input
                    type="url"
                    className={styles.input}
                    placeholder="URL de destino (https://...)"
                    value={slide.ctaUrl}
                    onChange={(e) => updateSlide(idx, "ctaUrl", e.target.value)}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <button
          type="submit"
          className={styles.submitBtn}
          disabled={isUploading || isSaving}
        >
          {isUploading
            ? "Aguardando envio de imagem..."
            : isSaving
            ? "Publicando Story..."
            : "Publicar Web Story AMP"}
        </button>
      </form>
    </main>
  );
}