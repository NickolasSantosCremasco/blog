import { getAuthSession } from "../utils/auth";
import { redirect } from "next/navigation";
import prisma from "../utils/connect";
import Link from "next/link";

export default async function AdminDashboard() {
  const session = await getAuthSession();

  if (!session || session.user.role !== "ADMIN") {
    redirect("/");
  }

  const [posts, totalComments, totalUsers] = await Promise.all([
    prisma.post.findMany({
      orderBy: { createdAt: "desc" },
      select: { id: true, title: true, slug: true, views: true, catSlug: true, createdAt: true },
    }),
    prisma.comment.count(),
    prisma.user.count(),
  ]);

  return (
    <main style={{ padding: "2rem 0" }}>
      <header style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <h1>Painel Administrativo</h1>
        <Link href="/write">+ Novo Artigo</Link>
      </header>

      <section style={{ display: "flex", gap: "1.5rem", margin: "2rem 0" }}>
        <div><strong>Artigos:</strong> {posts.length}</div>
        <div><strong>Comentários:</strong> {totalComments}</div>
        <div><strong>Usuários:</strong> {totalUsers}</div>
      </section>

      <table>
        <thead>
          <tr>
            <th>Título</th>
            <th>Categoria</th>
            <th>Views</th>
            <th>Ações</th>
          </tr>
        </thead>
        <tbody>
          {posts.map((post) => (
            <tr key={post.id}>
              <td>{post.title}</td>
              <td>{post.catSlug}</td>
              <td>{post.views}</td>
              <td>
                <Link href={`/posts/${post.slug}`}>Ver</Link>
                {/* Botões de Editar (/admin/edit/[slug]) e Excluir (DELETE /api/posts/[slug]) */}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </main>
  );
}