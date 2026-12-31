import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Booking } from "@/components/Booking";
import { HowItWorks } from "@/components/HowItWorks";
import { services } from "@/content/services";
import { PlayText } from "@/components/PlayText";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => services.map(({ slug }) => ({ slug }));

const find = async (params: Props["params"]) => {
  const { slug } = await params;
  return services.find((s) => s.slug === slug);
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const service = await find(params);
  return { title: service?.title, description: service?.description };
}

export default async function ServicePage({ params }: Props) {
  const service = await find(params);
  if (!service) notFound();
  return (
    <>
      <section className="section page">
        <div className="wrap split center">
          <div>
            <h1>
              <PlayText text={service.title} />
            </h1>
            <p className="lead">{service.description}</p>
            <div className="btn-row">
              <Link href="#book" className="btn btn-primary">
                Book a delivery
              </Link>
              <Link href="/contact" className="btn btn-outline">
                Talk to our team
              </Link>
            </div>
          </div>
          <div className="service-hero-photo">
            <Image src={service.image} alt={service.alt} fill priority sizes="(max-width: 1000px) 100vw, 52vw" />
          </div>
        </div>
      </section>
      <HowItWorks />
      <div className="booking-wrap">
        <Booking defaultSpeed={service.slug === "same-day-delivery" ? "same-day" : "standard"} />
      </div>
    </>
  );
}
