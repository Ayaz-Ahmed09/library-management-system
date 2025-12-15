import { Spinner } from "@/components/ui/spinner";
import { Loader2 } from "lucide-react";

export default function Loading() {
  return (
    <div className="flex items-center justify-center h-screen">
      <Spinner />

    </div>
  )
}
