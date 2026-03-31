import DashboardLayout from "@/components/layout/DashboardLayout";

/**
 * Dashboard layout route segment.
 * All /dashboard/* pages share this layout with sidebar & header.
 */
export default function Layout({ children }: { children: React.ReactNode }) {
    return <DashboardLayout>{children}</DashboardLayout>;
}
