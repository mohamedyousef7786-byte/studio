'use client';

import { useState, useEffect, useMemo } from 'react';
import { collection, onSnapshot, query, deleteDoc, doc, writeBatch, Timestamp, addDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import type { Product, Transaction } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { DataTable } from '@/components/data-table';
import { getColumns } from './_components/columns';
import { ProductDialog } from './_components/product-dialog';
import { useToast } from '@/hooks/use-toast';
import { PlusCircle, Upload } from 'lucide-react';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { BulkUploadDialog } from './_components/bulk-upload-dialog';
import { useAuth } from '@/contexts/auth-context';

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isBulkUploadOpen, setIsBulkUploadOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const { toast } = useToast();
  const { user } = useAuth();

  useEffect(() => {
    const q = query(collection(db, 'products'));
    const unsubscribe = onSnapshot(q, (querySnapshot) => {
      const productsData: Product[] = [];
      querySnapshot.forEach((doc) => {
        productsData.push({ id: doc.id, ...doc.data() } as Product);
      });
      setProducts(productsData);
      setLoading(false);
    }, (error) => {
      console.error("Error fetching products:", error);
      setLoading(false);
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Could not fetch products.',
      });
    });

    return () => unsubscribe();
  }, [toast]);

  const openAddDialog = () => {
    setSelectedProduct(null);
    setIsDialogOpen(true);
  };

  const openEditDialog = (product: Product) => {
    setSelectedProduct(product);
    setIsDialogOpen(true);
  };

  const handleDelete = async (productId: string) => {
    if (!user) return;
    try {
      const productToDelete = products.find(p => p.id === productId);
      await deleteDoc(doc(db, 'products', productId));
      
      if(productToDelete) {
        const transaction: Omit<Transaction, 'id'> = {
          productId: productId,
          productDescription: productToDelete.description,
          type: 'removal',
          quantityChanged: productToDelete.quantity,
          timestamp: Timestamp.now(),
          user: user.email || 'Unknown Admin',
          customerName: 'Item Deleted'
        };
        await addDoc(collection(db, 'transactions'), transaction);
      }
      
      toast({
        title: 'Success',
        description: 'Product deleted successfully.',
      });
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Could not delete product.',
      });
    }
  };

  const columns = useMemo(() => getColumns(openEditDialog, handleDelete), [products]);

  return (
    <div className="container mx-auto py-10">
      <div className="flex justify-between items-center mb-4">
        <div>
            <h1 className="text-3xl font-bold">Products</h1>
            <p className="text-muted-foreground">Manage your product inventory.</p>
        </div>
        <div className='flex gap-2'>
            <Button onClick={() => setIsBulkUploadOpen(true)}>
                <Upload className="mr-2 h-4 w-4" />
                Bulk Upload
            </Button>
            <Button onClick={openAddDialog}>
                <PlusCircle className="mr-2 h-4 w-4" />
                Add Product
            </Button>
        </div>
      </div>
      {loading ? (
        <p>Loading products...</p>
      ) : (
        <DataTable columns={columns} data={products} searchKey="description" />
      )}
      <ProductDialog
        isOpen={isDialogOpen}
        setIsOpen={setIsDialogOpen}
        product={selectedProduct}
      />
      <BulkUploadDialog
        isOpen={isBulkUploadOpen}
        setIsOpen={setIsBulkUploadOpen}
      />
    </div>
  );
}
