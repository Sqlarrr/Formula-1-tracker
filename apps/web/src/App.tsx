import { useEffect } from "react";
import { BrowserRouter, Link, Navigate, Route, Routes, useLocation } from "react-router";
import { RacePage } from "./features/races/RacePage";
import { CalendarPage } from "./features/seasons/CalendarPage";

const calendarPath = "/calendar/2026";

export function App() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <header className="border-b border-divider bg-graphite">
        <nav
          aria-label="Main navigation"
          className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-4 sm:px-8"
        >
          <Link to={calendarPath} className="flex items-center gap-2.5 font-bold tracking-tight">
            <span aria-hidden="true" className="h-4 w-1.5 -skew-x-12 rounded-sm bg-coral" />
            Formula 1 Tracker
          </Link>
          <Link to={calendarPath} className="text-sm font-semibold text-muted hover:text-cream">
            Calendar
          </Link>
        </nav>
      </header>

      <main className="mx-auto max-w-6xl px-5 pb-16 pt-10 sm:px-8 sm:pt-14">
        <Routes>
          <Route path="/" element={<Navigate to={calendarPath} replace />} />
          <Route path="/calendar" element={<Navigate to={calendarPath} replace />} />
          <Route path="/calendar/:year" element={<CalendarPage />} />
          <Route path="/races/:year/:round" element={<RacePage />} />
          <Route path="*" element={
            <section className="space-y-4">
              <h1 className="text-3xl font-bold">Page not found</h1>
              <Link to={calendarPath} className="font-semibold text-coral">Open the calendar</Link>
            </section>
          } />
        </Routes>
      </main>
    </BrowserRouter>
  );
}

function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
}
