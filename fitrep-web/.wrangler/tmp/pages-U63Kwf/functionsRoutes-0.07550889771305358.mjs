import { onRequestPost as __analyze_js_onRequestPost } from "C:\\Users\\user\\Documents\\Ngodeng\\fitrep-web\\functions\\analyze.js"

export const routes = [
    {
      routePath: "/analyze",
      mountPath: "/",
      method: "POST",
      middlewares: [],
      modules: [__analyze_js_onRequestPost],
    },
  ]