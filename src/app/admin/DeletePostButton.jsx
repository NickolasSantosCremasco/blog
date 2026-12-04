"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import styles from "./admin.module.css";

export default function DeletePostButton({ slug, title }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const handleDelete = async () => {
    const confirmed = window.confirm(
      `Tem certeza que deseja excluir o artigo "${title}"? Os comentários vinculados também serão apagados.`
    );
    if (!confirmed) return;

    setLoading(true);
    try {
      const res = await fetch(`/api/posts/${slug}`, {
        method: "DELETE",
      });

      if (res.ok) {
        router.refresh();
      } else {
        const data = await res.json();
        alert(data.message || "Erro ao excluir o artigo.");
      }
    } catch (err) {
      console.error(err);
      alert("Erro de conexão ao tentar excluir.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleDelete}
      disabled={loading}
      className={styles.deleteBtn}
    >
      {loading ? "..." : "Excluir"}
    </button>
  );
}