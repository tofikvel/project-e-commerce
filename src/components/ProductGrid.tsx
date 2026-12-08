"use client";

import ProductCard from "./ProductCard";
import type { Product } from "@/types/product";
import { useState, useEffect, useRef } from "react";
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
  const [productCount, setProductCount] = useState(totalCount); // this state initially takes the number of products in databse, productCount represents filtered query
  const [errorMessage, setErrorMessage] = useState("");
  const isInitialRender = useRef(true);

  const supabase = createClient();

  async function fetchProducts(from: number) {
    const to = from + PAGE_SIZE - 1;

    let query = supabase.from("products").select(
      `
      *,
      images:product_images (id, url, alt, sort_order),
      category:categories (id, name, slug)
    `,
      { count: "exact" },
    );
    if (selectedCategory) {
      query = query.eq("category_id", selectedCategory);
    }
    if (searchQuery.trim()) {
      query = query.ilike("name", `%${searchQuery.trim()}%`);
    }
    switch (sortOrder) {
      case "price-asc":
        query = query.order("price", { ascending: true }).order("id", { ascending: true });
        break;

      case "price-desc":
        query = query.order("price", { ascending: false }).order("id", { ascending: true });
        break;
      case "":
        query = query.order("id", { ascending: true });
        break;
    }
    query = query.range(from, to);
    const { data, error, count } = await query;
    if (error) {
      throw error;
    }
    return {
      products: data ?? [],
      count: count ?? 0,
    };
  }

  async function loadMoreProducts() {
    // this function runs whenever the user clicks on Load More button
    try {
      const from = allProducts.length;
      setIsLoading(true);

      const { products: newProducts, count } = await fetchProducts(from);

      setAllProducts((prev) => [...prev, ...newProducts]);
      setProductCount(count);
    } catch (error) {
      console.error("Error loading more products:", error);
      setErrorMessage("Unable to load more products. Please try again.");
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

  useEffect(() => {
    let ignore = false;

    if (isInitialRender.current) {
      isInitialRender.current = false;
      return;
    }
    setIsLoading(true);
    setErrorMessage("");

    fetchProducts(0)
      .then(({ products, count }) => {
        if (ignore) return;
        setAllProducts(products);
        setProductCount(count);
      })
      .catch((error) => {
        if (ignore) return;
        console.error("Error fetching products:", error);
        setErrorMessage("Unable to load products. Please try again.");
      })
      .finally(() => {
        if (ignore) return;
        setIsLoading(false);
      });

    // request cleanup
    return () => {
      ignore = true;
    };
  }, [searchQuery, selectedCategory, sortOrder]);

  // if (allProducts.length === 0) {
  //   return <p>No products available</p>;
  // }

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
      {errorMessage && <p>{errorMessage}</p>}
      {allProducts.length === 0 ? (
        <h2>No products found. Try a different search.</h2>
      ) : (
        <div className="w-full min-w-0 grid grid-cols-2 md:grid-cols-3 gap-4 mt-3">
          {allProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
      {productCount !== null && allProducts.length < productCount && (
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
