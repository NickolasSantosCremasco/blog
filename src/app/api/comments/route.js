import { getAuthSession } from "../../utils/auth";
import prisma from "../../utils/connect";
import { NextResponse } from "next/server";

const MAX_COMMENT_LENGTH = 1000;

// GET ALL COMMENTS OF A POST
export const GET = async (req) => {
  const { searchParams } = new URL(req.url);
  const postSlug = searchParams.get("postSlug")?.trim();

  try {
    const comments = await prisma.comment.findMany({
      where: {
        ...(postSlug && { postSlug }),
      },
      orderBy: { createdAt: "desc" },
      include: {
        user: {
          select: {
            name: true,
            image: true,
          },
        },
      },
    });

    return NextResponse.json(comments, { status: 200 });
  } catch (err) {
    console.error("Erro ao buscar comentários:", err);
    return NextResponse.json(
      { message: "Something went wrong!" },
      { status: 500 }
    );
  }
};

// CREATE A COMMENT
export const POST = async (req) => {
  const session = await getAuthSession();

  if (!session?.user?.email) {
    return NextResponse.json(
      { message: "Não autenticado" },
      { status: 401 }
    );
  }

  try {
    const body = await req.json();
    const desc = typeof body?.desc === "string" ? body.desc.trim() : "";
    const postSlug =
      typeof body?.postSlug === "string" ? body.postSlug.trim() : "";

    if (!desc || !postSlug) {
      return NextResponse.json(
        { message: "Comentário e postSlug são obrigatórios." },
        { status: 400 }
      );
    }

    if (desc.length > MAX_COMMENT_LENGTH) {
      return NextResponse.json(
        {
          message: `O comentário deve ter no máximo ${MAX_COMMENT_LENGTH} caracteres.`,
        },
        { status: 400 }
      );
    }

    const comment = await prisma.comment.create({
      data: {
        desc,
        postSlug,
        userEmail: session.user.email,
      },
    });

    return NextResponse.json(comment, { status: 201 });
  } catch (err) {
    console.error("Erro ao criar comentário:", err);
    return NextResponse.json(
      { message: "Something went wrong!" },
      { status: 500 }
    );
  }
};