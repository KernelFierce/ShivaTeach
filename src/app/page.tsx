import { Button } from "@/components/ui/button";

export default function HomePage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-24">
      <h1 className="text-4xl font-bold mb-4">Welcome</h1>
      <p className="text-muted-foreground mb-8">Start building your new app</p>
      <Button>Get Started</Button>
    </main>
  );
}
