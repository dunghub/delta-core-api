
export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    // Kiểm tra máy chủ
    if (url.pathname === "/") {
      return new Response("DUBO HUB SERVER ONLINE", {
        status: 200
      });
    }

    // Chỉ chấp nhận GET
    if (request.method !== "GET") {
      return new Response("Method Not Allowed", {
        status: 405
      });
    }

    // Đường dẫn lấy Lua
    if (url.pathname !== "/script") {
      return new Response("Not Found", {
        status: 404
      });
    }

    // Xác thực khóa truy cập
    const key = url.searchParams.get("key");

    if (!env.DUBO_KEY || key !== env.DUBO_KEY) {
      return new Response("Unauthorized", {
        status: 401
      });
    }

    // Nội dung Lua sẽ được đặt ở đây
    const lua = `-- DUBO HUB
-- SERVER VERSION 1.0

print("DUBO HUB SERVER CONNECTED")

-- DUBO SCRIPT CONTENT
`;

    return new Response(lua, {
      status: 200,
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "no-store"
      }
    });
  }
};
