import { Mascot } from "@/components/brand";
import { ButtonLink } from "@/components/ui";

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-dvh max-w-md flex-col items-center justify-center px-5 text-center">
      <Mascot mood="listening" className="h-32" />
      <h1 className="mt-4 text-3xl font-black">Hmm, nothing here</h1>
      <p className="mt-1 text-ink-soft">That page doesn&apos;t exist or isn&apos;t yours.</p>
      <ButtonLink href="/home" className="mt-6">Go home</ButtonLink>
    </div>
  );
}
