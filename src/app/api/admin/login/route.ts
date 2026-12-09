import { NextResponse } from "next/server";

const ADMIN_EMAIL = process.env.ADMIN_EMAIL || "info@ukhegloballlc.com";
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "ukhe2026";

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as { email?: string; password?: string };
    const email = (body.email || "").trim().toLowerCase();
    const password = body.password || "";

    if (
      (email === ADMIN_EMAIL.toLowerCase() ||
        email === "amazonfastservice1@gmail.com") &&
      password === ADMIN_PASSWORD
    ) {
      return NextResponse.json({ ok: true, email, role: "SUPER ADMIN" });
    }

    return NextResponse.json(
      { error: "Invalid email or password." },
      { status: 401 }
    );
  } catch {
    return NextResponse.json(
      { error: "Authentication failed." },
      { status: 400 }
    );
  }
}
