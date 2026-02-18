import { useState } from 'react';
import TicketForm from './components/TicketForm';
import TicketList from './components/TicketList';
import StatsDashboard from './components/StatsDashboard';

function App() {
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  const handleTicketCreated = () => {
    setRefreshTrigger(prev => prev + 1);
  };

  return (
    <div className="container py-5">
      <header className="mb-5 text-center">
        <h1 className="fw-bold">Support Ticket System</h1>
        <p className="text-muted">Managed with AI-powered classification</p>
      </header>

      <div className="mb-4">
        <StatsDashboard refreshTrigger={refreshTrigger} />
      </div>

      <div className="row">
        <div className="col-lg-5 mb-4">
          <TicketForm onTicketCreated={handleTicketCreated} />
        </div>
        <div className="col-lg-7">
          <TicketList refreshTrigger={refreshTrigger} />
        </div>
      </div>
    </div>
  );
}

export default App;
