import { type Collection } from "discord.js"

import type { Command } from "../shared/types"

declare module "discord.js" {
  export interface Client {
    commands: Collection<string, Command>
  }
}
