import { useState } from 'react';
import Sidebar from './components/Sidebar';
import AnimatedBackground from './components/AnimatedBackground';
import Landing from './pages/Landing';
import Dashboard from './pages/Dashboard';
import Dataset from './pages/Dataset';
import Model from './pages/Model';
import Predictions from './pages/Predictions';
import Visualization from './pages/Visualization';
import Evaluation from './pages/Evaluation';

function App() {
  const [currentPage, setCurrentPage] = useState('landing');

  const renderPage = () => {
    switch (currentPage) {
      case 'landing':
        return <Landing onNavigate={setCurrentPage} />;
      case 'home':
        return <Dashboard />;
      case 'dataset':
        return <Dataset />;
      case 'model':
        return <Model />;
      case 'predictions':
        return <Predictions />;
      case 'visualization':
        return <Visualization />;
      case 'evaluation':
        return <Evaluation />;
      default:
        return <Dashboard />;
    }
  };

  if (currentPage === 'landing') {
    return renderPage();
  }

  return (
    <div className="flex min-h-screen bg-gradient-to-br from-gray-950 via-gray-900 to-gray-950">
      <AnimatedBackground nodeCount={30} />
      <Sidebar currentPage={currentPage} onNavigate={setCurrentPage} />
      <main className="flex-1 relative z-10">
        {renderPage()}
      </main>
    </div>
  );
}

export default App;
