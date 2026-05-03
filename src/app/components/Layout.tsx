import { Outlet } from "react-router";
import { BottomNav } from "./BottomNav";

export function Layout() {
  return (
    <div className="flex justify-center min-h-screen bg-gray-100">
      <div className="relative w-full max-w-[430px] min-h-screen bg-[#F5F3FF] flex flex-col overflow-hidden shadow-2xl">
        <main className="flex-1 overflow-y-auto pb-24">
          <Outlet />
        </main>
        <BottomNav />
      </div>
    </div>
  );
}
