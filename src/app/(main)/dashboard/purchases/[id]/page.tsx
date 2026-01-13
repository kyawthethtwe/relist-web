"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { useGetTransactionDetails } from "@/services/queries/usePurchasesQuery"
import { ArrowLeft, Box, CreditCard, MapPin, Package, Truck, TruckIcon } from "lucide-react"
import Image from "next/image"
import { useParams, useRouter } from "next/navigation"

const getStatusBadge = (status: string) => {
    const statusConfig = {
        completed: { bg: "bg-green-500", text: "text-white" },
        pending: { bg: "bg-yellow-500", text: "text-white" },
        cancelled: { bg: "bg-red-500", text: "text-white" },
        paid: { bg: "bg-blue-500", text: "text-white" },
        shipping: { bg: "bg-purple-500", text: "text-white" },
        refunded: { bg: "bg-gray-500", text: "text-white" },
        expired: { bg: "bg-orange-500", text: "text-white" },
    }

    const config = statusConfig[status as keyof typeof statusConfig] || { bg: "bg-gray-500", text: "text-white" }

    return (
        <span className={`px-3 py-1 text-sm font-semibold rounded-full ${config.bg} ${config.text}`}>
            {status.charAt(0).toUpperCase() + status.slice(1)}
        </span>
    )
}

export default function TransactionDetailsPage() {
    const params = useParams()
    const router = useRouter()
    const transactionId = params.id as string

    const { data: transaction, isLoading, error } = useGetTransactionDetails(transactionId)

    if (isLoading) {
        return (
            <div className="flex items-center justify-center py-12">
                <div className="text-center">
                    <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full mx-auto mb-4"></div>
                    <p>Loading transaction details...</p>
                </div>
            </div>
        )
    }

    if (error || !transaction) {
        return (
            <div className="text-center py-12">
                <h2 className="text-2xl font-semibold mb-4 text-red-600">Error</h2>
                <p className="text-muted-foreground">Failed to load transaction details.</p>
                <Button onClick={() => router.back()} className="mt-4">
                    Go Back
                </Button>
            </div>
        )
    }

    return (
        <div className="space-y-6 max-w-5xl mx-auto">
            <div className="flex items-center gap-4">
                <Button variant="ghost" size="icon" onClick={() => router.back()}>
                    <ArrowLeft className="h-5 w-5" />
                </Button>
                <div>
                    <h1 className="text-2xl font-bold">Transaction Details</h1>
                    <p className="text-muted-foreground text-sm">ID: #{transaction.id}</p>
                </div>
                <div className="ml-auto">
                    {getStatusBadge(transaction.status)}
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Main Content - Items */}
                <div className="md:col-span-2 space-y-6">
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Package className="h-5 w-5" />
                                Items
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            {transaction.items.map((item) => (
                                <div key={item.id} className="flex flex-wrap gap-4 pb-4 border-b last:border-0 last:pb-0">
                                    <div className="relative h-20 w-20 flex-shrink-0 overflow-hidden rounded-md border bg-gray-100">
                                        <Image
                                            src={item.product.images.find(img => img.isMain)?.url || "/placeholder.svg"}
                                            alt={item.product.title}
                                            fill
                                            className="object-cover"
                                        />
                                    </div>
                                    <div className="flex-grow">
                                        <div className="flex justify-between items-start">
                                            <div>
                                                <h4 className="font-medium">{item.product.title}</h4>
                                                <p className="text-sm text-muted-foreground">Seller: {item.seller.name}</p>
                                            </div>
                                            {getStatusBadge(item.status)}
                                        </div>
                                        <div className="flex items-center gap-4 mt-2 text-sm">
                                            <span className="bg-gray-100 px-2 py-1 rounded">Qty: {item.quantity}</span>
                                            <span className="font-medium">${item.unitPrice.toFixed(2)}</span>
                                        </div>
                                    </div>
                                    <div className="text-right self-end">
                                        <p className="font-bold">${(item.unitPrice * item.quantity).toFixed(2)}</p>
                                    </div>
                                    { (item.status === 'shipped' || item.status === 'delivered') && item.trackingNumber && (
                                        <div className="bg-blue-50 border border-blue-100 rounded p-3 text-sm mt-2 w-full">
                                            <div className="flex items-center gap-2">
                                                <TruckIcon className="h-4 w-4 text-blue-500" />
                                                <span className="font-semibold">Tracking #: {item.trackingNumber}</span>
                                            </div>
                                            {item.shippingMethod && (
                                                <div className="text-xs text-muted-foreground mt-1">
                                                    Carrier: {item.shippingMethod}
                                                </div>
                                            )}
                                        </div>
                                    )}   
                                </div>
                            ))}

                            <div className="pt-4 flex justify-between items-center border-t mt-4">
                                <span className="font-semibold">Total Amount</span>
                                <span className="text-xl font-bold">${transaction.totalAmount.toFixed(2)}</span>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Timeline / Status (Placeholder for now as we don't have full history API) */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Truck className="h-5 w-5" />
                                Order Status
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-4">
                                <div className="flex gap-4">
                                    <div className="flex flex-col items-center">
                                        <div className="w-3 h-3 bg-primary rounded-full"></div>
                                        <div className="w-0.5 h-full bg-gray-200"></div>
                                    </div>
                                    <div className="pb-4">
                                        <p className="font-medium">Order Placed</p>
                                        <p className="text-sm text-muted-foreground">
                                            {new Date(transaction.createdAt).toLocaleString()}
                                        </p>
                                    </div>
                                </div>
                                {/* Add more status steps based on transaction.status if needed */}
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Sidebar - Info */}
                <div className="space-y-6">
                    {/* Shipping Info */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2 text-base">
                                <MapPin className="h-4 w-4" />
                                Shipping Details
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="text-sm space-y-3">
                            {transaction.shippingInstructions ? (
                                <>
                                    <div>
                                        <p className="font-medium text-gray-900">{transaction.shippingInstructions.recipientName}</p>
                                        <p className="text-muted-foreground">{transaction.shippingInstructions.phone}</p>
                                    </div>
                                    <div>
                                        <p className="text-muted-foreground">{transaction.shippingInstructions.address}</p>
                                    </div>
                                    {transaction.shippingInstructions.notes && (
                                        <div className="pt-2 border-t">
                                            <p className="text-xs text-muted-foreground uppercase mb-1">Notes</p>
                                            <p className="text-muted-foreground italic">{transaction.shippingInstructions.notes}</p>
                                        </div>
                                    )}
                                </>
                            ) : (
                                <p className="text-muted-foreground">No shipping information available.</p>
                            )}
                        </CardContent>
                    </Card>

                    {/* Payment Info */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2 text-base">
                                <CreditCard className="h-4 w-4" />
                                Payment Info
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="text-sm space-y-3">
                            <div className="flex justify-between">
                                <span className="text-muted-foreground">Payment Method</span>
                                <span className="font-medium">Stripe</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-muted-foreground">Payment Status</span>
                                <span className={`font-medium ${transaction.status === 'paid' || transaction.status === 'completed' ? 'text-green-600' : 'text-yellow-600'}`}>
                                    {transaction.status.charAt(0).toUpperCase() + transaction.status.slice(1)}
                                </span>
                            </div>
                            {transaction.paymentIntentId && (
                                <div className="pt-2 border-t">
                                    <p className="text-xs text-muted-foreground mb-1">Transaction ID</p>
                                    <p className="font-mono text-xs break-all">{transaction.paymentIntentId}</p>
                                </div>
                            )}
                        </CardContent>
                    </Card>

                    {/* Buyer/Seller Info (Context dependent) */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2 text-base">
                                <Box className="h-4 w-4" />
                                Participants
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="text-sm space-y-4">
                            <div>
                                <p className="text-xs text-muted-foreground uppercase mb-1">Buyer</p>
                                <p className="font-medium">{transaction.buyer.name}</p>
                                <p className="text-muted-foreground">{transaction.buyer.email}</p>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    )
}
