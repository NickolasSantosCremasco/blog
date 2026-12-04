import { getAuthSession } from "../../../utils/auth";
import prisma from "../../../utils/connect";
import { NextResponse } from "next/server";

// GET SINGLE POST (PÚBLICO - INCREMENTA VIEWS)
export const GET = async (req, { params }) => {
  const { slug } = params;

  try {
    const post = await prisma.post.update({
      where: { slug },
      data: { views: { increment: 1 } },
      include: { user: true },
    });

    return new NextResponse(JSON.stringify(post), { status: 200 });
  } catch (err) {
    console.error(err);
    return new NextResponse(
      JSON.stringify({ message: "Erro ao buscar o artigo." }),
      { status: 500 }
    );
  }
};

// EDITAR POST EXISTENTE (APENAS ADMIN)
export const PUT = async (req, { params }) => {
  const session = await getAuthSession();

  if (!session) {
    return new NextResponse(
      JSON.stringify({ message: "Não autenticado!" }),
      { status: 401 }
    );
  }

  if (session.user?.role !== "ADMIN") {
    return new NextResponse(
      JSON.stringify({ message: "Acesso negado: apenas administradores." }),
      { status: 403 }
    );
  }

  const { slug } = params;

  try {
    const body = await req.json();
    const { title, desc, img, catSlug } = body;

    if (!title?.trim() || !desc?.trim()) {
      return new NextResponse(
        JSON.stringify({ message: "Título e conteúdo são obrigatórios." }),
        { status: 400 }
      );
    }

    const updatedPost = await prisma.post.update({
      where: { slug },
      data: {
        title: title.trim(),
        desc,
        ...(img !== undefined && { img }),
        ...(catSlug && { catSlug }),
      },
    });

    return new NextResponse(JSON.stringify(updatedPost), { status: 200 });
  } catch (err) {
    console.error(err);
    return new NextResponse(
      JSON.stringify({ message: "Erro ao atualizar o artigo." }),
      { status: 500 }
    );
  }
};

// EXCLUIR POST (APENAS ADMIN)
export const DELETE = async (req, { params }) => {
  const session = await getAuthSession();

  if (!session) {
    return new NextResponse(
      JSON.stringify({ message: "Não autenticado!" }),
      { status: 401 }
    );
  }

  if (session.user?.role !== "ADMIN") {
    return new NextResponse(
      JSON.stringify({ message: "Acesso negado: apenas administradores." }),
      { status: 403 }
    );
  }

  const { slug } = params;

  try {
    // Apaga primeiro os comentários vinculados ao post para não deixar registros órfãos
    await prisma.comment.deleteMany({
      where: { postSlug: slug },
    });

    await prisma.post.delete({
      where: { slug },
    });

    return new NextResponse(
      JSON.stringify({ message: "Artigo excluído com sucesso!" }),
      { status: 200 }
    );
  } catch (err) {
    console.error(err);
    return new NextResponse(
      JSON.stringify({ message: "Erro ao excluir o artigo." }),
      { status: 500 }
    );
  }
};