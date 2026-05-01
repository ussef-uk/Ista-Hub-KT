"use client"

import { useCallback, useEffect, useState } from "react";
import { AdminGuard } from "@/components/auth/AdminGuard";
import { profilesService } from "@/lib/services/profiles.service";
import { resourcesService } from "@/lib/services/resources.service";
import { marketplaceService } from "@/lib/services/marketplace.service";

// Skeletons
function SkeletonCard() {
  return <div className="h-24 bg-gray-200 dark:bg-gray-800 rounded animate-pulse" />;
}

function SkeletonRow() {
  return (
    <tr className="border-t animate-pulse">
      <td className="p-4"><div className="h-4 bg-gray-200 dark:bg-gray-700 w-1/3 mb-2 rounded" /><div className="h-3 bg-gray-100 dark:bg-gray-800 w-1/4 rounded" /></td>
      <td className="p-4"><div className="h-4 bg-gray-200 dark:bg-gray-700 w-1/2 rounded" /></td>
      <td className="p-4 text-right"><div className="h-8 bg-gray-200 dark:bg-gray-700 w-24 ml-auto rounded" /></td>
    </tr>
  );
}

interface AdminUser {
  full_name: string | null;
  id: string;
  role: string;
}

interface AdminResource {
  id: string;
  title: string;
  type: string;
}

interface AdminMarketplaceItem {
  category: string | null;
  id: string;
  title: string;
}

type AdminActionType = "delete-resource" | "delete-item" | "promote" | "demote";

interface AdminAction {
  id: string;
  title?: string;
  type: AdminActionType;
}

export default function AdminDashboardPage() {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [resources, setResources] = useState<AdminResource[]>([]);
  const [items, setItems] = useState<AdminMarketplaceItem[]>([]);
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [targetAction, setTargetAction] = useState<AdminAction | null>(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const usersData = await profilesService.getAllUsers();
      const resData = await resourcesService.getAllResources();
      const mktData = await marketplaceService.getAllItems();

      setUsers((usersData || []) as AdminUser[]);
      setResources((resData || []) as AdminResource[]);
      setItems((mktData || []) as AdminMarketplaceItem[]);
    } catch (err) {
      console.error(err);
      alert("Error loading admin data.");
    } finally { 
      setLoading(false); 
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      void fetchData();
    }, 0);
    return () => clearTimeout(timer);
  }, [fetchData]);

  const confirmAction = async () => {
    if (!targetAction) return;
    const { type, id } = targetAction;

    try {
      if (type === "delete-resource") {
        await resourcesService.deleteResourceAdmin(id);
        setResources(prev => prev.filter(r => r.id !== id));
      } else if (type === "delete-item") {
        await marketplaceService.deleteItemAdmin(id);
        setItems(prev => prev.filter(i => i.id !== id));
      } else if (type === "promote") {
        await profilesService.updateUserRole(id, "admin");
        setUsers(prev => prev.map(u => u.id === id ? { ...u, role: "admin" } : u));
      } else if (type === "demote") {
        await profilesService.updateUserRole(id, "user");
        setUsers(prev => prev.map(u => u.id === id ? { ...u, role: "user" } : u));
      }
      // Action successful toast logic here (omitted for brevity)
    } catch (err) {
      console.error(err);
      alert("Action failed. See console.");
    } finally { 
      setModalOpen(false); 
      setTargetAction(null); 
    }
  };

  const handleAction = (type: AdminActionType, id: string, title?: string) => { 
    setTargetAction({ type, id, title }); 
    setModalOpen(true); 
  };

  return (
    <AdminGuard>
      <div className="p-8 max-w-7xl mx-auto space-y-12">
        <h1 className="text-3xl font-bold mb-6">Admin Dashboard</h1>
        
        <div className="grid grid-cols-3 gap-6">
          {loading ? (
             <><SkeletonCard /><SkeletonCard /><SkeletonCard /></>
          ) : (
            <>
              <div className="p-6 border rounded-lg shadow-sm"><h2>Total Users</h2><p className="text-4xl">{users.length}</p></div>
              <div className="p-6 border rounded-lg shadow-sm"><h2>Resources</h2><p className="text-4xl">{resources.length}</p></div>
              <div className="p-6 border rounded-lg shadow-sm"><h2>Marketplace</h2><p className="text-4xl">{items.length}</p></div>
            </>
          )}
        </div>

        <div>
          <h2 className="text-2xl font-semibold mb-4">Users</h2>
          <div className="overflow-x-auto border rounded shadow-sm">
            <table className="w-full text-left">
              <thead><tr className="bg-gray-100"><th className="p-4">Name/ID</th><th className="p-4">Role</th><th className="p-4 text-right">Actions</th></tr></thead>
              <tbody>
                {loading ? (
                   <><SkeletonRow /><SkeletonRow /><SkeletonRow /></>
                ) : (
                  users.map(u => (
                    <tr key={u.id} className="border-t">
                      <td className="p-4">{u.full_name || "Unnamed"} <br/><small className="text-gray-400">{u.id}</small></td>
                      <td className="p-4">{u.role}</td>
                      <td className="p-4 text-right">
                        {u.role === "admin" ? (
                          <button onClick={() => handleAction("demote", u.id, u.full_name || u.id)} className="px-3 py-1 bg-yellow-100 text-yellow-600 rounded text-sm hover:bg-yellow-200">Demote</button>
                        ) : (
                          <button onClick={() => handleAction("promote", u.id, u.full_name || u.id)} className="px-3 py-1 bg-blue-100 text-blue-600 rounded text-sm hover:bg-blue-200">Promote</button>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div>
          <h2 className="text-2xl font-semibold mb-4">Resources</h2>
          <div className="overflow-x-auto border rounded shadow-sm">
            <table className="w-full text-left">
              <thead><tr className="bg-gray-100"><th className="p-4">Title</th><th className="p-4">Type</th><th className="p-4 text-right">Actions</th></tr></thead>
              <tbody>
                {loading ? (
                   <><SkeletonRow /><SkeletonRow /><SkeletonRow /></>
                ) : (
                  resources.map(r => (
                    <tr key={r.id} className="border-t">
                      <td className="p-4">{r.title}</td><td className="p-4">{r.type}</td>
                      <td className="p-4 text-right"><button onClick={() => handleAction("delete-resource", r.id, r.title)} className="px-3 py-1 bg-red-100 text-red-600 rounded text-sm hover:bg-red-200">Delete</button></td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div>
           <h2 className="text-2xl font-semibold mb-4">Marketplace Items</h2>
           <div className="overflow-x-auto border rounded shadow-sm">
             <table className="w-full text-left">
              <thead><tr className="bg-gray-100"><th className="p-4">Title</th><th className="p-4">Category</th><th className="p-4 text-right">Actions</th></tr></thead>
              <tbody>
                {loading ? (
                   <><SkeletonRow /><SkeletonRow /><SkeletonRow /></>
                ) : (
                  items.map(m => (
                    <tr key={m.id} className="border-t">
                      <td className="p-4">{m.title}</td><td className="p-4">{m.category}</td>
                      <td className="p-4 text-right"><button onClick={() => handleAction("delete-item", m.id, m.title)} className="px-3 py-1 bg-red-100 text-red-600 rounded text-sm hover:bg-red-200">Delete</button></td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {modalOpen && targetAction && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4">
            <div className="bg-white p-8 rounded shadow-lg max-w-sm w-full">
              <h3 className="text-xl font-bold mb-2">Confirm Action</h3>
              <p className="text-gray-600 mb-6 mt-2">
                Are you sure you want to <strong>{targetAction.type.replace("-", " ")}</strong>{' '}
                {targetAction.title && <span>&apos;{targetAction.title}&apos;</span>}? This action cannot be easily undone.
              </p>
              <div className="flex justify-end gap-3">
                <button onClick={() => setModalOpen(false)} className="px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded">Cancel</button>
                <button onClick={confirmAction} className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded">Confirm</button>
              </div>
            </div>
          </div>
        )}
      </div>
    </AdminGuard>
  );
}
