import Navbar from './components/Navbar';
import Footer from './components/Footer';
import { Outlet } from 'react-router-dom';

function App() {
  return (
    // This div must be h-full to fill the screen
    <div className="flex flex-col h-full bg-pink-50">
      <Navbar />
      {/* This main section grows to fill all available space */}
      <main className="flex-grow">
        <Outlet />
      </main>
      <Footer />
    </div>
  )
}

export default App;