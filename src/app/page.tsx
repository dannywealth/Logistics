import { Booking } from "@/components/Booking";
import { Coverage } from "@/components/Coverage";
import { Faq } from "@/components/Faq";
import { FinalCta } from "@/components/FinalCta";
import { Hero } from "@/components/Hero";
import { HowItWorks } from "@/components/HowItWorks";
import { Industries } from "@/components/Industries";
import { Services } from "@/components/Services";
import { Testimonials } from "@/components/Testimonials";
import { Tracking } from "@/components/Tracking";
import { Why } from "@/components/Why";

export default function Home() {
  return (
    <>
      <Hero />
      <Booking />
      <Services />
      <Why />
      <HowItWorks />
      <Tracking />
      <Industries />
      <Coverage />
      <Testimonials />
      <Faq />
      <FinalCta />
    </>
  );
}
