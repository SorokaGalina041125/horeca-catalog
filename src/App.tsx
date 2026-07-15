import { CartProvider } from './context/CartContext';
import Header from './components/Header/Header';
import ProductGrid from './components/ProductGrid/ProductGrid';
import Chat from './components/Chat/Chat';
import './App.css';

function App() {
  return (
    <CartProvider>
      <div className="app">
        <Header />
        <main>
          <ProductGrid />
        </main>
        <Chat />
      </div>
    </CartProvider>
  );
}

export default App;