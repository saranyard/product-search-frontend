// correct 
import React, { useState, useEffect } from "react";
import API from "../services/api";

const Search = () => {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("");
  const [categories, setCategories] = useState([]);

  const [isSearching, setIsSearching] = useState(false);

  // ---------------- FETCH CATEGORIES ----------------
  const fetchCategories = async () => {
    try {
      const res = await API.get("categories/");
      setCategories(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  // ---------------- DEBOUNCED SEARCH + CATEGORY ----------------
  useEffect(() => {
    const delay = setTimeout(() => {
      const controller = new AbortController();

      const run = async () => {
        try {
          setIsSearching(true); // ✅ START SEARCH

          if (query.trim()) {
            await searchProducts(controller.signal);
          } else if (selectedCategory) {
            await filterByCategory(controller.signal);
          } else {
            setResults([]);
          }

        } catch (err) {
          if (err.name !== "AbortError") {
            console.error(err);
          }
        } finally {
          setIsSearching(false); // ✅ END SEARCH
        }
      };

      run();

      return () => controller.abort();
    }, 500);

    return () => clearTimeout(delay);
  }, [query, selectedCategory]);

  // ---------------- SEARCH PRODUCTS ----------------
  const searchProducts = async (signal) => {
    let url = `products/?q=${query}`;

    if (selectedCategory) {
      url += `&category=${selectedCategory}`;
    }

    const res = await API.get(url, { signal });
    setResults(res.data);
  };

  // ---------------- FILTER BY CATEGORY ----------------
  const filterByCategory = async (signal) => {
    const res = await API.get(
      `products/?category=${selectedCategory}`,
      { signal }
    );

    setResults(res.data);
  };

  return (
    <div style={{ padding: "20px" }}>
      {/* ---------------- ECOMMERCE NAME ---------------- */}
      <h2 style={{ textAlign: "left", marginBottom: "10px" }}>
        🛍️ Sara Ecommerce
      </h2>
      <h2 style={{ textAlign: "center" }}>
        {selectedCategory
          ? `${selectedCategory} Products`
          : "Search Products"}
      </h2>

      {/* ---------------- SEARCH BOX ---------------- */}
      <div style={{ textAlign: "center", marginBottom: "20px" }}>
        <input
          type="text"
          placeholder="Search products..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          style={{
            padding: "10px",
            width: "min(300px, 90%)",
            borderRadius: "8px",
            border: "1px solid #ccc",
          }}
        />
      </div>

      {/* ---------------- CATEGORY LIST ---------------- */}
      {!selectedCategory && (
        <div style={{ marginBottom: "30px" }}>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))",
              gap: "15px",
              maxWidth: "900px",
              margin: "0 auto",
            }}
          >
            {categories.map((cat) => (
              <div
                key={cat.id}
                onClick={() => setSelectedCategory(cat.name)}
                style={{
                  padding: "12px 10px",
                  background: "#007bff",
                  color: "#fff",
                  borderRadius: "10px",
                  cursor: "pointer",
                  fontWeight: "bold",
                  textAlign: "center",
                  whiteSpace: "nowrap",
                }}
              >
                {cat.name}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ---------------- BACK BUTTON ---------------- */}
      {selectedCategory && (
        <div style={{ textAlign: "center", marginBottom: "15px" }}>
          <button
            onClick={() => {
              setSelectedCategory("");
              setQuery("");
              setResults([]);
            }}
            style={{
              padding: "8px 12px",
              border: "none",
              borderRadius: "6px",
              background: "#6c757d",
              color: "#fff",
              cursor: "pointer",
            }}
          >
            ← Back to Categories
          </button>
        </div>
      )}

      {/* ---------------- PRODUCT GRID ---------------- */}
      {(selectedCategory || query) && (
        <div
          style={{
            display: "grid",
            gridTemplateColumns:
              "repeat(auto-fill, minmax(220px, 1fr))",
            gap: "20px",
          }}
        >
          {!isSearching && results.length === 0 && (query || selectedCategory) && (
            <p
              style={{
                gridColumn: "1/-1",
                textAlign: "center",
                color: "#888",
              }}
            >
              No products found
            </p>
          )}
          {results.map((item) => (
            <div
              key={item.id}
              style={{
                border: "1px solid #ddd",
                borderRadius: "12px",
                padding: "15px",
                textAlign: "center",
                boxShadow: "0 4px 10px rgba(0,0,0,0.1)",
                transition: "0.3s",
                background: "#fff",
                cursor: "pointer",
                /* 🔥 FIX: equal card height */
                minHeight: "380px",
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
              }}
            >
              {item.image ? (
                <img
                  src={item.image}
                  alt={item.name}
                  style={{
                    width: "100%",
                    height: "300px",
                    objectFit: "cover",
                    borderRadius: "8px",
                  }}
                />
              ) : (
                <div
                  style={{
                    height: "150px",
                    background: "#f0f0f0",
                    borderRadius: "8px",
                  }}
                />
              )}

              <h3>{item.name}</h3>
              <p>{item.description}</p>
              <p>₹{item.price}</p>

              <button
                style={{
                  marginTop: "10px",
                  padding: "8px 12px",
                  border: "none",
                  borderRadius: "6px",
                  background: "#a72887",
                  color: "#fff",
                  fontWeight: "bold",
                  cursor: "pointer",
                }}
              >
                View
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Search;


