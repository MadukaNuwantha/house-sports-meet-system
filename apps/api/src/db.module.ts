import { Global, Inject, Module, type OnApplicationShutdown } from "@nestjs/common";
import { createDb, type Db } from "@hss/db";
import { CONFIG, type Config } from "./config";

export const DB = Symbol("DB");
const CLOSE = Symbol("DB_CLOSE");

@Global()
@Module({
  providers: [
    {
      provide: DB,
      inject: [CONFIG],
      useFactory: (config: Config) => {
        const { db, close } = createDb(config.DATABASE_URL);
        return Object.assign(db, { [CLOSE]: close });
      },
    },
  ],
  exports: [DB],
})
export class DbModule implements OnApplicationShutdown {
  constructor(@Inject(DB) private readonly db: Db & { [CLOSE]?: () => Promise<void> }) {}
  async onApplicationShutdown() {
    await this.db[CLOSE]?.();
  }
}
