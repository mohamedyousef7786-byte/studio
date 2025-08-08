"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import * as z from "zod"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog"
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import type { Product } from "@/lib/types"
import { useEffect, useState } from "react"
import { useToast } from "@/hooks/use-toast"
import { addDoc, collection, doc, setDoc, Timestamp } from "firebase/firestore"
import { db } from "@/lib/firebase"
import { useAuth } from "@/contexts/auth-context"

const formSchema = z.object({
  supplierName: z.string().min(2, "Supplier name is required"),
  description: z.string().min(2, "Description is required"),
  quantity: z.coerce.number().int().min(0, "Quantity must be a positive number"),
  price: z.coerce.number().min(0, "Price must be a positive number"),
  minOrderQuantity: z.coerce.number().int().min(1, "Minimum order must be at least 1"),
})

interface ProductDialogProps {
  isOpen: boolean
  setIsOpen: (isOpen: boolean) => void
  product: Product | null
}

export function ProductDialog({ isOpen, setIsOpen, product }: ProductDialogProps) {
  const [loading, setLoading] = useState(false)
  const { toast } = useToast()
  const { user } = useAuth();
  
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      supplierName: "",
      description: "",
      quantity: 0,
      price: 0,
      minOrderQuantity: 1,
    },
  })

  useEffect(() => {
    if (product) {
      form.reset(product)
    } else {
      form.reset({
        supplierName: "",
        description: "",
        quantity: 0,
        price: 0,
        minOrderQuantity: 1,
      })
    }
  }, [product, form])

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    if (!user) {
        toast({ variant: 'destructive', title: 'Error', description: 'You must be logged in.' });
        return;
    }
    setLoading(true)
    try {
      if (product) {
        // Update existing product
        const productRef = doc(db, 'products', product.id);
        await setDoc(productRef, values, { merge: true });
        toast({ title: "Success", description: "Product updated successfully." });
      } else {
        // Create new product
        const productCode = `EP${Date.now().toString().slice(-6)}`;
        const newProduct = { ...values, productCode };
        const docRef = await addDoc(collection(db, "products"), newProduct);

        const transaction = {
            productId: docRef.id,
            productDescription: values.description,
            type: 'addition',
            quantityChanged: values.quantity,
            timestamp: Timestamp.now(),
            user: user.email || 'Unknown Admin',
        };
        await addDoc(collection(db, 'transactions'), transaction);
        toast({ title: "Success", description: "Product added successfully." });
      }
      setIsOpen(false)
    } catch (error) {
      console.error(error);
      toast({ variant: 'destructive', title: 'Error', description: 'Something went wrong.' })
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>{product ? "Edit Product" : "Add New Product"}</DialogTitle>
          <DialogDescription>
            {product ? "Update the details of the product." : "Enter the details for the new product."}
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Description</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g., Plastic Pellets" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="supplierName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Supplier Name</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g., Global Chem" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
             <div className="grid grid-cols-2 gap-4">
                <FormField
                control={form.control}
                name="quantity"
                render={({ field }) => (
                    <FormItem>
                    <FormLabel>Quantity</FormLabel>
                    <FormControl>
                        <Input type="number" {...field} />
                    </FormControl>
                    <FormMessage />
                    </FormItem>
                )}
                />
                <FormField
                control={form.control}
                name="price"
                render={({ field }) => (
                    <FormItem>
                    <FormLabel>Price ($)</FormLabel>
                    <FormControl>
                        <Input type="number" step="0.01" {...field} />
                    </FormControl>
                    <FormMessage />
                    </FormItem>
                )}
                />
            </div>
            <FormField
              control={form.control}
              name="minOrderQuantity"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Minimum Order Quantity</FormLabel>
                  <FormControl>
                    <Input type="number" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <DialogFooter>
              <Button type="submit" loading={loading}>{product ? 'Save Changes' : 'Create Product'}</Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}
