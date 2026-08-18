import { Link } from "react-router-dom";
import { Layout } from "../components/layout/Layout";
import { Button } from "../components/common";

export function NotFoundPage() {
  return (
    <Layout>
      <div className="mx-auto flex max-w-md flex-col items-center gap-4 py-16 text-center">
        <h1 className="text-4xl font-bold text-ink-900">404</h1>
        <p className="text-ink-600">This page doesn&apos;t exist.</p>
        <Link to="/">
          <Button>Back to home</Button>
        </Link>
      </div>
    </Layout>
  );
}
