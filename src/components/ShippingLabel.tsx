import { placeCode } from "@/content/coverage";
import { site } from "@/content/site";
import { LogoMark } from "./Logo";

/** Decorative bars derived from the text, so each label looks like its own. */
export function Barcode({ text }: { text: string }) {
  let seed = 7;
  for (const c of text) seed = (seed * 31 + c.charCodeAt(0)) >>> 0;
  let x = 0;
  const bars = [];
  while (x < 196) {
    seed = (seed * 1103515245 + 12345) >>> 0;
    const w = 1 + ((seed >>> 16) % 4);
    const gap = 1 + ((seed >>> 20) % 3);
    bars.push(<rect key={x} x={x} width={w} height="40" />);
    x += w + gap;
  }
  return (
    <svg className="barcode" viewBox="0 0 200 40" preserveAspectRatio="none" aria-hidden="true">
      {bars}
    </svg>
  );
}

export function ShippingLabel({
  from,
  to,
  packageType,
  weight,
  speed,
  recipient,
  stamp,
}: {
  from: string;
  to: string;
  packageType: string;
  weight: string;
  speed: string;
  recipient: string;
  stamp?: string;
}) {
  const a = placeCode(from);
  const b = placeCode(to);
  return (
    <div className="waybill" aria-hidden="true">
      <div className="waybill-head">
        <span>
          <LogoMark size={22} /> {site.name}
        </span>
        <span>{speed}</span>
      </div>
      <div className="waybill-route">
        <strong key={`a${a}`}>{a}</strong>
        <span className="waybill-line" />
        <strong key={`b${b}`}>{b}</strong>
      </div>
      <dl>
        <div>
          <dt>From</dt>
          <dd>{from || "Pickup location"}</dd>
        </div>
        <div>
          <dt>To</dt>
          <dd>{to || "Delivery destination"}</dd>
        </div>
        <div>
          <dt>Package</dt>
          <dd>{packageType || "Package type"}</dd>
        </div>
        <div>
          <dt>Weight</dt>
          <dd>{weight || "0"} kg</dd>
        </div>
        <div className="wide">
          <dt>Sender</dt>
          <dd>{recipient || "Your name"}</dd>
        </div>
      </dl>
      <Barcode text={`${from}${to}${weight}${packageType}`} />
      {stamp && <span className="stamp">{stamp}</span>}
    </div>
  );
}
