import { Client } from "@notionhq/client";
import type { ShopProduct, ProductImage } from "@/lib/types/commerce";

class NotionProductClient {
  private client: Client;
  private databaseId: string;

  constructor(token: string, databaseId: string) {
    this.client = new Client({ auth: token });
    this.databaseId = databaseId;
  }

  async queryProducts(
    category: string | null,
    featuredOnly: boolean
  ): Promise<ShopProduct[]> {
    const filter: Record<string, unknown>[] = [];

    if (category) {
      filter.push({
        property: "Category Label",
        select: { equals: category },
      });
    }

    if (featuredOnly) {
      filter.push({
        property: "Featured (Homepage)",
        checkbox: { equals: true },
      });
    }

    const response = await this.client.databases.query({
      database_id: this.databaseId,
      filter:
        filter.length > 0
          ? { and: filter as never[] }
          : undefined,
      sorts: [{ property: "Created On", direction: "descending" }],
    });

    const products = response.results.map(transformNotionPage);
    return products.filter(
      (product) => product.category !== "Uncategorized"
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

function formatPriceString(price: number): string {
  return `R${price}.00`;
}

function transformNotionPage(page: Record<string, unknown>): ShopProduct {
  const properties = page["properties"] as Record<
    string,
    Record<string, unknown>
  >;
  const price = extractNumber(properties["Price"]);
  const availability = extractSelect(properties["Availability"]);
  const name = extractTitle(properties["Name"]);
  const images = extractFiles(properties["Image"]).map((img) => ({
    url: img.url,
    name: img.name ?? img.alt,
  }));

  return {
    id: page["id"] as string,
    slug: page["id"] as string,
    name,
    price: formatPriceString(price),
    priceInCents: price * 100,
    images,
    description: extractRichText(properties["Description"]),
    category: extractSelect(properties["Category Label"]),
    availability:
      availability === "In Stock" ? "In Stock" : "Out of Stock",
    stockCount: availability === "In Stock" ? 1 : 0,
    lowStockThreshold: 3,
    leadTimeHours: 0,
    isFeatured: extractCheckbox(properties["Featured (Homepage)"]),
    occasionTags: extractMultiSelect(properties["Occasion"]),
    createdOn: extractDate(properties["Created On"]),
  };
}

export { NotionProductClient, transformNotionPage };
