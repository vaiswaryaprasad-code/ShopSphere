
import { Link } from "react-router-dom";
import {
  FiShoppingBag,
  FiTrash2,
  FiPlus,
  FiMinus,
  FiArrowRight,
  FiPackage
} from "react-icons/fi";
import { useCart } from "../context/CartContext.jsx";
import "./Cart.css";

function Cart() {
  const { cartItems, removeFromCart, updateQuantity, cartTotal } = useCart();

  const formatPrice = (price) =>
    Number(price).toLocaleString("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });

  if (cartItems.length === 0) {
    return (
      <div className="ss-cart-page">
        <div className="ss-cart-empty">
          <div className="ss-cart-empty-icon">
            <FiShoppingBag />
          </div>
          <h2>Your Cart is Empty</h2>
          <p>Add some products to start shopping.</p>
          <Link to="/products" className="ss-cart-shop-btn">
            Explore Products <FiArrowRight />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="ss-cart-page">
      <div className="ss-cart-container">

        <div className="ss-cart-heading">
          <div>
            <span className="ss-cart-eyebrow">YOUR SHOPPING BAG</span>
            <h1>Shopping Cart</h1>
            <p>
              {cartItems.length} {cartItems.length === 1 ? "item" : "items"} in your cart
            </p>
          </div>

          <div className="ss-cart-heading-icon">
            <FiShoppingBag />
          </div>
        </div>

        <div className="ss-cart-layout">

          <section className="ss-cart-items">

            {cartItems.map((item) => (
              <div className="ss-cart-item" key={item.id}>

                <div className="ss-cart-product-image">
                  {item.image ? (
                    <img src={item.image} alt={item.name} />
                  ) : (
                    <FiPackage />
                  )}
                </div>

                <div className="ss-cart-product-info">
                  <h3>{item.name}</h3>

                  <p className="ss-cart-unit-price">
                    ₹{formatPrice(item.price)}
                  </p>

                  <div className="ss-cart-quantity">
                    <button
                      onClick={() =>
                        updateQuantity(item.id, item.quantity - 1)
                      }
                      disabled={item.quantity <= 1}
                      aria-label="Decrease quantity"
                    >
                      <FiMinus />
                    </button>

                    <span>{item.quantity}</span>

                    <button
                      onClick={() =>
                        updateQuantity(item.id, item.quantity + 1)
                      }
                      disabled={item.quantity >= item.stock}
                      aria-label="Increase quantity"
                    >
                      <FiPlus />
                    </button>
                  </div>
                </div>

                <div className="ss-cart-item-end">
                  <strong>
                    ₹{formatPrice(Number(item.price) * item.quantity)}
                  </strong>

                  <button
                    className="ss-cart-remove"
                    onClick={() => removeFromCart(item.id)}
                  >
                    <FiTrash2 /> Remove
                  </button>
                </div>

              </div>
            ))}

            <Link to="/products" className="ss-cart-continue">
              <FiArrowRight /> Continue Shopping
            </Link>

          </section>

          <aside className="ss-cart-summary">
            <div className="ss-cart-summary-heading">
              <h2>Order Summary</h2>
              <span>{cartItems.length} items</span>
            </div>

            <div className="ss-cart-summary-line">
              <span>Subtotal</span>
              <strong>₹{formatPrice(cartTotal)}</strong>
            </div>

            <div className="ss-cart-summary-line">
              <span>Shipping</span>
              <strong className="ss-cart-free">Calculated at checkout</strong>
            </div>

            <div className="ss-cart-summary-divider"></div>

            <div className="ss-cart-total">
              <span>Total Amount</span>
              <strong>₹{formatPrice(cartTotal)}</strong>
            </div>

            <Link to="/checkout" className="ss-cart-checkout-btn">
              Proceed to Checkout <FiArrowRight />
            </Link>

            <div className="ss-cart-secure-note">
              <FiPackage />
              <span>Review your order before placing it.</span>
            </div>
          </aside>

        </div>
      </div>
    </div>
  );
}

export default Cart;
