import { validateEnquiry } from "@/lib/validation";
import { handleSubmission } from "@/lib/webhook";

export const POST = (req: Request) => handleSubmission(req, process.env.CONTACT_WEBHOOK_URL, validateEnquiry);
