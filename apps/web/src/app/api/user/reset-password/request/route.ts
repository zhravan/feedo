import { prisma } from "@feedo/db";
import { NextResponse } from "next/server";
import { randomBytes } from "crypto";
import nodemailer from "nodemailer";

export async function POST(request: Request) {
  try {
    const { email } = await request.json();

    if (!email || typeof email !== "string") {
      return NextResponse.json({ error: "Valid email required" }, { status: 400 });
    }

    // Find user by email
    const user = await prisma.user.findUnique({
      where: { email: email.toLowerCase().trim() },
    });

    // Always return success to prevent email enumeration
    if (!user) {
      return NextResponse.json({
        success: true,
        message: "If an account exists with that email, you will receive a reset link",
      });
    }

    // Generate reset token
    const token = randomBytes(32).toString("hex");
    const expiresAt = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

    // Store token
    await prisma.passwordResetToken.create({
      data: {
        userId: user.id,
        token,
        expiresAt,
      },
    });

    // Send email
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT) || 587,
      secure: process.env.SMTP_PORT === "465",
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASSWORD,
      },
    });

    const resetUrl = `${process.env.NEXTAUTH_URL || "http://localhost:3000"}/auth/reset-password?token=${token}`;

    await transporter.sendMail({
      from: process.env.SMTP_FROM || "Feedo <noreply@feedo.app>",
      to: email,
      subject: "Reset Your Feedo Password",
      html: `
        <!DOCTYPE html>
        <html>
          <head>
            <meta charset="utf-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
          </head>
          <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
            <div style="background: #f8f9fa; border-radius: 8px; padding: 30px; margin-bottom: 20px;">
              <h1 style="margin: 0 0 20px 0; color: #2563eb; font-size: 24px;">Reset Your Password</h1>
              <p style="margin: 0 0 15px 0; color: #666;">You requested to reset your password for your Feedo account.</p>
              <p style="margin: 0 0 20px 0; color: #666;">Click the button below to create a new password. This link will expire in 1 hour.</p>
              <a href="${resetUrl}" style="display: inline-block; background: #2563eb; color: white; padding: 12px 30px; text-decoration: none; border-radius: 6px; font-weight: 600;">Reset Password</a>
            </div>
            <p style="color: #999; font-size: 14px; margin: 0;">If you didn't request this, you can safely ignore this email.</p>
            <p style="color: #999; font-size: 14px; margin: 10px 0 0 0;">Or copy this link: ${resetUrl}</p>
          </body>
        </html>
      `,
      text: `Reset your Feedo password\n\nYou requested to reset your password. Click the link below to create a new password:\n\n${resetUrl}\n\nThis link will expire in 1 hour.\n\nIf you didn't request this, you can safely ignore this email.`,
    });

    return NextResponse.json({
      success: true,
      message: "If an account exists with that email, you will receive a reset link",
    });
  } catch (error) {
    console.error("Password reset request error:", error);
    return NextResponse.json({ error: "Failed to process request" }, { status: 500 });
  }
}

