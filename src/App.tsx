import React from 'react';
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

export function App() {
  return (
    <TrackerProvider>
      <Layout>
        <ActivePage />
      </Layout>
    </TrackerProvider>
  );
}

export default App;
