import { ListTodo, StickyNote, History, UserRound } from "lucide-react";

export const appNavigation = [
  {
    to: "/",
    label: "My tasks",
    mobileLabel: "Tasks",
    icon: ListTodo,
    end: true,
  },
  {
    to: "/notes",
    label: "Notes",
    mobileLabel: "Notes",
    icon: StickyNote,
  },
  {
    to: "/history",
    label: "History",
    mobileLabel: "History",
    icon: History,
  },
];

export const mobileNavigation = [
  ...appNavigation,
  {
    to: "/profile",
    label: "Profile",
    mobileLabel: "Profile",
    icon: UserRound,
  },
];
