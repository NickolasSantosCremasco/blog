import { getAuthSession } from "../utils/auth";
import { redirect } from "next/navigation";
import prisma from "../utils/connect";
import Link from "next/link";
import styles from "./admin.module.css";
import DeletePostButton from "./DeletePostButton";

export const dynamic = "force-dynamic";

export default async function AdminDashboard() {
  const session = await getAuthSession();

  if (!session || session.user?.role !== "ADMIN") {
    redirect("/");
  }

  const [posts, stories, totalComments, totalUsers] = await Promise.all([
    prisma.post.findMany({
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        title: true,
        slug: true,
        views: true,
        catSlug: true,
        createdAt: true,
      },
    }),
    prisma.webStory.findMany({
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        title: true,
        slug: true,
        createdAt: true,
      },
    }),
    prisma.comment.count(),
    prisma.user.count(),
  ]);

  const totalViews = posts.reduce((acc, post) => acc + post.views, 0);

  return (
    <main className={styles.container}>
      <header className={styles.header}>
        <h1 className={styles.title}>Painel Administrativo</h1>
        <div style={{ display: "flex", gap: "12px", flexWrap: "wrap" }}>
          <Link
            href="/admin/web-stories/new"
            className={styles.editBtn}
            style={{ padding: "12px 24px", borderRadius: "20px", fontWeight: 600 }}
          >
            + Novo Web Story
          </Link>
          <Link href="/write" className={styles.newBtn}>
            + Novo Artigo
          </Link>
        </div>
      </header>

      <section className={styles.statsGrid}>
        <div className={styles.statCard}>
          <span className={styles.statLabel}>Artigos / Web Stories</span>
          <span className={styles.statValue}>
            {posts.length} / {stories.length}
          </span>
        </div>
        <div className={styles.statCard}>
          <span className={styles.statLabel}>Visualizações Totais</span>
          <span className={styles.statValue}>{totalViews}</span>
        </div>
        <div className={styles.statCard}>
          <span className={styles.statLabel}>Comentários / Usuários</span>
          <span className={styles.statValue}>
            {totalComments} / {totalUsers}
          </span>
        </div>
      </section>

      {/* Tabela de Artigos */}
      <div className={styles.tableWrapper}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Título do Artigo</th>
              <th>Categoria</th>
              <th>Views</th>
              <th>Data</th>
              <th>Ações</th>
            </tr>
          </thead>
          <tbody>
            {posts.length === 0 ? (
              <tr>
                <td colSpan={5}>Nenhum artigo publicado ainda.</td>
              </tr>
            ) : (
              posts.map((post) => (
                <tr key={post.id}>
                  <td>
                    <strong>{post.title}</strong>
                  </td>
                  <td>{post.catSlug}</td>
                  <td>{post.views}</td>
                  <td>
                    {new Date(post.createdAt).toLocaleDateString("pt-BR")}
                  </td>
                  <td>
                    <div className={styles.actions}>
                      <Link
                        href={`/posts/${post.slug}`}
                        className={styles.viewBtn}
                      >
                        Ver
                      </Link>
                      <Link
                        href={`/admin/edit/${post.slug}`}
                        className={styles.editBtn}
                      >
                        Editar
                      </Link>
                      <DeletePostButton slug={post.slug} title={post.title} />
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Tabela de Web Stories */}
      <div className={styles.tableWrapper}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Título do Web Story</th>
              <th>Slug</th>
              <th>Data</th>
              <th>Ações</th>
            </tr>
          </thead>
          <tbody>
            {stories.length === 0 ? (
              <tr>
                <td colSpan={4}>Nenhum Web Story publicado ainda.</td>
              </tr>
            ) : (
              stories.map((story) => (
                <tr key={story.id}>
                  <td>
                    <strong>{story.title}</strong>
                  </td>
                  <td>{story.slug}</td>
                  <td>
                    {new Date(story.createdAt).toLocaleDateString("pt-BR")}
                  </td>
                  <td>
                    <div className={styles.actions}>
                      <a
                        href={`/web-stories/${story.slug}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={styles.viewBtn}
                      >
                        Ver Story (AMP)
                      </a>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </main>
  );
}