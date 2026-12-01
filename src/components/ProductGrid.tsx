"use client";

import ProductCard from "./ProductCard";
import type { Product } from "@/types/product";
import { useState, useEffect } from "react";
import { useFilters } from "@/components/FilterProvider";
import { createClient } from "@/lib/supabase/client";
import { PAGE_SIZE } from "@/lib/constants";

type ProductGridProps = {
  products: Product[];
  categories: { id: string; name: string; slug: string }[];
  totalCount: number | null;
};

const ProductGrid = ({ products, categories, totalCount }: ProductGridProps) => {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [sortOrder, setSortOrder] = useState<"" | "price-asc" | "price-desc">("");
  const [allProducts, setAllProducts] = useState<Product[]>(products); // the client-side collection of products that will grow as new batches arrive
  const { resetSignal } = useFilters();
  const [isLoading, setIsLoading] = useState(false);
  const [productCount, setProductCount] = useState(totalCount); // this state initially takes the number of products in databse, productCount represent filtered query

  const supabase = createClient();

  async function loadMoreProducts() {
    // async allows to use await because fetching data from database takes

    try {
      const from = allProducts.length;
      const to = from + PAGE_SIZE - 1;
      setIsLoading(true); // fetching is in progress
      const { data: newProducts, error } = await supabase // newProducts represents new batched products
        .from("products")
        .select(
          `
    *,
    images:product_images (id, url, alt, sort_order),
    category:categories (id, name, slug)
  `,
        )
        .range(from, to);
      if (error) {
        throw error;
      }
      setAllProducts((prev) => [...prev, ...(newProducts ?? [])]);
    } catch (error) {
      console.error("Error loading more products:", error);
    } finally {
      setIsLoading(false);
    }
  }

  // resets states when user clicks on Home link in navbar
  useEffect(() => {
    setSearchQuery("");
    setSelectedCategory("");
    setSortOrder("");
  }, [resetSignal]);

  if (allProducts.length === 0) {
    return <p>No products available</p>;
  }

  const filteredProducts = allProducts.filter((product) => {
    return (
      (selectedCategory === "" || product.category.id === selectedCategory) &&
      product.name.toLowerCase().includes(searchQuery.toLowerCase())
    );
  });

  const sortedProducts = [...filteredProducts].sort((a, b) => {
    if (sortOrder === "price-asc") {
      return a.price - b.price;
    } else if (sortOrder === "price-desc") {
      return b.price - a.price;
    }
    return 0;
  });

  return (
    <>
      <div>
        <input
          type="text"
          name="searchInput"
          value={searchQuery}
          onChange={(event) => setSearchQuery(event.target.value)}
          className="mb-3 border"
          placeholder="Search products"
        />
      </div>
      <div className="flex justify-between">
        <select
          name="productFilter"
          id="productFilter"
          value={selectedCategory}
          onChange={(event) => setSelectedCategory(event.target.value)}
        >
          <option value="">All categories</option>
          {categories.map((category) => (
            <option value={category.id} key={category.id}>
              {category.name}
            </option>
          ))}
        </select>
        <select
          name="productSort"
          id="productSort"
          value={sortOrder}
          onChange={(event) => setSortOrder(event.target.value as "" | "price-asc" | "price-desc")}
        >
          <option value="">Default order</option>
          <option value="price-asc">Price: low to high</option>
          <option value="price-desc">Price: high to low</option>
        </select>
      </div>

      {filteredProducts.length === 0 ? (
        <h2>No products found. Try a different search.</h2>
      ) : (
        <div className="w-full min-w-0 grid grid-cols-2 md:grid-cols-3 gap-4 mt-3">
          {sortedProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
      {totalCount !== null && allProducts.length < totalCount && (
        <div className="flex justify-center mt-3">
          <button onClick={loadMoreProducts} className="mx-auto p-3 cursor-pointer border" disabled={isLoading}>
            {isLoading ? "Loading..." : "Load More"}
          </button>
        </div>
      )}
    </>
  );
};

export default ProductGrid;
