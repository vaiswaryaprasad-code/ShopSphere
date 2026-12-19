
import { Link } from "react-router-dom";
import { FiTrash2, FiX, FiShoppingBag, FiTrendingDown } from "react-icons/fi";
import { useCompare } from "../context/CompareContext.jsx";
import "./Compare.css";

function Compare() {
  const {
    compareProducts,
    removeFromCompare,
    clearCompare,
  } = useCompare();

  if (compareProducts.length === 0) {
    return (
      <div className="compare-empty">
        <FiShoppingBag size={55} />
        <h2>No Products to Compare</h2>
        <p>Add products from the products page to compare them.</p>
        <Link to="/products" className="compare-shop-btn">
          Browse Products
        </Link>
      </div>
    );
  }

  // Calculate the lowest product price
  const prices = compareProducts.map((product) =>
    Number(product.price) || 0
  );

  const lowestPrice = Math.min(...prices);

  const formatPrice = (price) =>
    `₹${Number(price).toLocaleString("en-IN", {
      maximumFractionDigits: 2,
    })}`;

  const attributes = [
    {
      label: "Price",
      render: (p) => {
        const price = Number(p.price) || 0;
        const isLowest = price === lowestPrice;

        return (
          <div className={isLowest ? "compare-lowest-price" : ""}>
            <strong>{formatPrice(price)}</strong>
            {isLowest && (
              <span className="compare-lowest-label">
                <FiTrendingDown /> Lowest Price
              </span>
            )}
          </div>
        );
      },
    },
    {
      label: "Price Difference",
      render: (p) => {
        const difference = (Number(p.price) || 0) - lowestPrice;

        return difference === 0 ? (
          <span className="compare-price-same">Best Price</span>
        ) : (
          <span className="compare-price-difference">
            +{formatPrice(difference)}
          </span>
        );
      },
    },
    {
      label: "Category",
      render: (p) =>
        p.category_name || p.category?.name || "N/A",
    },
    {
      label: "Availability",
      render: (p) =>
        Number(p.stock) > 0 ? "In Stock" : "Out of Stock",
    },
    {
      label: "Stock",
      render: (p) => p.stock ?? "N/A",
    },
    {
      label: "Description",
      render: (p) =>
        p.description || "No description available",
    },
  ];

  return (
    <div className="compare-page">
      <div className="compare-header">
        <div>
          <h1>Compare Products</h1>
          <p>Compare product details side by side.</p>
        </div>

        <button className="compare-clear-btn" onClick={clearCompare}>
          <FiTrash2 /> Clear All
        </button>
      </div>

      <div className="compare-table-wrapper">
        <table className="compare-table">
          <thead>
            <tr>
              <th>Product Details</th>

              {compareProducts.map((product) => (
                <th key={product.id}>
                  <button
                    className="compare-remove-btn"
                    onClick={() => removeFromCompare(product.id)}
                    aria-label={`Remove ${product.name}`}
                    title="Remove product"
                  >
                    <FiX />
                  </button>

                  <img
                    src={product.image}
                    alt={product.name}
                    className="compare-product-image"
                  />

                  <h3>{product.name}</h3>
                </th>
              ))}
            </tr>
          </thead>

          <tbody>
            {attributes.map((attribute) => (
              <tr key={attribute.label}>
                <th>{attribute.label}</th>

                {compareProducts.map((product) => (
                  <td key={product.id}>
                    {attribute.render(product)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>

          <tfoot>
            <tr>
              <th>Action</th>

              {compareProducts.map((product) => (
                <td key={product.id}>
                  <Link
                    to={`/products/${product.id}`}
                    className="compare-view-btn"
                  >
                    View Product
                  </Link>
                </td>
              ))}
            </tr>
          </tfoot>
        </table>
      </div>

      <Link to="/products" className="compare-back-link">
        Continue Shopping
      </Link>
    </div>
  );
}

export default Compare;
