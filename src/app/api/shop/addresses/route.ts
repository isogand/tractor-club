import { auth } from "@/src/lib/auth";
import {
  AddressLimitError,
  createAddress,
  listAddresses,
} from "@/src/lib/shop/addresses";
import { validateAddress } from "@/src/lib/shop/validate";

async function userOf(request: Request) {
  const session = await auth.api.getSession({ headers: request.headers });
  return session?.user.profileCompletedAt ? session.user : null;
}

/** The saved addresses of the signed-in user */
export async function GET(request: Request) {
  const user = await userOf(request);
  if (!user) return Response.json({ error: "unauthorized" }, { status: 401 });
  return Response.json({ addresses: listAddresses(user.id) });
}

/** Saves a new address (the first one becomes the default) */
export async function POST(request: Request) {
  const user = await userOf(request);
  if (!user) return Response.json({ error: "unauthorized" }, { status: 401 });

  const checked = validateAddress(await request.json().catch(() => null));
  if (!checked.ok)
    return Response.json({ errors: checked.errors }, { status: 422 });

  try {
    return Response.json(
      { address: createAddress(user.id, checked.data) },
      { status: 201 },
    );
  } catch (error) {
    if (error instanceof AddressLimitError) {
      return Response.json({ error: "limit" }, { status: 409 });
    }
    throw error;
  }
}
