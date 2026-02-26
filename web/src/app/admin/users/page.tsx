"use client";

import Link from "next/link";
import { useAdminGetUsersQuery } from "@/lib/apiSlice";

type User = {
  id: string;
  email: string;
  name: string | null;
  lastName: string | null;
  createdAt: string;
  _count?: { orders: number };
};

export default function AdminUsersPage() {
  const { data, isLoading } = useAdminGetUsersQuery({});
  const usersData = data as { data?: User[] } | undefined;
  const users = usersData?.data ?? [];

  if (isLoading) return <div className="py-8">Cargando...</div>;

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Usuarios</h1>
      <div className="border rounded-lg overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-neutral-50">
            <tr>
              <th className="text-left p-3">Email</th>
              <th className="text-left p-3">Nombre</th>
              <th className="text-right p-3">Pedidos</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id} className="border-t">
                <td className="p-3">{u.email}</td>
                <td className="p-3">
                  {u.name || u.lastName ? `${u.name ?? ""} ${u.lastName ?? ""}`.trim() : "—"}
                </td>
                <td className="p-3 text-right">{u._count?.orders ?? 0}</td>
                <td className="p-3">
                  <Link href={`/admin/users/${u.id}`} className="text-primary hover:underline">
                    Ver pedidos
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
