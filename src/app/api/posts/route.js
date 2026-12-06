import { getAuthSession } from "../../utils/auth";
import prisma from "../../utils/connect";
import { NextResponse } from "next/server";

// PEGAR TODOS OS POSTS (COM PAGINAÇÃO, FILTRO DE CATEGORIA, TAG E MODO ADMIN)
export const GET = async (req) => {
  const { searchParams } = new URL(req.url);

  const page = parseInt(searchParams.get("page")) || 1;
  const cat = searchParams.get("cat");
  const tag = searchParams.get("tag")?.trim().toLowerCase();
  const all = searchParams.get("all") === "true";

  // Permite listar todos os posts sem paginação apenas se o solicitante for ADMIN
  if (all) {
    const session = await getAuthSession();
    if (!session || session.user?.role !== "ADMIN") {
      return new NextResponse(
        JSON.stringify({ message: "Acesso negado: apenas administradores." }),
        { status: 403 }
      );
    }

    try {
      const posts = await prisma.post.findMany({
        orderBy: { createdAt: "desc" },
      });
      return new NextResponse(JSON.stringify({ posts, count: posts.length }), {
        status: 200,
      });
    } catch (err) {
      console.error(err);
      return new NextResponse(
        JSON.stringify({ message: "Erro ao buscar posts no modo admin." }),
        { status: 500 }
      );
    }
  }

  const POST_PER_PAGE = 2;

  const query = {
    take: POST_PER_PAGE,
    skip: POST_PER_PAGE * (page - 1),
    orderBy: { createdAt: "desc" },
    where: {
      ...(cat && { catSlug: cat }),
      ...(tag && { tags: { has: tag } }),
    },
  };

  try {
    const [posts, count] = await prisma.$transaction([
      prisma.post.findMany(query),
      prisma.post.count({ where: query.where }),
    ]);

    return new NextResponse(JSON.stringify({ posts, count }), { status: 200 });
  } catch (err) {
    console.error(err);
    return new NextResponse(
      JSON.stringify({ message: "Something went wrong!" }),
      { status: 500 }
    );
  }
};

// CRIAR UM NOVO POST (APENAS ADMIN)
export const POST = async (req) => {
  const session = await getAuthSession();

  if (!session) {
    return new NextResponse(
      JSON.stringify({ message: "Não autenticado!" }),
      { status: 401 }
    );
  }

  if (session.user?.role !== "ADMIN") {
    return new NextResponse(
      JSON.stringify({ message: "Acesso negado: apenas administradores podem publicar." }),
      { status: 403 }
    );
  }

  try {
    const body = await req.json();
    const { title, desc, img, slug, catSlug, tags } = body;

    if (!title?.trim() || !desc?.trim() || !slug?.trim()) {
      return new NextResponse(
        JSON.stringify({ message: "Título, conteúdo e slug são obrigatórios." }),
        { status: 400 }
      );
    }

    const cleanTags = Array.isArray(tags)
      ? [
          ...new Set(
            tags
              .map((t) => String(t).trim().toLowerCase().replace(/^#+/, ""))
              .filter(Boolean)
          ),
        ]
      : [];

    const post = await prisma.post.create({
      data: {
        title: title.trim(),
        desc,
        img: img || "",
        slug: slug.trim(),
        catSlug: catSlug || "tecnologia",
        tags: cleanTags,
        userEmail: session.user.email,
      },
    });

    return new NextResponse(JSON.stringify(post), { status: 200 });
  } catch (err) {
    console.error(err);
    if (err.code === "P2002") {
      return new NextResponse(
        JSON.stringify({ message: "Já existe um artigo com esse título/slug." }),
        { status: 409 }
      );
    }
    return new NextResponse(
      JSON.stringify({ message: "Erro interno ao criar o post." }),
      { status: 500 }
    );
  }
};