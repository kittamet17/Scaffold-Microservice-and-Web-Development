import { Elysia, t } from "elysia";

interface SessionUser {
  id: string;
  role: "buyer" | "admin";
}

const DEMO_SESSIONS: Record<string, SessionUser> = {
  "buyer-token": { id: "user_buyer_01", role: "buyer" },
  "admin-token": { id: "user_admin_01", role: "admin" },
};

const ErrorResponseSchema = t.Object({
  error: t.Object({
    code: t.String(),
    message: t.String(),
  }),
});

export const authDemoRoutes = new Elysia({ prefix: "/api/v1/week7/demo" })
  .derive(({ cookie }) => {
    const token = cookie?.demo_session?.value;
    const currentUser: SessionUser | null =
      typeof token === "string" ? (DEMO_SESSIONS[token] ?? null) : null;
    return { currentUser };
  })
  .get(
    "/resources",
    ({ currentUser, set }) => {
      if (!currentUser) {
        set.status = 401;
        return {
          error: {
            code: "UNAUTHENTICATED",
            message: "Valid demo_session cookie is required.",
          },
        };
      }

      return {
        data: [
          { id: "res-1", name: "Public Catalog Summary" },
          { id: "res-2", name: "Member Order History" },
        ],
        viewer: currentUser,
      };
    },
    {
      response: {
        200: t.Object({
          data: t.Array(
            t.Object({
              id: t.String(),
              name: t.String(),
            }),
          ),
          viewer: t.Object({
            id: t.String(),
            role: t.Union([t.Literal("buyer"), t.Literal("admin")]),
          }),
        }),
        401: ErrorResponseSchema,
      },
    },
  )
  .get(
    "/admin/audit",
    ({ currentUser, set }) => {
      if (!currentUser) {
        set.status = 401;
        return {
          error: {
            code: "UNAUTHENTICATED",
            message: "Valid demo_session cookie is required.",
          },
        };
      }

      if (currentUser.role !== "admin") {
        set.status = 403;
        return {
          error: {
            code: "FORBIDDEN",
            message: "Admin role is required to access audit logs.",
          },
        };
      }

      return {
        allowed: true as const,
        actor: {
          id: currentUser.id,
          role: "admin" as const,
        },
      };
    },
    {
      response: {
        200: t.Object({
          allowed: t.Literal(true),
          actor: t.Object({
            id: t.String(),
            role: t.Literal("admin"),
          }),
        }),
        401: ErrorResponseSchema,
        403: ErrorResponseSchema,
      },
    },
  );