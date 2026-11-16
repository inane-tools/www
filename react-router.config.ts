import type { Config } from "@react-router/dev/config"

export default {
  ssr: false,
  prerender: ["/", "/cherry", "/fuji", "/board", "/404"],
} satisfies Config
