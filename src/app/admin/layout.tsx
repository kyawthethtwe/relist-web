"use client"

import { useUserStore } from "@/services/stores/user"
import { useRouter } from "next/navigation"
import { useEffect } from "react"
import { toast } from "sonner"

export default function AdminLayout({
    children,
}: {
    children: React.ReactNode
}) {
    const { user } = useUserStore()
    const router = useRouter()

    useEffect(() => {
        // Check if user is logged in and has admin role
        // Note: In a real app, this should also be verified on the server/API side
        if (!user || user.role !== 'admin') {
            toast.error("You do not have permission to access this page.")
            router.push("/")
        }
    }, [user, router])

    // While checking, we could show a loading state or just return null
    // If we return null, it might flash empty content. 
    // If we render children, it might flash restricted content before redirect.
    // For better UX/Security, let's show nothing or a loader if unauthorized.

    if (!user || user.role !== 'admin') {
        return null // Or a loading spinner
    }

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Admin Header/Sidebar could go here */}
            <div className="border-b bg-white px-6 py-3 flex items-center justify-between">
                <h1 className="font-bold text-lg">Admin Dashboard</h1>
                <button onClick={() => router.push('/')} className="text-sm text-muted-foreground hover:text-foreground">
                    Exit Admin
                </button>
            </div>
            {children}
        </div>
    )
}
