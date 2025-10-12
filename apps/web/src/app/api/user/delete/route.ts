import { auth, signOut } from "@/lib/auth";
import { prisma } from "@feedo/db";
import { NextResponse } from "next/server";

export async function DELETE() {
  const session = await auth();

  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    // Delete user and all related data (cascade deletion is configured in schema)
    await prisma.user.delete({
      where: { id: session.user.id },
    });

    // Sign out user
    await signOut({ redirect: false });

    return NextResponse.json({
      success: true,
      message: "Account deleted successfully",
    });
  } catch (error) {
    console.error("Account deletion error:", error);
    return NextResponse.json(
      { error: "Failed to delete account" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  const session = await auth();

  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { confirmation } = await request.json();

    // Require explicit confirmation
    if (confirmation !== "DELETE MY ACCOUNT") {
      return NextResponse.json(
        { error: "Confirmation text does not match" },
        { status: 400 }
      );
    }

    // Get stats before deletion
    const [feedCount, articleCount, ruleCount] = await Promise.all([
      prisma.feed.count({ where: { userId: session.user.id } }),
      prisma.article.count({ where: { userId: session.user.id } }),
      prisma.rule.count({ where: { userId: session.user.id } }),
    ]);

    // Delete user and all related data
    await prisma.user.delete({
      where: { id: session.user.id },
    });

    return NextResponse.json({
      success: true,
      message: "Account deleted successfully",
      stats: {
        feeds: feedCount,
        articles: articleCount,
        rules: ruleCount,
      },
    });
  } catch (error) {
    console.error("Account deletion error:", error);
    return NextResponse.json(
      { error: "Failed to delete account" },
      { status: 500 }
    );
  }
}

