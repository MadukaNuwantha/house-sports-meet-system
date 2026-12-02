import "reflect-metadata";
import { NestFactory } from "@nestjs/core";
import { AppModule } from "./app.module";
import { loadConfig } from "./config";
import { ErrorFilter } from "./common/errors";

async function bootstrap() {
  const config = loadConfig();
  const app = await NestFactory.create(AppModule);
  // /health stays at the root for uptime checks; everything else will live under /api/v1.
  app.setGlobalPrefix("api/v1", { exclude: ["health"] });
  app.useGlobalFilters(new ErrorFilter());
  app.enableShutdownHooks();
  await app.listen(config.PORT);
  console.log(`API listening on http://localhost:${config.PORT}`);
}

bootstrap().catch((err) => {
  console.error(err);
  process.exit(1);
});
