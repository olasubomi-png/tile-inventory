"use client"; 
import { useState } from "react";

type Tile = {
  id: number;
  code: string;
  size: string;
  cartoons: string;
};

const sizes = ["25x40", "40x40", "60x60", "30x60", "60x120",];

export default function Home() {
  const [tiles, setTiles] = useState<Tile[]>([]);
  const [code, setCode] = useState("");
  const [size, setSize] = useState("60x60");
  const [cartoons, setCartoons] = useState("");
  const [ search, setSearch ] = useState("");

  function addTile() {
    if (code, trim() || !cartoons || Numbers(cartoons) <= 0) return;

    if (tiles.some((tile) => tile.code.toLowerCase() === code. trim().toLowerCase())) {
      alert("This tile code already exists.");
      return;
    }
    
    setTiles((old) => [
      ...old,
      { id: Date.now(), code: code.trim()
        , size, cartoons: Number(cartoons) },
    ]);

    setCode("");
    setcartoons("");
  }

  function sellTile(id: number) {
    const amount = Number(prompt("Enter the number of cartoons to sell:"));
    if (!Number.isInteger(amount) || amount <= 0) {

      setTiles((old) =>
        old.map((tile) =>
          tile.id === id
            ? { ...tile, cartons: Math.max(0, tile.cartoons - amount) }
           : tile
           )
          );

          const tile = tiles.find((tile) => tile.id === id);
          if (tile && amount > tile.cartoons) {
            alert("Not enough cartoons in stock.");
          }
        }

        const totalCartoons = tiles.reduce((sum, tile) => sum + tile.cartoons, 0);
        const lowstock = tiles.filter((tile) => tile.cartoons <= 10).length;

        const filter = tiles.filter((tile) =>

          tile.code.toLowerCase().includes(search.toLowerCase())
        );

        return (
          <main style={{ minHeight: "100vh" , background: "#f4f6fa", color:  "#172033", padding: "32px", fontFamily: "Arial" }}>
            <header style={{ marginBottom: 30 }}>
              <p style={{ color: "#64748b", fontSize: 13 }}>TILE SHOP MANAGEMENT</p>
              <h1 style={{ fontSize: 32, margin: "8px 0"}}>Inventory Dashboard</h1>
              <p style={{ color: "#64748b", }}>Manage tile designs, sizes, and stock levels with ease.</p>
            </header>
            <section style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 16, marginBottom: 32 }}>
              {[
                ["total designs", tiles.length],
                ["total cartoons", totalCartoons],
                ["low stock designs", lowstock],
                 ].map(([label, value]) => (
                  <div key={label} style={{ background: "white", padding: 24, borderRadius: 12, boxShadow: "0 2px 8px #00000008" }}>
                    <p style={{ color: "#64748b", }>{label}</p>
                    <h2 style={{ fontSize: 30 }>{value}</h2>
                  </div>
                ))}
            </section>

            <section style={{ background: "white", padding: 24, borderRadius: 12, marginBottom: 24 }}>
              <h2 style={{ fontSize: 21, marginBottom: 20 }}>Add New Tile Design</h2>

              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: 14 }}>
                <input placeholder="Tile Code" value={code} onChange={(e) => setCode(e.target.value)} style={{ inputStyle }} />
                
                <select value={size} onChange={(e) => setSize(e.target.value)} style={{ inputStyle }}>
                  {sizes.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>

                <input type="number" min={1} placeholder="Number of Cartoons" value={cartoons} onChange={(e) => setCartoons(e.target.value)} style={{ inputStyle }} />

                <button onClick={addTile} style={{buttonStyle}}>+ Add design</button>
              </div>
            </section>

            <section style={{ background: "white", padding: 24, borderRadius: 12 }}>
              <h2 style={{ fontSize: 21, marginBottom: 18 }}>Tile Inventory</h2>

              <input placeholder="Search by tile code" value={search} onChange={(e) => setSearch(e.target.value)} style={{ ...inputStyle, width: "100%", boxSizing: "border-box", marginBottom: 20 }} />

              <div style={{ overflowX: "auto" }}>
                <table style={{ width: "100%", borderCollapse: "collapse" }}>
                  <thead>
                    <tr style={{ background: "#f1f5f9" }}>
                      {["design code", "size", "cartoons in stock", "status", "actions"].map((heading) => (
                        <th key={heading} style={{cellstyle}}>{heading}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {filter.map((tile) => (
                      <tr key={tile.id}
                        <td style={{cellstyle}}>{tile.code}</td>
                        <td style={{cellstyle}}>{tile.size}</td>
                        <td style={{cellstyle}}>{tile.cartoons}</td>
                        <td style={{cellstyle}}>
                          <span style={{ color: tile.cartoons === 0 ? "#dc2626" : tile.cartoons <= 10 ? "#d97706" : "#16a34a" }}>
                            {tile.cartoons === 0 ? "Out of stock" : tile.cartoons <= 10 ? "Low stock" : "In stock"}
                          </span>
                        </td>
                        <td style={{cellstyle}}>
                          <button onClick={() => sellTile(tile.id)} style={{ ...buttonStyle}>Record Sale</button>
                        </td>
                      </tr>
                    ))}
                    {filter.length === 0 && (
                      <tr><td colSpan={5} style={{ ...cellstyle, textAlign: "center", color: "#64748b" }}>No tiles found</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </section>
            <p style={{ color: "#64748b", fontSize: 12, marginTop: 24 }}>Tile Inventory Management Stock quantities are measured in cartons</p>
          </main>
        );
      }

      const inputStyle = {
        padding: "13px",
        border: "1px solid #dbe1ea",
        borderRadius: "8",
        fontSize: "14",
        background: "white",
      };

      const buttonStyle = {
        padding: "12px 18px",
        background: "#2457d6",
        color: "white",
        border: "none",
        borderRadius: "8",
        cursor: "pointer",
        fonyweight: "bold as const",
      };

      const cellstyle = {
        padding: 14,
        borderBottom: "1px solid #e5eaf0",
        fontSize: 14,
      };