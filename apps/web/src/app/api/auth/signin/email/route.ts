import { signIn } from "@/lib/auth";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { email, callbackUrl = "/home" } = body;

    if (!email) {
      return NextResponse.json(
        { error: "Email is required" },
        { status: 400 }
      );
    }

    // Trigger the sign-in process with NextAuth
    await signIn("nodemailer", {
      email,
      callbackUrl,
      redirect: false,
    });

    return NextResponse.json(
      { message: "Sign in email sent successfully" },
      { status: 200 }
    );
  } catch (error) {
    console.error("Sign in error:", error);
    return NextResponse.json(
      { error: "Failed to send sign in email" },
      { status: 500 }
    );
  }
}


