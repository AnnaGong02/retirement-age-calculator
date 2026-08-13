"use strict";

const http = require("http");
const { calculateRetirement } = require("./calculator");

const POLICY_SOURCE = Object.freeze({
  title: "《国务院关于渐进式延迟法定退休年龄的办法》及附件对照表",
  url: "https://www.beijing.gov.cn/zhengce/zhengcefagui/qtwj/202501/t20250102_3979012.html",
});

const CORS_HEADERS = Object.freeze({
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
  "Access-Control-Max-Age": "86400",
});

function sendJson(response, statusCode, payload) {
  response.writeHead(statusCode, {
    ...CORS_HEADERS,
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff",
    "Referrer-Policy": "no-referrer",
  });
  response.end(JSON.stringify(payload));
}

function readJsonBody(request) {
  return new Promise((resolve, reject) => {
    let raw = "";

    request.on("data", (chunk) => {
      raw += chunk;
      if (Buffer.byteLength(raw, "utf8") > 4096) {
        reject(new RangeError("请求内容过大。"));
        request.destroy();
      }
    });

    request.on("end", () => {
      if (!raw) {
        reject(new TypeError("请求内容不能为空。"));
        return;
      }

      try {
        resolve(JSON.parse(raw));
      } catch {
        reject(new TypeError("请求内容不是有效的 JSON。"));
      }
    });

    request.on("error", reject);
  });
}

function createServer() {
  return http.createServer(async (request, response) => {
    if (request.method === "OPTIONS") {
      response.writeHead(204, CORS_HEADERS);
      response.end();
      return;
    }

    const url = new URL(request.url || "/", "http://127.0.0.1");

    if (request.method === "GET" && url.pathname.endsWith("/health")) {
      sendJson(response, 200, {
        ok: true,
        service: "retirement-age-api",
        policyEffectiveDate: "2025-01-01",
      });
      return;
    }

    if (request.method !== "POST") {
      sendJson(response, 405, { ok: false, error: "仅支持 POST 计算请求。" });
      return;
    }

    try {
      const body = await readJsonBody(request);
      if (typeof body !== "object" || body === null || Array.isArray(body)) {
        throw new TypeError("请求内容必须是 JSON 对象。 ");
      }

      const result = calculateRetirement(body.category, body.birthMonth);
      sendJson(response, 200, {
        ok: true,
        data: result,
        source: POLICY_SOURCE,
        disclaimer:
          "本结果仅供政策信息查询，不作为办理退休手续的依据，具体以人力资源社会保障部门认定为准。",
      });
    } catch (error) {
      const isInputError =
        error instanceof TypeError || error instanceof RangeError;
      sendJson(response, isInputError ? 400 : 500, {
        ok: false,
        error: isInputError ? error.message.trim() : "服务器暂时无法完成计算。",
      });
    }
  });
}

if (require.main === module) {
  createServer().listen(9000, "0.0.0.0");
}

module.exports = {
  createServer,
};
