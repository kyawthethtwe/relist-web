"use client"

import CheckoutForm from "@/components/checkout/CheckoutForm"
import { Button } from "@/components/ui/button"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { checkoutFormSchema, type CheckoutFormData } from "@/lib/schema"
import { useCartStore } from "@/services/stores/cart"
import { useCreateTransaction, useCreatePaymentIntent } from "@/services/queries/paymentQueries"
import { zodResolver } from "@hookform/resolvers/zod"
import { Elements } from "@stripe/react-stripe-js"
import { loadStripe } from "@stripe/stripe-js"
import { AlertCircle, Loader2 } from "lucide-react"
import Image from "next/image"
import { useRouter } from "next/navigation"
import { useState } from "react"
import { useForm } from "react-hook-form"

// Initialize Stripe
const stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY!)

export default function Checkout() {
  return (
    <CheckoutPage />
  )
}

function CheckoutPage() {
  const [step, setStep] = useState<'shipping' | 'payment'>('shipping')
  const [error, setError] = useState<string | null>(null)
  const [transactionId, setTransactionId] = useState<string | null>(null)
  const [clientSecret, setClientSecret] = useState<string | null>(null)

  const { items: cartItems, instantBuyItem, getTotal: getCartTotal, clearCart, setInstantBuyItem } = useCartStore()
  const router = useRouter()

  // Use instant buy item if available, otherwise use cart items
  const items = instantBuyItem ? [instantBuyItem] : cartItems
  const getTotal = () => instantBuyItem ? instantBuyItem.price * instantBuyItem.quantity : getCartTotal()

  // Clear instant buy item when leaving or on success
  // We'll handle this in useEffect or success handler

  // React Query mutations
  const createTransactionMutation = useCreateTransaction()
  const createPaymentIntentMutation = useCreatePaymentIntent()

  const form = useForm<CheckoutFormData>({
    resolver: zodResolver(checkoutFormSchema),
    defaultValues: {
      email: "",
      firstName: "",
      lastName: "",
      address: "",
      city: "",
      state: "",
      zipCode: "",
      country: "",
      phone: "",
    },
  })

  const onSubmitShipping = async (data: CheckoutFormData) => {
    try {
      setError(null)

      // Step 1: Create transaction (reserves stock)
      const transaction = await createTransactionMutation.mutateAsync({
        items: items.map(item => ({
          productId: item.id,
          quantity: item.quantity,
          unitPrice: item.price,
        })),
        shippingInfo: {
          recipientName: `${data.firstName} ${data.lastName}`,
          phone: data.phone,
          address: `${data.address}, ${data.city}, ${data.state} ${data.zipCode}, ${data.country}`,
          notes: data.email,
        },
      })

      // Step 2: Create payment intent
      const paymentData = await createPaymentIntentMutation.mutateAsync({
        transactionId: transaction.id,
      })

      setTransactionId(transaction.id)
      setClientSecret(paymentData.clientSecret)
      setStep('payment')
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to process order'
      setError(errorMessage)
      console.error('Transaction creation failed:', err)
    }
  }

  const handlePaymentSuccess = () => {
    if (instantBuyItem) {
      setInstantBuyItem(null)
    } else {
      clearCart()
    }
    router.push(`/order-confirmation/${transactionId}`)
  }

  const handlePaymentError = (errorMsg: string) => {
    setError(errorMsg)
  }

  const isProcessing = createTransactionMutation.isPending || createPaymentIntentMutation.isPending

  if (items.length === 0) {
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <h1 className="text-2xl font-bold mb-4">Your cart is empty</h1>
        <p className="text-muted-foreground mb-8">Add some items to your cart to checkout</p>
        <Button onClick={() => router.push('/products')}>Continue Shopping</Button>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="grid md:grid-cols-2 gap-8">
        <div>
          <h1 className="text-3xl font-bold mb-8">Checkout</h1>

          {/* Progress Indicator */}
          <div className="flex items-center gap-4 mb-8">
            <div className={`flex items-center gap-2 ${step === 'shipping' ? 'text-primary' : 'text-green-600'}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center ${step === 'shipping' ? 'bg-primary text-white' : 'bg-green-600 text-white'}`}>
                {step === 'payment' ? '✓' : '1'}
              </div>
              <span className="font-medium">Shipping</span>
            </div>
            <div className="flex-1 h-px bg-gray-300"></div>
            <div className={`flex items-center gap-2 ${step === 'payment' ? 'text-primary' : 'text-gray-400'}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center ${step === 'payment' ? 'bg-primary text-white' : 'bg-gray-300'}`}>
                2
              </div>
              <span className="font-medium">Payment</span>
            </div>
          </div>

          {/* Error Display */}
          {error && (
            <div className="mb-6 bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded-lg flex items-start gap-2">
              <AlertCircle className="h-5 w-5 mt-0.5 flex-shrink-0" />
              <div>
                <p className="font-medium">Error</p>
                <p className="text-sm">{error}</p>
              </div>
            </div>
          )}

          {/* Step 1: Shipping Information */}
          {step === 'shipping' && (
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmitShipping)} className="space-y-6">
                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="firstName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>First Name</FormLabel>
                        <FormControl>
                          <Input {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="lastName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Last Name</FormLabel>
                        <FormControl>
                          <Input {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Email</FormLabel>
                      <FormControl>
                        <Input type="email" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="phone"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Phone</FormLabel>
                      <FormControl>
                        <Input type="tel" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="address"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Address</FormLabel>
                      <FormControl>
                        <Input {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="city"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>City</FormLabel>
                        <FormControl>
                          <Input {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="state"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>State</FormLabel>
                        <FormControl>
                          <Input {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="zipCode"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>ZIP Code</FormLabel>
                        <FormControl>
                          <Input {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="country"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Country</FormLabel>
                        <FormControl>
                          <Input {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                <Button type="submit" className="w-full" disabled={isProcessing}>
                  {isProcessing ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Creating Order...
                    </>
                  ) : (
                    'Continue to Payment'
                  )}
                </Button>
              </form>
            </Form>
          )}

          {/* Step 2: Payment */}
          {step === 'payment' && clientSecret && (
            <div>
              <Button
                variant="outline"
                onClick={() => setStep('shipping')}
                className="mb-6"
              >
                ← Back to Shipping
              </Button>
              <Elements stripe={stripePromise} options={{ clientSecret }}>
                <CheckoutForm
                  transactionId={transactionId!}
                  onSuccess={handlePaymentSuccess}
                  onError={handlePaymentError}
                />
              </Elements>
            </div>
          )}
        </div>

        {/* Order Summary */}
        <div>
          <div className="bg-card rounded-lg p-6 sticky top-4 border">
            <h2 className="text-xl font-semibold mb-4">Order Summary</h2>
            <div className="space-y-4">
              {items.map((item) => (
                <div key={item.id} className="flex gap-4">
                  <Image
                    src={item.image || "/placeholder.jpg"}
                    alt={item.title}
                    width={60}
                    height={60}
                    className="rounded-md object-cover"
                  />
                  <div className="flex-grow">
                    <h3 className="font-medium">{item.title}</h3>
                    <p className="text-sm text-muted-foreground">Quantity: {item.quantity}</p>
                  </div>
                  <p className="font-medium">${(item.price * item.quantity).toFixed(2)}</p>
                </div>
              ))}
              <div className="border-t pt-4 space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Subtotal</span>
                  <span>${getTotal().toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>Shipping</span>
                  <span>Calculated at next step</span>
                </div>
                <div className="flex justify-between font-semibold text-lg pt-2 border-t">
                  <span>Total</span>
                  <span>${getTotal().toFixed(2)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

