import { createBrowserRouter, Navigate, Outlet, useLocation } from "react-router-dom";
import { AppProviders, useAuth } from "./providers";
import { AuthPage } from "../features/auth/AuthPage";
import { CourseLayout } from "../features/course/CourseLayout";
import { CourseProvider, useCourse } from "../features/course/CourseContext";
import { CapstoneStudio } from "../features/capstone/CapstoneStudio";
import { C } from "../features/fme/types";

// FME Screens
import { LandingScreen } from "../features/course/screens/landing";
import { OnboardingScreen } from "../features/course/screens/onboarding";
import { DiagnosticScreen } from "../features/course/screens/diagnostic";
import { CertificateScreen } from "../features/course/screens/certificate";
import { DashboardScreen } from "../features/course/screens/dashboard";
import { LearningMapScreen } from "../features/course/screens/learning-map";
import { ModuleIndexScreen } from "../features/course/screens/module-index";
import { ModuleDetailScreen } from "../features/course/screens/module-detail";
import { LessonScreen } from "../features/course/screens/lesson";
import { CaseStudyScreen } from "../features/course/screens/case-study";
import { SimulationScreen } from "../features/course/screens/simulation";
import { QuizScreen } from "../features/course/screens/quiz";
import { EvidenceLibraryScreen } from "../features/course/screens/evidence-library";
import { BenchmarkBuilderScreen } from "../features/course/screens/benchmark-builder";
import { RiskDashboardScreen } from "../features/course/screens/risk-dashboard";
import { PortfolioScreen } from "../features/course/screens/portfolio";
import { GlossaryScreen } from "../features/course/screens/glossary";
import { SourcesScreen } from "../features/course/screens/sources";
import { ContentQAScreen } from "../features/course/screens/content-qa";

export function ProtectedRoute() {
  const { isAuthenticated, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background p-4">
        <div className="text-center space-y-2">
          <p className="text-xs font-semibold uppercase tracking-widest text-primary">Loading</p>
          <h1 className="text-xl font-semibold text-foreground">Restoring your session…</h1>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return <Outlet />;
}

function WithProps({ Screen }: { Screen: React.FC<any> }) {
  const { props } = useCourse();
  return <Screen {...props} />;
}

function FullScreenWrapper({ Screen }: { Screen: React.FC<any> }) {
  const { props, state } = useCourse();
  const c = C(state.dark);
  return (
    <div style={{ minHeight: "100vh", background: c.bg, overflowY: "auto" }}>
      <Screen {...props} />
    </div>
  );
}

export const router = createBrowserRouter(
  [
    {
      element: (
        <AppProviders>
          <Outlet />
        </AppProviders>
      ),
      children: [
        { path: "/", element: <Navigate to="/learn/courses/fme" replace /> },
        { path: "/login", element: <AuthPage mode="login" /> },
        { path: "/signup", element: <AuthPage mode="signup" /> },
        {
          element: <ProtectedRoute />,
          children: [
            {
              path: "/learn/courses/fme",
              element: (
                <CourseProvider>
                  <Outlet />
                </CourseProvider>
              ),
              children: [
                { index: true, element: <FullScreenWrapper Screen={LandingScreen} /> },
                { path: "onboarding", element: <FullScreenWrapper Screen={OnboardingScreen} /> },
                { path: "diagnostic", element: <FullScreenWrapper Screen={DiagnosticScreen} /> },
                { path: "certificate", element: <FullScreenWrapper Screen={CertificateScreen} /> },
                {
                  element: <CourseLayout />,
                  children: [
                    { path: "course/dashboard", element: <WithProps Screen={DashboardScreen} /> },
                    { path: "course/map", element: <WithProps Screen={LearningMapScreen} /> },
                    { path: "course/modules", element: <WithProps Screen={ModuleIndexScreen} /> },
                    { path: "course/module", element: <WithProps Screen={ModuleDetailScreen} /> },
                    { path: "course/lesson", element: <WithProps Screen={LessonScreen} /> },
                    { path: "course/case-study", element: <WithProps Screen={CaseStudyScreen} /> },
                    { path: "course/simulation", element: <WithProps Screen={SimulationScreen} /> },
                    { path: "course/quiz", element: <WithProps Screen={QuizScreen} /> },
                    { path: "course/evidence", element: <WithProps Screen={EvidenceLibraryScreen} /> },
                    { path: "course/benchmark", element: <WithProps Screen={BenchmarkBuilderScreen} /> },
                    { path: "course/risk", element: <WithProps Screen={RiskDashboardScreen} /> },
                    { path: "course/portfolio", element: <WithProps Screen={PortfolioScreen} /> },
                    { path: "course/glossary", element: <WithProps Screen={GlossaryScreen} /> },
                    { path: "course/sources", element: <WithProps Screen={SourcesScreen} /> },
                    { path: "course/content-qa", element: <WithProps Screen={ContentQAScreen} /> },
                  ],
                },
              ],
            },
            { path: "/capstone", element: <CapstoneStudio /> },
            { path: "/capstone/:section", element: <CapstoneStudio /> },
          ],
        },
        { path: "*", element: <Navigate to="/learn/courses/fme" replace /> },
      ],
    },
  ],
  { basename: import.meta.env.BASE_URL },
);
