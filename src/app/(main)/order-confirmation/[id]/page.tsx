"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { useGetTransaction } from "@/services/queries/paymentQueries"
import { CheckCircle, Loader2, Package } from "lucide-react"
import Image from "next/image"
import { useParams, useRouter } from "next/navigation"

export default function OrderConfirmationPage() {
  const params = useParams()
  const router = useRouter()
  
  const { data: transaction, isLoading, error } = useGetTransaction(params.id as string)

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-16 flex flex-col items-center justify-center">
        <Loader2 className="h-12 w-12 animate-spin text-primary mb-4" />
        <p className="text-muted-foreground">Loading order details...</p>
      </div>
    )
  }

  if (error || !transaction) {
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <h1 className="text-2xl font-bold mb-4 text-red-600">Error</h1>
        <p className="text-muted-foreground mb-8">
          {error instanceof Error ? error.message : "Order not found"}
        </p>
        <Button onClick={() => router.push("/")}>Return to Home</Button>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      {/* Success Header */}
      <div className="text-center mb-8">
        <div className="inline-flex items-center justify-center w-16 h-16 bg-green-100 rounded-full mb-4">
          <CheckCircle className="h-10 w-10 text-green-600" />
        </div>
        <h1 className="text-3xl font-bold mb-2">Order Confirmed!</h1>
        <p className="text-muted-foreground">
          Thank you for your purchase. Your order has been received and is being processed.
        </p>
      </div>

      {/* Order Details */}
      <Card className="mb-6">
        <CardContent className="p-6">
          <div className="grid md:grid-cols-2 gap-6 mb-6">
            <div>
              <h3 className="font-semibold mb-2">Order Number</h3>
              <p className="text-muted-foreground">#{transaction.id.slice(0, 8).toUpperCase()}</p>
            </div>
            <div>
              <h3 className="font-semibold mb-2">Order Date</h3>
              <p className="text-muted-foreground">
                {new Date(transaction.createdAt).toLocaleDateString('en-US', {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                })}
              </p>
            </div>
            <div>
              <h3 className="font-semibold mb-2">Status</h3>
              <span className="inline-block px-3 py-1 text-sm font-semibold rounded-full bg-blue-100 text-blue-800">
                {transaction.status.charAt(0).toUpperCase() + transaction.status.slice(1)}
              </span>
            </div>
            <div>
              <h3 className="font-semibold mb-2">Total Amount</h3>
              <p className="text-2xl font-bold">${transaction.totalAmount.toFixed(2)}</p>
            </div>
          </div>

          {/* Shipping Information */}
          {transaction.shippingInstructions && (
            <div className="border-t pt-6">
              <h3 className="font-semibold mb-3 flex items-center gap-2">
                <Package className="h-5 w-5" />
                Shipping Information
              </h3>
              <div className="space-y-1 text-muted-foreground">
                <p>{transaction.shippingInstructions.recipientName}</p>
                <p>{transaction.shippingInstructions.phone}</p>
                <p>{transaction.shippingInstructions.address}</p>
                {transaction.shippingInstructions.notes && (
                  <p className="text-sm italic">{transaction.shippingInstructions.notes}</p>
                )}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Order Items */}
      <Card className="mb-6">
        <CardContent className="p-6">
          <h3 className="font-semibold mb-4">Order Items</h3>
          <div className="space-y-4">
            {transaction.items.map((item) => (
              <div key={item.id} className="flex gap-4 pb-4 border-b last:border-0 last:pb-0">
                <Image
                  src={item.product.images.find(img => img.isMain)?.url || "/placeholder.jpg"}
                  alt={item.product.title}
                  width={80}
                  height={80}
                  className="rounded-md object-cover"
                />
                <div className="flex-grow">
                  <h4 className="font-medium">{item.product.title}</h4>
                  <p className="text-sm text-muted-foreground">Quantity: {item.quantity}</p>
                  <p className="text-sm text-muted-foreground">
                    Sold by: {item.seller.name}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-semibold">${(item.unitPrice * item.quantity).toFixed(2)}</p>
                  <p className="text-sm text-muted-foreground">${item.unitPrice.toFixed(2)} each</p>
                </div>
              </div>
            ))}
          </div>

          {/* Order Summary */}
          <div className="border-t mt-6 pt-6 space-y-2">
            <div className="flex justify-between text-sm">
              <span>Subtotal</span>
              <span>${transaction.totalAmount.toFixed(2)}</span>
            </div>
            <div className="flex justify-between font-bold text-lg pt-2 border-t">
              <span>Total</span>
              <span>${transaction.totalAmount.toFixed(2)}</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Action Buttons */}
      <div className="flex flex-col sm:flex-row gap-4 justify-center">
        <Button onClick={() => router.push("/dashboard/purchases")} variant="outline">
          View All Orders
        </Button>
        <Button onClick={() => router.push("/products")}>
          Continue Shopping
        </Button>
      </div>
    </div>
  )
}
