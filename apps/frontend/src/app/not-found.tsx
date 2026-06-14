import Link from "next/link";

/**
 * ロケールセグメント外（ミドルウェアにマッチしないパスなど）で notFound() が
 * 起きた場合のグローバルなフォールバック。ロケールレイアウトの外側で描画される
 * ため、自前で <html> / <body> を持ち、英語で表示する。
 */
export default function GlobalNotFound() {
  return (
    <html lang="en">
      <body
        style={{
          fontFamily: "system-ui, sans-serif",
          display: "flex",
          minHeight: "100vh",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: "0.75rem",
          textAlign: "center",
          margin: 0,
          padding: "2rem",
        }}
      >
        <p style={{ fontSize: "3rem", fontWeight: 700, margin: 0 }}>404</p>
        <h1 style={{ fontSize: "1.25rem", margin: 0 }}>Page not found</h1>
        <p style={{ color: "#666", maxWidth: "28rem", margin: 0 }}>
          The page you&apos;re looking for doesn&apos;t exist or may have been
          moved.
        </p>
        <Link
          href="/"
          style={{
            marginTop: "0.5rem",
            color: "#047857",
            fontWeight: 600,
            textDecoration: "none",
          }}
        >
          Back to home →
        </Link>
      </body>
    </html>
  );
}
