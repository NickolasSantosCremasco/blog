"use client";

import Link from "next/link";
import styles from "./comments.module.css";
import Image from "next/image";
import useSWR from "swr";
import { useSession } from "next-auth/react";
import { useState } from "react";

const MAX_COMMENT_LENGTH = 1000;

const fetcher = async (url) => {
  const res = await fetch(url);
  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.message || "Erro ao carregar comentários.");
  }
  return data;
};

const Comments = ({ postSlug }) => {
  const { status } = useSession();

  const { data, mutate, isLoading, error } = useSWR(
    postSlug ? `/api/comments?postSlug=${encodeURIComponent(postSlug)}` : null,
    fetcher
  );

  const [desc, setDesc] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");

  const handleSubmit = async () => {
    const trimmed = desc.trim();
    if (!trimmed || isSubmitting) return;

    if (trimmed.length > MAX_COMMENT_LENGTH) {
      setSubmitError(
        `O comentário deve ter no máximo ${MAX_COMMENT_LENGTH} caracteres.`
      );
      return;
    }

    setIsSubmitting(true);
    setSubmitError("");

    try {
      const res = await fetch("/api/comments", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ desc: trimmed, postSlug }),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.message || "Não foi possível enviar o comentário.");
      }

      setDesc("");
      mutate();
    } catch (err) {
      setSubmitError(err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className={styles.container}>
      <h2 className={styles.title}>Comentários</h2>

      {status === "authenticated" ? (
        <div className={styles.write}>
          <textarea
            placeholder="Escreva um comentário..."
            className={styles.input}
            value={desc}
            maxLength={MAX_COMMENT_LENGTH}
            onChange={(e) => setDesc(e.target.value)}
            disabled={isSubmitting}
          />
          <button
            className={styles.button}
            onClick={handleSubmit}
            disabled={isSubmitting || !desc.trim()}
          >
            {isSubmitting ? "Enviando..." : "Enviar"}
          </button>
          {submitError && <p role="alert">{submitError}</p>}
        </div>
      ) : (
        <Link href="/login">Faça login para comentar</Link>
      )}

      <div className={styles.comments}>
        {isLoading ? (
          "Carregando..."
        ) : error ? (
          "Erro ao carregar comentários."
        ) : (
          data?.map((item) => (
            <div className={styles.comment} key={item.id}>
              <div className={styles.user}>
                {item?.user?.image && (
                  <Image
                    src={item.user.image}
                    alt={item?.user?.name || "Avatar do usuário"}
                    width={50}
                    height={50}
                    className={styles.image}
                  />
                )}
                <div className={styles.userInfo}>
                  <span className={styles.username}>
                    {item?.user?.name || "Usuário"}
                  </span>
                  <span className={styles.date}>
                    {item?.createdAt
                      ? new Date(item.createdAt).toLocaleDateString("pt-BR")
                      : ""}
                  </span>
                </div>
              </div>
              <p className={styles.desc}>{item.desc}</p>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default Comments;