import { useState } from 'react';
import type { RecommendedProduct } from '../../types';
import { useCart } from '../../context/CartContext';
import productsData from '../../data/products.json';
import './Chat.css';

// Тип для сообщения чата
interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
  recommendations?: RecommendedProduct[];
  addedProduct?: {
    name: string;
    quantity: number;
    total: number;
    unit: string;
  };
}

// Mock-агент с инструментами (tools) как в CopilotKit архитектуре
const agent = {
  // Инструменты агента - функции которые он может вызывать
  tools: {
    recommendProducts: async ({ budget }: { budget: number }) => {
      const products = productsData;
      const recommendations: RecommendedProduct[] = [];
      let remainingBudget = budget;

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

      return {
        success: true,
        recommendations,
        totalBudget: budget,
        totalSpent: budget - remainingBudget
      };
    }
  },

  // Обработчик сообщений - принимает решение какой инструмент вызвать
  processMessage: async (message: string) => {
    const budgetMatch = message.match(/(\d[\d\s]*)\s*(?:₽|руб|р)/);
    let budget = 5000;
    
    if (budgetMatch) {
      budget = parseInt(budgetMatch[1].replace(/\s/g, ''));
    }

    if (message.toLowerCase().includes('подбери') || 
        message.toLowerCase().includes('товары на сумму') ||
        message.toLowerCase().includes('посоветуй')) {
      
      // Вызываем инструмент recommendProducts через агента
      const result = await agent.tools.recommendProducts({ budget });
      
      const totalSum = result.recommendations.reduce((sum: number, item: RecommendedProduct) => sum + item.total, 0);
      
      return {
        role: 'assistant' as const,
        content: `Проанализировав каталог, подобрал для вас ${result.recommendations.length} товара на сумму ${totalSum} ₽ (бюджет: ${budget} ₽):`,
        recommendations: result.recommendations
      };
    }

    return {
      role: 'assistant' as const,
      content: 'Я могу помочь подобрать товары под ваш бюджет. Напишите, например: "Подбери товары на сумму до 5 000 ₽"',
      recommendations: undefined
    };
  }
};

// Компонент карточки рекомендованного товара (интерактивный)
const RecommendedProductCard: React.FC<{
  product: RecommendedProduct;
  onAdd: (product: RecommendedProduct) => void;
}> = ({ product, onAdd }) => {
  const [added, setAdded] = useState(false);

  const productFromCatalog = productsData.find(p => p.name === product.name);
  const unit = productFromCatalog?.unit || 'шт.';

  const handleAdd = () => {
    onAdd(product);
    setAdded(true);
  };

  if (added) {
    return (
      <div className="recommended-card added">
        <h4>✅ {product.name}</h4>
        <p>Добавлено в корзину</p>
        <p>Количество: {product.quantity} {unit}</p>
        <p className="total">Сумма: {product.total} ₽</p>
      </div>
    );
  }

  return (
    <div className="recommended-card">
      <h4>{product.name}</h4>
      <div className="recommended-details">
        <p>💰 Цена: {product.price} ₽/{unit}</p>
        <p>📦 Количество: {product.quantity} {unit}</p>
        <p className="total">💵 Сумма: {product.total} ₽</p>
      </div>
      <button onClick={handleAdd} className="add-recommended-btn">
        Добавить в корзину
      </button>
    </div>
  );
};

// Основной компонент чата
const ChatContent: React.FC = () => {
  const { addToCart } = useCart();
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: 'assistant',
      content: 'Здравствуйте! Я ИИ-помощник HoReCa Market. Могу подобрать товары под ваш бюджет. Напишите, например: "Подбери товары на сумму до 5 000 ₽"'
    }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage: ChatMessage = { role: 'user', content: input };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      // Задержка для имитации работы AI (как при реальном API запросе)
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      const response = await agent.processMessage(userMessage.content);
      setMessages(prev => [...prev, response]);
    } catch {
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: 'Извините, произошла ошибка при обработке запроса. Попробуйте ещё раз.'
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddRecommendation = (product: RecommendedProduct) => {
    const productData = productsData.find(p => p.name === product.name);
    if (productData) {
      addToCart(productData, product.quantity);
    }
  };

  return (
    <div className="chat-container">
      <div className="chat-messages">
        {messages.map((msg, index) => (
          <div key={index} className={`message ${msg.role}`}>
            <p className="message-content">{msg.content}</p>
            
            {msg.recommendations && msg.recommendations.length > 0 && (
              <div className="recommendations">
                {msg.recommendations.map((rec, idx) => (
                  <RecommendedProductCard
                    key={idx}
                    product={rec}
                    onAdd={handleAddRecommendation}
                  />
                ))}
              </div>
            )}
            
            {msg.addedProduct && (
              <div className="added-message">
                <p>✅ {msg.addedProduct.name} добавлено.</p>
                <p>Количество: {msg.addedProduct.quantity} {msg.addedProduct.unit}</p>
                <p>Сумма: {msg.addedProduct.total} ₽</p>
              </div>
            )}
          </div>
        ))}
        
        {isLoading && (
          <div className="message assistant loading">
            <div className="typing-indicator">
              <span></span>
              <span></span>
              <span></span>
            </div>
          </div>
        )}
      </div>
      
      <div className="chat-input">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSend()}
          placeholder="Напишите запрос, например: Подбери товары на сумму до 5 000 ₽"
          disabled={isLoading}
        />
        <button onClick={handleSend} disabled={isLoading || !input.trim()}>
          {isLoading ? '⏳' : '📤'}
        </button>
      </div>
    </div>
  );
};

// Компонент чата с кнопкой открытия
const Chat: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <button 
        className="chat-toggle-btn"
        onClick={() => setIsOpen(!isOpen)}
        title="Открыть ИИ-помощника"
      >
        💬 ИИ-помощник
      </button>
      
      {isOpen && (
        <div className="chat-modal-overlay" onClick={() => setIsOpen(false)}>
          <div className="chat-modal" onClick={(e) => e.stopPropagation()}>
            <div className="chat-header">
              <h3>🤖 ИИ-помощник HoReCa</h3>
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