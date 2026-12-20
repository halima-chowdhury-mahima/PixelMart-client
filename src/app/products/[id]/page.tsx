
import { Suspense } from "react";
import ProductDetails from "./ProductDetails";

type PageProps = {
  params: Promise<{
    id: string;
  }>;
};

function ProductLoading() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-cream">
      <p className="text-sm text-muted">Loading product...</p>
    </main>
  );
}

async function ProductContent({ params }: PageProps) {
  const { id } = await params;

  return <ProductDetails id={id} />;
}

export default function Page({ params }: PageProps) {
  return (
    <Suspense fallback={<ProductLoading />}>
      <ProductContent params={params} />
    </Suspense>
  );
}
