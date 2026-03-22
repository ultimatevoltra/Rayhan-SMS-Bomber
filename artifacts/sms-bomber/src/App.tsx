import { useEffect, useRef, useState } from "react";

const BASE_URL = import.meta.env.BASE_URL?.replace(/\/$/, "") ?? "";

interface ApiResult {
  name: string;
  success: boolean;
}

interface BombResult {
  total: number;
  successful: number;
  failed: number;
  apis: ApiResult[];
}

function MatrixCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener("resize", resize);

    const chars = "01".split("");
    let drops: number[] = Array(Math.floor(canvas.width / 10)).fill(1);

    const draw = () => {
      ctx.fillStyle = "rgba(0,0,0,0.07)";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = "#00ffbf";
      ctx.font = "14px monospace";
      drops.forEach((y, i) => {
        const text = chars[Math.floor(Math.random() * chars.length)];
        ctx.fillText(text, i * 10, y * 10);
        if (y * 10 > canvas.height && Math.random() > 0.975) drops[i] = 0;
        drops[i]++;
      });
    };

    const interval = setInterval(draw, 33);
    return () => {
      clearInterval(interval);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        width: "100%",
        height: "100%",
        zIndex: -1,
        background: "black",
      }}
    />
  );
}

export default function App() {
  const [phone, setPhone] = useState("");
  const [amount, setAmount] = useState("1");
  const [loading, setLoading] = useState(false);
  const [output, setOutput] = useState<string>("Output will appear here");
  const [result, setResult] = useState<BombResult | null>(null);

  const handleBomb = async () => {
    const cleanPhone = phone.replace(/[^0-9]/g, "");
    if (!cleanPhone) {
      setOutput("ফোন দিন।");
      return;
    }

    setLoading(true);
    setResult(null);
    setOutput("⏳ Sending requests to all APIs...\nPlease wait, this may take a moment.");

    try {
      const res = await fetch(`${BASE_URL}/api/sms/bomb`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone: cleanPhone, amount: Number(amount) || 1 }),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({ error: "Unknown error" }));
        setOutput(`Error: ${(err as { error?: string }).error ?? res.statusText}`);
        return;
      }

      const data: BombResult = await res.json();
      setResult(data);

      const lines = [
        `✅ Done! Total: ${data.total} | Success: ${data.successful} | Failed: ${data.failed}`,
        "",
        ...data.apis.map((a) => `${a.success ? "✓" : "✗"} ${a.name}`),
      ];
      setOutput(lines.join("\n"));
    } catch (e) {
      setOutput(`Error: ${e instanceof Error ? e.message : String(e)}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        margin: 0,
        background: "#02070c",
        color: "#00ffbf",
        fontFamily: '"Courier New", monospace',
        minHeight: "100vh",
      }}
    >
      <MatrixCanvas />

      <div
        style={{
          width: "100%",
          maxWidth: 940,
          margin: "50px auto",
          padding: 28,
          background: "rgba(0,0,0,0.45)",
          border: "1px solid rgba(0,255,180,0.2)",
          borderRadius: 12,
          backdropFilter: "blur(4px)",
        }}
      >
        <h3
          style={{
            fontSize: 34,
            textAlign: "center",
            marginTop: 0,
            marginBottom: 20,
            color: "#00ffbf",
            fontWeight: 700,
            textShadow: "0 0 12px #00ffbf",
          }}
        >
          ☠️ SMS Bomber counter ☠️
        </h3>

        <label style={{ color: "#7fffe0", fontSize: 14, display: "block", marginBottom: 4 }}>
          Phone Number
        </label>
        <input
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          placeholder="017xxxxxxxx"
          style={inputStyle}
        />

        <label style={{ color: "#7fffe0", fontSize: 14, display: "block", marginBottom: 4 }}>
          Number of APIs to run (e.g. 10 = 10 APIs)
        </label>
        <input
          type="number"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          placeholder="10"
          min={1}
          style={inputStyle}
        />

        <button
          onClick={handleBomb}
          disabled={loading}
          style={{
            ...inputStyle,
            cursor: loading ? "not-allowed" : "pointer",
            fontWeight: 700,
            background: loading ? "#012e26" : "#012e26",
            transition: "0.2s",
            opacity: loading ? 0.7 : 1,
          }}
          onMouseEnter={(e) => {
            if (!loading) {
              (e.target as HTMLButtonElement).style.background = "#005f52";
              (e.target as HTMLButtonElement).style.boxShadow = "0 0 12px #00ffbf";
            }
          }}
          onMouseLeave={(e) => {
            (e.target as HTMLButtonElement).style.background = "#012e26";
            (e.target as HTMLButtonElement).style.boxShadow = "none";
          }}
        >
          {loading ? "Bombing..." : "Start Bombing"}
        </button>

        {result && (
          <div
            style={{
              display: "flex",
              gap: 12,
              marginBottom: 12,
              justifyContent: "center",
              flexWrap: "wrap",
            }}
          >
            <span style={statBadge("#00ffbf")}>Total: {result.total}</span>
            <span style={statBadge("#00ff88")}>✓ Success: {result.successful}</span>
            <span style={statBadge("#ff4444")}>✗ Failed: {result.failed}</span>
          </div>
        )}

        <div
          style={{
            background: "#000",
            border: "1px solid #00ffbf33",
            padding: 12,
            height: 220,
            overflow: "auto",
            borderRadius: 8,
            color: "#00ffbf",
            fontSize: 13,
            marginTop: 12,
            whiteSpace: "pre-wrap",
            wordBreak: "break-word",
          }}
        >
          {output}
        </div>
      </div>
    </div>
  );
}

const inputStyle: React.CSSProperties = {
  width: "100%",
  padding: 12,
  fontSize: 16,
  color: "#00ffbf",
  background: "#031319",
  border: "1px solid #00ffbf",
  borderRadius: 8,
  marginBottom: 14,
  boxSizing: "border-box",
  fontFamily: '"Courier New", monospace',
};

function statBadge(color: string): React.CSSProperties {
  return {
    background: "rgba(0,0,0,0.6)",
    border: `1px solid ${color}`,
    color,
    padding: "4px 14px",
    borderRadius: 20,
    fontSize: 13,
    fontWeight: 700,
  };
}
