import type { Config } from "@react-router/dev/config"

export default {
  ssr: false,
  prerender: ["/", "/cherry", "/fuji", "/spin-to-lose", "/404"],
} satisfies Config
