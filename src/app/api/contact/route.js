import { NextResponse } from "next/server";
import { Resend } from "resend";

const REASON_LABELS = {
  projeto: "Projeto",
  parceria: "Parceria",
  duvida: "Dúvida",
  oi: "Só um oi",
};

const escapeHtml = (str) =>
  String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");

export async function POST(req) {
  try {
    const body = await req.json();
    const { name, email, message, reason, website } = body || {};

    // Honeypot: se o campo oculto veio preenchido, finge sucesso e descarta o spam
    if (website && String(website).trim() !== "") {
      return NextResponse.json({ ok: true }, { status: 200 });
    }

    const cleanName = String(name || "").trim();
    const cleanEmail = String(email || "").trim();
    const cleanMessage = String(message || "").trim();
    const reasonLabel = REASON_LABELS[reason] || "Contato";

    if (cleanName.length < 2) {
      return NextResponse.json({ error: "Nome inválido." }, { status: 400 });
    }
    if (!/^\S+@\S+\.\S+$/.test(cleanEmail)) {
      return NextResponse.json({ error: "E-mail inválido." }, { status: 400 });
    }
    if (cleanMessage.length < 10) {
      return NextResponse.json({ error: "Mensagem muito curta." }, { status: 400 });
    }

    const toEmail = process.env.CONTACT_TO_EMAIL;
    if (!process.env.RESEND_API_KEY || !toEmail) {
      return NextResponse.json(
        { error: "Servidor de e-mail não configurado." },
        { status: 500 }
      );
    }

    const resend = new Resend(process.env.RESEND_API_KEY);

    const { error } = await resend.emails.send({
      from: "Nickolas Blog <onboarding@resend.dev>",
      to: [toEmail],
      replyTo: cleanEmail,
      subject: `[Nickolas Blog • ${reasonLabel}] Nova mensagem de ${cleanName}`,
      html: `
        <div style="font-family: sans-serif; line-height: 1.6; color: #111; max-width: 600px;">
          <h2 style="margin-bottom: 8px;">Nova mensagem pelo formulário do blog</h2>
          <p style="margin: 4px 0;"><strong>Assunto:</strong> ${escapeHtml(reasonLabel)}</p>
          <p style="margin: 4px 0;"><strong>Nome:</strong> ${escapeHtml(cleanName)}</p>
          <p style="margin: 4px 0;"><strong>E-mail:</strong> ${escapeHtml(cleanEmail)}</p>
          <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 16px 0;" />
          <p style="white-space: pre-wrap;">${escapeHtml(cleanMessage)}</p>
        </div>
      `,
    });

    if (error) {
      console.error("Resend error:", error);
      return NextResponse.json({ error: "Falha ao enviar e-mail." }, { status: 502 });
    }

    return NextResponse.json({ ok: true }, { status: 200 });
  } catch (err) {
    console.error("Contact route error:", err);
    return NextResponse.json({ error: "Erro interno no servidor." }, { status: 500 });
  }
}