import { prisma } from "@feedo/db";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const { token } = await request.json();

    if (!token || typeof token !== "string") {
      return NextResponse.json({ error: "Valid token required" }, { status: 400 });
    }

    // Find token
    const resetToken = await prisma.passwordResetToken.findUnique({
      where: { token },
      include: { user: true },
    });

    if (!resetToken) {
      return NextResponse.json({ error: "Invalid or expired reset link" }, { status: 400 });
    }

    // Check if token is expired
    if (new Date() > resetToken.expiresAt) {
      return NextResponse.json({ error: "Reset link has expired" }, { status: 400 });
    }

    // Check if token was already used
    if (resetToken.used) {
      return NextResponse.json({ error: "Reset link has already been used" }, { status: 400 });
    }

    // Mark token as used
    await prisma.passwordResetToken.update({
      where: { id: resetToken.id },
      data: { used: true },
    });

    // Note: Since we're using magic links (passwordless auth),
    // we'll send a new magic link to sign in
    // In a password-based system, you'd update the password here

    return NextResponse.json({
      success: true,
      email: resetToken.user.email,
      message: "Password reset confirmed. You can now sign in with a magic link.",
    });
  } catch (error) {
    console.error("Password reset confirm error:", error);
    return NextResponse.json({ error: "Failed to confirm reset" }, { status: 500 });
  }
}

