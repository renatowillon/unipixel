import Link from "next/link";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

const faq = [
  {
    q: "Como criar um evento (album)?",
    a: "No dashboard, use Quick Actions e clique em Criar um Evento (Album).",
  },
  {
    q: "Como pegar o link publico do album?",
    a: "No card do album, abra Acoes e clique em Copiar link publico.",
  },
  {
    q: "Como buscar fotos por selfie?",
    a: "Abra o link publico do album e use a secao Buscar minhas fotos.",
  },
];

export default function AdminHelpPage() {
  return (
    <main className="mx-auto max-w-4xl space-y-6 px-5 py-8">
      <header className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-semibold">Help</h1>
          <p className="text-sm text-[var(--text-secondary)]">FAQ com orientacoes rapidas.</p>
        </div>
        <Link href="/dashboard">
          <Button variant="secondary">Voltar ao dashboard</Button>
        </Link>
      </header>
      <section className="space-y-3">
        {faq.map((item) => (
          <Card key={item.q} className="p-4">
            <p className="font-semibold">{item.q}</p>
            <p className="mt-2 text-sm text-[var(--text-secondary)]">{item.a}</p>
          </Card>
        ))}
      </section>
    </main>
  );
}
