import { auth } from "@/src/lib/auth";
import {
  deleteAddress,
  setDefaultAddress,
  updateAddress,
} from "@/src/lib/shop/addresses";
import { validateAddress } from "@/src/lib/shop/validate";

type Context = { params: Promise<{ id: string }> };

async function userOf(request: Request) {
  const session = await auth.api.getSession({ headers: request.headers });
  return session?.user.profileCompletedAt ? session.user : null;
}

const parseId = async ({ params }: Context) => {
  const id = Number((await params).id);
  return Number.isInteger(id) && id > 0 ? id : null;
};

/** Edit an address, or make it the default one with { "isDefault": true } */
export async function PUT(request: Request, context: Context) {
  const user = await userOf(request);
  if (!user) return Response.json({ error: "unauthorized" }, { status: 401 });
  const id = await parseId(context);
  if (!id) return Response.json({ error: "not_found" }, { status: 404 });

  const body = (await request.json().catch(() => null)) as Record<
    string,
    unknown
  > | null;

  if (body?.isDefault === true && Object.keys(body).length === 1) {
    return setDefaultAddress(user.id, id)
      ? Response.json({ ok: true })
      : Response.json({ error: "not_found" }, { status: 404 });
  }

  const checked = validateAddress(body);
  if (!checked.ok)
    return Response.json({ errors: checked.errors }, { status: 422 });

  const address = updateAddress(user.id, id, checked.data);
  return address
    ? Response.json({ address })
    : Response.json({ error: "not_found" }, { status: 404 });
}

export async function DELETE(request: Request, context: Context) {
  const user = await userOf(request);
  if (!user) return Response.json({ error: "unauthorized" }, { status: 401 });
  const id = await parseId(context);
  if (!id) return Response.json({ error: "not_found" }, { status: 404 });

  return deleteAddress(user.id, id)
    ? Response.json({ ok: true })
    : Response.json({ error: "not_found" }, { status: 404 });
}
