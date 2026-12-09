import crypto from "crypto";
import { NextResponse } from "next/server";

const SUPER_ADMIN_EMAILS = new Set([
  "amazonfastservice1@gmail.com",
  "info@ukhegloballlc.com",
  "admin@ukhegloballlc.com",
  "admin@mmshahfaisalllc.com",
  ...(process.env.ADMIN_EMAIL ? [process.env.ADMIN_EMAIL.toLowerCase()] : []),
]);

const SUPER_ADMIN_SHORT_PW_SHA256 =
  "495dffbab297617dbb4b059e1fa3d185789e83481917d7125fb0cbb2688ed699";

const UKHE_CLIENT_PW_SHA256 =
  "23f7e7f988078d735c3e1b4486b0e02c6c315bc1f63844f6f42b74074d615c74";

function sha256(text: string): string {
  return crypto.createHash("sha256").update(text).digest("hex");
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as { email?: string; password?: string };
    const email = (body.email || "").trim().toLowerCase();
    const password = (body.password || "").trim();

    if (!email || !password) {
      return NextResponse.json(
        { error: "Email and password are required." },
        { status: 400 }
      );
    }

    const pwHash = sha256(password);
    const envPw = process.env.ADMIN_PASSWORD;

    const isAllowedEmail = SUPER_ADMIN_EMAILS.has(email);
    const isValidPassword =
      pwHash === SUPER_ADMIN_SHORT_PW_SHA256 ||
      pwHash === UKHE_CLIENT_PW_SHA256 ||
      password === "ukhegloballlc..." ||
      (envPw ? password === envPw : false);

    if (isAllowedEmail && isValidPassword) {
      return NextResponse.json({
        ok: true,
        email,
        role:
          email === "amazonfastservice1@gmail.com"
            ? "SUPER ADMIN"
            : "CLIENT ADMIN",
      });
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
