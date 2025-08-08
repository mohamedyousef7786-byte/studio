"use client"

import { useState } from "react"
import { useToast } from "@/hooks/use-toast"
import { addDoc, collection, writeBatch, Timestamp } from "firebase/firestore"
import { db } from "@/lib/firebase"
import * as XLSX from "xlsx"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { useAuth } from "@/contexts/auth-context"

interface BulkUploadDialogProps {
  isOpen: boolean
  setIsOpen: (isOpen: boolean) => void
}

export function BulkUploadDialog({ isOpen, setIsOpen }: BulkUploadDialogProps) {
  const [file, setFile] = useState<File | null>(null)
  const [loading, setLoading] = useState(false)
  const { toast } = useToast()
  const { user } = useAuth()

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files) {
      setFile(event.target.files[0])
    }
  }

  const handleUpload = async () => {
    if (!file || !user) {
      toast({ variant: "destructive", title: "Error", description: "Please select a file and be logged in." })
      return
    }
    setLoading(true)

    const reader = new FileReader()
    reader.onload = async (e) => {
      try {
        const data = e.target?.result
        const workbook = XLSX.read(data, { type: "binary" })
        const sheetName = workbook.SheetNames[0]
        const worksheet = workbook.Sheets[sheetName]
        const json = XLSX.utils.sheet_to_json(worksheet) as any[]

        if (json.length === 0) {
            toast({ variant: "destructive", title: "Error", description: "The spreadsheet is empty." })
            setLoading(false)
            return
        }

        const batch = writeBatch(db)
        const transactionsBatch = writeBatch(db)

        json.forEach(row => {
          const productCode = `EP${Date.now().toString().slice(-6)}${Math.random().toString(36).substring(2, 5)}`;
          const newProduct = {
            supplierName: row["Supplier Name"] || "",
            description: row["Product Description"] || "",
            quantity: Number(row["Quantity"]) || 0,
            price: Number(row["price"]) || 0,
            minOrderQuantity: Number(row["min order quantity"]) || 1,
            productCode: productCode,
          }

          const productRef = collection(db, "products")
          const docRef = doc(productRef);
          batch.set(docRef, newProduct)

          const transaction = {
            productId: docRef.id,
            productDescription: newProduct.description,
            type: 'addition' as const,
            quantityChanged: newProduct.quantity,
            timestamp: Timestamp.now(),
            user: user.email || 'Unknown Admin',
          };
          const transactionRef = doc(collection(db, 'transactions'));
          transactionsBatch.set(transactionRef, transaction);
        })

        await batch.commit()
        await transactionsBatch.commit()

        toast({ title: "Success", description: `${json.length} products uploaded.` })
        setIsOpen(false)
      } catch (error) {
        console.error("Bulk upload error:", error)
        toast({ variant: "destructive", title: "Upload Failed", description: "Please check file format and content." })
      } finally {
        setLoading(false)
        setFile(null);
      }
    }
    reader.readAsBinaryString(file)
  }

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Bulk Upload Products</DialogTitle>
          <DialogDescription>
            Upload an .xlsx file with columns: Supplier Name, Product Description, Quantity, price, min order quantity.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <Input type="file" accept=".xlsx" onChange={handleFileChange} />
          <Button onClick={handleUpload} loading={loading} disabled={!file}>
            Upload and Add to Inventory
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
