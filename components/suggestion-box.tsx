"use client"

import { useState } from "react"
import { Send, Check, Loader2, Sparkles } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"

export function SuggestionBox() {
    const [suggestion, setSuggestion] = useState("")
    const [isLoading, setIsLoading] = useState(false)
    const [isSent, setIsSent] = useState(false)

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!suggestion.trim()) return

        setIsLoading(true)
        try {
            const response = await fetch("/api/suggestions", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ suggestion }),
            })

            if (response.ok) {
                setIsSent(true)
                setSuggestion("")
                setTimeout(() => setIsSent(false), 3000)
            }
        } catch (error) {
            console.error(error)
        } finally {
            setIsLoading(false)
        }
    }

    return (
        <div className="mx-auto w-full max-w-sm mt-6">
            <form onSubmit={handleSubmit} className="relative group">
                <div className="absolute -inset-1 bg-linear-to-r from-pink-500 via-purple-500 to-indigo-500 rounded-full opacity-20 group-hover:opacity-40 blur transition duration-500"></div>
                <div className="relative flex items-center bg-white/50 dark:bg-black/20 backdrop-blur-xl border border-white/20 dark:border-white/10 rounded-full p-1 pl-4 shadow-sm transition-all focus-within:ring-2 focus-within:ring-purple-400/50">
                    <Sparkles className="w-4 h-4 text-purple-500 mr-2 shrink-0 animate-pulse" />
                    <input
                        type="text"
                        value={suggestion}
                        onChange={(e) => setSuggestion(e.target.value.slice(0, 200))}
                        placeholder="Suggest a feature..."
                        className="flex-1 bg-transparent border-none outline-none text-sm placeholder:text-muted-foreground/70 h-9 min-w-0"
                        disabled={isLoading || isSent}
                    />

                    <div className="flex items-center gap-1 pr-1">
                        <span className={cn(
                            "text-[10px] tabular-nums transition-colors px-2",
                            suggestion.length > 180 ? "text-red-500 font-bold" : "text-muted-foreground/50"
                        )}>
                            {suggestion.length}/200
                        </span>
                        <Button
                            size="icon"
                            type="submit"
                            disabled={!suggestion.trim() || isLoading || isSent}
                            className={cn(
                                "h-8 w-8 rounded-full transition-all duration-300",
                                isSent
                                    ? "bg-green-500 hover:bg-green-600 text-white drop-shadow-2xl"
                                    : "bg-linear-to-tr from-fuchsia-500 to-purple-600 text-white hover:shadow-md hover:scale-105"
                            )}
                        >
                            {isLoading ? (
                                <Loader2 className="h-4 w-4 animate-spin" />
                            ) : isSent ? (
                                <Check className="h-4 w-4" />
                            ) : (
                                <Send className="h-4 w-4" />
                            )}
                        </Button>
                    </div>
                </div>
            </form>
        </div>
    )
}
