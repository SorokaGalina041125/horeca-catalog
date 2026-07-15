import { useState } from 'react';
import type { Product } from '../../types';
import { useCart } from '../../context/CartContext';
import './ProductCard.css';

interface ProductCardProps {
  product: Product;
}

const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const [quantity, setQuantity] = useState(1);
  const { addToCart } = useCart();

  const handleAddToCart = () => {
    addToCart(product, quantity);
    setQuantity(1);
  };

  return (
    <div className="product-card">
      <div className="product-image">
        <img src={product.image} alt={product.name} />
      </div>
      <div className="product-info">
        <h3>{product.name}</h3>
        <p className="supplier">{product.supplier}</p>
        <p className="price">{product.price} ₽/{product.unit}</p>
        
        <div className="product-actions">
          <div className="quantity-control">
            <button 
              onClick={() => setQuantity(q => Math.max(1, q - 1))}
              className="qty-btn"
            >
              -
            </button>
            <span className="quantity">{quantity}</span>
            <button 
              onClick={() => setQuantity(q => q + 1)}
              className="qty-btn"
            >
              +
            </button>
          </div>
          <button 
            onClick={handleAddToCart}
            className="add-to-cart-btn"
          >
            Добавить
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;