import { Client } from "@notionhq/client";
import type { ShopProduct, ProductImage } from "@/lib/types/commerce";

class NotionProductClient {
  private client: Client;
  private databaseId: string;

  constructor(token: string, databaseId: string) {
    this.client = new Client({ auth: token });
    this.databaseId = databaseId;
  }

  async queryProducts(filters: {
    category: string | null;
    occasion: string | null;
    featuredOnly: boolean;
  }): Promise<ShopProduct[]> {
    const filter: Record<string, unknown>[] = [
      { property: "Active", checkbox: { equals: true } },
    ];
    const categoryLabel = notionCategoryLabel(filters.category);
    if (categoryLabel !== null) {
      filter.push({
        property: "Category Label",
        select: { equals: categoryLabel },
      });
    }
    if (filters.featuredOnly) {
      filter.push({
        property: "Featured (Homepage)",
        checkbox: { equals: true },
      });
    }

    const pages: Record<string, unknown>[] = [];
    let cursor: string | null = null;
    do {
      const response = await this.client.databases.query({
        database_id: this.databaseId,
        start_cursor: cursor ?? undefined,
        page_size: 100,
        filter: { and: filter as never[] },
        sorts: [{ property: "Created On", direction: "descending" }],
      });
      pages.push(...(response.results as Record<string, unknown>[]));
      cursor = response.has_more ? response.next_cursor : null;
    } while (cursor !== null);

    const products = pages
      .map(transformNotionPage)
      .filter((product) => product.name.length > 0 && product.category !== "Uncategorized");

    if (filters.occasion === null || filters.occasion.length === 0) {
      return products;
    }
    const occasion = filters.occasion.toLowerCase();
    return products.filter((product) =>
      product.occasionTags.some((tag) => tag.toLowerCase() === occasion)
    );
  }
}

function extractTitle(property: Record<string, unknown>): string {
  const titleArray = property?.["title"] as
    | Array<{ plain_text: string }>
    | undefined;
  if (!titleArray || titleArray.length === 0) return "";
  return titleArray[0].plain_text;
}

function extractRichText(property: Record<string, unknown>): string {
  const richTextArray = property?.["rich_text"] as
    | Array<{ plain_text: string }>
    | undefined;
  if (!richTextArray || richTextArray.length === 0) return "";
  return richTextArray.map((rt) => rt.plain_text).join("");
}

function extractNumber(property: Record<string, unknown>): number {
  const num = property?.["number"] as number | null | undefined;
  return num ?? 0;
}

function extractSelect(property: Record<string, unknown>): string {
  const select = property?.["select"] as { name: string } | null | undefined;
  return select?.name ?? "";
}

function extractMultiSelect(property: Record<string, unknown>): string[] {
  const multiSelect = property?.["multi_select"] as
    | Array<{ name: string }>
    | undefined;
  if (!multiSelect) return [];
  return multiSelect.map((item) => item.name);
}

function extractCheckbox(property: Record<string, unknown>): boolean {
  return (property?.["checkbox"] as boolean) ?? false;
}

function extractDate(property: Record<string, unknown>): string {
  const dateObj = property?.["date"] as { start: string } | null | undefined;
  return dateObj?.start ?? new Date().toISOString();
}

function extractFiles(property: Record<string, unknown>): ProductImage[] {
  const files = property?.["files"] as
    | Array<{
        name: string;
        type: string;
        file?: { url: string };
        external?: { url: string };
      }>
    | undefined;
  if (!files) return [];
  return files.map((file) => ({
    url: file.file?.url ?? file.external?.url ?? "",
    alt: file.name,
    name: file.name,
  }));
}

function notionCategoryLabel(category: string | null): string | null {
  if (category === null || category.length === 0) {
    return null;
  }
  const lower = category.toLowerCase();
  if (lower === "cakes" || lower === "cake") {
    return "Cakes";
  }
  if (lower === "cupcakes" || lower === "cupcake") {
    return "Cupcakes";
  }
  if (lower === "treats" || lower === "treat") {
    return "Treats";
  }
  return null;
}

function occasionSlug(name: string): string {
  return name.trim().toLowerCase().replace(/[\s-]+/g, "_");
}

function formatPriceString(price: number): string {
  return `R${price.toFixed(2)}`;
}

function transformNotionPage(page: Record<string, unknown>): ShopProduct {
  const properties = page["properties"] as Record<
    string,
    Record<string, unknown>
  >;
  const price = extractNumber(properties["Price"]);
  const availability = extractSelect(properties["Availability"]);
  const name = extractTitle(properties["Name"]);
  const images = extractFiles(properties["Image"])
    .filter((img) => img.url.length > 0)
    .map((img) => ({
      url: img.url,
      alt: img.name ?? img.alt,
      name: img.name ?? img.alt,
    }));
  const stockCountRaw = properties["Stock count"]?.["number"] as number | null | undefined;
  const stockCount = stockCountRaw ?? 99;
  const slug = extractRichText(properties["Slug"]);
  const inStock = availability !== "Out of Stock";

  return {
    id: page["id"] as string,
    slug: slug.length > 0 ? slug : (page["id"] as string),
    name,
    price: formatPriceString(price),
    priceInCents: Math.round(price * 100),
    images,
    description: extractRichText(properties["Description"]),
    category: extractSelect(properties["Category Label"]),
    availability: inStock ? "In Stock" : "Out of Stock",
    stockCount,
    lowStockThreshold: extractNumber(properties["Low stock threshold"]),
    leadTimeHours: extractNumber(properties["Lead time (hours)"]),
    isFeatured: extractCheckbox(properties["Featured (Homepage)"]),
    occasionTags: extractMultiSelect(properties["Occasion"]).map(occasionSlug),
    createdOn: extractDate(properties["Created On"]),
  };
}

export { NotionProductClient, transformNotionPage };
