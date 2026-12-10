import type { Config } from "@react-router/dev/config"

export default {
  ssr: false,
  prerender: ["/", "/cherry", "/fuji", "/404"],
} satisfies Config
