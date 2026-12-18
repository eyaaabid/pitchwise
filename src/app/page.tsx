export default function Home() {
  return (
    <main className="p-10">
      <h1 className="font-heading text-3xl font-bold">Pitchwise</h1>
      <p className="mt-2 text-muted">Fonts and colors are working.</p>
      <button className="mt-4 rounded-lg bg-accent px-4 py-2 text-accent-foreground">
        Test button
      </button>
      <pre className="mt-4 font-mono text-sm">const ready = true;</pre>
    </main>
  );
}