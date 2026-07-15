import { useCart } from '../../context/CartContext';
import './CartCounter.css';

const CartCounter = () => {
  const { getTotalItems } = useCart();
  const total = getTotalItems();

  return (
    <div className="cart-counter">
      <span className="cart-icon">🛒</span>
      <span className="cart-text">
        В корзине: {total} {total === 1 ? 'товар' : total < 5 ? 'товара' : 'товаров'}
      </span>
    </div>
  );
};

export default CartCounter;