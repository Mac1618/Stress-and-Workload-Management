// Illustrative-only content that was never wired to a context — kept as-is.
// Real data (tasks, notifications, the logged-in user, stress results, etc.)
// now comes from Supabase; see src/context/*.tsx.

export const todaySchedule = [
  {
    time: "8:00 AM",
    title: "General Mathematics",
    subtitle: "Assignment",
  },
  {
    time: "10:00 AM",
    title: "Oral Communication",
    subtitle: "Group Presentation",
  },
  {
    time: "1:00 PM",
    title: "Research Project",
    subtitle: "Data Gathering",
  },
  {
    time: "3:00 PM",
    title: "Physical Education",
    subtitle: "Exercise and Reflection",
  },
];

export const tasksOverview = {
  completed: 6,
  inProgress: 6,
  pending: 5,
  notStarted: 1,
};

export const stressCheckinHistory = [
  { date: "May 6", value: 35 },
  { date: "May 8", value: 68 },
  { date: "May 10", value: 30 },
  { date: "May 12", value: 55 },
];

export const upcomingDeadlines = [
  {
    title: "General Mathematics Assignment",
    date: "May 13, 2025",
    time: "2:00 PM",
    priority: "High" as const,
  },
  {
    title: "Research Project - Data Gathering",
    date: "May 16, 2025",
    time: "11:59 PM",
    priority: "High" as const,
  },
  {
    title: "Science Quiz",
    date: "May 17, 2025",
    time: "9:00 AM",
    priority: "Medium" as const,
  },
];

export const dashboardSummary = {
  tasksToday: 6,
  tasksTodayCompleted: 3,
  pendingTasks: 12,
  tasksDueToday: 2,
};

export const stressWorkloadTrend = [
  { date: "Apr 13", stress: 2.4, workload: 55 },
  { date: "Apr 16", stress: 3.1, workload: 70 },
  { date: "Apr 19", stress: 2.2, workload: 60 },
  { date: "Apr 22", stress: 3.4, workload: 78 },
  { date: "Apr 25", stress: 2.6, workload: 65 },
  { date: "Apr 28", stress: 1.6, workload: 45 },
  { date: "May 1", stress: 4.2, workload: 95 },
  { date: "May 4", stress: 3, workload: 80 },
  { date: "May 7", stress: 2.3, workload: 68 },
  { date: "May 10", stress: 3.2, workload: 82 },
  { date: "May 12", stress: 2.8, workload: 75 },
];
