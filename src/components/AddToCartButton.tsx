"use client";
import { useCart } from "./CartProvider";

type AddToCartButtonProps = {
  productId: string;
  name: string;
  price: number;
  image: string | null;
  stock: number;
  quantity: number;
  onItemAdded?: () => void;
};

const AddToCartButton = ({ productId, name, price, image, stock, quantity, onItemAdded }: AddToCartButtonProps) => {
  const { addToCart, items } = useCart();

  const itemInCart = items.find((item) => {
    return item.productId === productId;
  });
  const quantityInCart = itemInCart?.quantity ?? 0;

  function handleClick() {
    addToCart({
      productId,
      name,
      price,
      image,
      quantity: quantity,
      stock,
    });
    onItemAdded?.();
  }

  return (
    <>
      <button
        disabled={quantityInCart + quantity > stock || stock === 0}
        onClick={handleClick}
        className="w-full px-6 py-3 cursor-pointer border border-gray-950 text-gray-950 rounded-sm disabled:cursor-not-allowed disabled:opacity-40"
      >
        Add To Cart
      </button>
    </>
  );
};

export default AddToCartButton;
