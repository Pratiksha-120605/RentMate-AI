export function Footer() {
  return (
    <footer className="border-t bg-background px-6 py-4 text-xs text-muted-foreground">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p>© {new Date().getFullYear()} RentMate AI. All rights reserved.</p>
        <p>Built with AI-powered compatibility matching.</p>
      </div>
    </footer>
  );
}
