import { getAuthSession } from "../../utils/auth";
import prisma from "../../utils/connect";
import { NextResponse } from "next/server";

const normalizeSlug = (value) =>
  String(value || "")
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

export const GET = async () => {
  try {
    const stories = await prisma.webStory.findMany({
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json(stories, { status: 200 });
  } catch (err) {
    console.error("Erro ao listar Web Stories:", err);
    return NextResponse.json(
      { message: "Erro ao listar Web Stories." },
      { status: 500 }
    );
  }
};

export const POST = async (req) => {
  const session = await getAuthSession();

  if (!session) {
    return NextResponse.json(
      { message: "Não autenticado!" },
      { status: 401 }
    );
  }

  if (session.user?.role !== "ADMIN") {
    return NextResponse.json(
      { message: "Acesso negado: apenas administradores." },
      { status: 403 }
    );
  }

  try {
    const body = await req.json();
    const { title, slug, posterImg, slides, postSlug } = body;

    const cleanTitle = title?.trim();
    const cleanSlug = normalizeSlug(slug || cleanTitle);
    const cleanPosterImg = posterImg?.trim();
    const cleanPostSlug = postSlug ? normalizeSlug(postSlug) : null;

    if (
      !cleanTitle ||
      !cleanSlug ||
      !cleanPosterImg ||
      !Array.isArray(slides) ||
      slides.length < 4
    ) {
      return NextResponse.json(
        {
          message:
            "Preencha título, slug, capa vertical e pelo menos 4 slides (exigência do Google Discover).",
        },
        { status: 400 }
      );
    }

    const story = await prisma.webStory.create({
      data: {
        title: cleanTitle,
        slug: cleanSlug,
        posterImg: cleanPosterImg,
        slides,
        postSlug: cleanPostSlug,
      },
    });

    return NextResponse.json(story, { status: 201 });
  } catch (err) {
    console.error("Erro ao criar Web Story:", err);

    if (err.code === "P2002") {
      return NextResponse.json(
        { message: "Já existe um Web Story com esse slug." },
        { status: 409 }
      );
    }

    return NextResponse.json(
      { message: "Erro interno ao criar Web Story." },
      { status: 500 }
    );
  }
};