import { formatSek } from "@/lib/format";

export default function HomePage() {
  return (
    <main>
      <h1 className="text-3xl font-semibold tracking-tight">
        True monthly cost
      </h1>
      <p className="mt-4 text-lg">
        See what a home in Sweden could really cost each month, explained in
        simple English.
      </p>
      <p className="mt-4">
        Coming soon. A result will look like this:{" "}
        <strong>{formatSek(17550)} per month</strong>.
      </p>
    </main>
  );
}
