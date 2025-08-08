import type { Product } from '@/lib/types';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import Image from 'next/image';
import { Button } from '../ui/button';
import { ShoppingCart } from 'lucide-react';
import { Badge } from '../ui/badge';

export function ProductCard({ product }: { product: Product }) {
  const isAvailable = product.quantity > 0;
  return (
    <Card className="flex flex-col overflow-hidden transition-all hover:shadow-lg h-full">
      <CardHeader className="relative p-0 border-b">
        <div className="aspect-[4/3]">
          <Image
            src={`https://placehold.co/600x450/3399FF/E5F3FF.png`}
            alt={product.description}
            fill
            className="object-cover"
            data-ai-hint="plastic raw material"
          />
        </div>
      </CardHeader>
      <CardContent className="flex flex-1 flex-col p-4">
        <CardTitle className="mb-1 text-lg leading-tight">{product.description}</CardTitle>
        <CardDescription className="text-sm text-muted-foreground">
          Code: {product.productCode}
        </CardDescription>
        <div className="mt-4 flex-grow space-y-2 text-sm">
            <p><strong>Supplier:</strong> {product.supplierName}</p>
            <p><strong>In Stock:</strong> {product.quantity}</p>
            <p><strong>Min. Order:</strong> {product.minOrderQuantity}</p>
        </div>
        <div className="mt-4 flex items-baseline justify-between">
          <p className="text-2xl font-bold">
            {new Intl.NumberFormat('en-US', {
              style: 'currency',
              currency: 'USD',
            }).format(product.price)}
          </p>
          {!isAvailable && <Badge variant="destructive">Out of Stock</Badge>}
        </div>
      </CardContent>
      <CardFooter className="p-4 pt-0">
        <Button className="w-full" disabled={!isAvailable}>
          <ShoppingCart className="mr-2 h-4 w-4" />
          {isAvailable ? 'Place Order' : 'Out of Stock'}
        </Button>
      </CardFooter>
    </Card>
  );
}
