import { Card, CardContent, CardHeader } from "@/components/ui/card";

function Skel({ className }: { className: string }) {
  return <div className={`animate-pulse rounded bg-white/10 ${className}`} />;
}

export default function Loading() {
  return (
    <div className="grid gap-4 md:grid-cols-12">
      {[1, 2, 3].map((i) => (
        <Card key={i} className="border-white/10 bg-background/40 backdrop-blur-md md:col-span-4">
          <CardHeader className="space-y-2">
            <Skel className="h-4 w-28" />
            <Skel className="h-3 w-40" />
          </CardHeader>
          <CardContent className="space-y-3">
            <Skel className="h-10 w-24" />
            <Skel className="h-2 w-full" />
          </CardContent>
        </Card>
      ))}

      <Card className="border-white/10 bg-background/40 backdrop-blur-md md:col-span-12">
        <CardHeader className="space-y-2">
          <Skel className="h-4 w-56" />
          <Skel className="h-3 w-72" />
        </CardHeader>
        <CardContent className="space-y-2">
          <Skel className="h-14 w-full" />
          <Skel className="h-14 w-full" />
          <Skel className="h-14 w-full" />
        </CardContent>
      </Card>
    </div>
  );
}
