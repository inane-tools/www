import { type RouteConfig, index, route } from "@react-router/dev/routes"

export default [
  index("routes/home.tsx"),
  route("cherry", "routes/cherry.tsx"),
  route("fuji", "routes/fuji.tsx"),
  route("*", "routes/not-found.tsx"),
] satisfies RouteConfig
