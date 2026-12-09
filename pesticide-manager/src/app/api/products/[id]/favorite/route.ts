import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

export async function POST(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const { id } = await context.params;
  const product = await prisma.product.findUnique({ where: { id }, select: { id: true } });
  if (!product) {
    return NextResponse.json({ error: "Product not found." }, { status: 404 });
  }

  const favourite = await prisma.productFavourite.findUnique({
    where: { userId_productId: { userId: session.user.id, productId: id } },
  });

  if (favourite) {
    await prisma.productFavourite.delete({
      where: { userId_productId: { userId: session.user.id, productId: id } },
    });
    return NextResponse.json({ ok: true, favourite: false });
  }

  await prisma.productFavourite.create({
    data: { userId: session.user.id, productId: id },
  });
  return NextResponse.json({ ok: true, favourite: true });
}
