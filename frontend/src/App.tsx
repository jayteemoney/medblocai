import { useAccount } from 'wagmi';
import { Header } from './components/Header';
import { ConnectPrompt } from './components/ConnectPrompt';
import { AddRecordForm } from './components/AddRecordForm';
import { RecordsList } from './components/RecordsList';

function App() {
  const { isConnected } = useAccount();

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {!isConnected ? (
          <ConnectPrompt />
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div>
              <AddRecordForm />
            </div>
            <div>
              <RecordsList />
            </div>
          </div>
        )}
      </main>

      <footer className="bg-white border-t mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="text-center text-gray-500 text-sm">
            <p>Built for African Blockchain Festival</p>
            <p className="mt-1">
              Powered by Base Sepolia • IPFS • AI
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;
