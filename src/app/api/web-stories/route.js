import { getAuthSession } from "../../utils/auth";
import prisma from "../../utils/connect";
import { NextResponse } from "next/server";

export const GET = async () => {
  try {
    const stories = await prisma.webStory.findMany({
      orderBy: { createdAt: "desc" },
    });
    return new NextResponse(JSON.stringify(stories), { status: 200 });
  } catch (err) {
    console.error(err);
    return new NextResponse(
      JSON.stringify({ message: "Erro ao listar Web Stories." }),
      { status: 500 }
    );
  }
};

export const POST = async (req) => {
  const session = await getAuthSession();

  if (!session || session.user?.role !== "ADMIN") {
    return new NextResponse(
      JSON.stringify({ message: "Acesso negado: apenas administradores." }),
      { status: 403 }
    );
  }

  try {
    const { title, slug, posterImg, slides, postSlug } = await req.json();

    if (!title?.trim() || !slug?.trim() || !posterImg || !Array.isArray(slides) || slides.length < 4) {
      return new NextResponse(
        JSON.stringify({
          message: "Preencha título, capa vertical e pelo menos 4 slides (exigência do Google Discover).",
        }),
        { status: 400 }
      );
    }

    const story = await prisma.webStory.create({
      data: {
        title: title.trim(),
        slug: slug.trim(),
        posterImg,
        slides,
        postSlug: postSlug || null,
      },
    });

    return new NextResponse(JSON.stringify(story), { status: 201 });
  } catch (err) {
    console.error(err);
    return new NextResponse(
      JSON.stringify({ message: "Erro ao criar Web Story (verifique se o slug já existe)." }),
      { status: 500 }
    );
  }
};