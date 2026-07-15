import CartCounter from '../CartCounter/CartCounter';
import './Header.css';

const Header = () => {
  return (
    <header className="header">
      <div className="header-content">
        <div className="logo">
          <h1>HoReCa Market</h1>
          <p>Продукты для профессионалов</p>
        </div>
        <nav className="nav">
          <a href="#catalog">Каталог</a>
          <a href="#about">О нас</a>
          <a href="#contacts">Контакты</a>
        </nav>
        <CartCounter />
      </div>
    </header>
  );
};

export default Header;