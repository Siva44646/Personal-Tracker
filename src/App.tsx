import { Loader2 } from 'lucide-react';
import React from 'react';
import { AuthView } from './components/AuthView';
import { CalendarView } from './components/CalendarView';
import { ChecklistView } from './components/ChecklistView';
import { DashboardView } from './components/DashboardView';
import { DsaTrackerView } from './components/DsaTrackerView';
import { EnglishTrackerView } from './components/EnglishTrackerView';
import { FitnessTrackerView } from './components/FitnessTrackerView';
import { JobsTrackerView } from './components/JobsTrackerView';
import { Layout } from './components/Layout';
import { LearningTrackerView } from './components/LearningTrackerView';
import { ProjectsView } from './components/ProjectsView';
import { SettingsView } from './components/SettingsView';
import { WeeklyReportView } from './components/WeeklyReportView';
import { WelcomeSplash } from './components/WelcomeSplash';
import { TrackerProvider, useTracker } from './context/TrackerContext';

const ActivePage: React.FC = () => {
  const { activeTab } = useTracker();

  const renderTab = () => {
    switch (activeTab) {
      case 'dashboard':
        return <DashboardView />;
      case 'checklist':
        return <ChecklistView />;
      case 'calendar':
        return <CalendarView />;
      case 'projects':
        return <ProjectsView />;
      case 'learning':
        return <LearningTrackerView />;
      case 'dsa':
        return <DsaTrackerView />;
      case 'english':
        return <EnglishTrackerView />;
      case 'fitness':
        return <FitnessTrackerView />;
      case 'jobs':
        return <JobsTrackerView />;
      case 'reports':
        return <WeeklyReportView />;
      case 'settings':
        return <SettingsView />;
      default:
        return <DashboardView />;
    }
  };

  return (
    <div key={activeTab} className="luxury-enter">
      {renderTab()}
    </div>
  );
};

const AppShell: React.FC = () => {
  const { isCloudConfigured, user, authLoading, hydratingCloud } = useTracker();
  const [welcomedForUserId, setWelcomedForUserId] = React.useState<string | null>(
    null
  );

  if (authLoading || hydratingCloud) {
    return (
      <div className="min-h-screen bg-black text-zinc-100 flex flex-col items-center justify-center gap-3 p-4">
        <Loader2 className="w-6 h-6 animate-spin text-white" />
        <p className="text-sm text-zinc-300">
          {hydratingCloud
            ? 'Synchronizing your 90-day progress from cloud...'
            : 'Checking account session...'}
        </p>
      </div>
    );
  }

  if (!isCloudConfigured || !user) {
    return <AuthView />;
  }

  const showWelcome = welcomedForUserId !== user.id;

  return (
    <>
      <Layout>
        <ActivePage />
      </Layout>
      {showWelcome && (
        <WelcomeSplash onFinish={() => setWelcomedForUserId(user.id)} />
      )}
    </>
  );
};

export function App() {
  return (
    <TrackerProvider>
      <AppShell />
    </TrackerProvider>
  );
}

export default App;
