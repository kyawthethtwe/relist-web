"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useGetTransactionDetails, useUpdateTransactionItem } from "@/services/queries/usePurchasesQuery"
import { useUserStore } from "@/services/stores/user"
import { ArrowLeft, MapPin, Package, Truck, DollarSign } from "lucide-react"
import Image from "next/image"
import { useParams, useRouter } from "next/navigation"
import { useState } from "react"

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
        <span className={`px-2 py-1 text-xs font-semibold rounded-full ${config.bg} ${config.text}`}>
            {status.charAt(0).toUpperCase() + status.slice(1)}
        </span>
    )
}

export default function SaleDetailsPage() {
    const params = useParams()
    const router = useRouter()
    const { user } = useUserStore()
    const updateItemMutation = useUpdateTransactionItem()
    
    const [trackingInputs, setTrackingInputs] = useState<Record<string, string>>({})
    const [carrierInputs, setCarrierInputs] = useState<Record<string, string>>({})

    const { data: transaction, isLoading, error } = useGetTransactionDetails(params.id as string)

    if (isLoading) {
        return (
            <div className="flex items-center justify-center py-12">
                <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full"></div>
            </div>
        )
    }

    if (error || !transaction) {
        return (
            <div className="text-center py-12 text-red-500">
                <p>Failed to load sale details.</p>
                <Button onClick={() => router.back()} className="mt-4">Go Back</Button>
            </div>
        )
    }

    // Filter items belonging to this seller
    const myItems = transaction.items.filter(item => item.seller.id === user?.id)
    
    const myTotalRevenue = myItems.reduce((acc, item) => acc + (item.unitPrice * item.quantity), 0)
    const myTotalCommission = myItems.reduce((acc, item) => acc + (item.commissionAmount || 0), 0)
    const myTotalEarnings = myItems.reduce((acc, item) => acc + (item.sellerPayout || 0), 0)

    const handleUpdate = async (itemId: string) => {
        if (!trackingInputs[itemId]) return;
        
        await updateItemMutation.mutateAsync({
            itemId,
            data: {
                status: 'shipped',
                trackingNumber: trackingInputs[itemId],
                shippingMethod: carrierInputs[itemId]
            }
        })
    }

    return (
        <div className="space-y-6 max-w-5xl mx-auto p-4 md:p-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                    <Button variant="ghost" size="icon" onClick={() => router.back()}>
                        <ArrowLeft className="h-5 w-5" />
                    </Button>
                    <div>
                        <h1 className="text-2xl font-bold">Sale Order Details</h1>
                        <p className="text-muted-foreground text-sm">Order ID: #{transaction.id.slice(0, 12)}</p>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="md:col-span-2 space-y-6">
                    <h3 className="text-lg font-semibold flex items-center gap-2">
                        <Package className="h-5 w-5" /> Your Sold Items
                    </h3>
                    
                    {myItems.map((item) => (
                        <Card key={item.id} className="overflow-hidden">
                            <CardContent className="p-6">
                                <div className="flex gap-4 mb-6">
                                    <div className="relative h-20 w-20 rounded-md border bg-gray-100 overflow-hidden flex-shrink-0">
                                        <Image 
                                            src={item.product.images.find(img => img.isMain)?.url || "/placeholder.svg"} 
                                            alt={item.product.title} 
                                            fill 
                                            className="object-cover" 
                                        />
                                    </div>
                                    <div className="flex-grow">
                                        <div className="flex justify-between">
                                            <h4 className="font-bold">{item.product.title}</h4>
                                            <div className="text-right">
                                                <p className="text-xs text-muted-foreground uppercase">Net Payout</p>
                                                <p className="font-bold text-green-600 text-lg">${item.sellerPayout.toFixed(2)}</p>
                                            </div>
                                        </div>
                                        <p className="text-sm text-muted-foreground">
                                            ${item.unitPrice} × {item.quantity} units
                                        </p>
                                        <div className="mt-2">
                                            {getStatusBadge(item.status)}
                                        </div>
                                    </div>
                                </div>

                                {(item.status === 'paid' || item.status === 'processing') && (
                                    <div className="bg-slate-50 p-4 rounded-lg border border-slate-200 space-y-4">
                                        <h5 className="font-semibold text-sm flex items-center gap-2">
                                            <Truck className="h-4 w-4" /> Shipping Information
                                        </h5>
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                            <div className="space-y-2">
                                                <Label htmlFor={`carrier-${item.id}`}>Carrier (e.g. DHL, Local)</Label>
                                                <Input 
                                                    id={`carrier-${item.id}`}
                                                    value={carrierInputs[item.id] || ''}
                                                    onChange={e => setCarrierInputs({...carrierInputs, [item.id]: e.target.value})}
                                                />
                                            </div>
                                            <div className="space-y-2">
                                                <Label htmlFor={`tracking-${item.id}`}>Tracking Number *</Label>
                                                <Input 
                                                    id={`tracking-${item.id}`}
                                                    value={trackingInputs[item.id] || ''}
                                                    onChange={e => setTrackingInputs({...trackingInputs, [item.id]: e.target.value})}
                                                />
                                            </div>
                                        </div>
                                        <Button 
                                            className="w-full"
                                            onClick={() => handleUpdate(item.id)}
                                            disabled={!trackingInputs[item.id] || updateItemMutation.isPending}
                                        >
                                            {updateItemMutation.isPending ? "Updating..." : "Confirm Shipment"}
                                        </Button>
                                    </div>
                                )}

                                {(item.status === 'shipped' || item.status === 'delivered') && (
                                    <div className="bg-blue-50 border border-blue-100 p-3 rounded-lg text-sm text-blue-900">
                                        <p><strong>Carrier:</strong> {item.shippingMethod || 'N/A'}</p>
                                        <p><strong>Tracking:</strong> {item.trackingNumber}</p>
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    ))}
                </div>

                <div className="space-y-6">
                    <Card className="border-primary/20 bg-primary/5">
                        <CardHeader className="pb-2">
                            <CardTitle className="text-base flex items-center gap-2 font-bold">
                                <MapPin className="h-4 w-4" /> Ship To:
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-3">
                            <div>
                                <p className="font-bold text-lg">{transaction.shippingInstructions?.recipientName}</p>
                                <p className="text-sm text-muted-foreground">{transaction.shippingInstructions?.phone}</p>
                            </div>
                            <div className="text-sm bg-white p-3 rounded border">
                                {transaction.shippingInstructions?.address}
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="pb-2">
                            <CardTitle className="text-base flex items-center gap-2">
                                <DollarSign className="h-4 w-4" /> Financial Summary
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-3">
                            <div className="flex justify-between text-sm">
                                <span className="text-muted-foreground">Sale Subtotal</span>
                                <span>${myTotalRevenue.toFixed(2)}</span>
                            </div>
                            <div className="flex justify-between text-sm text-red-500 font-medium">
                                <span>Platform Fee (5%)</span>
                                <span>-${myTotalCommission.toFixed(2)}</span>
                            </div>
                            <div className="border-t pt-3 flex justify-between font-bold text-lg">
                                <span>Net Earning</span>
                                <span className="text-green-600">${myTotalEarnings.toFixed(2)}</span>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    )
}