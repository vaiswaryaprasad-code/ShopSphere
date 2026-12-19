
import { createContext, useContext, useEffect, useState } from "react";

const CompareContext = createContext(null);

const MAX_COMPARE_PRODUCTS = 4;

export function CompareProvider({ children }) {
  const [compareProducts, setCompareProducts] = useState(() => {
    try {
      const saved = localStorage.getItem("shopSphereCompare");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem(
      "shopSphereCompare",
      JSON.stringify(compareProducts)
    );
  }, [compareProducts]);

  const addToCompare = (product) => {
    if (!product?.id) return { success: false, message: "Invalid product." };

    if (compareProducts.some((item) => item.id === product.id)) {
      return { success: false, message: "Product already added." };
    }

    if (compareProducts.length >= MAX_COMPARE_PRODUCTS) {
      return { success: false, message: "You can compare up to 4 products." };
    }

    setCompareProducts((previous) => [...previous, product]);

    return { success: true, message: "Product added to comparison." };
  };

  const removeFromCompare = (productId) => {
    setCompareProducts((previous) =>
      previous.filter((item) => item.id !== productId)
    );
  };

  const clearCompare = () => {
    setCompareProducts([]);
  };

  const isInCompare = (productId) =>
    compareProducts.some((item) => item.id === productId);

  return (
    <CompareContext.Provider
      value={{
        compareProducts,
        addToCompare,
        removeFromCompare,
        clearCompare,
        isInCompare,
        maxCompareProducts: MAX_COMPARE_PRODUCTS,
      }}
    >
      {children}
    </CompareContext.Provider>
  );
}

export function useCompare() {
  const context = useContext(CompareContext);

  if (!context) {
    throw new Error("useCompare must be used inside CompareProvider");
  }

  return context;
}
