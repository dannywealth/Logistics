import Link from "next/link";

export default function NotFound() {
  return (
    <section className="section page">
      <div className="wrap">
        <h1>This page is not on our route</h1>
        <p className="lead">The address may have changed. Head back home or track a shipment instead.</p>
        <div className="btn-row" style={{ marginTop: 32 }}>
          <Link href="/" className="btn btn-primary">
            Go to homepage
          </Link>
          <Link href="/track" className="btn btn-outline">
            Track Shipment
          </Link>
        </div>
      </div>
    </section>
  );
}
