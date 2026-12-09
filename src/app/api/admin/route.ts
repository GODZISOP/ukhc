import { NextResponse } from "next/server";
import {
  readStore,
  writeStore,
  type ManagedWebsite,
  type SiteContentConfig,
  type SiteSettings,
} from "@/lib/store";
import type { CatalogProduct } from "@/data/products";

export async function GET() {
  const store = await readStore();
  return NextResponse.json(store);
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      name?: string;
      email?: string;
      topic?: string;
      message?: string;
    };

    if (!body.name?.trim() || !body.email?.trim()) {
      return NextResponse.json(
        { error: "Name and email are required." },
        { status: 400 }
      );
    }

    const store = await readStore();
    const newInquiry = {
      id: `inq-${Date.now()}`,
      name: body.name.trim(),
      email: body.email.trim(),
      topic: body.topic?.trim() || "Wholesale Inquiry",
      message: body.message?.trim() || "",
      status: "New" as const,
      createdAt: new Date().toISOString(),
    };

    store.inquiries.unshift(newInquiry);
    await writeStore(store);

    return NextResponse.json({ ok: true, inquiry: newInquiry }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Failed to save inquiry." },
      { status: 500 }
    );
  }
}

export async function PATCH(req: Request) {
  try {
    const body = (await req.json()) as {
      action:
        | "toggle_inquiry"
        | "update_product"
        | "add_product"
        | "update_content"
        | "update_settings"
        | "upsert_website"
        | "delete_website";
      inquiryId?: string;
      product?: CatalogProduct;
      content?: SiteContentConfig;
      settings?: Partial<SiteSettings>;
      website?: ManagedWebsite;
      slug?: string;
    };

    const store = await readStore();

    if (body.action === "toggle_inquiry" && body.inquiryId) {
      store.inquiries = store.inquiries.map((inq) =>
        inq.id === body.inquiryId
          ? { ...inq, status: inq.status === "New" ? "Reviewed" : "New" }
          : inq
      );
    } else if (body.action === "update_product" && body.product) {
      const updated = body.product;
      store.products = store.products.map((prod) =>
        prod.id === updated.id ? updated : prod
      );
    } else if (body.action === "add_product" && body.product) {
      store.products.push(body.product);
    } else if (body.action === "update_content" && body.content) {
      store.content = body.content;
    } else if (body.action === "update_settings" && body.settings) {
      store.settings = { ...store.settings, ...body.settings };
    } else if (body.action === "upsert_website" && body.website) {
      const incoming = {
        ...body.website,
        slug: body.website.slug
          .toLowerCase()
          .replace(/[^a-z0-9-]/g, "")
          .trim(),
        updatedAt: new Date().toISOString(),
      };
      const exists = store.websites.some((w) => w.slug === incoming.slug);
      if (exists) {
        store.websites = store.websites.map((w) =>
          w.slug === incoming.slug ? incoming : w
        );
      } else {
        store.websites.push(incoming);
      }
    } else if (body.action === "delete_website" && body.slug) {
      store.websites = store.websites.filter((w) => w.slug !== body.slug);
    }

    await writeStore(store);
    return NextResponse.json({ ok: true, store });
  } catch {
    return NextResponse.json(
      { error: "Failed to update admin store." },
      { status: 500 }
    );
  }
}
