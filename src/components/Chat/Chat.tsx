import { useState } from 'react';
import type { Product, RecommendedProduct } from '../../types';
import { useCart } from '../../context/CartContext';
import productsData from '../../data/products.json';
import './Chat.css';

// Mock-агент для CopilotKit
const mockAgent = {
  name: 'mock-agent',
  description: 'Mock agent for product recommendations',
  handler: async (messages: { role: string; content: string }[]) => {
    const lastMessage = messages[messages.length - 1];
    const content = lastMessage?.content?.toLowerCase() || '';

    if (content.includes('5000') || content.includes('подбери товары') || content.includes('товары на сумму')) {
      const products = productsData as Product[];
      const recommendations: RecommendedProduct[] = [];
      let remainingBudget = 5000;

      const shuffledProducts = [...products].sort(() => Math.random() - 0.5);
      
      for (const product of shuffledProducts) {
        if (remainingBudget <= 0) break;
        
        const maxQuantity = Math.floor(remainingBudget / product.price);
        if (maxQuantity > 0) {
          const quantity = Math.min(maxQuantity, 5);
          const total = quantity * product.price;
          remainingBudget -= total;
          
          recommendations.push({
            name: product.name,
            price: product.price,
            quantity: quantity,
            total: total
          });
        }
        
        if (recommendations.length >= 3) break;
      }

      const totalSum = recommendations.reduce((sum, item) => sum + item.total, 0);
      
      return {
        role: 'assistant',
        content: `Вот рекомендованные товары на сумму ${totalSum} ₽:`,
        recommendations: recommendations
      };
    }

    return {
      role: 'assistant',
      content: 'Извините, я могу помочь вам подобрать товары. Попробуйте написать: "Подбери товары на сумму до 5 000 ₽"',
      recommendations: null
    };
  }
};

// Компонент для отображения рекомендованного товара в чате
const RecommendedProductCard: React.FC<{
  product: RecommendedProduct;
  onAdd: (product: RecommendedProduct) => void;
}> = ({ product, onAdd }) => {
  const [added, setAdded] = useState(false);

  const handleAdd = () => {
    const productData = (productsData as Product[]).find(p => p.name === product.name);
    if (productData) {
      onAdd(product);
      setAdded(true);
    }
  };

  return (
    <div className="recommended-card">
      <h4>{product.name}</h4>
      <div className="recommended-details">
        <p>Цена: {product.price} ₽/{(productsData as Product[]).find(p => p.name === product.name)?.unit || 'шт.'}</p>
        <p>Количество: {product.quantity} {(productsData as Product[]).find(p => p.name === product.name)?.unit || 'шт.'}</p>
        <p className="total">Сумма: {product.total} ₽</p>
      </div>
      {!added ? (
        <button onClick={handleAdd} className="add-recommended-btn">
          Добавить
        </button>
      ) : (
        <div className="added-message">
          <p>✅ {product.name} добавлено.</p>
          <p>Количество: {product.quantity} {(productsData as Product[]).find(p => p.name === product.name)?.unit || 'шт.'}</p>
          <p>Сумма: {product.total} ₽</p>
        </div>
      )}
    </div>
  );
};

interface ChatMessage {
  role: string;
  content: string;
  recommendations?: RecommendedProduct[] | null;
}

const ChatContent: React.FC = () => {
  const { addToCart } = useCart();
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');

  const handleSend = async () => {
    if (!input.trim()) return;

    const userMessage = { role: 'user', content: input };
    const newMessages = [...chatMessages, userMessage];
    setChatMessages(newMessages);
    setInput('');

    const response = await mockAgent.handler(newMessages);
    setChatMessages([...newMessages, response]);
  };

  const handleAddRecommendation = (product: RecommendedProduct) => {
    const productData = (productsData as Product[]).find(p => p.name === product.name);
    if (productData) {
      addToCart(productData, product.quantity);
    }
  };

  return (
    <div className="chat-container">
      <div className="chat-messages">
        {chatMessages.map((msg, index) => (
          <div key={index} className={`message ${msg.role}`}>
            <p>{msg.content}</p>
            {msg.recommendations && (
              <div className="recommendations">
                {msg.recommendations.map((rec: RecommendedProduct, idx: number) => (
                  <RecommendedProductCard
                    key={idx}
                    product={rec}
                    onAdd={handleAddRecommendation}
                  />
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
      <div className="chat-input">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSend()}
          placeholder="Напишите запрос, например: Подбери товары на сумму до 5 000 ₽"
        />
        <button onClick={handleSend}>Отправить</button>
      </div>
    </div>
  );
};

const Chat: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <button 
        className="chat-toggle-btn"
        onClick={() => setIsOpen(!isOpen)}
      >
        💬 ИИ-помощник
      </button>
      
      {isOpen && (
        <div className="chat-modal-overlay" onClick={() => setIsOpen(false)}>
          <div className="chat-modal" onClick={(e) => e.stopPropagation()}>
            <div className="chat-header">
              <h3>ИИ-помощник HoReCa</h3>
              <button onClick={() => setIsOpen(false)} className="close-btn">✕</button>
            </div>
            <ChatContent />
          </div>
        </div>
      )}
    </>
  );
};

export default Chat;