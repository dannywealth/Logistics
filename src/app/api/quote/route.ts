import { validateBooking } from "@/lib/validation";
import { handleSubmission } from "@/lib/webhook";

export const POST = (req: Request) => handleSubmission(req, process.env.QUOTE_WEBHOOK_URL, validateBooking);
