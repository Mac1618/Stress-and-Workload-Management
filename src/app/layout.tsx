import type { Metadata } from "next";
import "./globals.css";
import { ThemeProvider } from "@/context/theme-context";
import { AuthProvider } from "@/context/auth-context";
import { TasksProvider } from "@/context/tasks-context";
import { NotificationsProvider } from "@/context/notifications-context";
import { StressResultsProvider } from "@/context/stress-results-context";
import { WorkloadConfigProvider } from "@/context/workload-config-context";
import { GroupsProvider } from "@/context/groups-context";
import { StressConfigProvider } from "@/context/stress-config-context";
import { RecommendationsConfigProvider } from "@/context/recommendations-config-context";
import { APP_NAME } from "@/lib/labels";
import { isSupabaseConfigured } from "@/lib/supabase/is-configured";
import { SupabaseSetupNotice } from "@/components/setup/supabase-setup-notice";

export const metadata: Metadata = {
  title: APP_NAME,
  description: "Track, manage, and stay on top of academic workload and stress.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col">
        <ThemeProvider>
          {isSupabaseConfigured ? (
            <AuthProvider>
              <TasksProvider>
                <StressResultsProvider>
                  {/* NotificationsProvider sits inside Tasks and StressResults:
                      it derives "due soon" / "overdue" / "high stress" alerts
                      from both. */}
                  <NotificationsProvider>
                    {/* WorkloadConfigProvider wraps GroupsProvider: Groups
                        reuses computeWorkloadLevel to show live roster stats. */}
                    <WorkloadConfigProvider>
                      <GroupsProvider>
                        <StressConfigProvider>
                          <RecommendationsConfigProvider>
                            {children}
                          </RecommendationsConfigProvider>
                        </StressConfigProvider>
                      </GroupsProvider>
                    </WorkloadConfigProvider>
                  </NotificationsProvider>
                </StressResultsProvider>
              </TasksProvider>
            </AuthProvider>
          ) : (
            <SupabaseSetupNotice />
          )}
        </ThemeProvider>
      </body>
    </html>
  );
}
