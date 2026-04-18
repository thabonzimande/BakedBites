"use client";

import Image from "next/image";
import { useCart } from "@/lib/cart-context";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { ShopProduct } from "@/lib/types/notion";
import { truncateDescription } from "@/lib/truncate-description";

interface ProductGridProps {
  products: ShopProduct[];
}

export function ProductGrid({ products }: ProductGridProps): React.ReactNode {
  const { addItem } = useCart();

  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {products.map((product) => {
        const imageUrl =
          product.images.length > 0 ? product.images[0].url : null;
        const inStock = product.availability === "In Stock";

        return (
          <Card
            key={product.id}
            className="card-3d flex flex-col overflow-hidden border-border/80 bg-white/95"
          >
            <div className="relative aspect-square w-full bg-soft-buttercream">
              {imageUrl !== null && imageUrl.length > 0 ? (
                <Image
                  src={imageUrl}
                  alt={product.name}
                  fill
                  className="object-cover"
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                />
              ) : (
                <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
                  No image
                </div>
              )}
            </div>
            <CardHeader className="pb-2">
              <CardTitle className="font-serif text-lg text-deep-chocolate">
                {product.name}
              </CardTitle>
              <CardDescription className="line-clamp-2 text-xs">
                {truncateDescription(product.description, 120)}
              </CardDescription>
            </CardHeader>
            <CardContent className="flex-1 pb-2">
              <p className="text-xs text-muted-foreground">{product.category}</p>
              <p className="mt-2 font-semibold text-caramel-gold">
                {product.price}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                {product.availability}
              </p>
            </CardContent>
            <CardFooter className="pt-0">
              <Button
                className="w-full btn-3d bg-caramel-gold text-white hover:bg-caramel-gold/90"
                disabled={!inStock}
                onClick={() => {
                  addItem({
                    id: product.id,
                    name: product.name,
                    price: product.price,
                    priceInCents: product.priceInCents,
                    image:
                      imageUrl !== null && imageUrl.length > 0
                        ? imageUrl
                        : undefined,
                  });
                }}
              >
                {inStock ? "Add to cart" : "Out of stock"}
              </Button>
            </CardFooter>
          </Card>
        );
      })}
    </div>
  );
}
