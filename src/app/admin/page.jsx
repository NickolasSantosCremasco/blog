import { getAuthSession } from "../../utils/auth";
import { redirect } from "next/navigation";
import prisma from "../../utils/connect";
import Link from "next/link";
import styles from "./admin.module.css";
import DeletePostButton from "./DeletePostButton";

export const dynamic = "force-dynamic";

export default async function AdminDashboard() {
  const session = await getAuthSession();

  if (!session || session.user?.role !== "ADMIN") {
    redirect("/");
  }

  const [posts, totalComments, totalUsers] = await Promise.all([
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
    prisma.comment.count(),
    prisma.user.count(),
  ]);

  const totalViews = posts.reduce((acc, post) => acc + post.views, 0);

  return (
    <main className={styles.container}>
      <header className={styles.header}>
        <h1 className={styles.title}>Painel Administrativo</h1>
        <Link href="/write" className={styles.newBtn}>
          + Novo Artigo
        </Link>
      </header>

      <section className={styles.statsGrid}>
        <div className={styles.statCard}>
          <span className={styles.statLabel}>Total de Artigos</span>
          <span className={styles.statValue}>{posts.length}</span>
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

      <div className={styles.tableWrapper}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Título</th>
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
    </main>
  );
}