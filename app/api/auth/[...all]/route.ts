import { auth } from "@/lib/access/auth";
import { errorCode, log } from "@/lib/log";
import { toNextJsHandler } from "better-auth/next-js";

const methods = toNextJsHandler(auth);

// NFR-7, AD-31: an error other than an APIError leaves better-auth's handler (onAPIError.throw) and
// reaches a log only here, as an event and its code, answered as the 500 with no body.
async function handle(method: "GET" | "POST", request: Request): Promise<Response> {
  try {
    return await methods[method](request);
  } catch (error) {
    log("auth_request_failed", { code: errorCode(error) });
    return new Response(null, { status: 500 });
  }
}

export const GET = (request: Request) => handle("GET", request);
export const POST = (request: Request) => handle("POST", request);
