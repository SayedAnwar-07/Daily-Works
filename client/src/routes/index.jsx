import { createBrowserRouter } from "react-router-dom";

import MainLayout from "@/layout/MainLayout";
import AppLayout from "@/layout/AppLayout";

import ProtectedLayout from "@/components/auth/ProtectedLayout";

import SignInPage from "@/pages/SignInPage";
import SignUpPage from "@/pages/SignUpPage";
import CompleteRegistrationPage from "@/pages/CompleteRegistrationPage";

import DashboardPage from "@/pages/DashboardPage";
import NotesPage from "@/pages/NotesPage";
import HistoryPage from "@/pages/HistoryPage";
import ProfilePage from "@/pages/ProfilePage";

import NotFoundPage from "@/pages/NotFoundPage";

const router = createBrowserRouter([
  {
    path: "/",
    element: <MainLayout />,
    children: [
      {
        path: "sign-in/*",
        element: <SignInPage />,
      },
      {
        path: "sign-up/*",
        element: <SignUpPage />,
      },
      {
        path: "complete-registration",
        element: <CompleteRegistrationPage />,
      },

      // AUTHENTICATION GUARD
      {
        element: <ProtectedLayout />,
        children: [
          // PERSISTENT APPLICATION SHELL
          {
            element: <AppLayout />,
            children: [
              {
                index: true,
                element: <DashboardPage />,
              },
              {
                path: "notes",
                element: <NotesPage />,
              },
              {
                path: "history",
                element: <HistoryPage />,
              },
              {
                path: "profile",
                element: <ProfilePage />,
              },
            ],
          },
        ],
      },

      {
        path: "*",
        element: <NotFoundPage />,
      },
    ],
  },
]);

export default router;
